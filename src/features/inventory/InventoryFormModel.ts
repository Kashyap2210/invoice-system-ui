import type {
  IInventoryCreateDto,
  IInventoryEntity,
  IInventoryUpdateDto,
  Nullable,
} from "invoice-system-common";
import type { FieldErrors } from "../../hooks/useFormModel";

export class InventoryFormModel {
  id?: number;
  name = "";
  description = "";
  categoryId: number | "" = "";

  static fromEntity(entity?: Nullable<IInventoryEntity>): InventoryFormModel {
    const model = new InventoryFormModel();
    if (!entity) return model;
    model.id = entity.id;
    model.name = entity.name ?? "";
    model.description = entity.description ?? "";
    model.categoryId = entity.categoryId ?? "";
    return model;
  }

  validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!this.name.trim()) errors.name = "Name is required.";
    else if (this.name.length > 256) errors.name = "Name must be 256 characters or fewer.";
    if (!this.description.trim()) errors.description = "Description is required.";
    else if (this.description.length > 512)
      errors.description = "Description must be 512 characters or fewer.";
    if (this.categoryId === "" || Number(this.categoryId) <= 0)
      errors.categoryId = "Category is required.";
    return errors;
  }

  toCreateDto(): Omit<IInventoryCreateDto, "organizationId"> {
    return {
      name: this.name.trim(),
      description: this.description.trim(),
      categoryId: Number(this.categoryId),
    };
  }

  toUpdateDto(): Omit<IInventoryUpdateDto, "organizationId"> {
    return this.toCreateDto();
  }
}
