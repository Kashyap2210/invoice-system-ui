import { RootStore } from "entity-storekit";

import { EntityList } from "invoice-system-common";
import { BillingStore } from "./billing.store";
import { CategoryStore } from "./category.store";
import { ClientStore } from "./client.store";
import { InventoryStore } from "./inventory.store";
import { RateStore } from "./rate.store";
import { UserStore } from "./user.store";

// Define your app's store map
export type AppStores = {
  [EntityList.CLIENT]: InstanceType<typeof ClientStore>;
  [EntityList.INVENTORY]: InstanceType<typeof InventoryStore>;
  [EntityList.RATE]: InstanceType<typeof RateStore>;
  [EntityList.CATEGORY]: InstanceType<typeof CategoryStore>;
  [EntityList.USER]: InstanceType<typeof UserStore>;
  [EntityList.BILLING]: InstanceType<typeof BillingStore>;
  // Add more as needed
};

// Create a fully typed singleton
export const appRootStore = new RootStore<AppStores>();

/**
 * Resolves a store lazily. Feature modules are evaluated before
 * `registerStores()` runs in main.tsx, so never call `getStore()` at module scope.
 */
export function getAppStore<K extends keyof AppStores>(key: K): AppStores[K] {
  return appRootStore.getStore(key);
}
