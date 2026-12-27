import {
  EntityFilterDataHelper,
  EntityList,
  UserModel,
  UserRolesEnum,
  type IUserEntity,
} from "invoice-system-common";
import { api } from "../../services/api";
import { getAppStore } from "../../store/app-root-store";

export class UserService {
  static async search(organizationId: number): Promise<EntityFilterDataHelper> {
    const response = await api.post<Record<string, unknown>>("entity/search", {
      name: EntityList.USER,
      filter: {
        include: { organizationId: [organizationId] },
      },
    });
    const helper = new EntityFilterDataHelper(response);
    // Exclude the super-admin (TOAA) user from an organization's user list.
    const users = helper
      .getEntityFromList(EntityList.USER)
      .filter((user) => user.role !== UserRolesEnum.TOAA);
    getAppStore(EntityList.USER).clear();
    getAppStore(EntityList.USER).setMany(users);
    return helper;
  }

  static async create(
    formData: FormData,
    helper?: EntityFilterDataHelper,
  ): Promise<IUserEntity> {
    const created = await api.post<IUserEntity>("user", formData);
    if (helper) {
      getAppStore(EntityList.USER).set(
        UserModel.populateFromEntity(helper.mergeEntity(EntityList.USER, created)),
      );
    } else {
      getAppStore(EntityList.USER).set(UserModel.populateFromEntity(created));
    }
    return created;
  }

  static async update(
    id: number,
    formData: FormData,
    helper?: EntityFilterDataHelper,
  ): Promise<IUserEntity> {
    const updated = await api.patch<IUserEntity>(`user/${id}`, formData);
    if (helper) {
      getAppStore(EntityList.USER).set(
        UserModel.populateFromEntity(helper.mergeEntity(EntityList.USER, updated)),
      );
    } else {
      getAppStore(EntityList.USER).set(UserModel.populateFromEntity(updated));
    }
    return updated;
  }

  static async delete(id: number): Promise<void> {
    await api.delete(`user/${id}`);
    getAppStore(EntityList.USER).delete(id);
  }
}
