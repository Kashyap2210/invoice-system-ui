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
