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
