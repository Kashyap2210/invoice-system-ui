import { EntityList, type EntityType } from "invoice-system-common";
import { getWebBaseUrl } from "./constants";
import type { AxiosResponse } from "axios";
import axios from "axios";

export class BaseService<T extends EntityType<EntityList>> {
  async baseSearch(
    accessToken: string | null,
    entityList: EntityList
  ): Promise<T[]> {
    const response: AxiosResponse<T[]> = await axios.post(
      `${getWebBaseUrl()}/${entityList}/search`,
      {},
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    return response.data;
  }
}
