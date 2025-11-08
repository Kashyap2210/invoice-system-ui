import { EntityList, type EntityType } from "invoice-system-common";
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

  search(accessToken: string) {
    return this.baseSearch(accessToken, this.entity);
  }
}
