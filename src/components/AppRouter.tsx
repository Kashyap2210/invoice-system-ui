import { Route, Routes } from "react-router-dom";
import App from "../App";
import RequireAuth from "../context/RequireAuth";
import BillingTable from "./billing/BillingTable";
import CategoryPage from "./CategoryPage";
import ClientsPage from "./ClientsPage";
import HomePage from "./Homepage";
import InventoryPage from "./InventoryPage";
import Login from "./Login";
import OrganizationApprovalPending from "./OrganizationApprovalPending";
import OrganizationDashboard from "./OrganizationDashboard";
import OrganizationSignup from "./OrganizationSignUp";
import RatesPage from "./RatesPage";
import UserPage from "./UserPage";

const AppRouter = () => {
  return (
    <Routes>
      {/* 🌐 Public routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<OrganizationSignup />} />
      <Route path="/create-owner" element={<UserPage />} />
      <Route path="/organization-status" element={<OrganizationApprovalPending />} />


      {/* 🔒 Protected routes */}
      <Route element={<RequireAuth />}>
        {/* 🧠 Super Admin (TOAA) */}
        <Route path="/superadmin" element={<App />}>
          <Route index element={<OrganizationDashboard />} />
        </Route>

        {/* 👑 Owner routes */}
        <Route path="/owner" element={<App />}>
          <Route index element={<CategoryPage />} />
          <Route path="users" element={<UserPage />} />
          <Route path="category" element={<CategoryPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="rates" element={<RatesPage />} />
          <Route path="clients" element={<ClientsPage />} />
          <Route path="billings" element={<BillingTable />} />
        </Route>

        {/* 👷 Staff routes */}
        <Route path="/staff" element={<App />}>
          <Route index element={<InventoryPage />} />
          <Route path="category" element={<CategoryPage />} />
          <Route path="rates" element={<RatesPage />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRouter;
