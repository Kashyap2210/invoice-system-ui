import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ClientsPage from "./components/CLientsPage.tsx";
import Inventory from "./components/Inventory.tsx";
import Login from "./components/Login.tsx";
import Rate from "./components/Rate.tsx";
import AuthProvider from "./context/AuthProvider.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <Login />
      <hr />
      <Inventory />
      <hr />
      <Rate />
      <hr />
      <ClientsPage />
      <hr />
    </AuthProvider>
  </StrictMode>
);
