import { Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useAxiosLoader } from "./helpers/axiosSetup";
import { ToastContainer } from "react-toastify";

const App = () => {
  useAxiosLoader();
  return (
    <div>
      <Navbar />
      <main className="p-6">
        {/* This renders the current route */}
        <Outlet />
      </main>
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  );
};

export default App;
