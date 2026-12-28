import { Link } from "react-router-dom";
import { Card } from "../components/common/Card";
import OrganizationSignUpFormComponent from "../features/organization/OrganizationSignUpFormComponent";

export default function OrganizationSignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Card title="Organization Signup" className="w-full max-w-3xl">
        <OrganizationSignUpFormComponent />
        <p className="mt-4 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-sky-700 underline hover:text-sky-900"
          >
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}
