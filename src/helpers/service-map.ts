import type { EntityList } from "invoice-system-common";
import type { BillingLineItemService } from "../service/billing-line-item.service";
import type { BillingService } from "../service/billing.service";
import type { CategoryService } from "../service/category.service";
import type { ClientService } from "../service/client.service";
import type { InventoryService } from "../service/inventory.service";
import type { OrganizationService } from "../service/organization.service";
import type { RateService } from "../service/rate.service";
import type { UserService } from "../service/user.service";

export interface ServiceMap {
  [EntityList.CATEGORY]: CategoryService;
  [EntityList.CLIENT]: ClientService;
  [EntityList.INVENTORY]: InventoryService;
  [EntityList.RATE]: RateService;
  [EntityList.ORGANIZATION]: OrganizationService;
  [EntityList.USER]: UserService;
  [EntityList.BILLING]: BillingService;
  [EntityList.BILLING_LINE_ITEM]: BillingLineItemService;
  [EntityList.INVOICE_SEQUENCE_ENTITY]: {};
}
