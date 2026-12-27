# Organization Feature

- `OrganizationSignUpFormModel.ts` — validation mirroring `CreateOrganizationDto`.
- `OrganizationSignUpFormComponent.tsx` — organization signup form.
- `OrganizationStatusComponent.tsx` — polls `GET /organization/:id/status` every 10s while pending.
- `OrganizationDashboardComponent.tsx` — superadmin approval/reject/suspend table.
- `OrganizationService.ts` — `api.ts` calls for create, search, status, and workflow actions.
