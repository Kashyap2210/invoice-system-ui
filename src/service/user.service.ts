import {
  EntityList,
  type EntityType,
  type IEntityFilterData,
} from "invoice-system-common";
import { BaseService } from "../helpers/base.service";
import { RegistryService } from "../helpers/registry.service";

export class UserService extends BaseService<EntityType<EntityList.USER>> {
  protected entity = EntityList.USER;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }

  search(
    accessToken: string,
    filters?: IEntityFilterData<EntityType<EntityList.USER>>
  ) {
    return this.baseSearch(accessToken, this.entity, filters);
  }
}
