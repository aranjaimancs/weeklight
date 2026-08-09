import { format, isSameDay } from "date-fns";
import { Plus } from "lucide-react";
import { toDateKey } from "@/lib/domain/dates";
import type { PlannerTask } from "@/lib/domain/types";
import { TaskCard } from "./task-card";

type DayColumnProps = {
  day: Date;
  now: Date;
  tasks: PlannerTask[];
  onAdd: (date: string) => void;
  onEdit: (task: PlannerTask) => void;
  onToggle: (task: PlannerTask) => void;
  onMove: (taskId: string, date: string) => void;
};

export function DayColumn({ day, now, tasks, onAdd, onEdit, onToggle, onMove }: DayColumnProps) {
  const dateKey = toDateKey(day);
  const today = isSameDay(day, now);
  return (
    <section
      className="day-column"
      data-day-column
      data-today={today || undefined}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
      }}
      onDrop={(event) => {
        event.preventDefault();
        const taskId = event.dataTransfer.getData("text/plain");
        if (taskId) onMove(taskId, dateKey);
      }}
    >
      <header className="day-header">
        <span className="day-name">{format(day, "EEE")}</span>
        <span className="day-number">{format(day, "d")}</span>
        {today ? <span className="today-tab">Today</span> : null}
      </header>
      <div className="day-tasks">
        {tasks.length ? tasks.map((task) => (
          <TaskCard key={task.id} task={task} now={now} draggable onEdit={onEdit} onToggle={onToggle} />
        )) : <p className="day-empty">No assignments</p>}
      </div>
      <button type="button" className="day-add" data-add-date={dateKey} onClick={() => onAdd(dateKey)}>
        <Plus size={14} aria-hidden="true" /> Add
      </button>
    </section>
  );
}
