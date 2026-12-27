import { useNavigate } from "react-router-dom";
import { Button } from "../components/common/Button";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-900 px-4 text-center text-white">
      <h1 className="text-4xl font-bold text-sky-300 sm:text-5xl">
        Welcome to Invoice System
      </h1>
      <p className="max-w-xl text-lg text-slate-300">
        Simplify billing, manage inventory, and streamline your organization’s
        invoicing workflow.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={() => navigate("/login")}>Login</Button>
        <Button
          variant="secondary"
          onClick={() => navigate("/signup")}
          className="border-sky-300 text-sky-300 hover:bg-slate-800"
        >
          Sign Up (Organization)
        </Button>
      </div>
    </div>
  );
}
