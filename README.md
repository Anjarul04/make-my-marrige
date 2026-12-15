# Make My Marriage

Make My Marriage is an Indian wedding planning application. Its MVP covers
custom authentication and wedding setup, a planning dashboard, events, guests
and households, tasks, and budget and expense management. The account owner is
the only manager in the MVP; wedding data is isolated by wedding ownership.

The application uses Next.js App Router and Route Handlers in a TypeScript
modular monolith, with MongoDB Atlas through Mongoose. The product, data, and
architecture references live in [`docs/`](docs/). Read the relevant document
before implementing a feature. `docs/API Design.md` currently duplicates the
PRD; API route details are in the API Architecture section of
[`docs/System Architecture Design.md`](docs/System%20Architecture%20Design.md).

## Local setup

Use Node.js 24 or a compatible current LTS release and npm:

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` using your shell or editor before setting
local environment values.

The app does not connect to MongoDB during startup. Set `MONGODB_URI` only when
database-backed work is being developed against an approved non-production
database.

## Quality commands

```bash
npm run lint
npm run typecheck
npm run format:check
npm test
npm run test:e2e
npm run build
```

Vitest is configured for unit tests under `src/`; Playwright is configured for
browser tests under `tests/e2e/`. Browser binaries may need installation with
`npx playwright install chromium` before running end-to-end tests.

## Project structure

- `src/app/`: pages, layouts, and REST Route Handlers.
- `src/modules/`: business logic, validation, and repositories grouped by
  product module.
- `src/models/`: Mongoose models.
- `src/components/`: shared UI and product components.
- `src/lib/`, `src/config/`, `src/hooks/`, and `src/types/`: shared utilities,
  configuration, hooks, and types.
- `tests/`: integration and end-to-end tests.

See [`AGENTS.md`](AGENTS.md) for persistent implementation conventions.
