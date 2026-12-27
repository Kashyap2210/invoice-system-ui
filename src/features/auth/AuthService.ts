import {
  OrganizationModel,
  type ILoginDto,
  type ILoginResponse,
  type IOrganizationSearchResponse,
} from "invoice-system-common";
import { api } from "../../services/api";

export class AuthService {
  static login(dto: ILoginDto): Promise<ILoginResponse> {
    return api.post<ILoginResponse>("auth", dto);
  }

  static async fetchOrganizationDetails(
    organizationId: number,
  ): Promise<OrganizationModel | null> {
    const results = await api.post<IOrganizationSearchResponse[]>(
      "organization/search",
      { id: [organizationId] },
    );
    const result = results[0];
    if (!result) return null;
    return OrganizationModel.populateFromEntity(result);
  }
}
