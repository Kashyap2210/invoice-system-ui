import {
  OrganizationModel,
  type ILoginResponse,
  type IOrganizationEntity,
  type IUserEntity,
  type Nullable,
} from "invoice-system-common";
import React, { useContext, useEffect, useState, type ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import { AuthType } from "./auth-type";

const ORGANIZATION_DETAILS_KEY = "organizationDetails";

function readCachedOrganizationDetails(
  organizationId?: number,
): Nullable<OrganizationModel> {
  try {
    const raw = localStorage.getItem(ORGANIZATION_DETAILS_KEY);
    if (!raw || organizationId == null) return null;

    const parsed = JSON.parse(raw) as Partial<OrganizationModel>;
    if (parsed.id !== organizationId) return null;

    // localStorage stores plain JSON; restore a real model instance.
    return OrganizationModel.populateFromEntity(
      parsed as IOrganizationEntity,
    );
  } catch {
    return null;
  }
}

const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // ✅ Load stored user and organization info
  const storedUser: Nullable<IUserEntity> = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user") || "{}")
    : null;
  const storedOrganization = localStorage.getItem("organization")
    ? JSON.parse(localStorage.getItem("organization") || "{}")
    : null;

  const storedAccessToken = localStorage.getItem("accessToken");

  // ✅ State
  const [user, setUser] = useState<Nullable<IUserEntity>>(storedUser);
  const [organization, setOrganization] =
    useState<Nullable<IOrganizationEntity>>(storedOrganization);
  const [organizationDetails, setOrganizationDetailsState] =
    useState<Nullable<OrganizationModel>>(() =>
      readCachedOrganizationDetails(storedUser?.organizationId),
    );
  const [accessToken, setAccessToken] =
    useState<Nullable<string>>(storedAccessToken);
  const [initialized, setInitialized] = useState(false);

  const setOrganizationDetails = (
    details: Nullable<OrganizationModel>,
  ) => {
    setOrganizationDetailsState(details);
    if (details) {
      localStorage.setItem(ORGANIZATION_DETAILS_KEY, JSON.stringify(details));
    } else {
      localStorage.removeItem(ORGANIZATION_DETAILS_KEY);
    }
  };

  // ✅ Load stored auth only once on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedOrg = localStorage.getItem("organization");
    const storedToken = localStorage.getItem("accessToken");

    const parsedUser: Nullable<IUserEntity> = storedUser
      ? JSON.parse(storedUser)
      : null;
    if (parsedUser) setUser(parsedUser);
    if (storedOrg) setOrganization(JSON.parse(storedOrg));
    if (storedToken) setAccessToken(storedToken);
    setOrganizationDetailsState(
      readCachedOrganizationDetails(parsedUser?.organizationId),
    );

    setInitialized(true);
  }, []);

  // ✅ Determine current auth type
  const authType: AuthType = user
    ? AuthType.USER
    : organization
      ? AuthType.ORGANIZATION
      : AuthType.NONE;

  // ✅ login handler
  const login = (data: ILoginResponse) => {
    setOrganizationDetails(null);
    if (data.currentUser) {
      setUser(data.currentUser);
      setOrganization(null);
      localStorage.setItem("user", JSON.stringify(data.currentUser));
      localStorage.removeItem("organization");
    }
    if (data.organizationDetails) {
      setOrganization(data.organizationDetails);
      setUser(null);
      localStorage.setItem(
        "organization",
        JSON.stringify(data.organizationDetails),
      );
      localStorage.removeItem("user");
    }
    if (data.accessToken) {
      setAccessToken(data.accessToken);
      localStorage.setItem("accessToken", data.accessToken);
    }
  };

  // ✅ logout handler
  const logOut = () => {
    setUser(null);
    setOrganization(null);
    setOrganizationDetails(null);
    setAccessToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("organization");
    localStorage.removeItem("accessToken");
  };

  // ✅ Final value
  const valueReturn = {
    authType,
    user,
    organization,
    organizationDetails,
    setOrganizationDetails,
    accessToken,
    login,
    logOut,
    initialized,
  };

  // console.log("🔹 AuthProvider user:", valueReturn.user);
  // console.log("🔹 AuthProvider organization:", valueReturn.organization);
  // console.log("🔹 AuthProvider token:", valueReturn.accessToken);
  // console.log("🔹 AuthProvider authType:", valueReturn.authType);

  return (
    <AuthContext.Provider value={valueReturn}>{children}</AuthContext.Provider>
  );
};

export default AuthProvider;

export const useAuth = () => {
  return useContext(AuthContext);
};
