import { BaseStore } from "entity-storekit";
import type { ClientModel } from "invoice-system-common";

export class ClientStore extends BaseStore<ClientModel, "id"> {
  constructor() {
    super("id");
  }

  printStore(): void {
    console.log("clientStore", this.data);
  }
}
