import { EntityList } from "invoice-system-common";
import { BillingLineItemService } from "../service/billing-line-item.service";
import { BillingService } from "../service/billing.service";
import { CategoryService } from "../service/category.service";
import { ClientService } from "../service/client.service";
import { InventoryService } from "../service/inventory.service";
import { OrganizationService } from "../service/organization.service";
import { RateService } from "../service/rate.service";
import { UserService } from "../service/user.service";

export interface ServiceMap {
  [EntityList.CATEGORY]: CategoryService;
  [EntityList.CLIENT]: ClientService;
  [EntityList.INVENTORY]: InventoryService;
  [EntityList.RATE]: RateService;
  [EntityList.ORGANIZATION]: OrganizationService;
  [EntityList.USER]: UserService;
  [EntityList.BILLING]: BillingService;
  [EntityList.BILLING_LINE_ITEM]: BillingLineItemService;
}

export class RegistryService {
  private static _instance: RegistryService;
  private registry = new Map<EntityList, ServiceMap[EntityList]>(); // ✅ no `any`

  private constructor() {}

  public static get instance() {
    if (!this._instance) {
      this._instance = new RegistryService();
    }
    return this._instance;
  }

  /** Register a service by its entity type */
  public register<K extends EntityList>(
    entity: K,
    service: ServiceMap[K]
  ): void {
    if (this.registry.has(entity)) {
      console.warn(
        `⚠️ Service for ${entity} already registered — skipping duplicate.`
      );
      return;
    }

    this.registry.set(entity, service);
    console.log(`✅ Registered service for: ${entity}`);
  }

  /** Get a typed service by its entity type */
  public get<K extends EntityList>(entity: K): ServiceMap[K] {
    const service = this.registry.get(entity);
    if (!service) {
      throw new Error(`❌ No service registered for entity: ${entity}`);
    }
    return service as ServiceMap[K];
  }

  /** Print all registered services */
  public printMap() {
    console.log("🧩 Registered services:");
    console.table([...this.registry.keys()]);
  }
}

export function registerAllServices() {
  new CategoryService();
  new ClientService();
  new InventoryService();
  new RateService();
  new OrganizationService();
  new UserService();
  new BillingService();
  new BillingLineItemService();

  RegistryService.instance.printMap();
}
