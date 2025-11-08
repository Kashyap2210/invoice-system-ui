import { EntityList, type EntityType } from "invoice-system-common";
import { BaseService } from "../helpers/base.service";
import { RegistryService } from "../helpers/registry.service";

export class ClientService extends BaseService<EntityType<EntityList.CLIENT>> {
  protected entity = EntityList.CLIENT;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }

  search(accessToken: string) {
    return this.baseSearch(accessToken, this.entity);
  }
}
