import axios from "axios";
import {
  EntityList,
  type EntityType,
  type IBillingEntityFilterDto,
  type IBillingResponse,
} from "invoice-system-common";
import { BaseService } from "../helpers/base.service";
import { getWebBaseUrl } from "../helpers/constants";
import { RegistryService } from "../helpers/registry.service";

export class BillingService extends BaseService<
  EntityType<EntityList.BILLING>
> {
  protected entity = EntityList.BILLING;

  constructor() {
    super();
    RegistryService.instance.register(this.entity, this);
  }

  async search(accessToken: string, filters: IBillingEntityFilterDto) {
    try {
      const response = await axios.post<IBillingResponse[]>(
        `${getWebBaseUrl()}/${EntityList.BILLING}/search`,
        filters,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching billings:", error);
    }
  }
}
