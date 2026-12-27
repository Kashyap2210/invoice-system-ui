# Rate Feature

- `RateParentComponent.tsx` — orchestrator (search with side-loaded `INVENTORY`, create form, list).
- `RateComponent.tsx` — table with edit/delete modals.
- `RateFormComponent.tsx` — create/edit form UI.
- `RateFormModel.ts` — validation mirroring `CreateRateDto` (currency enum, positive inventory/rate, `YYYYMMDD` dates with `endDate >= startDate`).
- `RateService.ts` — `api.ts` calls + `entity-storekit` `RateStore` updates.
