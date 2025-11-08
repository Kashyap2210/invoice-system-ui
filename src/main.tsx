import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import AppRouter from "./components/AppRouter";
import AuthProvider from "./context/AuthProvider";
import { registerAllServices } from "./helpers/registry.service";
import "./index.css";

registerAllServices();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <HashRouter>
        <AppRouter />
      </HashRouter>
    </AuthProvider>
  </StrictMode>
);
