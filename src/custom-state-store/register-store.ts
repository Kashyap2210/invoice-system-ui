import { EntityList } from "invoice-system-common";
import { CategoryStore } from "../stores/category.store";
import { InventoryStore } from "../stores/inventory.store";
import { RateStore } from "../stores/rate.store";
import { appRootStore } from "./app-root-store";

export function registerAllStores() {
  appRootStore.register(EntityList.INVENTORY, new InventoryStore());
  appRootStore.register(EntityList.CATEGORY, new CategoryStore());
  appRootStore.register(EntityList.RATE, new RateStore());
}
