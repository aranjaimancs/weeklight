# All Tasks Due-Date Labels Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace urgency wording on individual All Tasks cards with the task's formatted due date, appending `(Tomorrow)` only when the due date is tomorrow.

**Architecture:** Keep task urgency calculation and styling unchanged. Add an optional display label at the reusable `TaskCard` boundary, then have `AllTasksView` derive and supply the view-specific date label while all weekly-view callers continue using the default urgency label.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 6, date-fns 4, Vitest, Testing Library

## Global Constraints

- All Tasks section headings remain unchanged.
- Weekly desktop and mobile cards retain their current urgency wording.
- Due dates render as `MMM d`; only tomorrow appends ` (Tomorrow)`.
- No dependency or database changes.

---

### Task 1: Render view-specific due-date labels

**Files:**
- Create: `src/components/planner/all-tasks-view.test.tsx`
- Modify: `src/components/planner/all-tasks-view.tsx`
- Modify: `src/components/planner/task-card.tsx`
- Modify: `src/components/planner/urgency-indicator.tsx`

**Interfaces:**
- Consumes: `PlannerTask.dueDate: string`, `AllTasksView.now: Date`, and `fromDateKey(dateKey: string): Date`.
- Produces: optional `TaskCard.statusLabel?: string` and `UrgencyIndicator.label?: string`; omitted labels retain `URGENCY_LABELS[urgency]`.

- [x] **Step 1: Write the failing component test**

Create `src/components/planner/all-tasks-view.test.tsx` with literal fixtures due tomorrow, later, and completed. Render `AllTasksView` with `now={new Date(2026, 7, 9, 12)}` and assert the real UI contains `Aug 10 (Tomorrow)`, `Aug 12`, and `Aug 8`, does not contain `Coming soon`, and still contains the `Tomorrow`, `This Week`, and `Completed` section headings.

```tsx
expect(screen.getByText("Aug 10 (Tomorrow)")).toBeInTheDocument();
expect(screen.getByText("Aug 12")).toBeInTheDocument();
expect(screen.getByText("Aug 8")).toBeInTheDocument();
expect(screen.queryByText("Coming soon")).not.toBeInTheDocument();
expect(screen.getByRole("heading", { name: "Tomorrow" })).toBeInTheDocument();
expect(screen.getByRole("heading", { name: "This Week" })).toBeInTheDocument();
expect(screen.getByRole("heading", { name: "Completed" })).toBeInTheDocument();
```

- [x] **Step 2: Run the focused test and verify RED**

Run: `npm test -- src/components/planner/all-tasks-view.test.tsx`

Expected: FAIL because current cards render `Tomorrow`, `Coming soon`, and `Completed` urgency labels instead of literal due-date labels.

- [x] **Step 3: Add the minimal presentation-label interface**

Update `TaskCardProps` and its `UrgencyIndicator` call:

```tsx
statusLabel?: string;

<UrgencyIndicator urgency={urgency} label={statusLabel} />
```

Update `UrgencyIndicator`:

```tsx
export function UrgencyIndicator({ urgency, label }: { urgency: TaskUrgency; label?: string }) {
  return <span className="urgency-label">{label ?? URGENCY_LABELS[urgency]}</span>;
}
```

- [x] **Step 4: Derive and supply All Tasks labels**

In `AllTasksView`, use `addDays`, `format`, and `isSameDay` with `fromDateKey`:

```tsx
function formatDueDateLabel(dueDate: string, now: Date): string {
  const due = fromDateKey(dueDate);
  const date = format(due, "MMM d");
  return isSameDay(due, addDays(now, 1)) ? `${date} (Tomorrow)` : date;
}
```

Pass `statusLabel={formatDueDateLabel(task.dueDate, now)}` to both unfinished and completed `TaskCard` instances in All Tasks only.

- [x] **Step 5: Verify GREEN and regression coverage**

Run: `npm test -- src/components/planner/all-tasks-view.test.tsx src/components/planner/task-card.test.tsx`

Expected: both test files pass, including the existing task-card assertion that default weekly-style usage still renders `Tomorrow`.

- [x] **Step 6: Verify the complete project**

Run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build`. All commands must pass without warnings or errors.

- [x] **Step 7: Commit, merge, and push**

Commit the implementation on `codex/all-tasks-due-dates`, fast-forward `main`, rerun `npm test` on `main`, then push `main` to `origin`.

```bash
git add src/components/planner/all-tasks-view.test.tsx src/components/planner/all-tasks-view.tsx src/components/planner/task-card.tsx src/components/planner/urgency-indicator.tsx docs/superpowers/plans/2026-08-09-all-tasks-due-date-labels.md
git commit -m "feat: show due dates on All Tasks cards"
git switch main
git merge --ff-only codex/all-tasks-due-dates
npm test
git push origin main
```
