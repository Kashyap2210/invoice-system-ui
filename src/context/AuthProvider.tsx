import type { ILoginResponse, IUserEntity } from "invoice-system-common";
import React, { useContext, useState, type ReactNode } from "react";
import { AuthContext } from "./AuthContext";

const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const storedInfo = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user") || "{}")
    : null;

  const [user, setUser] = useState<IUserEntity | null>(storedInfo);
  const [token, setToken] = useState<string | null>(storedInfo?.token || null);

  const login = (data: ILoginResponse) => {
    setUser(data.currentUser);
    setToken(data.accessToken);
    localStorage.setItem("user", JSON.stringify(data.currentUser));
    localStorage.setItem("accessToken", data.accessToken);
  };

  const logOut = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
  };

  const valueReturn = {
    user,
    accessToken: token,
    login,
    logOut,
  };

  console.log("this is the user from auth provider", valueReturn.user);
  console.log("this is the JWT from auth provider", valueReturn.accessToken);

  return (
    <AuthContext.Provider value={valueReturn}>{children}</AuthContext.Provider>
  );
};

export default AuthProvider;

export const useAuth = () => {
  return useContext(AuthContext);
};
