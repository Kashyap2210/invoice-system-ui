import { BaseStore } from "entity-storekit";
import type { BillingModel } from "invoice-system-common";

export class BillingStore extends BaseStore<BillingModel, "id"> {
  constructor() {
    super("id");
  }

  printStore(): void {
    console.log("billingStore", this.data);
  }
}
