import { Card } from "../components/common/Card";
import OrganizationSignUpFormComponent from "../features/organization/OrganizationSignUpFormComponent";

export default function OrganizationSignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Card title="Organization Signup" className="w-full max-w-3xl">
        <OrganizationSignUpFormComponent />
      </Card>
    </div>
  );
}
