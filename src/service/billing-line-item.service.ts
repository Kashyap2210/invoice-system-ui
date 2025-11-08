import { BaseService } from "../helpers/base.service";
import { EntityList, type EntityType } from "invoice-system-common";
import { RegistryService } from "../helpers/registry.service";

export class BillingLineItemService extends BaseService<
  EntityType<EntityList.BILLING_LINE_ITEM>
> {
  protected entity = EntityList.BILLING_LINE_ITEM;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }

  search(accessToken: string) {
    return this.baseSearch(accessToken, this.entity);
  }
}
