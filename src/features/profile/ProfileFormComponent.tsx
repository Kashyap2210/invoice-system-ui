import {
  OrganizationModel,
  type IOrganizationEntity,
  type Nullable,
} from "invoice-system-common";
import { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { Field } from "../../components/common/Field";
import { ErrorState } from "../../components/common/States";
import { ToasterMessage } from "../../utils/toaster-messages";
import { useFormModel } from "../../hooks/useFormModel";
import { OrganizationService } from "../organization/OrganizationService";
import {
  EDITABLE_ORGANIZATION_FIELDS,
  ProfileFormModel,
} from "./ProfileFormModel";

export interface ProfileFormComponentProps {
  organization: Nullable<IOrganizationEntity>;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function ProfileFormComponent({
  organization,
  onSuccess,
  onCancel,
}: ProfileFormComponentProps) {
  const { setOrganizationDetails } = useAuth();
  const [initialModel] = useState(() => ProfileFormModel.fromEntity(organization));

  const { model, setField, errors, submitting, submitError, submit } =
    useFormModel(initialModel, async (formModel) => {
      if (!organization) return;
      const updated = await OrganizationService.updateProfile(
        organization.id,
        formModel.toUpdateDto(),
      );
      setOrganizationDetails(OrganizationModel.populateFromEntity(updated));
      toast.success(ToasterMessage.ORGANIZATION_UPDATED);
      onSuccess();
    });

  const labels: Record<string, string> = {
    name: "Name",
    responsiblePersonName: "Responsible Person Name",
    primaryContactNo: "Primary Contact No",
    secondaryContactNo: "Secondary Contact No",
    email: "Email",
    address: "Address",
    city: "City",
    zipcode: "Zipcode",
    state: "State",
    country: "Country",
    gstNumber: "GST Number",
    accountNumber: "Account Number",
    ifscCode: "IFSC Code",
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {EDITABLE_ORGANIZATION_FIELDS.map((field) => (
          <Field
            key={field}
            label={labels[field]}
            name={field}
            value={String(model[field] ?? "")}
            error={errors[field]}
            onChange={(e) => setField(field, e.target.value)}
          />
        ))}
      </div>
      {submitError && <ErrorState message={submitError} />}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save"}
        </Button>
      </div>
    </form>
  );
}
