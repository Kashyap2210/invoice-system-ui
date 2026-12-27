import {
  BillingLineItemsActionEnum,
  BillingRateTenureEnum,
  DateUtils,
  getDecimalNoUptoNPlaces,
  type IBillingLineItemCreateDto,
  type IBillingLineItemUpdateDto,
  type Nullable,
} from "invoice-system-common";
import type { FieldErrors } from "../../hooks/useFormModel";

/** Form model for a billing line item; preserves calculation rules from the legacy model. */
export class BillingLineItemFormModel implements IBillingLineItemCreateDto {
  id?: number;
  billId = 0;
  inventoryId = 0;
  rateId?: Nullable<number> = null;
  rateAmount = 0;
  quantity = 1;
  tenureValue = 1;
  normalizedTenureInDays = 1;
  startDate = "";
  endDate = "";
  totalAmount = 0;
  description = "";
  action?: BillingLineItemsActionEnum;

  static fromDto(
    dto: Partial<IBillingLineItemCreateDto | IBillingLineItemUpdateDto>,
  ): BillingLineItemFormModel {
    const model = new BillingLineItemFormModel();
    Object.assign(model, dto);
    model.rateAmount = Number(dto.rateAmount ?? 0);
    model.quantity = Number(dto.quantity ?? 1);
    model.tenureValue = Number(dto.tenureValue ?? 1);
    model.normalizedTenureInDays = Number(dto.normalizedTenureInDays ?? 1);
    model.totalAmount = Number(dto.totalAmount ?? 0);
    model.billId = Number(dto.billId ?? 0);
    model.inventoryId = Number(dto.inventoryId ?? 0);
    if ("action" in dto) model.action = dto.action;
    return model;
  }

  validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (this.inventoryId <= 0) errors.inventoryId = "Select an inventory item.";
    if (this.quantity <= 0) errors.quantity = "Quantity must be greater than zero.";
    if (this.rateAmount < 0) errors.rateAmount = "Rate cannot be negative.";
    if (!this.startDate) errors.startDate = "Start date is required.";
    if (!this.endDate) errors.endDate = "End date is required.";
    if (
      this.startDate &&
      this.endDate &&
      new DateUtils().formatDateYYYYMMDD(this.endDate) <
        new DateUtils().formatDateYYYYMMDD(this.startDate)
    ) {
      errors.endDate = "End date must be on or after the start date.";
    }
    return errors;
  }

  private getDaysUsed(): number {
    const du = new DateUtils();
    const start = du.formatDateYYYYMMDD(this.startDate);
    const end = du.formatDateYYYYMMDD(this.endDate);
    if (!/^\d{8}$/.test(start) || !/^\d{8}$/.test(end)) return 0;
    return du.getDaysBetween(start, end);
  }

  recalculate(billingTenure: BillingRateTenureEnum): void {
    const daysUsed = this.getDaysUsed();

    if (billingTenure === BillingRateTenureEnum.HOURLY) {
      this.normalizedTenureInDays = this.tenureValue;
      this.totalAmount = getDecimalNoUptoNPlaces(
        this.rateAmount * this.tenureValue * this.quantity,
      );
      return;
    }

    if (billingTenure === BillingRateTenureEnum.DAILY) {
      this.tenureValue = daysUsed;
      this.normalizedTenureInDays = daysUsed;
      this.totalAmount = getDecimalNoUptoNPlaces(
        this.rateAmount * daysUsed * this.quantity,
      );
      return;
    }

    this.normalizedTenureInDays = daysUsed;
    const end = new DateUtils().formatDateYYYYMMDD(this.endDate);
    const daysInMonth = /^\d{8}$/.test(end)
      ? new DateUtils().getDaysInMonthFromYYYYMMDD(end)
      : 0;
    const ratePerDay = daysInMonth
      ? getDecimalNoUptoNPlaces(this.rateAmount / daysInMonth)
      : 0;
    this.totalAmount = getDecimalNoUptoNPlaces(
      ratePerDay * daysUsed * this.quantity,
    );
  }

  toCreateDto(): IBillingLineItemCreateDto {
    return {
      billId: this.billId,
      inventoryId: this.inventoryId,
      rateId: this.rateId,
      rateAmount: this.rateAmount,
      quantity: this.quantity,
      tenureValue: this.tenureValue,
      normalizedTenureInDays: this.normalizedTenureInDays,
      startDate: this.startDate,
      endDate: this.endDate,
      totalAmount: this.totalAmount,
      description: this.description,
    };
  }

  toUpdateDto(): IBillingLineItemUpdateDto {
    return {
      ...this.toCreateDto(),
      id: this.id,
      action: this.action ?? BillingLineItemsActionEnum.UNCHANGE,
    };
  }

  static calculatePerDayRateAmount(params: {
    rateAmount: number;
    billingRateTenure: BillingRateTenureEnum;
    endDate: string;
  }): number {
    const { rateAmount, billingRateTenure, endDate } = params;
    if (!rateAmount) return 0;
    switch (billingRateTenure) {
      case BillingRateTenureEnum.DAILY:
        return getDecimalNoUptoNPlaces(rateAmount);
      case BillingRateTenureEnum.MONTHLY: {
        const formatted = new DateUtils().formatDateYYYYMMDD(endDate);
        const daysInMonth = /^\d{8}$/.test(formatted)
          ? new DateUtils().getDaysInMonthFromYYYYMMDD(formatted)
          : 0;
        return daysInMonth
          ? getDecimalNoUptoNPlaces(rateAmount / daysInMonth)
          : 0;
      }
      case BillingRateTenureEnum.HOURLY:
        return 0;
    }
  }
}
