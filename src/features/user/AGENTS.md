# User Feature

- `UserParentComponent.tsx` — orchestrator (search scoped to `organizationId`, create form, list).
- `UserComponent.tsx` — table with role-gated edit/delete modals.
- `UserFormComponent.tsx` — create/edit form UI with KYC file inputs; also used standalone by `/create-owner` with `organizationId` from location state.
- `UserFormModel.ts` — validation mirroring `CreateUserDto`, `toFormData()` producing multipart payload for KYC uploads.
- `UserService.ts` — `api.ts` calls + `entity-storekit` `UserStore` updates; filters out `TOAA` rows from organization user lists (self-relation fix).
