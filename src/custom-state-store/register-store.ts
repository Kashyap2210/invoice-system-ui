import { EntityList } from "invoice-system-common";
import { appRootStore } from "./app-root-store";
import { InventoryStore } from "../states/inventory.store";

export function registerAllStores() {
  appRootStore.register(EntityList.INVENTORY, new InventoryStore());
}
