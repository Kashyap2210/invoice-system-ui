import { Card } from "../components/common/Card";
import LoginFormComponent from "../features/auth/LoginFormComponent";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Card title="Login" className="w-full max-w-md">
        <LoginFormComponent />
      </Card>
    </div>
  );
}
