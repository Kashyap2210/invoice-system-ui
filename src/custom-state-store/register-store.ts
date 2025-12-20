import { EntityList } from "invoice-system-common";
import { BillingStore } from "../stores/billing.store";
import { CategoryStore } from "../stores/category.store";
import { ClientStore } from "../stores/client.store";
import { InventoryStore } from "../stores/inventory.store";
import { RateStore } from "../stores/rate.store";
import { UserStore } from "../stores/user.store";
import { appRootStore } from "./app-root-store";

export function registerAllStores(): void {
  appRootStore.register(EntityList.INVENTORY, new InventoryStore());
  appRootStore.register(EntityList.CATEGORY, new CategoryStore());
  appRootStore.register(EntityList.RATE, new RateStore());
  appRootStore.register(EntityList.CLIENT, new ClientStore());
  appRootStore.register(EntityList.USER, new UserStore());
  appRootStore.register(EntityList.BILLING, new BillingStore());
}
