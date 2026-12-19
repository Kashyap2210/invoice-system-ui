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
