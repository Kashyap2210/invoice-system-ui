import { BaseStore } from "entity-storekit";
import { EntityList, type EntityType } from "invoice-system-common";

export class ClientStore extends BaseStore<
  EntityType<EntityList.CLIENT>,
  "id"
> {
  constructor() {
    super("id");
  }

  printStore(): void {
    console.log("clientStore", this.data);
  }
}

// 👇 Module augmentation adds this type to RootStoreRegistry
declare module "../custom-state-store/root-store" {
  interface RootStoreRegistry {
    [EntityList.CLIENT]: ClientStore;
  }
}
