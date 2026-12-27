# Client Feature

- `ClientParentComponent.tsx` — orchestrator (search, create form, list).
- `ClientComponent.tsx` — table with edit/delete modals.
- `ClientFormComponent.tsx` — create/edit form UI with reference client select.
- `ClientFormModel.ts` — validation mirroring `CreateClientDto` (required contact/address fields, email format, max lengths).
- `ClientService.ts` — `api.ts` calls + `entity-storekit` `ClientStore` updates.
