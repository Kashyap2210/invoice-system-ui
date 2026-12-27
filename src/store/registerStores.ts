import { EntityList } from "invoice-system-common";
import { BillingStore } from "./billing.store";
import { CategoryStore } from "./category.store";
import { ClientStore } from "./client.store";
import { InventoryStore } from "./inventory.store";
import { RateStore } from "./rate.store";
import { UserStore } from "./user.store";
import { appRootStore } from "./app-root-store";

export function registerStores(): void {
  appRootStore.register(EntityList.INVENTORY, new InventoryStore());
  appRootStore.register(EntityList.CATEGORY, new CategoryStore());
  appRootStore.register(EntityList.RATE, new RateStore());
  appRootStore.register(EntityList.CLIENT, new ClientStore());
  appRootStore.register(EntityList.USER, new UserStore());
  appRootStore.register(EntityList.BILLING, new BillingStore());
}
