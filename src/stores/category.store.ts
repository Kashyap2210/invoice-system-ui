import { EntityList, type EntityType } from "invoice-system-common";
import { BaseStore } from "../custom-state-store/base-store";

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
