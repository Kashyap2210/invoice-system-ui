import {
  EntityList,
  type EntityType,
  type IClientEntityFilterDto,
} from "invoice-system-common";
import { BaseService } from "../helpers/base.service";
import { RegistryService } from "../helpers/registry.service";

export class ClientService extends BaseService<EntityType<EntityList.CLIENT>> {
  protected entity = EntityList.CLIENT;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }

  search(accessToken: string, filters: IClientEntityFilterDto) {
    return this.baseSearch(accessToken, this.entity, filters);
  }
}
