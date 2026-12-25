import type { AxiosResponse } from "axios";
import {
  EntityFilterDataHelper,
  EntityList,
  type EntityType,
  type IEntityFilterData,
  type IEntityFilterSearchData,
  type ISearchV2Response,
  type IUserEntity,
  type Nullable,
} from "invoice-system-common";
import api from "./axiosInstance";
import { getWebBaseUrl } from "./constants";

const ORGANIZATION_SCOPED_ENTITIES: ReadonlySet<EntityList> = new Set([
  EntityList.BILLING,
  EntityList.CATEGORY,
  EntityList.CLIENT,
  EntityList.INVENTORY,
  EntityList.RATE,
  EntityList.USER,
]);

function getStoredCurrentUser(): Nullable<IUserEntity> {
  try {
    const raw = localStorage.getItem("user");
    return raw ? (JSON.parse(raw) as IUserEntity) : null;
  } catch {
    return null;
  }
}

export class BaseService<T extends EntityType<EntityList>> {
  async baseSearch(
    accessToken: Nullable<string>,
    entityList: EntityList,
    filters: IEntityFilterData<T> = {},
  ): Promise<EntityFilterDataHelper> {
    const organizationId = getStoredCurrentUser()?.organizationId ?? null;
    const orgInclude =
      organizationId != null && ORGANIZATION_SCOPED_ENTITIES.has(entityList)
        ? { organizationId: [organizationId] }
        : {};

    const applyOrgInclude = (entry: IEntityFilterSearchData) =>
      Object.keys(orgInclude).length &&
      ORGANIZATION_SCOPED_ENTITIES.has(entry.name)
        ? { ...entry, include: { ...entry.include, ...orgInclude } }
        : entry;

    const requestedRelations: IEntityFilterSearchData[] = [
      ...(filters.relations ?? []),
    ];
    if (
      !requestedRelations.some((relation) => relation.name === EntityList.USER)
    ) {
      requestedRelations.push({ name: EntityList.USER });
    }
    const relations = requestedRelations.map(applyOrgInclude);
    const entities = (filters.entities ?? []).map(applyOrgInclude);

    try {
      const response: AxiosResponse<ISearchV2Response> = await api.post(
        `${getWebBaseUrl()}/entity/search`,
        {
          name: entityList,
          filter: {
            ...filters,
            ...(Object.keys(orgInclude).length
              ? { include: { ...filters.include, ...orgInclude } }
              : {}),
            ...(entities.length ? { entities } : {}),
            relations,
          },
        },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      return new EntityFilterDataHelper(response.data);
    } catch (error: any) {
      console.error(`Failed to entity-search ${entityList}`, error);

      throw new Error(
        error?.response?.data?.message || `Failed to fetch ${entityList}`,
      );
    }
  }
}
