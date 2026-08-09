import { Plus, Settings } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { WeekNavigator } from "./week-navigator";
import { ViewSwitcher, type PlannerView } from "./view-switcher";

type TopNavigationProps = {
  view: PlannerView;
  weekStart: Date;
  onView: (view: PlannerView) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onAdd: () => void;
  onSettings: () => void;
};

export function TopNavigation(props: TopNavigationProps) {
  return (
    <header className="top-navigation">
      <div className="brand-row">
        <a className="wordmark" href="/planner" aria-label={`${APP_CONFIG.name} week view`}>
          <span className="wordmark-sun" aria-hidden="true" />
          {APP_CONFIG.name}
        </a>
        <div className="desktop-actions">
          <button type="button" className="primary-button add-task-button" onClick={props.onAdd}><Plus size={17} /> Add Task</button>
          <button type="button" className="icon-button settings-button" onClick={props.onSettings} aria-label="Open settings"><Settings size={18} /></button>
        </div>
      </div>
      <div className="planner-toolbar">
        <ViewSwitcher view={props.view} onChange={props.onView} />
        <WeekNavigator weekStart={props.weekStart} onPrevious={props.onPrevious} onNext={props.onNext} onToday={props.onToday} />
      </div>
    </header>
  );
}
