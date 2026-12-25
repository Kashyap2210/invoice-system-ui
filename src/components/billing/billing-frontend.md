# Billing Frontend (`frontend/src/components/billing`)

How the billing UI works and interacts after the single-fetch / `EntityFilterDataHelper` refactor.

## Files

| File                                | Role                                                                                                                              |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `BillingTable.tsx`                  | Entry screen. Owns the single consolidated `/entity/search` fetch, `EntityFilterDataHelper` state, selection/create/action state. |
| `billing-merge.helper.ts`           | Merges an `IBillingResponse` (create/update/action result) into the helper and re-hydrates relations.                             |
| `CreateBillingForm.tsx`             | Dialog for creating a billing (`POST /billing`).                                                                                  |
| `BillingDetails.tsx`                | Read-only billing summary + line items; opens the update dialog.                                                                  |
| `UpdateBillingForm.tsx`             | Dialog for editing a billing (`PATCH /billing/:id`).                                                                              |
| `BillingLineItemRow.tsx`            | Reusable editable line-item row; receives options from the helper (no fetching).                                                  |
| `BillingInvoicePreview.tsx`         | Pure live invoice preview; organization data comes from the auth cache.                                                           |
| `models/billing.model.ts`           | `BillingCreateModel` — create-DTO normalization and total calculation.                                                            |
| `models/billing-line-item-model.ts` | `BillingLineItemCreateModel` — line-item tenure/amount calculation and DTO mapping.                                               |

## Component tree / ownership

```text
BillingTable (entry point; owns EntityFilterDataHelper + BillingModel store)
├── CreateBillingForm (Dialog; props: open, onClose, entityFilterDataHelper)
│   ├── BillingLineItemRow[] (options from helper)
│   └── BillingInvoicePreview (org from useAuth().organizationDetails)
└── [when an invoice no is clicked] BillingDetails (replaces table view)
    │   props: billing: BillingModel, entityFilterDataHelper, onBack
    └── UpdateBillingForm (Dialog; props: open, onClose, billingData, entityFilterDataHelper, onSuccess)
        ├── BillingLineItemRow[] (options from helper)
        └── BillingInvoicePreview (org from useAuth().organizationDetails)
```

`BillingTable` derives `selectedBilling` from `billingStore` by `selectedBillingId`, so store updates stay visible automatically.

## Single data fetch (entry point)

`BillingTable.fetchBillingData()` calls `billingService.search(accessToken, ...)` — `BillingService` now uses `BaseService.baseSearch` → `POST /entity/search` and returns `EntityFilterDataHelper`.

```ts
const organizationScope = { organizationId: [user.organizationId] };

await billingService.search(accessToken!, {
  include: organizationScope,
  relations: [{ name: EntityList.BILLING_LINE_ITEM }],
  entities: [
    { name: EntityList.CLIENT, include: organizationScope },
    {
      name: EntityList.INVENTORY,
      include: organizationScope,
      relations: [{ name: EntityList.CATEGORY }],
    },
    { name: EntityList.RATE, include: organizationScope },
  ],
});
```

`baseSearch` auto-appends `{ name: EntityList.USER }` to `relations`.

One response supplies every bucket needed by the whole billing flow:

| Bucket              | Source                                         | Used for                                                                                                 |
| ------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `BILLING`           | main search (org-scoped)                       | Table rows, `BillingModel` store; signed `invoiceUrl` via `BillingService.searchV2` override on backend  |
| `BILLING_LINE_ITEM` | `relations` on `BILLING` (FK `billId` -> `id`) | `billing.billingLineItems`, details, edit form                                                           |
| `CLIENT`            | `entities` (org-scoped)                        | Client dropdowns (create/update), `billing.client`, `billing.referenceClient`, table/details client name |
| `INVENTORY`         | `entities` (org-scoped)                        | Line-item inventory dropdown, `lineItem.inventory`                                                       |
| `CATEGORY`          | `relations` on `INVENTORY`                     | `inventory.category`                                                                                     |
| `RATE`              | `entities` (org-scoped)                        | Auto-fill `rateAmount` in `BillingLineItemRow`, `lineItem.rate`                                          |
| `USER`              | auto-added relation                            | `createdByUser` / `updatedByUser` on all models                                                          |

Organization details for the invoice preview are **not** fetched by billing components: they come from `useAuth().organizationDetails` (cached `OrganizationModel` populated at login), with `useAuth().organization` as fallback.

## Backend: signed PDF URLs in generic search

`backend/src/billing/services/billing.service.ts` overrides `searchV2`:

```ts
const response = await super.searchV2(
  filter,
  currentUser,
  entityManager,
  skipCache,
);
const billings = response[EntityList.BILLING];
// signs each bill.invoiceUrl with supabaseService.getSignedUrl(url, 60 * 600)
return response;
```

This keeps `/entity/search` equivalent to the old custom `/billing/search` for PDF links. The legacy `/billing/search` endpoint is left in place for now.

## Stores (entity-storekit)

| Store                                      | Model/type                             | Key    | Used by                                                  |
| ------------------------------------------ | -------------------------------------- | ------ | -------------------------------------------------------- |
| `EntityList.BILLING` (`BillingStore`)      | `BillingModel` (flat)                  | `"id"` | `BillingTable`, `CreateBillingForm`, `UpdateBillingForm` |
| `EntityList.CLIENT` / `RATE` / `INVENTORY` | not used by billing components anymore | —      | Other pages only                                         |

`billingStore` holds `BillingModel` instances (not `IBillingResponse`). Everything is hydrated through `EntityFilterDataHelper` (`populateRelations` on `BaseEntityModel`).

## Mutations: merging `IBillingResponse` without refetching

All three mutations return `IBillingResponse` (`{ billingEntity, billingLineItems }`) with an already-signed `invoiceUrl` (from `uploadBillPdf` → `supabaseService.uploadInvoice`):

| Action        | Call                                     | Result handling                                                      |
| ------------- | ---------------------------------------- | -------------------------------------------------------------------- |
| Create        | `POST /billing`                          | `mergeBillingResponseIntoHelper` → `billingStore.set(merged)`        |
| Update (edit) | `PATCH /billing/:id` with `action: EDIT` | `mergeBillingResponseIntoHelper` → `billingStore.update(id, merged)` |
| Status action | `PATCH /billing/:id` with `{ action }`   | `mergeBillingResponseIntoHelper` → `billingStore.update(id, merged)` |

`mergeBillingResponseIntoHelper(helper, response)` in `billing-merge.helper.ts`:

1. `helper.removeEntities(EntityList.BILLING_LINE_ITEM, item => item.billId === billingEntity.id)` — drops deleted line items (and stale ones before re-adding).
2. `helper.mergeEntity(EntityList.BILLING_LINE_ITEM, item)` for each returned line item — upserts raw bucket + hydrated model map.
3. `helper.mergeEntity(EntityList.BILLING, billingEntity)` — returns a fresh `BillingModel` hydrated from the updated buckets (`client`, `billingLineItems`, etc.).
4. `helper.populateRelationsFor([EntityList.BILLING, EntityList.BILLING_LINE_ITEM])` — re-hydrates all billing and line-item models (nested `inventory`, `rate`, `inventory.category`, `createdByUser`, etc.).

Order matters: line items must be merged before the billing model so `populateRelations` sees the new line-item bucket. The common `EntityFilterDataHelper` was updated to keep `searchResponse` mutable and have `mergeEntity` upsert into both `searchResponse` and `entityModelsMap`, plus `removeEntities(predicate)`.

## Component behavior details

### `BillingTable.tsx`

- Calls `fetchBillingData()` on mount / auth change (`[accessToken, user?.organizationId]`); sets `entityHelper` and replaces `billingStore` contents from `helper.getEntityFromList(EntityList.BILLING)`.
- `fetchBillingData` wraps the search in `try/catch` (toasts `BILLING_FETCH_FAILED` and logs on failure) and the effect uses a `cancelled` flag so an older in-flight response can't overwrite a newer one. `baseSearch` itself still throws — callers own error handling.
- Table columns: invoice no (button → `setSelectedBillingId`), **client name** (`billing.client?.name`), start/end date (`DateUtils`), total/net (2-decimal), status, PDF icon (opens signed `invoiceUrl`), action button.
- Action menu lists every `BillingActionEnum` value and patches `/billing/:id`; result is merged into helper + store.
- `CreateBillingForm` is mounted only when `entityHelper` is available.

### `BillingDetails.tsx`

- Props: `billing: BillingModel`, `entityFilterDataHelper`, `onBack`.
- Displays flat `BillingModel` fields and `billing.billingLineItems` (showing `item.inventory?.name`).
- "Edit Billing" opens `UpdateBillingForm` with the same `BillingModel` + helper; `onSuccess` closes dialog and returns to the table. Selection is by id, so store updates remain visible.

### `CreateBillingForm.tsx`

- Props: `open`, `onClose`, `entityFilterDataHelper`. No client or organization service calls.
- Draft state (`IBillingCreateDtoV2`) reset on `open`; clients from `entityFilterDataHelper.getEntityFromList(EntityList.CLIENT)`.
- Preview org from `useAuth().organizationDetails ?? useAuth().organization`.
- Submit: normalizes dates once, builds `BillingCreateModel`, calls `calculateBillingTotalAmount()`, `POST /billing` with `organizationId: user?.organizationId` and `referenceClientId: 1` (still hardcoded), then merges `IBillingResponse` into helper + store.

### `UpdateBillingForm.tsx`

- Props: `open`, `onClose`, `billingData: BillingModel`, `entityFilterDataHelper`, `onSuccess`. No client or organization service calls.
- Draft state is built by `getInitialBillingState(billingData)` (`BillingModel` fields and `billingData.billingLineItems ?? []`, each with `action: UNCHANGE`). The dialog stays mounted while closed, so a `useEffect([open, billingData])` resets the draft whenever it opens or the underlying `BillingModel` changes (matching `CreateBillingForm`).
- Same add/remove/change/submit semantics as before; `PATCH /billing/:id` with `{ ...billing, action: EDIT }`, response merged into helper + store.

### `BillingLineItemRow.tsx`

- Props: `item`, `billingTenure`, `entityFilterDataHelper`, `onChange`, `onRemove`. Pure w.r.t. data loading: no stores, auth, or service effects.
- Options from helper (`INVENTORY`), rate autofill via `RATE.find(r => r.inventoryId === inventoryId)`.

### `BillingInvoicePreview.tsx`

- Unchanged pure presentational component (`{ data: BillingPreviewData }`), recomputes display totals/dates locally.

## Models (unchanged)

- `models/billing.model.ts` — `BillingCreateModel` wraps `IBillingCreateDtoV2`, normalizes dates, calculates per-line-item tenure/total and net amount after discount.
- `models/billing-line-item-model.ts` — `BillingLineItemCreateModel` wraps `IBillingLineItemCreateDto` with `calculateTenureValue`, `calculateTotalAmount`, `toCreateDto`.

## Remaining refactor targets

- **Duplicated calculation logic**: `BillingLineItemRow.calculateLineItemValues`, `BillingInvoicePreview.computeLine/getDaysUsed`, `BillingLineItemCreateModel`, `BillingCreateModel`, and `UpdateBillingForm.recalculateLineItem` all encode the same tenure/total math.
- **Minor inconsistencies**: `referenceClientId: 1` hardcoded on create; discount/net semantics across preview vs models vs submit should be confirmed.

## Effect inventory (9 → 3)

| File                    | Remaining `useEffect`                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------- |
| `BillingTable.tsx`      | Single billing/support-data load on `[accessToken, user?.organizationId]`, with `cancelled` guard |
| `CreateBillingForm.tsx` | Draft reset on `[open]`                                                                           |
| `UpdateBillingForm.tsx` | Draft reset on `[open, billingData]`                                                              |

Removed effects: billing fetch, client fetch (x3), organization-details fetch (x2), rate fetch, inventory fetch.
