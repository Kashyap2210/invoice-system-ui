import {
  BillingActionEnum,
  EntityFilterDataHelper,
  EntityList,
  type BillingModel,
  type IBillingCreateDtoV2,
  type IBillingResponse,
  type IBillingUpdateDto,
  type IEntityFilterSearchData,
} from "invoice-system-common";
import { api } from "../../services/api";
import { getAppStore } from "../../store/app-root-store";

/** Re-hydrates helper relations and store after a create/update/action response. */
export function mergeBillingResponseIntoHelper(
  entityHelper: EntityFilterDataHelper,
  response: IBillingResponse,
): BillingModel {
  const { billingEntity, billingLineItems } = response;

  entityHelper.removeEntities(
    EntityList.BILLING_LINE_ITEM,
    (item) => item.billId === billingEntity.id,
  );
  for (const item of billingLineItems) {
    entityHelper.mergeEntity(EntityList.BILLING_LINE_ITEM, item);
  }

  const mergedBilling = entityHelper.mergeEntity(
    EntityList.BILLING,
    billingEntity,
  );
  entityHelper.populateRelationsFor([
    EntityList.BILLING,
    EntityList.BILLING_LINE_ITEM,
  ]);
  return mergedBilling;
}

export class BillingService {
  /** Single /entity/search loads billings, line items, and support data. */
  static async search(organizationId: number): Promise<EntityFilterDataHelper> {
    const organizationScope = { organizationId: [organizationId] };
    const supportEntities: IEntityFilterSearchData[] = [
      { name: EntityList.CLIENT, include: organizationScope },
      {
        name: EntityList.INVENTORY,
        include: organizationScope,
        relations: [{ name: EntityList.CATEGORY }],
      },
      { name: EntityList.RATE, include: organizationScope },
    ];

    const response = await api.post<Record<string, unknown>>("entity/search", {
      name: EntityList.BILLING,
      filter: {
        include: organizationScope,
        relations: [{ name: EntityList.BILLING_LINE_ITEM }],
        entities: supportEntities,
      },
    });
    const helper = new EntityFilterDataHelper(response);
    getAppStore(EntityList.BILLING).clear();
    getAppStore(EntityList.BILLING).setMany(helper.getEntityFromList(EntityList.BILLING));
    return helper;
  }

  static async create(
    dto: Omit<IBillingCreateDtoV2, "organizationId">,
    helper: EntityFilterDataHelper,
    organizationId: number,
  ): Promise<BillingModel> {
    const response = await api.post<IBillingResponse>("billing", {
      ...dto,
      organizationId,
    });
    const merged = mergeBillingResponseIntoHelper(helper, response);
    getAppStore(EntityList.BILLING).set(merged);
    return merged;
  }

  static async update(
    id: number,
    dto: IBillingUpdateDto,
    helper: EntityFilterDataHelper,
  ): Promise<BillingModel> {
    const response = await api.patch<IBillingResponse>(`billing/${id}`, dto);
    const merged = mergeBillingResponseIntoHelper(helper, response);
    getAppStore(EntityList.BILLING).set(merged);
    return merged;
  }

  static async applyAction(
    id: number,
    action: BillingActionEnum,
    helper: EntityFilterDataHelper,
  ): Promise<BillingModel> {
    const response = await api.patch<IBillingResponse>(`billing/${id}`, {
      action,
    });
    const merged = mergeBillingResponseIntoHelper(helper, response);
    getAppStore(EntityList.BILLING).set(merged);
    return merged;
  }
}
