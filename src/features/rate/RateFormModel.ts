import {
  CurrencyEnum,
  type IRateCreateDto,
  type IRateEntity,
  type IRateUpdateDto,
  type Nullable,
} from "invoice-system-common";
import type { FieldErrors } from "../../hooks/useFormModel";

export class RateFormModel {
  id?: number;
  currency: CurrencyEnum | "" = "";
  inventoryId: number | "" = "";
  rate: number | "" = "";
  startDate = "";
  endDate = "";

  static fromEntity(entity?: Nullable<IRateEntity>): RateFormModel {
    const model = new RateFormModel();
    if (!entity) return model;
    model.id = entity.id;
    model.currency = entity.currency;
    model.inventoryId = entity.inventoryId;
    model.rate = entity.rate;
    model.startDate = entity.startDate ?? "";
    model.endDate = entity.endDate ?? "";
    return model;
  }

  validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!Object.values(CurrencyEnum).includes(this.currency as CurrencyEnum))
      errors.currency = "Select a valid currency.";
    if (this.inventoryId === "" || Number(this.inventoryId) <= 0)
      errors.inventoryId = "Inventory is required.";
    if (this.rate === "" || Number(this.rate) <= 0)
      errors.rate = "Rate must be greater than zero.";
    if (!/^\d{8}$/.test(this.startDate))
      errors.startDate = "Start date must be in YYYYMMDD format.";
    if (!/^\d{8}$/.test(this.endDate))
      errors.endDate = "End date must be in YYYYMMDD format.";
    if (
      !errors.startDate &&
      !errors.endDate &&
      this.endDate < this.startDate
    ) {
      errors.endDate = "End date must be on or after the start date.";
    }
    return errors;
  }

  toCreateDto(): Omit<IRateCreateDto, "organizationId"> {
    return {
      currency: this.currency as CurrencyEnum,
      inventoryId: Number(this.inventoryId),
      rate: Number(this.rate),
      startDate: this.startDate,
      endDate: this.endDate,
    };
  }

  toUpdateDto(): Omit<IRateUpdateDto, "organizationId"> {
    return this.toCreateDto();
  }
}
