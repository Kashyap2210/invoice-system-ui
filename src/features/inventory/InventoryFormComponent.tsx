import {
  EntityList,
  type EntityFilterDataHelper,
  type IInventoryEntity,
  type Nullable,
} from "invoice-system-common";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "../../components/common/Button";
import { Field, SelectField } from "../../components/common/Field";
import { ErrorState } from "../../components/common/States";
import { ToasterMessage } from "../../utils/toaster-messages";
import { useFormModel } from "../../hooks/useFormModel";
import { InventoryFormModel } from "./InventoryFormModel";
import { InventoryService } from "./InventoryService";

export interface InventoryFormComponentProps {
  entityFilterDataHelper: EntityFilterDataHelper;
  editing?: Nullable<IInventoryEntity>;
  onSuccess: () => void;
  onCancel?: () => void;
}

export default function InventoryFormComponent({
  entityFilterDataHelper,
  editing = null,
  onSuccess,
  onCancel,
}: InventoryFormComponentProps) {
  const categories =
    entityFilterDataHelper.getEntityFromList(EntityList.CATEGORY);
  const [initialModel] = useState(() => InventoryFormModel.fromEntity(editing));

  const { model, setField, errors, submitting, submitError, submit, reset } =
    useFormModel(initialModel, async (formModel) => {
      if (editing) {
        await InventoryService.update(
          editing.id,
          formModel.toUpdateDto(),
          entityFilterDataHelper,
        );
        toast.success(ToasterMessage.INVENTORY_UPDATED);
      } else {
        await InventoryService.create(
          formModel.toCreateDto(),
          entityFilterDataHelper,
        );
        toast.success(ToasterMessage.INVENTORY_CREATED);
      }
      reset();
      onSuccess();
    });

  useEffect(() => {
    reset(InventoryFormModel.fromEntity(editing));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <Field
        label="Name"
        name="name"
        value={model.name}
        error={errors.name}
        onChange={(e) => setField("name", e.target.value)}
      />
      <SelectField
        label="Category"
        name="categoryId"
        value={model.categoryId}
        error={errors.categoryId}
        onChange={(e) =>
          setField("categoryId", e.target.value ? Number(e.target.value) : "")
        }
      >
        <option value="">Select a category</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </SelectField>
      <Field
        label="Description"
        name="description"
        value={model.description}
        error={errors.description}
        onChange={(e) => setField("description", e.target.value)}
      />
      {submitError && <ErrorState message={submitError} />}
      <div className="flex justify-end gap-3">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : editing ? "Save Changes" : "Create Inventory"}
        </Button>
      </div>
    </form>
  );
}
