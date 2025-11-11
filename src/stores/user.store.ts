import type { EntityList, EntityType } from "invoice-system-common";
import { BaseStore } from "../custom-state-store/base-store";

export class UserStore extends BaseStore<EntityType<EntityList.USER>, "id"> {
  constructor() {
    super("id");
  }

  printStore(): void {
    console.log("userStore", this.data);
  }
}

declare module "../custom-state-store/root-store" {
  interface RootStoreRegistry {
    [EntityList.USER]: UserStore;
  }
}
