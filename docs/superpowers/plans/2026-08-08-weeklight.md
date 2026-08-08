# Weeklight Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a polished, private, cloud-synchronized weekly college assignment planner for one student.

**Architecture:** Next.js App Router serves a protected planner snapshot from a server-only Supabase repository. A small optimistic React workspace talks to validated, session-protected route handlers; utility modules own date, urgency, sorting, URL, and backup semantics.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Supabase/PostgreSQL, date-fns, Lucide, Zod, Vitest, Testing Library

## Global Constraints

- Weeklight is for exactly one person and has no account, signup, profile, workspace, role, billing, or collaboration model.
- The only primary views are Week and All Tasks; the week is Sunday through Saturday.
- Task and due date are the only required task fields; urgency is automatic and has no manual priority.
- The browser never receives the planner code hash, session secret, or database service credentials.
- Product copy never exposes database, API, token, session, JSON, or other implementation terminology.
- Mobile uses vertical day sections; desktop uses a seven-column week; neither may create horizontal page scrolling.
- The type stack is `Calibri, Aptos, "Segoe UI", Arial, sans-serif`; motion is restrained and respects reduced-motion.
- No AI, notifications, habits, timers, scoring, analytics, grade tracking, Kanban, subtasks, integrations, sharing, or billing.

---

## File map

- `src/app`: metadata, access page, protected planner page, and session/data route handlers.
- `src/components/access`: planner-code form.
- `src/components/planner`: workspace, navigation, week/all-tasks views, cards, editors, settings, toast, and PWA registration.
- `src/lib/domain`: dependency-free date, urgency, task sorting, URL, validation, backup, and fixture logic.
- `src/lib/server`: environment, signed session, Supabase client, repository, and route guards.
- `src/lib/client`: API client and optimistic workspace reducer.
- `supabase/migrations`: reproducible PostgreSQL schema and atomic backup import function.
- `public`: application/service-worker and PWA icon assets.
- `tests`: unit, component, accessibility, and contract tests.

### Task 1: Toolchain and domain contracts

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `vitest.config.ts`, `vitest.setup.ts`
- Create: `src/lib/domain/types.ts`, `src/lib/domain/dates.test.ts`, `src/lib/domain/urgency.test.ts`, `src/lib/domain/tasks.test.ts`, `src/lib/domain/urls.test.ts`
- Create: `src/lib/domain/dates.ts`, `src/lib/domain/urgency.ts`, `src/lib/domain/tasks.ts`, `src/lib/domain/urls.ts`

**Interfaces:**
- Produces: `PlannerTask`, `Course`, `Preferences`, `PlannerSnapshot`, `getWeekDays`, `getWeekRangeLabel`, `getTaskUrgency`, `sortTasks`, `normalizeAssignmentUrl`.

- [ ] Write exact boundary tests for Sunday weeks, end-of-month, end-of-year, leap day, all urgency bands, timed/untimed deadlines, stable task ordering, and URL scheme/host rejection.
- [ ] Run the domain suite and confirm it fails because the modules do not exist.
- [ ] Implement the smallest typed domain modules that satisfy those tests.
- [ ] Run the domain suite and type check until both exit successfully.

### Task 2: Validation, sessions, and database contract

**Files:**
- Create: `src/lib/domain/validation.test.ts`, `src/lib/domain/backup.test.ts`, `src/lib/server/session.test.ts`
- Create: `src/lib/domain/validation.ts`, `src/lib/domain/backup.ts`, `src/lib/server/env.ts`, `src/lib/server/session.ts`, `src/lib/server/guard.ts`
- Create: `src/lib/server/supabase.ts`, `src/lib/server/planner-repository.ts`
- Create: `supabase/migrations/202608080001_create_weeklight.sql`, `.env.example`, `scripts/hash-planner-code.mjs`

**Interfaces:**
- Consumes: domain types and URL normalization from Task 1.
- Produces: task/course/preference/backup Zod schemas; `verifyPlannerCode`, `createSessionToken`, `verifySessionToken`; `PlannerRepository` CRUD and atomic import methods.

- [ ] Write tests proving empty/oversized fields, invalid dates/colors/URLs, malformed backups, expired/tampered sessions, and wrong planner codes are rejected.
- [ ] Run the focused tests and confirm the expected missing-export failures.
- [ ] Implement server-only environment parsing, scrypt code verification, HMAC session tokens, guarded Supabase creation, and repository mappings.
- [ ] Add SQL tables, constraints, indexes, timestamp triggers, default preference row, and a transactional `replace_planner_backup` function.
- [ ] Re-run focused tests, all domain tests, and type check.

### Task 3: App shell, access, and protected APIs

**Files:**
- Create: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/app/planner/page.tsx`, `src/app/loading.tsx`, `src/app/not-found.tsx`
- Create: `src/app/api/access/route.ts`, `src/app/api/access/route.test.ts`, `src/app/api/planner/route.ts`
- Create: `src/app/api/tasks/route.ts`, `src/app/api/tasks/[taskId]/route.ts`, `src/app/api/courses/[courseId]/route.ts`, `src/app/api/preferences/route.ts`, `src/app/api/backup/route.ts`, `src/app/api/backup/import/route.ts`
- Create: `src/lib/server/responses.ts`, `src/components/access/planner-access.tsx`, `src/components/access/planner-access.test.tsx`

**Interfaces:**
- Consumes: session, repository, and schemas from Task 2.
- Produces: protected REST-shaped route contracts and the authorized `/planner` entry point.

- [ ] Write route and component tests for correct/incorrect planner codes, cookie persistence attributes, protected-route rejection, validation failures, and friendly response copy.
- [ ] Confirm access tests fail against missing handlers/components.
- [ ] Implement redirecting access/protected pages, access form states, uniform authorization checks, and validated route handlers.
- [ ] Run access/route tests plus lint and type check.

### Task 4: Optimistic workspace behavior

**Files:**
- Create: `src/lib/client/planner-api.ts`, `src/lib/client/planner-state.ts`, `src/lib/client/planner-state.test.ts`
- Create: `src/components/planner/planner-workspace.tsx`, `src/components/planner/planner-workspace.test.tsx`
- Create: `src/components/planner/toast-region.tsx`, `src/hooks/use-refresh-on-focus.ts`

**Interfaces:**
- Consumes: protected route contracts and `PlannerSnapshot`.
- Produces: local snapshot actions for create/update/complete/delete/undo/move/reconcile, mutation rollback, toast feedback, and focus/online refresh.

- [ ] Write reducer and workspace tests for optimistic create/edit/toggle/delete/undo/move, reconciliation, double-submit prevention, and failed-write restoration with friendly messaging.
- [ ] Confirm tests fail on missing state and workspace modules.
- [ ] Implement the pure reducer, fetch wrapper, mutation coordinator, toast region, and focus/online refresh.
- [ ] Run the focused tests and full unit suite.

### Task 5: Weekly and all-task views

**Files:**
- Create: `src/components/planner/top-navigation.tsx`, `week-navigator.tsx`, `view-switcher.tsx`, `week-view.tsx`, `day-column.tsx`, `mobile-day-section.tsx`, `all-tasks-view.tsx`
- Create: `src/components/planner/task-card.tsx`, `task-checkbox.tsx`, `course-badge.tsx`, `urgency-indicator.tsx`
- Create: `src/components/planner/week-view.test.tsx`, `all-tasks-view.test.tsx`, `task-card.test.tsx`

**Interfaces:**
- Consumes: workspace actions, date/urgency/sorting utilities.
- Produces: desktop seven-column and mobile vertical-week renderers, grouped chronological task view, and accessible card controls.

- [ ] Write component tests for current-day emphasis, empty states, show/hide completed, chronological groups, link isolation/safety, checkbox labels, day preselection, and desktop drag payload/drop dates.
- [ ] Confirm the component suite fails because view components are absent.
- [ ] Implement semantic views and compact task cards with text-plus-color urgency, stable sorting, and pointer/keyboard-safe controls.
- [ ] Add desktop drag/drop with preserved time and mobile editing fallback.
- [ ] Run view tests, accessibility assertions, lint, and type check.

### Task 6: Task editor and course suggestions

**Files:**
- Create: `src/components/planner/task-editor.tsx`, `course-combobox.tsx`, `dialog.tsx`
- Create: `src/components/planner/task-editor.test.tsx`, `course-combobox.test.tsx`, `dialog.test.tsx`

**Interfaces:**
- Consumes: planner courses and create/update actions.
- Produces: shared add/edit form, desktop dialog, mobile bottom sheet, course autocomplete/free entry, delete action, and `N` shortcut.

- [ ] Write tests for required fields, initial focus, preselected date, create/edit values, URL error, course suggestions, free course creation, Escape, focus return, logical labels, and `N` suppression inside editable controls.
- [ ] Confirm editor tests fail before implementation.
- [ ] Implement an accessible native-dialog wrapper and responsive sheet styling without a component framework.
- [ ] Implement schema-aligned form handling, suggestions, submission locking, delete, and keyboard shortcut.
- [ ] Run editor tests and the full component suite.

### Task 7: Settings and atomic planner backups

**Files:**
- Create: `src/components/planner/settings-dialog.tsx`, `course-settings.tsx`, `data-settings.tsx`
- Create: `src/components/planner/settings-dialog.test.tsx`, `data-settings.test.tsx`
- Modify: `src/lib/client/planner-api.ts`, `src/components/planner/planner-workspace.tsx`

**Interfaces:**
- Consumes: course/preference/backup routes.
- Produces: course rename/color editing, completed-task preference, backup download, validated upload, and explicit replacement confirmation.

- [ ] Write tests for controlled course colors, preference persistence, exported metadata/content, invalid-file rejection, confirmation copy, and full snapshot reconciliation after import.
- [ ] Confirm focused tests fail before settings implementation.
- [ ] Implement compact settings sections and client-side file parsing while retaining server validation as authoritative.
- [ ] Run settings tests and all unit/component tests.

### Task 8: Styling, responsive polish, and PWA

**Files:**
- Modify: `src/app/globals.css`, `src/app/layout.tsx`, all planner components where semantic class names are needed.
- Create: `src/app/manifest.ts`, `src/components/planner/pwa-registration.tsx`, `public/sw.js`, `public/icon.svg`, `public/icon-maskable.svg`, `public/favicon.svg`
- Create: `tests/manifest.test.ts`, `tests/responsive-contract.test.tsx`, `tests/accessibility.test.tsx`

**Interfaces:**
- Consumes: complete planner semantics.
- Produces: centralized paper/course/urgency tokens, today paper tab, desktop/tablet/mobile layouts, reduced motion, focus visibility, and installable metadata.

- [ ] Write manifest and markup-contract tests for icon sizes, standalone mode, no horizontal week grid on mobile, named icon buttons, dialog semantics, and reduced-motion CSS.
- [ ] Confirm these tests fail against missing metadata/styles.
- [ ] Implement the approved Calibri paper-agenda design, 12–16px card radii, 150–200ms transitions, and responsive breakpoints.
- [ ] Add service-worker registration and conservative same-origin shell/navigation caching without offline mutation claims.
- [ ] Run all tests, lint, type check, and production build.

### Task 9: Development fixtures and documentation

**Files:**
- Create: `src/lib/domain/fixtures.ts`, `scripts/seed-development.mjs`
- Modify: `README.md`

**Interfaces:**
- Produces: opt-in ECON/COMP/BUSI/HNUR development data and exact local/Supabase/Vercel/PWA/backup setup instructions.

- [ ] Add a fixture contract test proving sample data is opt-in and covers timed link, tomorrow, Friday, and next-week cases.
- [ ] Implement the seed script so it refuses production and requires explicit `npm run seed:dev` invocation.
- [ ] Document environment names, planner-code hash generation, migration application, commands, Vercel deployment, Home Screen use, architecture, and backup behavior.
- [ ] Run fixture tests and execute the hash script with a disposable example to verify output shape.

### Task 10: Final product verification

**Files:**
- Create: `docs/verification.md`
- Modify: any file whose behavior fails verification.

**Interfaces:**
- Consumes: the complete application.
- Produces: evidence for product, security, responsive, accessibility, database-contract, PWA, and build readiness.

- [ ] Run the full Vitest suite once with coverage and record the exact passing/failing totals.
- [ ] Run ESLint, `tsc --noEmit`, and `next build` as separate fresh commands.
- [ ] Start the production server in fixture mode and exercise access, create, edit, complete, undo delete, week navigation, All Tasks, settings, and backup flows at desktop and mobile sizes.
- [ ] Inspect desktop and mobile screenshots for spacing, overflow, today visibility, urgency legibility, card density, focus, empty states, and accidental template styling; revise and repeat checks.
- [ ] Search the client bundle/source boundary for planner hashes, session secrets, service-role values, unsafe URL handling, and technical product copy.
- [ ] Re-read all 64 brief sections and record each result or honest external-credential limitation in `docs/verification.md`.

