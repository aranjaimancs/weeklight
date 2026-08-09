# Weeklight

Weeklight is a private, single-user weekly college assignment planner. It keeps one student’s tasks synchronized between laptop and phone, shows automatic deadline urgency, and stays intentionally smaller than a general-purpose productivity system.

## Features

- Sunday-to-Saturday desktop planner and a first-class vertical mobile week
- Chronological All Tasks view
- Quick task creation, editing, completion, deletion with Undo, and desktop drag-and-drop
- Automatic green-to-red deadline urgency with written status labels
- Course autocomplete, automatic course creation, and editable pastel course colors
- Optional assignment links with safe URL normalization
- 90-day private device access using one planner code—no accounts or signup
- Cloud persistence through Supabase/PostgreSQL
- Planner backup export and atomic import
- Installable PWA with Home Screen icons and a conservative application-shell cache

## Tech stack

- Next.js App Router, React, and TypeScript
- Tailwind CSS build tooling plus a project-specific CSS token system
- Supabase/PostgreSQL through a server-only data layer
- date-fns, Lucide icons, and Zod
- Vitest and Testing Library

## Local development

Requirements:

- Node.js 20.9 or newer
- npm
- A Supabase project for persistent data, or the local visual demo mode described below

Install and prepare assets:

```bash
npm install
npm run icons
```

Copy `.env.example` to `.env.local`, fill in the values, then start Weeklight:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Local visual demo mode

To inspect the interface before connecting Supabase, set `WEEKLIGHT_DEMO_MODE=true` in `.env.local`. The server then uses opt-in, in-memory ECON/COMP/BUSI/HNUR samples. Demo changes last only for the current development-server process; this mode is not a production persistence option.

The planner-code hash and session secret are still required so the real access boundary is exercised. `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` may be syntactically valid placeholders only while demo mode is enabled.

## Environment variables

All variables are server-only. Never prefix any of these with `NEXT_PUBLIC_`.

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Project URL from Supabase project settings |
| `SUPABASE_SERVICE_ROLE_KEY` | Service-role key used only by Next.js server modules |
| `PLANNER_CODE_HASH` | scrypt hash of the private planner code |
| `PLANNER_SESSION_SECRET` | Independent random secret used to sign device sessions; at least 32 characters |
| `WEEKLIGHT_DEMO_MODE` | Optional local-only `true` switch for in-memory sample data |

Use separate values for the planner code and session secret. Rotating `PLANNER_SESSION_SECRET` invalidates every authorized device.

## Database setup

1. Create a Supabase project.
2. In the Supabase SQL editor, run [`supabase/migrations/202608080001_create_weeklight.sql`](supabase/migrations/202608080001_create_weeklight.sql).
3. Add the project URL and service-role key to `.env.local` and to the Vercel project settings.

The migration creates only `tasks`, `courses`, and a single `preferences` row. Row-level security is enabled with no browser policies; Weeklight uses the service role only inside protected server code. The migration also creates the transactional `replace_planner_backup` function used by imports.

If the Supabase CLI is installed and linked, the migration can instead be applied with:

```bash
supabase db push
```

Development samples are never inserted automatically. To add them deliberately to a non-production Supabase project:

```bash
npm run seed:dev
```

## Planner code setup

Choose a private code that is easy for the intended student to enter but difficult to guess. Generate its scrypt hash:

```bash
npm run hash-code -- "your private planner code"
```

Copy only the generated `scrypt-v1$...` value into `PLANNER_CODE_HASH`. Do not put the original code in source control or any browser-exposed variable.

Next.js expands dollar-prefixed references inside local `.env` files. When pasting the hash into `.env.local`, escape both separators as `\$` (for example, `scrypt-v1\$salt\$digest`). In Vercel’s Environment Variables UI, use the raw generated value without backslashes.

Generate an independent session secret, for example:

```bash
openssl rand -base64 48
```

Store that value in `PLANNER_SESSION_SECRET`. A successful planner-code check creates an HTTP-only, same-site cookie for 90 days; secure cookies are enforced in production.

## Development commands

```bash
npm run dev            # start development server
npm test               # run the automated suite once
npm run test:watch     # watch tests
npm run test:coverage  # coverage report
npm run lint           # ESLint with zero warnings allowed
npm run typecheck      # TypeScript without emitting files
npm run icons          # regenerate PNG PWA icons from project SVG marks
npm run seed:dev       # explicitly seed a non-production Supabase project
```

## Production build

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

## Vercel deployment

1. Push the repository to GitHub and import it into Vercel as a Next.js project.
2. Add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PLANNER_CODE_HASH`, and `PLANNER_SESSION_SECRET` in **Project Settings → Environment Variables** for Production and Preview as appropriate.
3. Do not set `WEEKLIGHT_DEMO_MODE=true` in Vercel.
4. Apply the database migration to the Supabase project before the first visit.
5. Deploy. Vercel uses `npm run build` automatically.

No end-user Vercel or Supabase access is needed after developer setup.

## PWA

Weeklight provides a web app manifest, 192px/512px/maskable icons, an Apple touch icon, standalone metadata, and a small service worker. On iPhone, open the deployed site in Safari and use **Share → Add to Home Screen**. On supported desktop and Android browsers, use the browser’s install action.

The service worker keeps already-loaded screens and static assets available during a temporary connection loss. Editing remains online-first; Weeklight does not claim full offline synchronization.

## Architecture

The root and planner pages verify a signed device session on the server. The protected planner page loads a complete snapshot from `src/lib/server/planner-repository.ts`. Client interactions update the current snapshot optimistically, send validated requests through protected route handlers, and reconcile with the returned cloud snapshot. Focus and reconnect events refresh the data.

Raw Supabase calls stay inside `src/lib/server`; React components receive domain objects and never receive service credentials. Shared domain modules centralize dates, urgency, sorting, URLs, validation, and backup contracts.

## Backup

In **Settings → Planner backup**, **Export Planner Backup** downloads a versioned `.weeklight` file containing tasks, courses, and preferences. Import validates the whole file on the client and server, warns before replacement, and calls one PostgreSQL function so replacement succeeds or fails as a single transaction.
