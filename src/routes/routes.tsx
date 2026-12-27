import { UserRolesEnum } from "invoice-system-common";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "../auth/auth-context";
import App from "../app/App";
import BillingsPage from "../pages/BillingsPage";
import CategoryPage from "../pages/CategoryPage";
import ClientsPage from "../pages/ClientsPage";
import CreateOwnerPage from "../pages/CreateOwnerPage";
import HomePage from "../pages/HomePage";
import InventoryPage from "../pages/InventoryPage";
import LoginPage from "../pages/LoginPage";
import OrganizationDashboardPage from "../pages/OrganizationDashboardPage";
import OrganizationSignupPage from "../pages/OrganizationSignupPage";
import OrganizationStatusPage from "../pages/OrganizationStatusPage";
import ProfilePage from "../pages/ProfilePage";
import RatesPage from "../pages/RatesPage";
import UsersPage from "../pages/UsersPage";

function ProtectedRoute() {
  const { loading, isAuthenticated, user, organization } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="p-6 text-sm text-slate-600">Loading...</p>;
  }

  if (!isAuthenticated || (!user && !organization)) {
    return <Navigate to="/" replace />;
  }

  if (user?.role === UserRolesEnum.TOAA && !location.pathname.startsWith("/superadmin")) {
    return <Navigate to="/superadmin" replace />;
  }

  if (user?.role === UserRolesEnum.OWNER && location.pathname.startsWith("/staff")) {
    return <Navigate to="/" replace />;
  }

  if (user?.role === UserRolesEnum.STAFF && !location.pathname.startsWith("/staff")) {
    return <Navigate to="/staff" replace />;
  }

  return <Outlet />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<OrganizationSignupPage />} />
      <Route path="/create-owner" element={<CreateOwnerPage />} />
      <Route path="/organization-status" element={<OrganizationStatusPage />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/superadmin" element={<App />}>
          <Route index element={<OrganizationDashboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="/owner" element={<App />}>
          <Route index element={<CategoryPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="category" element={<CategoryPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="rates" element={<RatesPage />} />
          <Route path="clients" element={<ClientsPage />} />
          <Route path="billings" element={<BillingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="/staff" element={<App />}>
          <Route index element={<InventoryPage />} />
          <Route path="category" element={<CategoryPage />} />
          <Route path="rates" element={<RatesPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>
    </Routes>
  );
}
