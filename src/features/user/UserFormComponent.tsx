import {
  UserRolesEnum,
  type EntityFilterDataHelper,
  type IUserEntity,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { Field, SelectField } from "../../components/common/Field";
import { ErrorState } from "../../components/common/States";
import { ToasterMessage } from "../../utils/toaster-messages";
import { useFormModel } from "../../hooks/useFormModel";
import { UserFormModel } from "./UserFormModel";
import { UserService } from "./UserService";

export interface UserFormComponentProps {
  entityFilterDataHelper?: Nullable<EntityFilterDataHelper>;
  editing?: Nullable<IUserEntity>;
  organizationId?: number;
  onSuccess: () => void;
  onCancel?: () => void;
}

export default function UserFormComponent({
  entityFilterDataHelper = null,
  editing = null,
  organizationId: explicitOrganizationId,
  onSuccess,
  onCancel,
}: UserFormComponentProps) {
  const { user, organization } = useAuth();
  const navigate = useNavigate();
  const [initialModel] = useState(() => UserFormModel.fromEntity(editing));

  const organizationId =
    explicitOrganizationId ?? user?.organizationId ?? organization?.id ?? 0;

  const { model, setField, errors, submitting, submitError, submit, reset } =
    useFormModel(initialModel, async (formModel) => {
      const formData = formModel.toFormData(organizationId, !!editing);
      if (editing) {
        await UserService.update(
          editing.id,
          formData,
          entityFilterDataHelper ?? undefined,
        );
        toast.success(ToasterMessage.USER_UPDATED);
      } else {
        await UserService.create(formData, entityFilterDataHelper ?? undefined);
        if (!user) {
          toast.success(ToasterMessage.USER_CREATED);
          navigate("/");
        } else {
          toast.success(ToasterMessage.USER_CREATED);
        }
      }
      reset();
      onSuccess();
    });

  useEffect(() => {
    reset(UserFormModel.fromEntity(editing));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  const textFields: { name: keyof UserFormModel; label: string; type?: string }[] = [
    { name: "name", label: "Name" },
    { name: "username", label: "Username" },
    ...(editing
      ? []
      : [{ name: "password" as const, label: "Password", type: "password" }]),
    { name: "contactNo", label: "Contact No" },
    { name: "emailId", label: "Email ID", type: "email" },
    { name: "emergencyContactName", label: "Emergency Contact Name" },
    { name: "emergencyContactNo", label: "Emergency Contact No" },
    { name: "emergencyContactEmail", label: "Emergency Contact Email", type: "email" },
    { name: "emergencyContactRelation", label: "Emergency Contact Relation" },
    { name: "address", label: "Address" },
    { name: "city", label: "City" },
    { name: "state", label: "State" },
    { name: "country", label: "Country" },
    { name: "zipCode", label: "Zip Code" },
    { name: "aadharNo", label: "Aadhar No" },
    { name: "panNo", label: "PAN No" },
  ];

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {textFields.map(({ name, label, type }) => (
          <Field
            key={name}
            label={label}
            name={name}
            type={type}
            value={String(model[name] ?? "")}
            error={errors[name as string]}
            onChange={(e) =>
              setField(name, e.target.value as UserFormModel[typeof name])
            }
          />
        ))}

        <SelectField
          label="Role"
          name="role"
          value={model.role}
          error={errors.role}
          onChange={(e) =>
            setField("role", e.target.value as UserRolesEnum)
          }
        >
          {[UserRolesEnum.OWNER, UserRolesEnum.STAFF].map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </SelectField>

        <div className="flex flex-col gap-1">
          <label htmlFor="aadharFile" className="text-sm font-medium text-slate-700">
            Aadhar Document
          </label>
          <input
            id="aadharFile"
            name="aadharFile"
            type="file"
            accept="image/*,.pdf"
            onChange={(e) => setField("aadharFile", e.target.files?.[0] ?? null)}
            className="text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-800 hover:file:bg-slate-200"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="panFile" className="text-sm font-medium text-slate-700">
            PAN Document
          </label>
          <input
            id="panFile"
            name="panFile"
            type="file"
            accept="image/*,.pdf"
            onChange={(e) => setField("panFile", e.target.files?.[0] ?? null)}
            className="text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-800 hover:file:bg-slate-200"
          />
        </div>
      </div>

      {submitError && <ErrorState message={submitError} />}
      <div className="flex justify-end gap-3">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting || organizationId <= 0}>
          {submitting ? "Saving..." : editing ? "Save Changes" : "Create User"}
        </Button>
      </div>
    </form>
  );
}
