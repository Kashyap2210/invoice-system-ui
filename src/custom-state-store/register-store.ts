import { EntityList } from "invoice-system-common";
import { ClientStore } from "../states/client.store";
import { CategoryStore } from "../stores/category.store";
import { InventoryStore } from "../stores/inventory.store";
import { RateStore } from "../stores/rate.store";
import { UserStore } from "../stores/user.store";
import { appRootStore } from "./app-root-store";

export function registerAllStores() {
  appRootStore.register(EntityList.INVENTORY, new InventoryStore());
  appRootStore.register(EntityList.CATEGORY, new CategoryStore());
  appRootStore.register(EntityList.RATE, new RateStore());
  appRootStore.register(EntityList.CLIENT, new ClientStore());
  appRootStore.register(EntityList.USER, new UserStore());
}
