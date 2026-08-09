import { getWeekDays, toDateKey } from "@/lib/domain/dates";
import { sortTasks } from "@/lib/domain/tasks";
import type { PlannerTask } from "@/lib/domain/types";
import { DayColumn } from "./day-column";
import { MobileDaySection } from "./mobile-day-section";

type WeekViewProps = {
  weekStart: Date;
  tasks: PlannerTask[];
  showCompleted: boolean;
  now: Date;
  onAdd: (date: string) => void;
  onEdit: (task: PlannerTask) => void;
  onToggle: (task: PlannerTask) => void;
  onMove: (taskId: string, date: string) => void;
};

export function WeekView(props: WeekViewProps) {
  const days = getWeekDays(props.weekStart);
  const visible = sortTasks(props.tasks.filter((task) => props.showCompleted || !task.completed));
  const byDay = (day: Date) => visible.filter((task) => task.dueDate === toDateKey(day));
  const weekTasks = days.flatMap(byDay);

  return (
    <section className="week-view" aria-label="Weekly planner">
      {!weekTasks.length ? (
        <div className="week-empty-note">
          <strong>Nothing due this week.</strong>
          <button type="button" onClick={() => props.onAdd(toDateKey(days[0]))}>Add Task</button>
        </div>
      ) : null}
      <div className="desktop-week" data-testid="desktop-week">
        {days.map((day) => (
          <DayColumn key={toDateKey(day)} day={day} now={props.now} tasks={byDay(day)} onAdd={props.onAdd} onEdit={props.onEdit} onToggle={props.onToggle} onMove={props.onMove} />
        ))}
      </div>
      <div className="mobile-week" data-testid="mobile-week">
        {days.map((day) => (
          <MobileDaySection key={toDateKey(day)} day={day} now={props.now} tasks={byDay(day)} onAdd={props.onAdd} onEdit={props.onEdit} onToggle={props.onToggle} />
        ))}
      </div>
    </section>
  );
}
