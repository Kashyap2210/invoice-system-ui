# Billing Feature

- `BillingFormModel.ts` — create/update billing state, line-item validation, totals, and DTO conversion.
- `BillingLineItemFormModel.ts` — line-item validation, tenure-based recalculation, and create/update DTOs.
- `BillingService.ts` — `api.ts` calls for `entity/search`, create, update, and actions; store/helper merge.
- `BillingFormComponent.tsx` — create/update form with live invoice preview.
- `BillingLineItemRow.tsx`, `BillingInvoicePreview.tsx`, `BillingDetailsComponent.tsx`, `BillingParentComponent.tsx` — Tailwind UI composition.
