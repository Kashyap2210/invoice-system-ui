import type { AxiosResponse } from "axios";
import {
  EntityFilterDataHelper,
  EntityList,
  type EntityType,
  type IEntityFilterData,
  type IEntityFilterSearchData,
  type ISearchV2Response,
  type Nullable,
} from "invoice-system-common";
import api from "./axiosInstance";
import { getWebBaseUrl } from "./constants";

export class BaseService<T extends EntityType<EntityList>> {
  async baseSearch(
    accessToken: Nullable<string>,
    entityList: EntityList,
    filters: IEntityFilterData<T> = {},
  ): Promise<EntityFilterDataHelper> {
    const requestedRelations: IEntityFilterSearchData[] = [
      ...(filters.relations ?? []),
    ];
    if (
      entityList !== EntityList.USER &&
      !requestedRelations.some((relation) => relation.name === EntityList.USER)
    ) {
      requestedRelations.push({ name: EntityList.USER });
    }

    try {
      const response: AxiosResponse<ISearchV2Response> = await api.post(
        `${getWebBaseUrl()}/entity/search`,
        {
          name: entityList,
          filter: {
            ...filters,
            relations: requestedRelations,
          },
        },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      console.log("response.data", response.data);
      return new EntityFilterDataHelper(response.data);
    } catch (error: any) {
      console.error(`Failed to entity-search ${entityList}`, error);

      throw new Error(
        error?.response?.data?.message || `Failed to fetch ${entityList}`,
      );
    }
  }
}
