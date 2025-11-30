import {
  EntityList,
  type EntityType,
  type IOrganizationEntityFilterDto,
  type IOrganizationSearchResponse,
} from "invoice-system-common";
import api from "../helpers/axiosInstance";
import { BaseService } from "../helpers/base.service";
import { getWebBaseUrl } from "../helpers/constants";
import { RegistryService } from "../helpers/registry.service";

export class OrganizationService extends BaseService<
  EntityType<EntityList.ORGANIZATION>
> {
  protected entity = EntityList.ORGANIZATION;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }

  async search(
    accessToken: string,
    filters: IOrganizationEntityFilterDto
  ): Promise<IOrganizationSearchResponse[]> {
    try {
      const res = await api.post<IOrganizationSearchResponse[]>(
        `${getWebBaseUrl()}/${EntityList.ORGANIZATION}/search`,
        filters,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      return res.data;
    } catch (error: any) {
      console.error("Error fetching billings:", error);

      throw new Error(error);
    }
  }
}
