import { Link } from "react-router-dom";
import { Card } from "../components/common/Card";
import LoginFormComponent from "../features/auth/LoginFormComponent";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Card title="Login" className="w-full max-w-md">
        <LoginFormComponent />
        <p className="mt-4 text-center text-sm text-slate-600">
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            className="font-medium text-sky-700 underline hover:text-sky-900"
          >
            Sign Up
          </Link>
        </p>
      </Card>
    </div>
  );
}
