import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import AppRouter from "./components/AppRouter";
import AuthProvider from "./context/AuthProvider";
import { registerAllStores } from "./custom-state-store/register-store";
import { registerAllServices } from "./helpers/register-services";
import "./index.css";

registerAllServices();
registerAllStores();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <HashRouter>
        <AppRouter />
      </HashRouter>
    </AuthProvider>
  </StrictMode>
);
