import type {
  IOrganizationCreateDto,
  IOrganizationEntity,
  IOrganizationSearchResponse,
  OrganizationActionEnum,
} from "invoice-system-common";
import { api } from "../../services/api";

export class OrganizationService {
  static create(dto: IOrganizationCreateDto): Promise<IOrganizationEntity> {
    return api.post<IOrganizationEntity>("organization", dto);
  }

  static searchAll(): Promise<IOrganizationSearchResponse[]> {
    return api.post<IOrganizationSearchResponse[]>("organization/search", {});
  }

  static applyAction(
    id: number,
    action: OrganizationActionEnum,
  ): Promise<IOrganizationEntity> {
    return api.patch<IOrganizationEntity>(`organization/${id}`, { action });
  }

  static getStatus(
    id: number,
  ): Promise<{ id: number; status: IOrganizationEntity["status"] }> {
    return api.get<{ id: number; status: IOrganizationEntity["status"] }>(
      `organization/${id}/status`,
    );
  }

  static searchById(id: number): Promise<IOrganizationSearchResponse[]> {
    return api.post<IOrganizationSearchResponse[]>("organization/search", {
      id: [id],
    });
  }

  static updateProfile(
    id: number,
    dto: Partial<IOrganizationEntity>,
  ): Promise<IOrganizationEntity> {
    return api.patch<IOrganizationEntity>(`organization/${id}`, dto);
  }
}
