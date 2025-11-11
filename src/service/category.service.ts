import {
  EntityList,
  type EntityType,
  type ICategoryEntityFilterDto,
} from "invoice-system-common";
import { BaseService } from "../helpers/base.service";
import { RegistryService } from "../helpers/registry.service";

export class CategoryService extends BaseService<
  EntityType<EntityList.CATEGORY>
> {
  protected entity = EntityList.CATEGORY;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }
  search(accessToken: string, filters: ICategoryEntityFilterDto) {
    return this.baseSearch(accessToken, this.entity, filters);
  }
}
