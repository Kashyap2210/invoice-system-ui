import {
  UserRolesEnum,
  type IUserCreateDto,
  type IUserEntity,
  type IUserUpdateDto,
  type Nullable,
} from "invoice-system-common";
import type { FieldErrors } from "../../hooks/useFormModel";

type CreateUserDto = Omit<IUserCreateDto, "organizationId">;
type UpdateUserDto = Omit<IUserUpdateDto, "organizationId">;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class UserFormModel {
  id?: number;
  name = "";
  username = "";
  password = "";
  contactNo = "";
  emailId = "";
  emergencyContactName = "";
  emergencyContactNo = "";
  emergencyContactEmail = "";
  emergencyContactRelation = "";
  address = "";
  city = "";
  state = "";
  country = "";
  zipCode = "";
  aadharNo = "";
  panNo = "";
  role: UserRolesEnum = UserRolesEnum.OWNER;
  isResponsiblePerson = false;
  aadharFile: Nullable<File> = null;
  panFile: Nullable<File> = null;

  static fromEntity(entity?: Nullable<IUserEntity>): UserFormModel {
    const model = new UserFormModel();
    if (!entity) return model;
    model.id = entity.id;
    model.name = entity.name ?? "";
    model.username = entity.username ?? "";
    model.password = "";
    model.contactNo = entity.contactNo ?? "";
    model.emailId = entity.emailId ?? "";
    model.emergencyContactName = entity.emergencyContactName ?? "";
    model.emergencyContactNo = entity.emergencyContactNo ?? "";
    model.emergencyContactEmail = entity.emergencyContactEmail ?? "";
    model.emergencyContactRelation = entity.emergencyContactRelation ?? "";
    model.address = entity.address ?? "";
    model.city = entity.city ?? "";
    model.state = entity.state ?? "";
    model.country = entity.country ?? "";
    model.zipCode = entity.zipCode ?? "";
    model.aadharNo = entity.aadharNo ?? "";
    model.panNo = entity.panNo ?? "";
    model.role = entity.role;
    model.isResponsiblePerson = entity.isResponsiblePerson ?? false;
    return model;
  }

  validate(): FieldErrors {
    const errors: FieldErrors = {};
    const required: [keyof UserFormModel, string, number][] = [
      ["name", "Name", 256],
      ["username", "Username", 256],
      ["contactNo", "Contact number", 64],
      ["emailId", "Email ID", 128],
      ["emergencyContactName", "Emergency contact name", 256],
      ["emergencyContactNo", "Emergency contact number", 64],
      ["emergencyContactEmail", "Emergency contact email", 128],
      ["emergencyContactRelation", "Emergency contact relation", 128],
      ["address", "Address", 512],
      ["city", "City", 128],
      ["state", "State", 128],
      ["country", "Country", 128],
      ["zipCode", "Zip code", 64],
      ["aadharNo", "Aadhar number", 32],
      ["panNo", "PAN number", 16],
    ];

    for (const [field, label, maxLength] of required) {
      const value = String(this[field] ?? "").trim();
      if (!value) errors[field as string] = `${label} is required.`;
      else if (value.length > maxLength)
        errors[field as string] = `${label} must be ${maxLength} characters or fewer.`;
    }

    if (this.id === undefined && !this.password) {
      errors.password = "Password is required.";
    }

    for (const [field, label] of [
      ["emailId", "Email ID"],
      ["emergencyContactEmail", "Emergency contact email"],
    ] as const) {
      if (this[field].trim() && !EMAIL_PATTERN.test(this[field].trim())) {
        errors[field] = `Enter a valid ${label.toLowerCase()}.`;
      }
    }

    if (!Object.values(UserRolesEnum).includes(this.role)) {
      errors.role = "Select a valid role.";
    }
    return errors;
  }

  toCreateDto(): CreateUserDto {
    return {
      name: this.name.trim(),
      username: this.username.trim(),
      password: this.password,
      contactNo: this.contactNo.trim(),
      emailId: this.emailId.trim(),
      emergencyContactName: this.emergencyContactName.trim(),
      emergencyContactNo: this.emergencyContactNo.trim(),
      emergencyContactEmail: this.emergencyContactEmail.trim(),
      emergencyContactRelation: this.emergencyContactRelation.trim(),
      address: this.address.trim(),
      city: this.city.trim(),
      state: this.state.trim(),
      country: this.country.trim(),
      zipCode: this.zipCode.trim(),
      aadharNo: this.aadharNo.trim(),
      panNo: this.panNo.trim(),
      isResponsiblePerson:
        this.role === UserRolesEnum.OWNER ? true : this.isResponsiblePerson,
      role: this.role,
    };
  }

  toUpdateDto(): UpdateUserDto {
    const dto = this.toCreateDto();
    delete (dto as Partial<CreateUserDto>).password;
    return dto;
  }

  /** Builds multipart payload expected by POST/PATCH /user. */
  toFormData(organizationId: number, isEdit = false): FormData {
    const data = new FormData();
    const dto = isEdit ? this.toUpdateDto() : this.toCreateDto();
    Object.entries(dto).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        data.append(key, String(value));
      }
    });
    data.append("organizationId", String(organizationId));
    if (this.aadharFile) data.append("aadharFile", this.aadharFile);
    if (this.panFile) data.append("panFile", this.panFile);
    return data;
  }
}
