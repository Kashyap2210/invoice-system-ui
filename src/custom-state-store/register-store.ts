import { EntityList } from "invoice-system-common";
import { CategoryStore } from "../states/category.store";
import { InventoryStore } from "../states/inventory.store";
import { appRootStore } from "./app-root-store";

export function registerAllStores() {
  appRootStore.register(EntityList.INVENTORY, new InventoryStore());
  appRootStore.register(EntityList.CATEGORY, new CategoryStore());
}
