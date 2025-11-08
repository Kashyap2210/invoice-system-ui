import { EntityList, type EntityType } from "invoice-system-common";
import { BaseService } from "../helpers/base.service";
import { RegistryService } from "../helpers/registry.service";

export class OrganizationService extends BaseService<
  EntityType<EntityList.ORGANIZATION>
> {
  protected entity = EntityList.ORGANIZATION;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }

  search(accessToken: string) {
    return this.baseSearch(accessToken, this.entity);
  }
}
