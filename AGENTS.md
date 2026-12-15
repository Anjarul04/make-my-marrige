<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Make My Marriage development instructions

## Project and MVP

Make My Marriage is an Indian wedding planning application. The MVP includes
custom authentication and wedding setup, a dashboard, event management, guest
and household management, wedding tasks, and budget and expense tracking. One
account owner manages one active wedding. Family collaboration, guest-facing
invitations, vendor management, and other roadmap items are future work; do not
implement them without approval.

Read the relevant files in `docs/` before implementing a feature. The product,
database, and architecture documents are the source of truth. `docs/API
Design.md` currently duplicates the PRD; do not assume it defines API
conventions. Use the API architecture in `docs/System Architecture Design.md`
and report material document conflicts before architecture-related changes.
Do not change approved architecture without approval.

## Approved stack and architecture

- Next.js App Router, React, and strict TypeScript.
- Tailwind CSS, shadcn/ui, and Lucide React.
- Next.js Route Handlers implement the REST API; do not add Express or another
  backend service.
- Use a modular monolith. Route Handlers handle HTTP concerns and delegate
  business logic to `src/modules/`.
- MongoDB Atlas through Mongoose.
- Custom authentication with Argon2id password hashes and MongoDB-backed,
  opaque sessions. Do not use Auth.js, NextAuth, JWT sessions, or bcrypt.
- Zod validates environment values, request bodies, query parameters, and
  other untrusted input. React Hook Form with Zod resolver handles forms.
- Vercel is the application deployment target.

Do not introduce unnecessary dependencies or implement future features without
approval.

## Folder responsibilities

- `src/app/`: pages, layouts, and thin versioned REST Route Handlers.
- `src/components/`: shared UI, layouts, and feature presentation components.
- `src/modules/`: business rules, services, validation schemas, repositories,
  and module types.
- `src/models/`: Mongoose schemas and models only.
- `src/lib/`: shared server utilities, including database and authentication
  primitives when introduced.
- `src/config/`: application configuration and validated environment values.
- `src/hooks/`: reusable client-side React hooks.
- `src/types/`: genuinely shared types; keep feature-specific types in modules.
- `public/`: static assets only.
- `tests/`: integration and end-to-end tests; colocate focused unit tests with
  their source where useful.

Create files only when they have a clear responsibility. Keep dependencies
between business modules explicit and avoid circular imports.

## Data and Mongoose

- Follow `docs/Database Design.md` for collections, fields, indexes, references,
  and deletion behavior.
- Reuse the Mongoose connection across Next.js development reloads; do not open
  a new connection per request.
- Keep database access in module repositories or clearly scoped data-access
  functions, not in UI components.
- Validate and normalize values before persistence. Do not pass untrusted
  objects directly into MongoDB filters or update operators.
- Every wedding-owned record and read, update, or delete operation must be
  scoped to the authenticated user's wedding. Never rely on an ID alone for
  authorization.
- Preserve the document's ownership and relationship invariants. Use
  transactions where the documented operation requires atomic multi-document
  changes and the deployment supports them.
- Never connect to a production database during local development or
  scaffolding.

## Authentication and sessions

- Hash passwords with Argon2id. Never store or log plain-text passwords.
- Generate high-entropy opaque session tokens, store only a secure verifier or
  hash in the sessions collection, and set the raw token only in an HTTP-only,
  secure-in-production, same-site cookie with an appropriate path and expiry.
- Rotate or invalidate sessions as required by the documented lifecycle. Check
  session expiry and account status on protected requests.
- Apply authentication, authorization, CSRF protections appropriate to cookie
  authentication, and rate limits to sensitive flows.
- Never expose passwords, session tokens, reset tokens, secrets, or private
  guest data in responses or logs.

## API and validation

- The requested scaffold reserves `src/app/api/v1/`, but the endpoint examples
  in `docs/System Architecture Design.md` use unversioned `/api/...` paths.
  `docs/API Design.md` currently duplicates the PRD. Do not implement endpoint
  paths until the API documentation is reconciled; report this discrepancy
  before API work. Follow documented behavior and response conventions and do
  not invent endpoints or response fields.
- Keep Route Handlers thin: parse the request, authenticate and authorize,
  call a module service, and map the result to an HTTP response.
- Use Zod schemas for every external input. Return consistent success and error
  envelopes following the architecture document. Do not expose internal error
  details to clients.
- Use appropriate HTTP status codes and centralize shared error mapping where
  useful. Log actionable operational context without sensitive values.

## TypeScript and code style

- Keep TypeScript strict. Avoid `any`; prefer inferred types and `unknown` at
  trust boundaries, then validate or narrow them.
- Use the `@/*` alias for imports from `src/`.
- Use clear names: PascalCase for React components and model classes,
  camelCase for functions and variables, and schema names ending in `Schema`.
- Prefer small, cohesive functions and immutable data transformations.
- Keep server-only modules out of client component import graphs.
- Format with Prettier and preserve accessible labels, semantics, and keyboard
  behavior in UI components.

## Testing and quality

- Add unit tests for business rules and validation, integration tests for
  database and ownership behavior, and end-to-end coverage for user journeys as
  the corresponding features are implemented.
- Run relevant lint, type, formatting, and test checks after implementation;
  run a production build for changes that affect application compilation.
- Do not claim a check passed unless it was run and passed.

## Git and changes

- Keep changes focused and reviewable. Do not commit, push, or rewrite history
  unless explicitly requested.
- Do not remove project documentation or overwrite useful existing code.
- Never commit secrets, local environment files, generated credentials, or
  production data.
