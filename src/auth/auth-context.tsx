import {
  OrganizationModel,
  type ILoginResponse,
  type IOrganizationEntity,
  type IUserEntity,
  type Nullable,
} from "invoice-system-common";
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  AuthContext,
  AuthType,
  ORGANIZATION_DETAILS_KEY,
  ORGANIZATION_KEY,
  TOKEN_KEY,
  USER_KEY,
  readCachedOrganizationDetails,
  readJson,
  setActiveToken,
  type IAuthContextProps,
} from "./auth-state";

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<Nullable<IUserEntity>>(() =>
    readJson<IUserEntity>(USER_KEY),
  );
  const [organization, setOrganization] =
    useState<Nullable<IOrganizationEntity>>(() =>
      readJson<IOrganizationEntity>(ORGANIZATION_KEY),
    );
  const [token, setToken] = useState<Nullable<string>>(() =>
    localStorage.getItem(TOKEN_KEY),
  );
  const [organizationDetails, setOrganizationDetailsState] =
    useState<Nullable<OrganizationModel>>(() =>
      readCachedOrganizationDetails(readJson<IUserEntity>(USER_KEY)?.organizationId),
    );
  const [initialized, setInitialized] = useState(false);

  setActiveToken(token);

  useEffect(() => {
    const storedUser = readJson<IUserEntity>(USER_KEY);
    const storedOrg = readJson<IOrganizationEntity>(ORGANIZATION_KEY);
    const storedToken = localStorage.getItem(TOKEN_KEY);

    setUser(storedUser);
    setOrganization(storedOrg);
    setToken(storedToken);
    setActiveToken(storedToken);
    setOrganizationDetailsState(
      readCachedOrganizationDetails(storedUser?.organizationId),
    );
    setInitialized(true);
  }, []);

  const authType: AuthType = user
    ? AuthType.USER
    : organization
      ? AuthType.ORGANIZATION
      : AuthType.NONE;

  const setOrganizationDetails = useCallback(
    (details: Nullable<OrganizationModel>) => {
      const serialized = details ? JSON.stringify(details) : null;
      if (serialized === localStorage.getItem(ORGANIZATION_DETAILS_KEY)) return;
      if (serialized) {
        localStorage.setItem(ORGANIZATION_DETAILS_KEY, serialized);
      } else {
        localStorage.removeItem(ORGANIZATION_DETAILS_KEY);
      }
      setOrganizationDetailsState(details);
    },
    [],
  );

  const login = useCallback((data: ILoginResponse) => {
    setOrganizationDetailsState(null);
    localStorage.removeItem(ORGANIZATION_DETAILS_KEY);

    if (data.currentUser) {
      setUser(data.currentUser);
      setOrganization(null);
      localStorage.setItem(USER_KEY, JSON.stringify(data.currentUser));
      localStorage.removeItem(ORGANIZATION_KEY);
    }
    if (data.organizationDetails) {
      setOrganization(data.organizationDetails);
      setUser(null);
      localStorage.setItem(
        ORGANIZATION_KEY,
        JSON.stringify(data.organizationDetails),
      );
      localStorage.removeItem(USER_KEY);
    }
    if (data.accessToken) {
      setToken(data.accessToken);
      setActiveToken(data.accessToken);
      localStorage.setItem(TOKEN_KEY, data.accessToken);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setOrganization(null);
    setOrganizationDetailsState(null);
    setToken(null);
    setActiveToken(null);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ORGANIZATION_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ORGANIZATION_DETAILS_KEY);
  }, []);

  const value = useMemo<IAuthContextProps>(
    () => ({
      user,
      token,
      isAuthenticated: authType !== AuthType.NONE,
      loading: !initialized,
      authType,
      organization,
      organizationDetails,
      setOrganizationDetails,
      login,
      logout,
      accessToken: token,
      initialized,
      logOut: logout,
    }),
    [
      authType,
      initialized,
      login,
      logout,
      organization,
      organizationDetails,
      setOrganizationDetails,
      token,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
