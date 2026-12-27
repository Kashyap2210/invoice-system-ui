import { BaseStore } from "entity-storekit";
import type { RateModel } from "invoice-system-common";

export class RateStore extends BaseStore<RateModel, "id"> {
  constructor() {
    super("id");
  }

  printStore(): void {
    console.log("rateStore", this.data);
  }
}
