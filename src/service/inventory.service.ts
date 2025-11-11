import {
  EntityList,
  type EntityType,
  type IInventoryEntityFilterDto,
} from "invoice-system-common";
import { BaseService } from "../helpers/base.service";
import { RegistryService } from "../helpers/registry.service";

export class InventoryService extends BaseService<
  EntityType<EntityList.INVENTORY>
> {
  protected entity = EntityList.INVENTORY;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }

  search(accessToken: string, filters: IInventoryEntityFilterDto) {
    return this.baseSearch(accessToken, this.entity, filters);
  }
}
