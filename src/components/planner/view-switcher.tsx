export type PlannerView = "week" | "all";

export function ViewSwitcher({ view, onChange }: { view: PlannerView; onChange: (view: PlannerView) => void }) {
  return (
    <nav className="view-switcher" aria-label="Planner views">
      <button type="button" aria-current={view === "week" ? "page" : undefined} onClick={() => onChange("week")}>Week</button>
      <button type="button" aria-current={view === "all" ? "page" : undefined} onClick={() => onChange("all")}>All Tasks</button>
    </nav>
  );
}
