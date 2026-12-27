# Frontend (React) Conventions

## Naming

- Components/pages: PascalCase files (`HomePage.tsx`, `Button.tsx`).
- Hooks: `useX.ts` / `useX.tsx`.
- Stores: `<name>.store.ts`.
- Types/utilities: kebab-case or descriptive (`format.ts`, `toaster-messages.ts`).

## Patterns

- Route-level logic in pages; reusable UI in `components/common/`.
- Auth access only through `useAuth()`.
- API calls only through `src/services/api.ts` (reads `VITE_API_URL`, unwraps
  `{ data, meta }`); feature services wrap those calls.
- Server-backed entity state through `entity-storekit` stores (no parallel ad-hoc global stores).
- New features follow the Macedon model: Parent Component + Component + Form
  Component + Form Model + Service (`src/features/category/`).
- Every form has a typed `FormModel` class with form state, `validate(): FieldErrors`,
  and DTO conversion methods (`toCreateDto()`, `toUpdateDto()`, ...). Validation
  mirrors the corresponding backend DTO constraints.
- Keep components small; lift shared behavior into hooks/utils when repeated.

## Styling

- Tailwind CSS v4 utility classes only. Keep styles consistent and minimal.
- Reuse common components before adding one-off styling patterns.

## TypeScript

- Strict TS (`npm run typecheck` must pass).
- Type API payloads and component props; avoid `any`.

## Testing

- Vitest + Testing Library + jsdom.
- Test user-visible behavior (rendering, key interactions), not implementation details.
- Mock `fetch`/API at the boundary in unit tests.

## Do not

- Do not put secrets in env vars or source; `VITE_API_URL` is the only frontend env var.
- Do not add UI/state/HTTP libraries (MUI, Emotion, axios) without a clear need.
- Do not bypass the API client for backend calls.
- Do not introduce competing routing/state patterns.
