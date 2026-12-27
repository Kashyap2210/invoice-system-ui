import {
  OrganizationModel,
  type ILoginResponse,
  type IOrganizationEntity,
  type IUserEntity,
  type Nullable,
} from "invoice-system-common";
import { createContext } from "react";

export const AuthType = {
  USER: "USER",
  ORGANIZATION: "ORGANIZATION",
  NONE: "NONE",
} as const;

export type AuthType = (typeof AuthType)[keyof typeof AuthType];

export const USER_KEY = "user";
export const ORGANIZATION_KEY = "organization";
export const TOKEN_KEY = "accessToken";
export const ORGANIZATION_DETAILS_KEY = "organizationDetails";

let activeToken: Nullable<string> = null;

/** Allows the API client to attach the bearer token without a React dependency. */
export function getAccessToken(): Nullable<string> {
  return activeToken ?? localStorage.getItem(TOKEN_KEY);
}

export function setActiveToken(token: Nullable<string>): void {
  activeToken = token;
}

export function readJson<T>(key: string): Nullable<T> {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function readCachedOrganizationDetails(
  organizationId?: number,
): Nullable<OrganizationModel> {
  const parsed = readJson<Partial<OrganizationModel>>(ORGANIZATION_DETAILS_KEY);
  if (!parsed || organizationId == null || parsed.id !== organizationId) {
    return null;
  }
  return OrganizationModel.populateFromEntity(parsed as IOrganizationEntity);
}

export interface IAuthContextProps {
  user: Nullable<IUserEntity>;
  token: Nullable<string>;
  isAuthenticated: boolean;
  loading: boolean;
  authType: AuthType;
  organization: Nullable<IOrganizationEntity>;
  organizationDetails: Nullable<OrganizationModel>;
  setOrganizationDetails: (details: Nullable<OrganizationModel>) => void;
  login: (data: ILoginResponse) => void;
  logout: () => void;
  // Compatibility aliases used during phased migration
  accessToken: Nullable<string>;
  initialized: boolean;
  logOut: () => void;
}

export const AuthContext = createContext<IAuthContextProps>({
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  authType: AuthType.NONE,
  organization: null,
  organizationDetails: null,
  setOrganizationDetails: () => {},
  login: () => {
    throw new Error("login function not implemented");
  },
  logout: () => {
    throw new Error("logout function not implemented");
  },
  accessToken: null,
  initialized: false,
  logOut: () => {},
});
