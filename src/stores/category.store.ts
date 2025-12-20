import { BaseStore } from "entity-storekit";
import { EntityList, type EntityType } from "invoice-system-common";

export class CategoryStore extends BaseStore<
  EntityType<EntityList.CATEGORY>,
  "id"
> {
  constructor() {
    super("id");
  }

  printStore(): void {
    console.log("categoryStore", this.data);
  }
}

// 👇 Module augmentation adds this type to RootStoreRegistry
declare module "../custom-state-store/root-store" {
  interface RootStoreRegistry {
    [EntityList.CATEGORY]: CategoryStore;
  }
}
