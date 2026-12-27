import { BaseStore } from "entity-storekit";
import type { UserModel } from "invoice-system-common";

export class UserStore extends BaseStore<UserModel, "id"> {
  constructor() {
    super("id");
  }

  printStore(): void {
    console.log("userStore", this.data);
  }
}
