import type {
  IOrganizationEntity,
  Nullable,
} from "invoice-system-common";
import type { FieldErrors } from "../../hooks/useFormModel";
import { normalizeAddress } from "../../utils/profile";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EDITABLE_ORGANIZATION_FIELDS = [
  "name",
  "responsiblePersonName",
  "primaryContactNo",
  "secondaryContactNo",
  "email",
  "address",
  "city",
  "zipcode",
  "state",
  "country",
  "gstNumber",
  "accountNumber",
  "ifscCode",
] as const;

export type EditableOrganizationField =
  (typeof EDITABLE_ORGANIZATION_FIELDS)[number];

export class ProfileFormModel {
  id?: number;
  name = "";
  responsiblePersonName = "";
  primaryContactNo = "";
  secondaryContactNo = "";
  email = "";
  address = "";
  city = "";
  zipcode = "";
  state = "";
  country = "";
  gstNumber = "";
  accountNumber = "";
  ifscCode = "";

  static fromEntity(
    entity?: Nullable<IOrganizationEntity>,
  ): ProfileFormModel {
    const model = new ProfileFormModel();
    if (!entity) return model;
    model.id = entity.id;
    model.name = entity.name ?? "";
    model.responsiblePersonName = entity.responsiblePersonName ?? "";
    model.primaryContactNo = entity.primaryContactNo ?? "";
    model.secondaryContactNo = entity.secondaryContactNo ?? "";
    model.email = entity.email ?? "";
    model.address = normalizeAddress(entity.address);
    model.city = entity.city ?? "";
    model.zipcode = entity.zipcode ?? "";
    model.state = entity.state ?? "";
    model.country = entity.country ?? "";
    model.gstNumber = entity.gstNumber ?? "";
    model.accountNumber = entity.accountNumber ?? "";
    model.ifscCode = entity.ifscCode ?? "";
    return model;
  }

  validate(): FieldErrors {
    const errors: FieldErrors = {};
    const required: [EditableOrganizationField, string, number][] = [
      ["name", "Name", 512],
      ["responsiblePersonName", "Responsible person name", 512],
      ["primaryContactNo", "Primary contact number", 64],
      ["secondaryContactNo", "Secondary contact number", 64],
      ["email", "Email", 128],
      ["address", "Address", 512],
      ["city", "City", 128],
      ["zipcode", "Zipcode", 64],
      ["state", "State", 128],
      ["country", "Country", 128],
      ["accountNumber", "Account number", 512],
      ["ifscCode", "IFSC code", 512],
    ];

    for (const [field, label, maxLength] of required) {
      const value = this[field].trim();
      if (!value) errors[field] = `${label} is required.`;
      else if (value.length > maxLength)
        errors[field] = `${label} must be ${maxLength} characters or fewer.`;
    }

    if (this.email.trim() && !EMAIL_PATTERN.test(this.email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (this.gstNumber.length > 512) {
      errors.gstNumber = "GST number must be 512 characters or fewer.";
    }
    return errors;
  }

  toUpdateDto(): Partial<IOrganizationEntity> {
    return Object.fromEntries(
      EDITABLE_ORGANIZATION_FIELDS.map((field) => [field, this[field].trim()]),
    );
  }
}
