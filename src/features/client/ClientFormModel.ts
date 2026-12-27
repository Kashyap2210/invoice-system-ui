import type {
  IClientCreateDto,
  IClientEntity,
  IClientUpdateDto,
  Nullable,
} from "invoice-system-common";
import type { FieldErrors } from "../../hooks/useFormModel";

type CreateClientDto = Omit<IClientCreateDto, "organizationId">;
type UpdateClientDto = Omit<IClientUpdateDto, "organizationId">;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class ClientFormModel {
  id?: number;
  name = "";
  referenceClientId: number | "" = "";
  primaryContactName = "";
  primaryContactNumber = "";
  primaryContactEmail = "";
  address = "";
  zipCode = "";
  city = "";
  state = "";
  country = "";

  static fromEntity(entity?: Nullable<IClientEntity>): ClientFormModel {
    const model = new ClientFormModel();
    if (!entity) return model;
    model.id = entity.id;
    model.name = entity.name ?? "";
    model.referenceClientId = entity.referenceClientId ?? "";
    model.primaryContactName = entity.primaryContactName ?? "";
    model.primaryContactNumber = entity.primaryContactNumber ?? "";
    model.primaryContactEmail = entity.primaryContactEmail ?? "";
    model.address = entity.address ?? "";
    model.zipCode = entity.zipCode ?? "";
    model.city = entity.city ?? "";
    model.state = entity.state ?? "";
    model.country = entity.country ?? "";
    return model;
  }

  validate(): FieldErrors {
    const errors: FieldErrors = {};
    const required: [keyof ClientFormModel, string, number][] = [
      ["name", "Name", 512],
      ["primaryContactName", "Primary contact name", 256],
      ["primaryContactNumber", "Primary contact number", 64],
      ["primaryContactEmail", "Primary contact email", 128],
      ["address", "Address", 512],
      ["zipCode", "Zip code", 64],
      ["city", "City", 128],
      ["state", "State", 128],
      ["country", "Country", 128],
    ];

    for (const [field, label, maxLength] of required) {
      const value = String(this[field] ?? "").trim();
      if (!value) errors[field as string] = `${label} is required.`;
      else if (value.length > maxLength)
        errors[field as string] = `${label} must be ${maxLength} characters or fewer.`;
    }

    if (
      this.primaryContactEmail.trim() &&
      !EMAIL_PATTERN.test(this.primaryContactEmail.trim())
    ) {
      errors.primaryContactEmail = "Enter a valid email address.";
    }
    if (this.referenceClientId !== "" && Number(this.referenceClientId) <= 0) {
      errors.referenceClientId = "Reference client ID must be positive.";
    }
    return errors;
  }

  toCreateDto(): CreateClientDto {
    return {
      name: this.name.trim(),
      referenceClientId:
        this.referenceClientId === "" ? undefined : Number(this.referenceClientId),
      primaryContactName: this.primaryContactName.trim(),
      primaryContactNumber: this.primaryContactNumber.trim(),
      primaryContactEmail: this.primaryContactEmail.trim(),
      address: this.address.trim(),
      zipCode: this.zipCode.trim(),
      city: this.city.trim(),
      state: this.state.trim(),
      country: this.country.trim(),
    };
  }

  toUpdateDto(): UpdateClientDto {
    return this.toCreateDto();
  }
}
