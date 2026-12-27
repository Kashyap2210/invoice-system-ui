import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import AppRoutes from "./routes/routes";
import { AuthProvider } from "./auth/auth-context";
import { registerStores } from "./store/registerStores";
import "./index.css";

registerStores();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  </StrictMode>,
);
