import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, api } from "../services/api";

afterEach(() => vi.unstubAllGlobals());

describe("services/api", () => {
  it("unwraps the { data, meta } envelope and attaches the bearer token", async () => {
    localStorage.setItem("accessToken", "token-123");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          data: { id: 2, name: "Tony Stark" },
          meta: { statusCode: 200, timestamp: "2026-12-27T00:00:00.000Z" },
        }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const data = await api.get<{ id: number; name: string }>("user/2");

    expect(data).toEqual({ id: 2, name: "Tony Stark" });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3000/api/user/2",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({ Authorization: "Bearer token-123" }),
      }),
    );
    localStorage.removeItem("accessToken");
  });

  it("throws ApiError on non-OK responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        text: async () => JSON.stringify({ message: "Name is required" }),
      }),
    );

    await expect(api.post("category", {})).rejects.toMatchObject({
      name: "ApiError",
      status: 400,
      message: "Name is required",
    } satisfies Partial<ApiError>);
  });

  it("throws when response is missing the documented envelope", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ id: 1 }),
      }),
    );

    await expect(api.get("user/1")).rejects.toThrow(/expected \{ data, meta \}/);
  });

  it("sends FormData without a JSON content-type header", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      text: async () => JSON.stringify({ data: { id: 3 }, meta: { statusCode: 201, timestamp: "" } }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const form = new FormData();
    form.append("name", "Bruce");

    await api.post("user", form);

    const [, init] = fetchMock.mock.calls[0];
    expect(init.body).toBe(form);
    expect(init.headers["Content-Type"]).toBeUndefined();
  });
});
