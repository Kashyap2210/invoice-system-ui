# Frontend (React) Architecture

## Stack

- React 19 + TypeScript
- Vite (dev/build) + Tailwind CSS v4 (`@tailwindcss/vite`)
- `react-router` (HashRouter) for URL-driven navigation
- `entity-storekit` for entity store state
- Fetch-based API client (`src/services/api.ts`), no axios or MUI

## App composition

`src/main.tsx` bootstraps:
1. Registers entity-storekit stores (`registerStores()`).
2. Renders `AuthProvider` → `HashRouter` → `AppRoutes`.

`src/app/App.tsx` wraps protected routes with `Layout` + `Outlet` and renders
the toast container.

## Routing

- `src/routes/routes.tsx` defines public and protected routes plus a `ProtectedRoute` guard.
- HashRouter (`#/...`) avoids server SPA-rewrite requirements.
- Add new pages under `src/pages/` and wire them in `routes.tsx`.

## Auth

- `src/auth/auth-context.tsx` owns auth state (`user`, `token`, `isAuthenticated`,
  `loading`) and actions (`login`, `logout`).
- `src/auth/auth-state.ts` defines `AuthContext`, `AuthType`, and token helpers used
  by `services/api.ts`.
- Token is stored in `localStorage`; `useAuth()` is the only way components access auth state.

## API layer

- `src/services/api.ts` owns `VITE_API_URL` (must include `/api`), attaches the
  bearer token, unwraps the backend `{ data, meta }` envelope strictly, and throws
  `ApiError` on non-OK responses.
- The backend global `ResponseEnvelopeInterceptor` wraps successful payloads; error
  bodies are passed through unwrapped.
- Feature services call the API client; components never call `fetch` directly.

## State (entity-storekit)

- Stores are `BaseStore` instances (`src/store/*.store.ts`).
- `appRootStore.register(...)` registers stores in `src/store/registerStores.ts`;
  `src/store/entity-storekit.d.ts` augments `RootStoreRegistry` for typed `useStore` access.
- Feature services and hooks load data into stores and expose loading/error state.

## UI structure

- `components/common/` — reusable presentational pieces (`Layout`, `Button`, `Card`,
  `Field`, `SelectField`, `Modal`, `DataTable`, `States`).
- `pages/` — route-level screens.
- `hooks/`, `utils/`, `types/`, `assets/` — shared frontend utilities.

## Feature component model (Macedon model)

```text
<Feature> Parent Component        (orchestrator / page-level composition)
├── <Feature> Component            (display/list)
├── <Feature> Form Component       (form UI)
├── <Feature> Form Model           (state, validate(), DTO conversion)
└── <Feature> Service              (API communication / store updates)
```

Canonical example: `src/features/category/`. Each feature folder contains an
`AGENTS.md` describing its specifics.

## Config

- Only `VITE_API_URL` is exposed to the browser (documented in `.env.example` and
  set in `.env` / `.env.production`). It must include the `/api` suffix.
- No secrets in frontend env or source.
