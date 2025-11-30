import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import AppRouter from "./components/AppRouter";
import AuthProvider from "./context/AuthProvider";
import { registerAllStores } from "./custom-state-store/register-store";
import { registerAllServices } from "./helpers/register-services";
import "./index.css";
import { LoadingProvider } from "./context/LoadingContext";
import "react-toastify/dist/ReactToastify.css";

registerAllServices();
registerAllStores();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LoadingProvider>
      <AuthProvider>
        <HashRouter>
          <AppRouter />
        </HashRouter>
      </AuthProvider>
    </LoadingProvider>
  </StrictMode>
);
