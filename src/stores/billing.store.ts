import type { EntityList, EntityType } from "invoice-system-common";
import { BaseStore } from "../custom-state-store/base-store";

export class BillingStore extends BaseStore<
  EntityType<EntityList.BILLING>,
  "id"
> {
  constructor() {
    super("id");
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
