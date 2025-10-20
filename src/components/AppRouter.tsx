import { Routes, Route } from "react-router-dom";
import App from "../App";
import CategoryPage from "./CategoryPage";
import ClientsPage from "./ClientsPage";
import InventoryPage from "./InventoryPage";
import Login from "./Login";
import RatesPage from "./RatesPage";
import UserPage from "./UserPage";
import RequireAuth from "../context/RequireAuth";
import BillingTable from "./billing/BillingTable";

const AppRouter = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Protected Routes And Data */}
      <Route element={<RequireAuth />}>
        <Route path="/" element={<App />}>
          <Route index element={<CategoryPage />} />
          <Route path="users" element={<UserPage />} />
          <Route path="category" element={<CategoryPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="rates" element={<RatesPage />} />
          <Route path="clients" element={<ClientsPage />} />
          <Route path="billings" element={<BillingTable />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRouter;
