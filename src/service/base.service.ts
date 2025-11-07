import { EntityList } from "invoice-system-common";
import { getWebBaseUrl } from "../helpers/constants";
import type { AxiosResponse } from "axios";
import axios from "axios";

export class BaseService<T> {
  async baseSearch(
    accessToken: string | null,
    entityList: EntityList
  ): Promise<AxiosResponse<T[]>> {
    const response: AxiosResponse<T[]> = await axios.post(
      `${getWebBaseUrl()}/${entityList}/search`,
      {},
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    return response;
  }
}
