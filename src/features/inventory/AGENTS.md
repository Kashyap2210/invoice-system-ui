# Inventory Feature

- `InventoryParentComponent.tsx` — orchestrator (search with side-loaded `CATEGORY`, create form, list).
- `InventoryComponent.tsx` — table with edit/delete modals.
- `InventoryFormComponent.tsx` — create/edit form UI.
- `InventoryFormModel.ts` — validation mirroring `CreateInventoryDto` (name, description required; positive `categoryId`).
- `InventoryService.ts` — `api.ts` calls + `entity-storekit` `InventoryStore` updates.
