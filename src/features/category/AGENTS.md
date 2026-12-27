# Category Feature

Macedon model implementation:

- `CategoryParentComponent.tsx` — loads categories via `CategoryService`, orchestrates create form and list.
- `CategoryComponent.tsx` — table display with edit/delete modals.
- `CategoryFormComponent.tsx` — create/edit form UI using `Field`, `Button`, `useFormModel`.
- `CategoryFormModel.ts` — typed form state, validation (mirrors `CreateCategoryDto`), `toCreateDto()` / `toUpdateDto()`.
- `CategoryService.ts` — `api.ts` calls + `entity-storekit` `CategoryStore` updates.

Validation rules: `name` required (max 256), `description` optional (max 512).
