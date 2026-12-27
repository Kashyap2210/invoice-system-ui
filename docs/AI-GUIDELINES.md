# Frontend (React) AI Guidelines

## Read first

1. Root `AGENTS.md`.
2. This `docs/` folder for the task type.
3. `src/features/<feature>/AGENTS.md` for the affected feature.
4. Existing code for the affected area (route, page, hook, store, service).

## Workflow

- For a new page: add `src/pages/<Name>Page.tsx`, add route in `src/routes/routes.tsx`, reuse common components.
- For backend data: call `src/services/api.ts` from a feature `<Feature>Service.ts`;
  expect the `{ data, meta }` envelope (the client unwraps it), and use
  `entity-storekit` for entity collections.
- For forms: create a typed `FormModel` class with state, `validate()`, and DTO
  conversion methods, then bind it in `<Feature>FormComponent.tsx` via `useFormModel`.
- For auth-protected UI: wrap with `ProtectedRoute` and read state via `useAuth()`.
- For new stores: add store file, register in `registerStores()`, augment `entity-storekit.d.ts`.
- For new features: create `src/features/<name>/` following the Macedon model
  (Parent Component, Component, Form Component, Form Model, Service), with its
  own `AGENTS.md`.

## Safety checks

- No `VITE_*` env vars other than `VITE_API_URL`; no secrets in env or source.
- `VITE_API_URL` must include `/api` and match the deployed backend URL.
- No direct `fetch`/axios calls scattered across components when the API client should own it.
- No MUI/Emotion components; pure Tailwind CSS v4 only.
- Routes remain hash-based unless the project explicitly changes hosting strategy.
- Keep accessibility basics (labels, button text, form semantics).

## Validation

```bash
cd frontend
npm run validate   # typecheck + lint + test
npm run build
```

If not runnable, report exactly what was skipped.

## When structure changes

Update root `AGENTS.md` and relevant `frontend/docs/*` files.
