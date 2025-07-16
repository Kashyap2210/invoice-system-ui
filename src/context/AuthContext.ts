import type { ILoginResponse, IUserEntity } from "invoice-system-common";
import { createContext } from "react";

interface IProviderProps {
  user: IUserEntity | null;
  accessToken: string | null;
  login(data: ILoginResponse): void;
  logOut(): void;
}

export const AuthContext = createContext<IProviderProps>({
  user: null,
  accessToken: null,
  login: () => {
    throw new Error("login function not implemented");
  },
  logOut: () => {
    throw new Error("logOut function not implemented");
  },
});
