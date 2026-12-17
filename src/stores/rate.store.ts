import { BaseStore } from "entity-storekit";
import { EntityList, type EntityType } from "invoice-system-common";

export class RateStore extends BaseStore<EntityType<EntityList.RATE>, "id"> {
  constructor() {
    super("id");
  }

  printStore(): void {
    console.log("rateStore", this.data);
  }
}

// 👇 Module augmentation adds this type to RootStoreRegistry
declare module "../custom-state-store/root-store" {
  interface RootStoreRegistry {
    [EntityList.RATE]: RateStore;
  }
}
