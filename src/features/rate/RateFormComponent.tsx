import {
  CurrencyEnum,
  EntityList,
  type EntityFilterDataHelper,
  type IRateEntity,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "../../components/common/Button";
import { Field, SelectField } from "../../components/common/Field";
import { ErrorState } from "../../components/common/States";
import { ToasterMessage } from "../../utils/toaster-messages";
import { useFormModel } from "../../hooks/useFormModel";
import { RateFormModel } from "./RateFormModel";
import { RateService } from "./RateService";

export interface RateFormComponentProps {
  entityFilterDataHelper: EntityFilterDataHelper;
  editing?: Nullable<IRateEntity>;
  onSuccess: () => void;
  onCancel?: () => void;
}

export default function RateFormComponent({
  entityFilterDataHelper,
  editing = null,
  onSuccess,
  onCancel,
}: RateFormComponentProps) {
  const inventories =
    entityFilterDataHelper.getEntityFromList(EntityList.INVENTORY);
  const [initialModel] = useState(() => RateFormModel.fromEntity(editing));

  const { model, setField, errors, submitting, submitError, submit, reset } =
    useFormModel(initialModel, async (formModel) => {
      if (editing) {
        await RateService.update(editing.id, formModel.toUpdateDto(), entityFilterDataHelper);
        toast.success(ToasterMessage.RATE_UPDATED);
      } else {
        await RateService.create(formModel.toCreateDto(), entityFilterDataHelper);
        toast.success(ToasterMessage.RATE_CREATED);
      }
      reset();
      onSuccess();
    });

  useEffect(() => {
    reset(RateFormModel.fromEntity(editing));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2" noValidate>
      <SelectField
        label="Currency"
        name="currency"
        value={model.currency}
        error={errors.currency}
        onChange={(e) => setField("currency", e.target.value as CurrencyEnum | "")}
      >
        <option value="">Select currency</option>
        {Object.values(CurrencyEnum).map((currency) => (
          <option key={currency} value={currency}>
            {currency}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Inventory"
        name="inventoryId"
        value={model.inventoryId}
        error={errors.inventoryId}
        onChange={(e) =>
          setField("inventoryId", e.target.value ? Number(e.target.value) : "")
        }
      >
        <option value="">Select inventory</option>
        {inventories.map((inventory) => (
          <option key={inventory.id} value={inventory.id}>
            {inventory.name}
          </option>
        ))}
      </SelectField>
      <Field
        label="Rate"
        name="rate"
        type="number"
        step="0.01"
        value={model.rate}
        error={errors.rate}
        onChange={(e) =>
          setField("rate", e.target.value ? Number(e.target.value) : "")
        }
      />
      <Field
        label="Start Date (YYYYMMDD)"
        name="startDate"
        value={model.startDate}
        error={errors.startDate}
        onChange={(e) => setField("startDate", e.target.value)}
      />
      <Field
        label="End Date (YYYYMMDD)"
        name="endDate"
        value={model.endDate}
        error={errors.endDate}
        onChange={(e) => setField("endDate", e.target.value)}
      />
      {submitError && <ErrorState message={submitError} />}
      <div className="flex justify-end gap-3 sm:col-span-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : editing ? "Save Changes" : "Create Rate"}
        </Button>
      </div>
    </form>
  );
}
