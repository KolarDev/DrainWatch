# DrainWatch

DrainWatch is a community incident reporting and recovery application connecting residents, coordinators, and recovery agencies. The repository is now structured as an npm workspace with a React web app, an Express API foundation, and shared validation/types.

## Workspace

- `apps/web` — existing React/Vite frontend, preserved during migration.
- `apps/api` — Express/TypeScript backend foundation with Better Auth, Prisma, PostgreSQL configuration, and a health endpoint.
- `packages/shared` — shared enums and Zod validation schemas.

The API schema and auth foundation are implemented, but business REST modules and database-backed frontend integration remain the next phase. PostgreSQL is required before migrations can be applied.

## Requirements

- Node.js 22 or later
- npm

## Run locally

Install from the repository root with npm:

```powershell
npm install
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env.local
npm run dev:web
```

For local development, `apps/api/.env` and `apps/web/.env` are provided with safe local defaults. Do not use these values in production. Better Auth uses the API origin and secure session cookies; PostgreSQL must be running at the `DATABASE_URL` before the API can start.

Start PostgreSQL with `docker compose up -d`. Then run `npm run db:generate`, `npm run db:migrate`, and `npm run db:seed`. The database is bound to localhost only and uses the persistent `drainwatch-postgres` volume.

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
npm run dev:web   # Start the web app
npm run dev:api   # Start the API
npm run build     # Build all workspaces
npm run typecheck # Type-check all workspaces
npm run prisma:validate --workspace=@drainwatch/api
npm run db:migrate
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

### Development demo accounts

The seed creates realistic development-only accounts. Do not use these credentials in production.

```text
Resident:    resident@drainwatch.demo / ResidentPass123!
Agency 1:    agency.one@drainwatch.demo / AgencyPass123!
Agency 2:    agency.two@drainwatch.demo / AgencyPass123!
Pending:     agency.pending@drainwatch.demo / AgencyPass123!
Coordinator: coordinator@drainwatch.demo / CoordinatorPass123!
Admin:       admin@drainwatch.demo / AdminPass123!
```

## Deploy the API to Render

Create a Render Web Service from the repository, or use the included `render.yaml` blueprint. Keep the service root at the repository root so npm workspaces resolve correctly. Render uses the following commands:

```text
Build: npm install && npm run prisma:generate --workspace=@drainwatch/api && npm run build --workspace=@drainwatch/api
Start: npm run start --workspace=@drainwatch/api
Health check: /api/health
```

Create the first migration against the development database with `npm run prisma:migrate --workspace=@drainwatch/api -- --name init`, commit `apps/api/prisma/migrations`, then Render applies committed migrations during each build with `npm run db:migrate:deploy`. Never use `prisma migrate dev` on Render.

Set `DATABASE_URL`, `BETTER_AUTH_URL` to the Render API URL, `WEB_ORIGIN` to the Vercel frontend URL, and `WEB_ORIGINS` to a comma-separated list of every permitted frontend origin. Set the R2 variables only on the API service. The API trusts Render's single reverse proxy hop and uses credentialed, allowlisted CORS for Better Auth cookies.
