import type { EntityList, IBillingResponse } from "invoice-system-common";
import { BaseStore } from "../custom-state-store/base-store";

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

declare module "../custom-state-store/root-store" {
  interface RootStoreRegistry {
    [EntityList.BILLING]: BillingStore;
  }
}
