import {
  EntityList,
  type EntityType,
  type IRateEntityFilterDto,
} from "invoice-system-common";
import { BaseService } from "../helpers/base.service";
import { RegistryService } from "../helpers/registry.service";

export class RateService extends BaseService<EntityType<EntityList.RATE>> {
  protected entity = EntityList.RATE;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }

  search(accessToken: string, filters: IRateEntityFilterDto) {
    return this.baseSearch(accessToken, this.entity, filters);
  }
}
