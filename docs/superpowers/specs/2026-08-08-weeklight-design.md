# Weeklight Product Design

## Product promise

Weeklight is a private, single-student weekly assignment planner. It opens to Sunday through Saturday, makes upcoming work readable in seconds, and keeps laptop and phone views synchronized without introducing accounts, projects, dashboards, or other productivity-system ceremony.

The supplied 64-section product brief is the authority for scope and copy. This document records the implementation decisions required to turn that brief into one coherent product.

## Architecture

Weeklight uses the Next.js App Router with a server-rendered protected planner page and a focused client-side planner workspace. Supabase/PostgreSQL is the canonical source of truth. All database access stays in server-only repository modules and is exposed to the client through session-protected route handlers. Visual components never import the database client.

The access flow uses a developer-generated scrypt planner-code hash and an independent HMAC session secret from environment variables. The server verifies the code with a timing-safe comparison and issues a signed, HTTP-only, same-site cookie for 90 days. The root page redirects an authorized device to `/planner`; every planner page and data route independently verifies the signed session.

The planner page loads a complete snapshot of tasks, courses, and preferences. The client applies mutations optimistically, sends validated changes to route handlers, then reconciles with the returned snapshot. Focus and reconnect events refresh the canonical snapshot. Failed writes keep the existing planner usable, restore the prior confirmed state, and explain the next action in nontechnical language.

## Data model

- `tasks`: UUID, title, optional course reference, due date, optional due time, optional normalized assignment URL, optional notes, completion state/timestamp, and audit timestamps.
- `courses`: UUID, case-insensitively unique name, one controlled pastel color token, and audit timestamps.
- `preferences`: one fixed row containing `show_completed`.

A task mutation can include a course name. The server reuses a matching course or creates one with the next pastel token, so course setup never blocks quick entry. A PostgreSQL function replaces courses, tasks, and preferences from a validated backup in one transaction.

## User experience

The only primary destinations are Week and All Tasks. Week is the default. Desktop uses a seven-column paper-agenda grid; mobile switches to a vertical sequence of day sections rather than shrinking the grid. All Tasks groups unfinished work into Overdue, Today, Tomorrow, This Week, and Later.

Task creation is one editor rendered as a centered dialog on larger screens and a bottom sheet on small screens. Task and due date are the only required fields. The title receives focus, `N` opens a new task outside form controls, Escape closes the editor, and Add Task buttons inside a day preselect that date.

Task cards separate course identity from urgency. A small pastel course chip identifies the class. The card background, left accent, and written status communicate automatically calculated urgency. The external-link control is distinct from the card edit action. Completion remains visible by default, deletion offers a temporary Undo action, and desktop cards can be dragged across day columns while retaining their time.

Settings remains one compact dialog with courses, the completed-task preference, and planner backup controls. Import validates the complete backup before showing a replacement confirmation; the server performs the replacement atomically.

## Visual system

The visual direction is a clean college paper agenda with the control clarity of Apple Reminders. The system font stack is exactly `Calibri, Aptos, "Segoe UI", Arial, sans-serif`.

Core tokens:

- Paper: `#F8F5EF`
- Surface: `#FFFDFC`
- Ink: `#2F312F`
- Muted ink: `#74766F`
- Rule: `#E6E0D8`
- Accent: `#7E7169`

Course colors use controlled lavender, blue, rose, peach, sage, lilac, and aqua tokens. Urgency colors progress through eucalyptus, pear, butter, amber, apricot, coral, and muted brick while retaining dark readable text.

The signature element is the **today paper tab**: the current day's compact header sits on a softly colored tab that appears tucked into the week, and a matching hairline runs down that day. It gives the user an immediate physical-planner landmark without decorative clutter. This is the one deliberate visual flourish; everything around it remains quiet.

Desktop sketch:

```text
┌ Weeklight ───── Aug 9–15  ‹ Today › ───── Week  All tasks  + Add ┐
├──── SUN ────┬──── MON ────┬── TODAY TAB ──┬──── WED ──── ... ┤
│ task        │ task        │ task          │                 │
│ no work     │ + Add       │ task          │                 │
└─────────────┴─────────────┴───────────────┴─────────────────┘
```

Mobile sketch:

```text
Weeklight                      ⚙
‹       Aug 9–15       ›   Today
Week   All tasks

TODAY · MONDAY, AUGUST 10
  task card
  task card

TUESDAY · AUGUST 11
  No assignments       + Add
                                      (+)
```

## Date, sorting, and urgency rules

Weeks always start Sunday. Calendar calculations use local calendar dates rather than elapsed 24-hour arithmetic so DST, month, year, and leap-year boundaries remain correct. Within a date, timed tasks precede untimed tasks; ties use creation time and then ID for stability.

Timed tasks use their actual local deadline. Untimed tasks are due at local end-of-day. Completed always overrides deadline status. Remaining-day states are: safe above seven days; approaching at five through seven; soon at three through four; two-days at two; tomorrow at one; today at zero; overdue below zero.

## Validation and safety

Zod schemas validate every incoming mutation and imported backup on the server. Titles and course names are trimmed and length-limited; notes are plain text; URLs accept HTTP/HTTPS only and receive `https://` when an otherwise valid hostname lacks a scheme. React renders all user content as text. External links use a new tab with `noopener noreferrer`.

Only server modules can read the Supabase service-role key, planner-code hash, or session secret. The repository contains `.env.example` with names and generation instructions but no credentials.

## PWA and performance

Next metadata supplies the manifest, theme metadata, favicon, maskable app icon, and Apple touch icon. A small service worker caches only the application shell/static assets and navigation responses that have already been loaded; it does not claim offline editing. Dynamic writes always go to protected server routes.

The project uses React state rather than a global state framework, Lucide for one consistent icon set, date-fns for date semantics, and custom dialog/toast primitives instead of a large component framework.

## Test strategy

Vitest covers dates, urgency, sorting, URL normalization, schemas, sessions, backup validation, and planner state transitions. Testing Library exercises access, task creation/edit/completion/deletion/undo, course suggestions, navigation, completed preference, dialog keyboard behavior, and responsive DOM variants. Route/data boundaries use injected repositories in tests so cloud persistence and server failures are verified without real credentials. A production build, lint, type check, manifest validation, and browser-sized visual pass complete verification.

## Deliberate non-goals

No accounts, profiles, analytics, grades, priorities, calendar integration, reminders, uploads, collaboration, gamification, AI, dashboards, or full offline synchronization are included. These omissions are product decisions, not future placeholders.

