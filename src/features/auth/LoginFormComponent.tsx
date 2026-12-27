import {
  OrganizationStatusEnum,
  UserRolesEnum,
  type ILoginResponse,
} from "invoice-system-common";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { Field } from "../../components/common/Field";
import { ErrorState, Spinner } from "../../components/common/States";
import { useFormModel } from "../../hooks/useFormModel";
import { AuthService } from "./AuthService";
import { LoginFormModel } from "./LoginFormModel";

export default function LoginFormComponent() {
  const { login, setOrganizationDetails } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const { model, setField, errors, submitting, submitError, submit } =
    useFormModel(new LoginFormModel(), async (formModel) => {
      const data: ILoginResponse = await AuthService.login(formModel.toDto());

      if (data.currentUser) {
        login(data);
        if (data.currentUser.organizationId && data.accessToken) {
          try {
            const details = await AuthService.fetchOrganizationDetails(
              data.currentUser.organizationId,
            );
            if (details) setOrganizationDetails(details);
          } catch (err) {
            console.error("Failed to cache organization details", err);
          }
        }

        const role = data.currentUser.role;
        if (role === UserRolesEnum.TOAA) navigate("/superadmin");
        else if (role === UserRolesEnum.OWNER) navigate("/owner");
        else if (role === UserRolesEnum.STAFF) navigate("/staff");
        else navigate("/");
        return;
      }

      if (data.organizationDetails) {
        const org = data.organizationDetails;
        login(data);
        if (org.status === OrganizationStatusEnum.PENDING) {
          navigate("/organization-status", { state: { organization: org } });
          return;
        }
        if (org.status === OrganizationStatusEnum.REJECTED) {
          window.alert(
            "Your organization has been rejected. Please contact support."
          );
          return;
        }
        if (org.status === OrganizationStatusEnum.APPROVED) {
          if (org.users && org.users.length === 0) {
            navigate("/create-owner", { state: { organization: org } });
          } else {
            window.alert(
              "Organization approved. Please log in with your created user credentials."
            );
            navigate("/login");
          }
        }
      }
    });

  if (submitting) return <Spinner label="Logging in..." />;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <Field
        label="Username"
        name="username"
        value={model.username}
        error={errors.username}
        autoComplete="username"
        onChange={(e) => setField("username", e.target.value)}
      />
      <div className="relative flex flex-col gap-1">
        <Field
          label="Password"
          name="password"
          type={showPassword ? "text" : "password"}
          value={model.password}
          error={errors.password}
          autoComplete="current-password"
          onChange={(e) => setField("password", e.target.value)}
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-3 top-8 text-xs text-slate-500 hover:text-slate-900"
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>
      {submitError && <ErrorState message={submitError} />}
      <Button type="submit" disabled={submitting}>
        Login
      </Button>
    </form>
  );
}
