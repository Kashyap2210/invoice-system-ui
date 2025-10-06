import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ClientsPage from "./components/ClientsPage.tsx";
import InventoryPage from "./components/InventoryPage.tsx";
import Login from "./components/Login.tsx";
import RatesPage from "./components/RatesPage.tsx";
import AuthProvider from "./context/AuthProvider.tsx";
import "./index.css";
import CategoryPage from "./components/CategoryPage.tsx";
import UserPage from "./components/UserPage.jsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <Login />
      <hr />
      <UserPage />
      <hr />
      <CategoryPage />
      <hr />
      <InventoryPage />
      <hr />
      <hr />
      <RatesPage />
      <hr />
      <hr />
      <ClientsPage />
      <hr />
    </AuthProvider>
  </StrictMode>
);
