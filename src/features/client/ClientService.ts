import {
  EntityFilterDataHelper,
  EntityList,
  type IClientCreateDto,
  type IClientEntity,
  type IClientUpdateDto,
} from "invoice-system-common";
import { api } from "../../services/api";
import { getAppStore } from "../../store/app-root-store";

type CreateDto = Omit<IClientCreateDto, "organizationId">;
type UpdateDto = Omit<IClientUpdateDto, "organizationId">;

export class ClientService {
  static async search(organizationId: number): Promise<EntityFilterDataHelper> {
    const response = await api.post<Record<string, unknown>>("entity/search", {
      name: EntityList.CLIENT,
      filter: {
        include: { organizationId: [organizationId] },
        relations: [{ name: EntityList.USER }],
      },
    });
    const helper = new EntityFilterDataHelper(response);
    getAppStore(EntityList.CLIENT).clear();
    getAppStore(EntityList.CLIENT).setMany(helper.getEntityFromList(EntityList.CLIENT));
    return helper;
  }

  static async create(
    dto: CreateDto,
    helper: EntityFilterDataHelper,
  ): Promise<IClientEntity> {
    const created = await api.post<IClientEntity>("client", dto);
    getAppStore(EntityList.CLIENT).set(helper.mergeEntity(EntityList.CLIENT, created));
    return created;
  }

  static async update(
    id: number,
    dto: UpdateDto,
    helper: EntityFilterDataHelper,
  ): Promise<IClientEntity> {
    const updated = await api.patch<IClientEntity>(`client/${id}`, dto);
    getAppStore(EntityList.CLIENT).set(helper.mergeEntity(EntityList.CLIENT, updated));
    return updated;
  }

  static async delete(id: number): Promise<void> {
    await api.delete(`client/${id}`);
    getAppStore(EntityList.CLIENT).delete(id);
  }
}
