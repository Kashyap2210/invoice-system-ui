import { render, screen, waitFor } from "@testing-library/react";
import {
  OrganizationModel,
  UserRolesEnum,
  type IUserEntity,
} from "invoice-system-common";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../../auth/auth-context";
import { AuthService } from "../auth/AuthService";
import ProfileParentComponent from "./ProfileParentComponent";

const fetchOrganizationDetails = vi.spyOn(
  AuthService,
  "fetchOrganizationDetails",
);

const signedInUser = {
  id: 1,
  name: "Owner User",
  username: "owner",
  organizationId: 7,
  role: UserRolesEnum.OWNER,
} as IUserEntity;

describe("ProfileParentComponent", () => {
  beforeEach(() => {
    localStorage.clear();
    fetchOrganizationDetails.mockReset();
    localStorage.setItem("user", JSON.stringify(signedInUser));
    localStorage.setItem("accessToken", "test-token");
  });

  it("fetches organization details once without triggering a request loop", async () => {
    fetchOrganizationDetails.mockResolvedValue({
      id: 7,
      name: "Test Organization",
    } as unknown as OrganizationModel);

    render(
      <AuthProvider>
        <MemoryRouter>
          <ProfileParentComponent />
        </MemoryRouter>
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText("Test Organization")).toBeInTheDocument();
    });
    // Allow any follow-up render/effect cycles to flush.
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(fetchOrganizationDetails).toHaveBeenCalledTimes(1);
    expect(fetchOrganizationDetails).toHaveBeenCalledWith(7);
  });
});
