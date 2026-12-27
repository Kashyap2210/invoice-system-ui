import {
  EntityFilterDataHelper,
  EntityList,
  type IEntityFilterSearchData,
  type IInventoryCreateDto,
  type IInventoryEntity,
  type IInventoryUpdateDto,
} from "invoice-system-common";
import { api } from "../../services/api";
import { getAppStore } from "../../store/app-root-store";

export class InventoryService {
  static async search(organizationId: number): Promise<EntityFilterDataHelper> {
    const organizationScope = { organizationId: [organizationId] };
    const categorySearch: IEntityFilterSearchData<EntityList.CATEGORY> = {
      name: EntityList.CATEGORY,
      include: organizationScope,
    };
    const response = await api.post<Record<string, unknown>>("entity/search", {
      name: EntityList.INVENTORY,
      filter: {
        include: organizationScope,
        entities: [categorySearch],
        relations: [{ name: EntityList.USER }],
      },
    });
    const helper = new EntityFilterDataHelper(response);
    getAppStore(EntityList.INVENTORY).clear();
    getAppStore(EntityList.INVENTORY).setMany(helper.getEntityFromList(EntityList.INVENTORY));
    return helper;
  }

  static async create(
    dto: Omit<IInventoryCreateDto, "organizationId">,
    helper: EntityFilterDataHelper,
  ): Promise<IInventoryEntity> {
    const created = await api.post<IInventoryEntity>("inventory", dto);
    getAppStore(EntityList.INVENTORY).set(helper.mergeEntity(EntityList.INVENTORY, created));
    return created;
  }

  static async update(
    id: number,
    dto: Omit<IInventoryUpdateDto, "organizationId">,
    helper: EntityFilterDataHelper,
  ): Promise<IInventoryEntity> {
    const updated = await api.patch<IInventoryEntity>(`inventory/${id}`, dto);
    getAppStore(EntityList.INVENTORY).set(helper.mergeEntity(EntityList.INVENTORY, updated));
    return updated;
  }

  static async delete(id: number): Promise<void> {
    await api.delete(`inventory/${id}`);
    getAppStore(EntityList.INVENTORY).delete(id);
  }
}
