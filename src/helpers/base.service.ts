import type { AxiosResponse } from "axios";
import {
  EntityList,
  type EntityType,
  type IEntityFilterData,
  type ISearchV2Response,
  type Nullable,
} from "invoice-system-common";
import api from "./axiosInstance";
import { getWebBaseUrl } from "./constants";

export class BaseService<T extends EntityType<EntityList>> {
  async baseSearch(
    accessToken: Nullable<string>,
    entityList: EntityList,
    filters: IEntityFilterData<T>,
  ): Promise<T[]> {
    try {
      const response: AxiosResponse<T[]> = await api.post(
        `${getWebBaseUrl()}/${entityList}/search`,
        filters,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      return response.data;
    } catch (error: any) {
      console.error("Failed to fetch category", error);

      throw new Error(
        error?.response?.data?.message || `Failed to fetch ${entityList}`,
      );
    }
  }

  async entitySearch(
    accessToken: Nullable<string>,
    entityList: EntityList,
    filters: IEntityFilterData<T> = {},
  ): Promise<ISearchV2Response> {
    try {
      const response: AxiosResponse<ISearchV2Response> = await api.post(
        `${getWebBaseUrl()}/entity/search`,
        { name: entityList, filter: filters },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      return response.data;
    } catch (error: any) {
      console.error(`Failed to entity-search ${entityList}`, error);
      throw new Error(
        error?.response?.data?.message || `Failed to fetch ${entityList}`,
      );
    }
  }
}
