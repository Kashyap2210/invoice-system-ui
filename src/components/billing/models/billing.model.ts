import {
  BillingRateTenureEnum,
  DateUtils,
  getDecimalNoUptoNPlaces,
  type IBillingCreateDtoV2,
  type Nullable,
} from "invoice-system-common";
import { BillingLineItemCreateModel } from "./billing-line-item-model";

export class BillingCreateModel implements IBillingCreateDtoV2 {
  startDate: string;
  endDate: string;
  clientId: number;
  organizationId: number;
  referenceClientId: number;

  billingRateTenure: BillingRateTenureEnum;
  invoiceNo: string;
  invoiceUrl: Nullable<string>;

  discount: number;
  totalAmount: number;

  lineItems: BillingLineItemCreateModel[];

  constructor(dto: IBillingCreateDtoV2) {
    this.startDate = new DateUtils().formatDateYYYYMMDD(dto.startDate);
    this.endDate = new DateUtils().formatDateYYYYMMDD(dto.endDate);
    this.clientId = dto.clientId;
    this.organizationId = dto.organizationId;
    this.referenceClientId = dto.referenceClientId;

    this.billingRateTenure = dto.billingRateTenure;
    this.invoiceNo = dto.invoiceNo;
    this.invoiceUrl = dto.invoiceUrl;

    this.discount = dto.discount ?? 0;
    this.totalAmount = dto.totalAmount ?? 0;

    this.lineItems = dto.lineItems.map(
      (li) => new BillingLineItemCreateModel(li),
    );
  }

  calculateBillingTotalAmount(): void {
    let total = 0;

    for (const item of this.lineItems) {
      item.calculateTenureValue(this.billingRateTenure);
      total += item.calculateTotalAmount(this.billingRateTenure);
    }

    this.totalAmount = getDecimalNoUptoNPlaces(total);
  }

  calculateNetAmount(): number {
    if (!this.discount) return this.totalAmount;

    return getDecimalNoUptoNPlaces(
      this.totalAmount - (this.totalAmount * this.discount) / 100,
    );
  }

  toCreateDto(): IBillingCreateDtoV2 {
    return {
      startDate: this.startDate,
      endDate: this.endDate,
      clientId: this.clientId,
      organizationId: this.organizationId,
      referenceClientId: this.referenceClientId,
      billingRateTenure: this.billingRateTenure,
      invoiceNo: this.invoiceNo,
      invoiceUrl: this.invoiceUrl,
      discount: this.discount,
      totalAmount: this.totalAmount,
      lineItems: this.lineItems.map((li) => li.toCreateDto()),
    };
  }

  getBillingStartDate(): string {
    return this.startDate;
  }

  getBillingEndDate(): string {
    return this.endDate;
  }

  getNetBillingAmountAfterDiscount(): number {
    return getDecimalNoUptoNPlaces(
      this.totalAmount - (this.totalAmount * this.discount) / 100,
    );
  }
}
