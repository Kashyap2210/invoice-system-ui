import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ClientsPage from "./components/ClientsPage.tsx";
import InventoryPage from "./components/InventoryPage.tsx";
import Login from "./components/Login.tsx";
import RatesPage from "./components/RatesPage.tsx";
import AuthProvider from "./context/AuthProvider.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <Login />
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
