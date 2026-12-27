import type {
  ICategoryCreateDto,
  ICategoryEntity,
  ICategoryUpdateDto,
  Nullable,
} from "invoice-system-common";
import type { FieldErrors } from "../../hooks/useFormModel";

export class CategoryFormModel {
  id?: number;
  name = "";
  description = "";

  static fromEntity(entity?: Nullable<ICategoryEntity>): CategoryFormModel {
    const model = new CategoryFormModel();
    if (!entity) return model;
    model.id = entity.id;
    model.name = entity.name ?? "";
    model.description = entity.description ?? "";
    return model;
  }

  validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!this.name.trim()) errors.name = "Name is required.";
    else if (this.name.length > 256) errors.name = "Name must be 256 characters or fewer.";
    if (this.description.length > 512)
      errors.description = "Description must be 512 characters or fewer.";
    return errors;
  }

  toCreateDto(): ICategoryCreateDto {
    return {
      name: this.name.trim(),
      description: this.description.trim() || undefined,
    };
  }

  toUpdateDto(): ICategoryUpdateDto {
    return this.toCreateDto();
  }
}
