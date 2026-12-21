// context/RequireAuth.tsx
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import { AuthType } from "./auth-type";
import { UserRolesEnum } from "invoice-system-common";

export default function RequireAuth() {
  const { initialized, authType, user } = useAuth();
  // console.log("initialized", initialized);
  const location = useLocation();

  if (!initialized) {
    return <div>Loading...</div>;
  }

  // 1️⃣ Not logged in at all
  if (!user && authType !== AuthType.ORGANIZATION) {
    return <Navigate to="/" replace />;
  }

  // 2️⃣ Logged in, decide if redirect needed
  if (
    initialized &&
    user?.role === UserRolesEnum.TOAA &&
    !location.pathname.startsWith("/superadmin")
  ) {
    return <Navigate to="/superadmin" replace />;
  }

  if (
    initialized &&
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
