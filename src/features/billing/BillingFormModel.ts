import {
  BillingActionEnum,
  BillingLineItemsActionEnum,
  BillingRateTenureEnum,
  DateUtils,
  getDecimalNoUptoNPlaces,
  type BillingModel,
  type IBillingCreateDtoV2,
  type IBillingUpdateDto,
  type Nullable,
} from "invoice-system-common";
import type { FieldErrors } from "../../hooks/useFormModel";
import { BillingLineItemFormModel } from "./BillingLineItemFormModel";

type CreateBillingDto = Omit<IBillingCreateDtoV2, "organizationId">;

/** Form model for creating and updating billings, including line-item totals. */
export class BillingFormModel {
  id?: number;
  startDate = "";
  endDate = "";
  clientId = 0;
  referenceClientId: number | "" = "";
  billingRateTenure: BillingRateTenureEnum = BillingRateTenureEnum.MONTHLY;
  invoiceNo = "";
  invoiceUrl: Nullable<string> = "";
  discount = 0;
  totalAmount = 0;
  lineItems: BillingLineItemFormModel[] = [];
  accountNumber = "";
  ifscCode = "";
  gstNumber = "";

  static fromEntity(billing?: Nullable<BillingModel>): BillingFormModel {
    const model = new BillingFormModel();
    if (!billing) return model;
    model.id = billing.id;
    model.startDate = billing.startDate ?? "";
    model.endDate = billing.endDate ?? "";
    model.clientId = billing.clientId;
    model.referenceClientId =
      billing.referenceClientId && billing.referenceClientId > 0
        ? billing.referenceClientId
        : "";
    model.billingRateTenure = billing.billingRateTenure;
    model.invoiceNo = billing.invoiceNo ?? "";
    model.invoiceUrl = billing.invoiceUrl ?? "";
    model.discount = Number(billing.discount ?? 0);
    model.totalAmount = Number(billing.totalAmount ?? 0);
    model.accountNumber = billing.accountNumber ?? "";
    model.ifscCode = billing.ifscCode ?? "";
    model.gstNumber = billing.gstNumber ?? "";
    model.lineItems = (billing.billingLineItems ?? []).map((item) =>
      BillingLineItemFormModel.fromDto({
        ...item,
        action: BillingLineItemsActionEnum.UNCHANGE,
      }),
    );
    return model;
  }

  validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (this.clientId <= 0) errors.clientId = "Select a client.";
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
    if (this.discount < 0 || this.discount > 100) {
      errors.discount = "Discount must be between 0 and 100.";
    }
    if (this.lineItems.length === 0) {
      errors.lineItems = "Add at least one line item.";
    }
    this.lineItems.forEach((item, index) => {
      const itemErrors = item.validate();
      for (const [field, message] of Object.entries(itemErrors)) {
        errors[`lineItems.${index}.${field}`] = message;
      }
    });
    return errors;
  }

  recalculateTotals(): void {
    for (const item of this.lineItems) {
      item.recalculate(this.billingRateTenure);
    }
    const total = this.lineItems
      .filter((item) => item.action !== BillingLineItemsActionEnum.DELETE)
      .reduce((sum, item) => sum + Number(item.totalAmount || 0), 0);
    this.totalAmount = getDecimalNoUptoNPlaces(total);
  }

  calculateNetAmount(): number {
    if (!this.discount) return this.totalAmount;
    return getDecimalNoUptoNPlaces(
      this.totalAmount - (this.totalAmount * this.discount) / 100,
    );
  }

  toCreateDto(): CreateBillingDto {
    const du = new DateUtils();
    this.recalculateTotals();
    return {
      startDate: du.formatDateYYYYMMDD(this.startDate),
      endDate: du.formatDateYYYYMMDD(this.endDate),
      clientId: this.clientId,
      ...(this.referenceClientId !== "" && this.referenceClientId > 0
        ? { referenceClientId: this.referenceClientId }
        : {}),
      billingRateTenure: this.billingRateTenure,
      invoiceNo: this.invoiceNo,
      invoiceUrl: this.invoiceUrl,
      discount: this.discount,
      totalAmount: this.totalAmount,
      lineItems: this.lineItems.map((item) => {
        item.startDate = du.formatDateYYYYMMDD(item.startDate || this.startDate);
        item.endDate = du.formatDateYYYYMMDD(item.endDate || this.endDate);
        item.recalculate(this.billingRateTenure);
        return item.toCreateDto();
      }),
    };
  }

  toUpdateDto(): IBillingUpdateDto {
    const du = new DateUtils();
    this.startDate = du.formatDateYYYYMMDD(this.startDate);
    this.endDate = du.formatDateYYYYMMDD(this.endDate);
    this.recalculateTotals();
    return {
      startDate: this.startDate,
      endDate: this.endDate,
      clientId: this.clientId,
      invoiceNo: this.invoiceNo,
      billingRateTenure: this.billingRateTenure,
      discount: this.discount,
      totalAmount: this.totalAmount,
      action: BillingActionEnum.EDIT,
      accountNumber: this.accountNumber,
      ifscCode: this.ifscCode,
      gstNumber: this.gstNumber,
      lineItems: this.lineItems.map((item) => {
        item.startDate = du.formatDateYYYYMMDD(item.startDate || this.startDate);
        item.endDate = du.formatDateYYYYMMDD(item.endDate || this.endDate);
        item.recalculate(this.billingRateTenure);
        return item.toUpdateDto();
      }),
    };
  }
}
