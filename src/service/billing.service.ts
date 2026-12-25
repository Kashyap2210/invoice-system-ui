import {
  EntityList,
  type EntityType,
  type IEntityFilterData,
} from "invoice-system-common";
import { BaseService } from "../helpers/base.service";
import { RegistryService } from "../helpers/registry.service";

export class BillingService extends BaseService<
  EntityType<EntityList.BILLING>
> {
  protected entity = EntityList.BILLING;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }

  search(
    accessToken: string,
    filters: IEntityFilterData<EntityType<EntityList.BILLING>> = {},
  ) {
    return this.baseSearch(accessToken, this.entity, filters);
  }
}
