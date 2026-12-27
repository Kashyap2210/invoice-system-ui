# Profile Feature

- `ProfileParentComponent.tsx` — loads organization details via `AuthService`, orchestrates edit modal and logout.
- `ProfileComponent.tsx` — Tailwind display of user and organization profile.
- `ProfileFormComponent.tsx` — edit organization details form UI.
- `ProfileFormModel.ts` — typed editable organization fields, validation mirroring `UpdateOrganizationDto`, `toUpdateDto()`.
