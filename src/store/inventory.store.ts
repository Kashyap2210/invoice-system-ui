import { BaseStore } from "entity-storekit";
import type { EntityList, EntityModelType } from "invoice-system-common";

export class InventoryStore extends BaseStore<
  EntityModelType<EntityList.INVENTORY>,
  "id"
> {
  constructor() {
    super("id");
  }

  printStore(): void {
    console.log("inventoryStore", this.data);
  }
}
