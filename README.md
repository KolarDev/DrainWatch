# DrainWatch

DrainWatch is a community incident reporting and recovery application connecting residents, coordinators, and recovery agencies. The repository is now structured as a pnpm workspace with a React web app, an Express API foundation, and shared validation/types.

## Workspace

- `apps/web` — existing React/Vite frontend, preserved during migration.
- `apps/api` — Express/TypeScript backend foundation with Better Auth, Prisma, PostgreSQL configuration, and a health endpoint.
- `packages/shared` — shared enums and Zod validation schemas.

The API schema and auth foundation are implemented, but business REST modules and database-backed frontend integration remain the next phase. PostgreSQL is required before migrations can be applied.

## Requirements

- Node.js 22 or later
- npm

## Run locally

Install from the repository root with pnpm:

```powershell
pnpm install
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env.local
pnpm dev:web
```

For local development, `apps/api/.env` and `apps/web/.env` are provided with safe local defaults. Do not use these values in production. Better Auth uses the API origin and secure session cookies; PostgreSQL must be running at the `DATABASE_URL` before the API can start.

Start PostgreSQL with `docker compose up -d`. Then run `pnpm db:generate`, `pnpm db:migrate`, and `pnpm db:seed`. The database is bound to localhost only and uses the persistent `drainwatch-postgres` volume.

Open [http://localhost:5173](http://localhost:5173). The frontend can start independently, but sign-in and data-backed workflows need the DrainWatch API to be available.

## API configuration

Vite proxies requests from `/api` to `http://localhost:5000` by default. Set `VITE_API_PROXY` in `apps/web/.env.local` to change the proxy target.

```env
VITE_API_PROXY=http://localhost:5000
```

To bypass the Vite proxy, set `VITE_API_URL` to the API base URL, including `/api`:

```env
VITE_API_URL=http://localhost:5000/api
```

The shared Axios client attaches the persisted session token to API requests. Authentication state is managed with Zustand, and server data is fetched with TanStack Query.

## Available commands

Run these from the repository root:

```powershell
pnpm dev:web      # Start the web app
pnpm dev:api      # Start the API
pnpm build        # Build all workspaces
pnpm typecheck    # Type-check all workspaces
pnpm --filter @drainwatch/api prisma:validate
pnpm --filter @drainwatch/api prisma:migrate
```

## Frontend structure

```text
apps/web/
  src/
    app/           # Router and application setup
    components/
      features/    # Reporting and recovery workflow components
      layout/      # Application and authentication layouts
      ui/          # Shared interface components
    pages/         # Landing, authentication, reporting, workspace, and impact screens
    services/      # API modules and shared Axios instance
    store/         # Zustand authentication and UI state
    styles/        # Global styles
    types/         # API and session types
    utils/         # Shared helpers
apps/api/
  src/             # Express app, auth, config, routes, middleware
  prisma/          # Database schema and migrations
packages/shared/   # Shared validation and domain constants
```

The application includes routes for the landing page, sign-in, resident and agency registration, incident reporting, workspace, impact, and report and recovery opportunity details. Role-restricted screens use the session role to control access.

## Deploy the API to Render

Create a Render Web Service from the repository, or use the included `render.yaml` blueprint. Keep the service root at the repository root so pnpm workspaces resolve correctly. Render uses the following commands:

```text
Build: corepack enable && pnpm install --frozen-lockfile && pnpm --filter @drainwatch/api prisma:generate && pnpm --filter @drainwatch/api build
Start: pnpm --filter @drainwatch/api start
Health check: /api/health
```

Set `DATABASE_URL`, `BETTER_AUTH_URL` to the Render API URL, `WEB_ORIGIN` to the Vercel frontend URL, and `WEB_ORIGINS` to a comma-separated list of every permitted frontend origin. Set the R2 variables only on the API service. The API trusts Render's single reverse proxy hop and uses credentialed, allowlisted CORS for Better Auth cookies.
