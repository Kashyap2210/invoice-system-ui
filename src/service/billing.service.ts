import { BaseService } from "../helpers/base.service";
import { EntityList, type EntityType } from "invoice-system-common";
import { RegistryService } from "../helpers/registry.service";

export class BillingService extends BaseService<
  EntityType<EntityList.BILLING>
> {
  protected entity = EntityList.BILLING;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }

  search(accessToken: string) {
    return this.baseSearch(accessToken, this.entity);
  }
}
