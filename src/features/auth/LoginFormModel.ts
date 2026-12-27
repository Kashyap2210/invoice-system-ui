import type { ILoginDto } from "invoice-system-common";
import type { FieldErrors } from "../../hooks/useFormModel";

export class LoginFormModel implements ILoginDto {
  username = "";
  password = "";

  validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!this.username.trim()) errors.username = "Username is required.";
    if (!this.password) errors.password = "Password is required.";
    return errors;
  }

  toDto(): ILoginDto {
    return {
      username: this.username.trim(),
      password: this.password,
    };
  }
}
