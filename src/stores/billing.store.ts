import { BaseStore } from "entity-storekit";
import type { IBillingResponse } from "invoice-system-common";

export class BillingStore extends BaseStore<
  IBillingResponse,
  "billingEntity.id"
> {
  constructor() {
    super("billingEntity.id");
  }

  printStore(): void {
    console.log("billingStore", this.data);
  }
}
