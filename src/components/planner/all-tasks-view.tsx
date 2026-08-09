import { addDays, format, isSameDay } from "date-fns";
import { fromDateKey } from "@/lib/domain/dates";
import type { PlannerTask } from "@/lib/domain/types";
import { groupAllTasks, sortTasks } from "@/lib/domain/tasks";
import { TaskCard } from "./task-card";

type AllTasksViewProps = {
  tasks: PlannerTask[];
  now: Date;
  showCompleted: boolean;
  onEdit: (task: PlannerTask) => void;
  onToggle: (task: PlannerTask) => void;
};

function formatDueDateLabel(dueDate: string, now: Date): string {
  const due = fromDateKey(dueDate);
  const date = format(due, "MMM d");
  return isSameDay(due, addDays(now, 1)) ? `${date} (Tomorrow)` : date;
}

export function AllTasksView({ tasks, now, showCompleted, onEdit, onToggle }: AllTasksViewProps) {
  const groups = groupAllTasks(tasks, now);
  const completed = showCompleted ? sortTasks(tasks.filter((task) => task.completed)) : [];
  return (
    <section className="all-tasks" aria-labelledby="all-tasks-title">
      <header className="all-tasks-heading">
        <p className="eyebrow">Everything ahead</p>
        <h1 id="all-tasks-title">All Tasks</h1>
        <p>{tasks.filter((task) => !task.completed).length} unfinished assignment{tasks.filter((task) => !task.completed).length === 1 ? "" : "s"}</p>
      </header>
      {!groups.length && !completed.length ? <div className="all-empty"><strong>You’re all caught up.</strong><span>Nothing is waiting on your list.</span></div> : null}
      <div className="task-groups">
        {groups.map((group) => (
          <section key={group.label} className="task-group">
            <h2>{group.label}</h2>
            <div>{group.tasks.map((task) => <TaskCard key={task.id} task={task} now={now} statusLabel={formatDueDateLabel(task.dueDate, now)} onEdit={onEdit} onToggle={onToggle} />)}</div>
          </section>
        ))}
        {completed.length ? (
          <section className="task-group completed-group"><h2>Completed</h2><div>{completed.map((task) => <TaskCard key={task.id} task={task} now={now} statusLabel={formatDueDateLabel(task.dueDate, now)} onEdit={onEdit} onToggle={onToggle} />)}</div></section>
        ) : null}
      </div>
    </section>
  );
}
