import { Navigate, Outlet } from "react-router";
import { useAuth } from "./AuthProvider";

const RequireAuth = () => {
  const { user, accessToken } = useAuth();

  // If user or token not found → redirect to login
  if (!user || !accessToken) {
    return <Navigate to="/login" replace />;
  }

  // Otherwise render child routes
  return <Outlet />;
};

export default RequireAuth;
