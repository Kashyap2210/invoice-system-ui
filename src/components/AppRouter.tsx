import { Route, Routes } from "react-router-dom";
import App from "../App";
import RequireAuth from "../context/RequireAuth";
import BillingTable from "./billing/BillingTable";
import CategoryPage from "./CategoryPage";
import ClientsPage from "./ClientsPage";
import InventoryPage from "./InventoryPage";
import Login from "./Login";
import OrganizationDashboard from "./OrganizationDashboard";
import RatesPage from "./RatesPage";
import UserPage from "./UserPage";

const AppRouter = () => {
  return (
    <Routes>
      {/* Public route */}
      <Route path="/login" element={<Login />} />

      {/* Protected routes */}
      <Route element={<RequireAuth />}>
        {/* TOAA */}
        <Route path="/superadmin" element={<App />}>
          <Route index element={<OrganizationDashboard />} />
        </Route>

        {/* OWNER */}
        <Route path="/" element={<App />}>
          <Route index element={<CategoryPage />} />
          <Route path="users" element={<UserPage />} />
          <Route path="category" element={<CategoryPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="rates" element={<RatesPage />} />
          <Route path="clients" element={<ClientsPage />} />
          <Route path="billings" element={<BillingTable />} />
        </Route>

        {/* STAFF */}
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
