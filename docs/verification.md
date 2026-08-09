# Weeklight verification record

Verified on August 8, 2026 from `codex/weeklight-build`.

## Automated checks

| Check | Result |
| --- | --- |
| `npm run lint` | Passed with zero warnings |
| `npm run typecheck` | Passed |
| `npm test` | 20 test files and 68 tests passed |
| `npm run test:coverage` | 89.10% statements, 78.98% branches, 84.74% functions, 91.71% lines |
| `npm run build` | Next.js 16.3.0 production build passed; all pages and route handlers compiled |
| `npm audit --omit=dev` | Zero production dependency vulnerabilities |
| `git diff --check` | Passed |

The tests cover week/date boundaries, urgency bands, task sorting and grouping, URL safety, input and backup validation, signed-session behavior, route guards, repository mapping, optimistic state changes, access-code UX, task links and completion, editor focus and keyboard behavior, desktop/mobile weekly views, drag-and-drop, settings, backup confirmation, undo, navigation, and the PWA manifest.

## Browser checks

The local production build was exercised with the opt-in in-memory demo repository and the real signed access-code boundary.

- 1280px desktop: seven-day week, paper-tab today treatment, quick add, task completion, deletion and Undo, All Tasks grouping, and settings were checked.
- 820px tablet: the planner switches to the readable vertical agenda and has no horizontal overflow.
- 390px mobile: the vertical week, bottom-sheet task editor, add controls, and navigation were checked with no horizontal overflow.
- Keyboard behavior: editor and settings dialogs receive initial focus, trap Tab focus, and close with Escape.
- Responsive task changes and course creation were confirmed in the interface.

## Security and data checks

- Supabase credentials and planner secrets are read only by server modules; no `NEXT_PUBLIC_` secret variables are used.
- The browser receives planner domain objects, never the service-role key.
- The access code is stored only as a scrypt hash and successful access creates an HTTP-only, SameSite=Lax, signed 90-day cookie (Secure in production).
- The migration enables row-level security without browser policies and provides an atomic backup-replacement function.
- `.env.local`, build output, coverage output, and local server logs are ignored by Git.

## External setup still required

Production persistence and deployment were not exercised because no Supabase or Vercel credentials were supplied. To finish the external setup:

1. Create a Supabase project and run `supabase/migrations/202608080001_create_weeklight.sql` in its SQL editor (or use `supabase db push` from a linked CLI).
2. Run `npm run hash-code -- "your private planner code"` and generate a separate random session secret of at least 32 characters.
3. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PLANNER_CODE_HASH`, and `PLANNER_SESSION_SECRET` in local/Vercel server-side environment settings.
4. Import the repository into Vercel, leave `WEEKLIGHT_DEMO_MODE` unset, and deploy after the migration is applied.

The complete commands and the local `.env` escaping rule are in the root README.
