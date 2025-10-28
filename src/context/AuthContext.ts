import type {
  ILoginResponse,
  IOrganizationEntity,
  IUserEntity,
} from "invoice-system-common";
import { createContext } from "react";
import { AuthType } from "./auth-type";

// interface IProviderProps {
//   user: IUserEntity | null;
//   accessToken: string | null;
//   login(data: ILoginResponse): void;
//   logOut(): void;
// }

// export const AuthContext = createContext<IProviderProps>({
//   user: null,
//   accessToken: null,
//   login: () => {
//     throw new Error("login function not implemented");
//   },
//   logOut: () => {
//     throw new Error("logOut function not implemented");
//   },
// });

export interface IAuthContextProps {
  authType: AuthType;
  user: IUserEntity | null;
  organization: IOrganizationEntity | null;
  accessToken: string | null;
  login: (data: ILoginResponse) => void;
  logOut: () => void;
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
});
