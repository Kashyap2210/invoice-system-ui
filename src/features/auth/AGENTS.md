# Auth Feature

- `LoginFormModel.ts` — typed `ILoginDto` form state and required-field validation.
- `AuthService.ts` — `/auth` login and organization-details lookup through `services/api.ts`.
- `LoginFormComponent.tsx` — Tailwind login form; routes by user role or organization approval status.

Auth state itself lives in `src/auth/auth-context.tsx` (`AuthProvider`, `useAuth`, `getAccessToken`).
