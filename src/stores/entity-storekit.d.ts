// src/types/entity-storekit.d.ts

import "entity-storekit"; // Required to trigger module augmentation

import { BillingStore } from "../stores/billing.store";
import { CategoryStore } from "../stores/category.store";
import { ClientStore } from "../stores/client.store";
import { InventoryStore } from "../stores/inventory.store";
import { RateStore } from "../stores/rate.store";
import { UserStore } from "../stores/user.store";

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
