import {
  type ILoginResponse,
  type IOrganizationEntity,
  type IUserEntity,
  type Nullable,
} from "invoice-system-common";
import { createContext } from "react";
import { AuthType } from "./auth-type";

export interface IAuthContextProps {
  authType: AuthType;
  user: Nullable<IUserEntity>;
  organization: Nullable<IOrganizationEntity>;
  accessToken: Nullable<string>;
  login: (data: ILoginResponse) => void;
  logOut: () => void;
  initialized: boolean;
}

export const AuthContext = createContext<IAuthContextProps>({
  authType: AuthType.NONE,
  user: null,
  organization: null,
  accessToken: null,
  login: () => {
    throw new Error("login function not implemented");
  },
  logOut: () => {
    throw new Error("logOut function not implemented");
  },
  initialized: false,
});
