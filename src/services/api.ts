import { getAccessToken } from "../auth/auth-state";
import type { IApiResponse } from "../types/api";

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error("VITE_API_URL is not defined. See frontend/.env.example.");
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export type ApiRequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

type LoadingListener = (loading: boolean) => void;
const loadingListeners = new Set<LoadingListener>();
let inFlight = 0;

function notifyLoading() {
  const loading = inFlight > 0;
  for (const listener of loadingListeners) listener(loading);
}

export function subscribeRequestLoading(listener: LoadingListener): () => void {
  loadingListeners.add(listener);
  listener(inFlight > 0);
  return () => loadingListeners.delete(listener);
}

export function getRequestLoading(): boolean {
  return inFlight > 0;
}

function isEnvelope(value: unknown): value is IApiResponse<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    "data" in value &&
    "meta" in value
  );
}

function getErrorMessage(body: unknown, status: number): string {
  if (body && typeof body === "object") {
    const obj = body as Record<string, unknown>;
    if (typeof obj.message === "string") return obj.message;
    if (Array.isArray(obj.message)) return obj.message.join(", ");
  }
  return `Request failed with status ${status}`;
}

async function request<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, headers, ...rest } = options;
  const token = getAccessToken();
  const isFormData = body instanceof FormData;

  inFlight++;
  notifyLoading();

  try {
    const response = await fetch(`${API_URL}/${path.replace(/^\/+/, "")}`, {
      ...rest,
      headers: {
        ...(body !== undefined && !isFormData
          ? { "Content-Type": "application/json" }
          : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: isFormData
        ? body
        : body !== undefined
          ? JSON.stringify(body)
          : undefined,
    });

    const text = await response.text();
    let parsed: unknown;
    try {
      parsed = text ? JSON.parse(text) : undefined;
    } catch {
      parsed = text;
    }

    if (!response.ok) {
      throw new ApiError(getErrorMessage(parsed, response.status), response.status, parsed);
    }

    if (!isEnvelope(parsed)) {
      throw new ApiError(
        "Invalid API response: expected { data, meta } envelope.",
        response.status,
        parsed,
      );
    }

    return parsed.data as T;
  } finally {
    inFlight--;
    notifyLoading();
  }
}

export const api = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    request<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    request<T>(path, { ...options, method: "DELETE" }),
};
