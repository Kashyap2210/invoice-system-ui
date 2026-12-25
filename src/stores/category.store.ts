import { BaseStore } from "entity-storekit";
import type { CategoryModel } from "invoice-system-common";

export class CategoryStore extends BaseStore<CategoryModel, "id"> {
  constructor() {
    super("id");
  }

  printStore(): void {
    console.log("categoryStore", this.data);
  }
}
