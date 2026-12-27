import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Button } from "../../components/common/Button";
import { Field } from "../../components/common/Field";
import { ErrorState } from "../../components/common/States";
import { ToasterMessage } from "../../utils/toaster-messages";
import { useFormModel } from "../../hooks/useFormModel";
import { OrganizationService } from "./OrganizationService";
import { OrganizationSignUpFormModel } from "./OrganizationSignUpFormModel";

export default function OrganizationSignUpFormComponent() {
  const navigate = useNavigate();

  const { model, setField, errors, submitting, submitError, submit, reset } =
    useFormModel(new OrganizationSignUpFormModel(), async (formModel) => {
      await OrganizationService.create(formModel.toCreateDto());
      toast.success(ToasterMessage.ORGANIZATION_CREATED);
      reset();
      navigate("/");
    });

  const fields: {
    name: keyof OrganizationSignUpFormModel;
    label: string;
    type?: string;
  }[] = [
    { name: "name", label: "Name" },
    { name: "responsiblePersonName", label: "Responsible Person Name" },
    { name: "primaryContactNo", label: "Primary Contact No" },
    { name: "secondaryContactNo", label: "Secondary Contact No" },
    { name: "email", label: "Email", type: "email" },
    { name: "address", label: "Address" },
    { name: "city", label: "City" },
    { name: "zipcode", label: "Zipcode" },
    { name: "state", label: "State" },
    { name: "country", label: "Country" },
    { name: "accountNumber", label: "Account Number" },
    { name: "ifscCode", label: "IFSC Code" },
    { name: "gstNumber", label: "GST Number" },
    { name: "tempPassword", label: "Temporary Password", type: "password" },
  ];

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map(({ name, label, type }) => (
          <Field
            key={name}
            label={label}
            name={name}
            type={type}
            value={String(model[name] ?? "")}
            error={errors[name as string]}
            onChange={(e) =>
              setField(
                name,
                e.target.value as OrganizationSignUpFormModel[typeof name],
              )
            }
          />
        ))}
      </div>
      {submitError && <ErrorState message={submitError} />}
      <div className="flex justify-center">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Creating..." : "Create Organization"}
        </Button>
      </div>
    </form>
  );
}
