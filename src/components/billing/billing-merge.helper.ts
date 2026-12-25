import {
  EntityFilterDataHelper,
  EntityList,
  type BillingModel,
  type IBillingResponse,
} from "invoice-system-common";

/**
 * Merges a create/update/action response (`IBillingResponse`) into an existing
 * billing `EntityFilterDataHelper` and re-hydrates its relations so the store
 * and helper stay in sync without another `/entity/search` round-trip.
 */
export function mergeBillingResponseIntoHelper(
  entityHelper: EntityFilterDataHelper,
  response: IBillingResponse,
): BillingModel {
  const { billingEntity, billingLineItems } = response;

  // Replace all line items belonging to this bill (covers additions, edits and deletes).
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
