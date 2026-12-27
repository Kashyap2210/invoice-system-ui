import {
  EntityFilterDataHelper,
  EntityList,
  type IEntityFilterSearchData,
  type IRateCreateDto,
  type IRateEntity,
  type IRateUpdateDto,
} from "invoice-system-common";
import { api } from "../../services/api";
import { getAppStore } from "../../store/app-root-store";

export class RateService {
  static async search(organizationId: number): Promise<EntityFilterDataHelper> {
    const organizationScope = { organizationId: [organizationId] };
    const inventorySearch: IEntityFilterSearchData<EntityList.INVENTORY> = {
      name: EntityList.INVENTORY,
      include: organizationScope,
    };
    const response = await api.post<Record<string, unknown>>("entity/search", {
      name: EntityList.RATE,
      filter: {
        include: organizationScope,
        entities: [inventorySearch],
        relations: [{ name: EntityList.USER }],
      },
    });
    const helper = new EntityFilterDataHelper(response);
    getAppStore(EntityList.RATE).clear();
    getAppStore(EntityList.RATE).setMany(helper.getEntityFromList(EntityList.RATE));
    return helper;
  }

  static async create(
    dto: Omit<IRateCreateDto, "organizationId">,
    helper: EntityFilterDataHelper,
  ): Promise<IRateEntity> {
    const created = await api.post<IRateEntity>("rate", dto);
    getAppStore(EntityList.RATE).set(helper.mergeEntity(EntityList.RATE, created));
    return created;
  }

  static async update(
    id: number,
    dto: Omit<IRateUpdateDto, "organizationId">,
    helper: EntityFilterDataHelper,
  ): Promise<IRateEntity> {
    const updated = await api.patch<IRateEntity>(`rate/${id}`, dto);
    getAppStore(EntityList.RATE).set(helper.mergeEntity(EntityList.RATE, updated));
    return updated;
  }

  static async delete(id: number): Promise<void> {
    await api.delete(`rate/${id}`);
    getAppStore(EntityList.RATE).delete(id);
  }
}
