import { BaseStore } from "entity-storekit";
import { EntityList, type EntityType } from "invoice-system-common";

export class InventoryStore extends BaseStore<
  EntityType<EntityList.INVENTORY>,
  "id"
> {
  constructor() {
    super("id");
  }

  printStore(): void {
    console.log("inventoryStore", this.data);
  }
}

// 👇 Module augmentation adds this type to RootStoreRegistry
declare module "../custom-state-store/root-store" {
  interface RootStoreRegistry {
    [EntityList.INVENTORY]: InventoryStore;
  }
}
