import type { AxiosResponse } from "axios";
import axios from "axios";
import {
  EntityList,
  type EntityType,
  type IEntityFilterData,
} from "invoice-system-common";
import { getWebBaseUrl } from "./constants";

export class BaseService<T extends EntityType<EntityList>> {
  async baseSearch(
    accessToken: string | null,
    entityList: EntityList,
    filters?: IEntityFilterData<EntityType<EntityList>>
  ): Promise<T[]> {
    try {
      const response: AxiosResponse<T[]> = await axios.post(
        `${getWebBaseUrl()}/${entityList}/search`,
        filters ?? {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      return response.data;
    } catch (error: any) {
      console.error("Failed to fetch category", error);

      throw new Error(
        error?.response?.data?.message || `Failed to fetch ${entityList}`
      );
    }
  }
}
