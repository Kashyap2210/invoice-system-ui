// src/types/entity-storekit.d.ts

import "entity-storekit"; // Required to trigger module augmentation

import { BillingStore } from "./billing.store";
import { CategoryStore } from "./category.store";
import { ClientStore } from "./client.store";
import { InventoryStore } from "./inventory.store";
import { RateStore } from "./rate.store";
import { UserStore } from "./user.store";

declare module "entity-storekit" {
  interface RootStoreRegistry {
    client: InstanceType<typeof ClientStore>;
    inventory: InstanceType<typeof InventoryStore>;
    rate: InstanceType<typeof RateStore>;
    category: InstanceType<typeof CategoryStore>;
    user: InstanceType<typeof UserStore>;
    billing: InstanceType<typeof BillingStore>;
    // Add others as you create their stores
    // billing_line_item: InstanceType<typeof BillingLineItemStore>;
    // organization: InstanceType<typeof OrganizationStore>;
    // invoice_sequence_entity: InstanceType<typeof InvoiceSequenceStore>;
  }
}
