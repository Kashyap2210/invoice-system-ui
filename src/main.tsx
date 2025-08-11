import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ClientsPage from "./components/ClientsPage.tsx";
import Inventory from "./components/Inventory.tsx";
import Login from "./components/Login.tsx";
import RatesPage from "./components/RatesPage.tsx";
import AuthProvider from "./context/AuthProvider.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <Login />
      <hr />
      <Inventory />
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
