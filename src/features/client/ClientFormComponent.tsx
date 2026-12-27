import {
  EntityList,
  type EntityFilterDataHelper,
  type IClientEntity,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { useStore } from "entity-storekit";
import { toast } from "react-toastify";
import { Button } from "../../components/common/Button";
import { Field, SelectField } from "../../components/common/Field";
import { ErrorState } from "../../components/common/States";
import { ToasterMessage } from "../../utils/toaster-messages";
import { useFormModel } from "../../hooks/useFormModel";
import { getAppStore } from "../../store/app-root-store";
import { ClientFormModel } from "./ClientFormModel";
import { ClientService } from "./ClientService";

export interface ClientFormComponentProps {
  entityFilterDataHelper: EntityFilterDataHelper;
  editing?: Nullable<IClientEntity>;
  onSuccess: () => void;
  onCancel?: () => void;
}

export default function ClientFormComponent({
  entityFilterDataHelper,
  editing = null,
  onSuccess,
  onCancel,
}: ClientFormComponentProps) {
  const clients = useStore(getAppStore(EntityList.CLIENT));
  const [initialModel] = useState(() => ClientFormModel.fromEntity(editing));

  const { model, setField, errors, submitting, submitError, submit, reset } =
    useFormModel(initialModel, async (formModel) => {
      if (editing) {
        await ClientService.update(editing.id, formModel.toUpdateDto(), entityFilterDataHelper);
        toast.success(ToasterMessage.CLIENT_UPDATED);
      } else {
        await ClientService.create(formModel.toCreateDto(), entityFilterDataHelper);
        toast.success(ToasterMessage.CLIENT_CREATED);
      }
      reset();
      onSuccess();
    });

  useEffect(() => {
    reset(ClientFormModel.fromEntity(editing));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  const fields: { name: keyof ClientFormModel; label: string; type?: string }[] = [
    { name: "name", label: "Client Name" },
    { name: "primaryContactName", label: "Primary Contact Name" },
    { name: "primaryContactNumber", label: "Primary Contact Number" },
    { name: "primaryContactEmail", label: "Primary Contact Email", type: "email" },
    { name: "address", label: "Address" },
    { name: "zipCode", label: "Zip Code" },
    { name: "city", label: "City" },
    { name: "state", label: "State" },
    { name: "country", label: "Country" },
  ];

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          label="Reference Client"
          name="referenceClientId"
          value={model.referenceClientId}
          error={errors.referenceClientId}
          onChange={(e) =>
            setField("referenceClientId", e.target.value ? Number(e.target.value) : "")
          }
        >
          <option value="">None</option>
          {clients
            .filter((client) => client.id !== editing?.id)
            .map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
        </SelectField>

        {fields.map(({ name, label, type }) => (
          <Field
            key={name}
            label={label}
            name={name}
            type={type}
            value={String(model[name] ?? "")}
            error={errors[name as string]}
            onChange={(e) =>
              setField(name, e.target.value as ClientFormModel[typeof name])
            }
          />
        ))}
      </div>

      {submitError && <ErrorState message={submitError} />}
      <div className="flex justify-end gap-3">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : editing ? "Save Changes" : "Create Client"}
        </Button>
      </div>
    </form>
  );
}
