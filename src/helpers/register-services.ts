import { BillingLineItemService } from "../service/billing-line-item.service";
import { BillingService } from "../service/billing.service";
import { CategoryService } from "../service/category.service";
import { ClientService } from "../service/client.service";
import { InventoryService } from "../service/inventory.service";
import { OrganizationService } from "../service/organization.service";
import { RateService } from "../service/rate.service";
import { UserService } from "../service/user.service";

export function registerAllServices() {
  new CategoryService();
  new ClientService();
  new InventoryService();
  new RateService();
  new OrganizationService();
  new UserService();
  new BillingService();
  new BillingLineItemService();
}
