import {
  EntityFilterDataHelper,
  EntityList,
  type ICategoryCreateDto,
  type ICategoryEntity,
  type ICategoryUpdateDto,
} from "invoice-system-common";
import { api } from "../../services/api";
import { getAppStore } from "../../store/app-root-store";

export class CategoryService {
  static async search(organizationId: number): Promise<EntityFilterDataHelper> {
    const response = await api.post<Record<string, unknown>>("entity/search", {
      name: EntityList.CATEGORY,
      filter: {
        include: { organizationId: [organizationId] },
        relations: [{ name: EntityList.USER }],
      },
    });
    const helper = new EntityFilterDataHelper(response);
    getAppStore(EntityList.CATEGORY).clear();
    getAppStore(EntityList.CATEGORY).setMany(helper.getEntityFromList(EntityList.CATEGORY));
    return helper;
  }

  static async create(
    dto: ICategoryCreateDto,
    helper: EntityFilterDataHelper,
  ): Promise<ICategoryEntity> {
    const created = await api.post<ICategoryEntity>("category", dto);
    getAppStore(EntityList.CATEGORY).set(helper.mergeEntity(EntityList.CATEGORY, created));
    return created;
  }

  static async update(
    id: number,
    dto: ICategoryUpdateDto,
    helper: EntityFilterDataHelper,
  ): Promise<ICategoryEntity> {
    const updated = await api.patch<ICategoryEntity>(`category/${id}`, dto);
    getAppStore(EntityList.CATEGORY).set(helper.mergeEntity(EntityList.CATEGORY, updated));
    return updated;
  }

  static async delete(id: number): Promise<void> {
    await api.delete(`category/${id}`);
    getAppStore(EntityList.CATEGORY).delete(id);
  }
}
