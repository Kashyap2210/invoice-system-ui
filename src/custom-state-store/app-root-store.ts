// // export const appRootStore: RootStore = new RootStore();
// import { appRootStore, RootStore } from "entity-storekit";

// export const appRootStoreV2 : RootStore= appRootStore;
import { RootStore } from "entity-storekit";

import { EntityList } from "invoice-system-common";
import { BillingStore } from "../stores/billing.store";
import { CategoryStore } from "../stores/category.store";
import { ClientStore } from "../stores/client.store";
import { InventoryStore } from "../stores/inventory.store";
import { RateStore } from "../stores/rate.store";
import { UserStore } from "../stores/user.store";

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
