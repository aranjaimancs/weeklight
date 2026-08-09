import { format, isSameDay } from "date-fns";
import { Plus } from "lucide-react";
import { toDateKey } from "@/lib/domain/dates";
import type { PlannerTask } from "@/lib/domain/types";
import { TaskCard } from "./task-card";

type MobileDaySectionProps = {
  day: Date;
  now: Date;
  tasks: PlannerTask[];
  onAdd: (date: string) => void;
  onEdit: (task: PlannerTask) => void;
  onToggle: (task: PlannerTask) => void;
};

export function MobileDaySection({ day, now, tasks, onAdd, onEdit, onToggle }: MobileDaySectionProps) {
  const today = isSameDay(day, now);
  const dateKey = toDateKey(day);
  return (
    <section className="mobile-day" data-mobile-day data-today={today || undefined}>
      <header className="mobile-day-header">
        <div>
          {today ? <span className="mobile-today-label">Today</span> : null}
          <h2>{format(day, "EEEE")}</h2>
        </div>
        <time dateTime={dateKey}>{format(day, "MMMM d")}</time>
      </header>
      <div className="mobile-day-tasks">
        {tasks.length ? tasks.map((task) => (
          <TaskCard key={task.id} task={task} now={now} onEdit={onEdit} onToggle={onToggle} />
        )) : (
          <div className="mobile-empty">
            <span>No assignments</span>
            <button type="button" onClick={() => onAdd(dateKey)}><Plus size={14} /> Add</button>
          </div>
        )}
      </div>
    </section>
  );
}
