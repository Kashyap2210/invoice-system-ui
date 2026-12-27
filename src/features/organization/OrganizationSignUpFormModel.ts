import type {
  IOrganizationCreateDto,
  IOrganizationEntity,
} from "invoice-system-common";
import type { FieldErrors } from "../../hooks/useFormModel";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class OrganizationSignUpFormModel {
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
  accountNumber = "";
  ifscCode = "";
  gstNumber = "";
  tempPassword = "";

  static fromEntity(
    entity?: Partial<IOrganizationEntity> | null,
  ): OrganizationSignUpFormModel {
    const model = new OrganizationSignUpFormModel();
    if (!entity) return model;
    Object.assign(model, {
      name: entity.name ?? "",
      responsiblePersonName: entity.responsiblePersonName ?? "",
      primaryContactNo: entity.primaryContactNo ?? "",
      secondaryContactNo: entity.secondaryContactNo ?? "",
      email: entity.email ?? "",
      address: entity.address ?? "",
      city: entity.city ?? "",
      zipcode: entity.zipcode ?? "",
      state: entity.state ?? "",
      country: entity.country ?? "",
      accountNumber: entity.accountNumber ?? "",
      ifscCode: entity.ifscCode ?? "",
      gstNumber: entity.gstNumber ?? "",
      tempPassword: "",
    });
    return model;
  }

  validate(): FieldErrors {
    const errors: FieldErrors = {};
    const required: [keyof OrganizationSignUpFormModel, string, number][] = [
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
      const value = String(this[field] ?? "").trim();
      if (!value) errors[field as string] = `${label} is required.`;
      else if (value.length > maxLength)
        errors[field as string] = `${label} must be ${maxLength} characters or fewer.`;
    }

    if (this.email.trim() && !EMAIL_PATTERN.test(this.email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (this.gstNumber.length > 512) {
      errors.gstNumber = "GST number must be 512 characters or fewer.";
    }
    return errors;
  }

  toCreateDto(): IOrganizationCreateDto {
    return {
      name: this.name.trim(),
      responsiblePersonName: this.responsiblePersonName.trim(),
      primaryContactNo: this.primaryContactNo.trim(),
      secondaryContactNo: this.secondaryContactNo.trim(),
      email: this.email.trim(),
      address: this.address.trim(),
      city: this.city.trim(),
      zipcode: this.zipcode.trim(),
      state: this.state.trim(),
      country: this.country.trim(),
      accountNumber: this.accountNumber.trim(),
      ifscCode: this.ifscCode.trim(),
      gstNumber: this.gstNumber.trim() || undefined,
      tempPassword: this.tempPassword || undefined,
    };
  }
}
