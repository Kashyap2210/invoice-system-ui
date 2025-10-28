// context/RequireAuth.tsx
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import { AuthType } from "./auth-type";
import { UserRolesEnum } from "invoice-system-common";

export default function RequireAuth() {
  const { user, authType } = useAuth();
  const location = useLocation();

  // 1️⃣ Not logged in at all
  if (!user && authType !== AuthType.ORGANIZATION) {
    return <Navigate to="/login" replace />;
  }

  // 2️⃣ Logged in, decide if redirect needed
  if (
    user?.role === UserRolesEnum.TOAA &&
    location.pathname !== "/superadmin"
  ) {
    return <Navigate to="/superadmin" replace />;
  }

  if (
    user?.role === UserRolesEnum.OWNER &&
    location.pathname.startsWith("/staff")
  ) {
    return <Navigate to="/" replace />;
  }

  if (
    user?.role === UserRolesEnum.STAFF &&
    !location.pathname.startsWith("/staff")
  ) {
    return <Navigate to="/staff" replace />;
  }

  // 3️⃣ ✅ Allow nested routes to render
  return <Outlet />;
}
