import { Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";

const App = () => {
  return (
    <div>
      <Navbar />
      <main className="p-6">
        {/* This renders the current route */}
        <Outlet />
      </main>
    </div>
  );
};

export default App;
