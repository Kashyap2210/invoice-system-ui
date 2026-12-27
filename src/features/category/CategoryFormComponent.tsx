import type { EntityFilterDataHelper, ICategoryEntity } from "invoice-system-common";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../../auth/auth-context";
import { Button } from "../../components/common/Button";
import { Field } from "../../components/common/Field";
import { ErrorState } from "../../components/common/States";
import { useFormModel } from "../../hooks/useFormModel";
import { ToasterMessage } from "../../utils/toaster-messages";
import { CategoryFormModel } from "./CategoryFormModel";
import { CategoryService } from "./CategoryService";

export interface CategoryFormComponentProps {
  entityFilterDataHelper: EntityFilterDataHelper;
  editing?: ICategoryEntity | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export default function CategoryFormComponent({
  entityFilterDataHelper,
  editing = null,
  onSuccess,
  onCancel,
}: CategoryFormComponentProps) {
  const { isAuthenticated } = useAuth();
  const [initialModel] = useState(() => CategoryFormModel.fromEntity(editing));

  const { model, setField, errors, submitting, submitError, submit, reset } =
    useFormModel(initialModel, async (formModel) => {
      if (editing) {
        await CategoryService.update(editing.id, formModel.toUpdateDto(), entityFilterDataHelper);
        toast.success(ToasterMessage.CATEGORY_UPDATED);
      } else {
        await CategoryService.create(formModel.toCreateDto(), entityFilterDataHelper);
        toast.success(ToasterMessage.CATEGORY_CREATED);
      }
      reset();
      onSuccess();
    });

  useEffect(() => {
    reset(CategoryFormModel.fromEntity(editing));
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
        <Button type="submit" disabled={!isAuthenticated || submitting}>
          {submitting ? "Saving..." : editing ? "Save Changes" : "Create Category"}
        </Button>
      </div>
    </form>
  );
}
