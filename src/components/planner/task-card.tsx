import { ExternalLink, GripVertical } from "lucide-react";
import { format } from "date-fns";
import { getTaskDeadline } from "@/lib/domain/dates";
import type { PlannerTask } from "@/lib/domain/types";
import { getTaskUrgency } from "@/lib/domain/urgency";
import { CourseBadge } from "./course-badge";
import { TaskCheckbox } from "./task-checkbox";
import { UrgencyIndicator } from "./urgency-indicator";

type TaskCardProps = {
  task: PlannerTask;
  now: Date;
  busy?: boolean;
  draggable?: boolean;
  statusLabel?: string;
  onEdit: (task: PlannerTask) => void;
  onToggle: (task: PlannerTask) => void;
  onDragStart?: (task: PlannerTask) => void;
};

export function TaskCard({ task, now, busy, draggable, statusLabel, onEdit, onToggle, onDragStart }: TaskCardProps) {
  const urgency = getTaskUrgency(task, now);
  return (
    <article
      className="task-card"
      data-urgency={urgency}
      data-completed={task.completed || undefined}
      draggable={draggable}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", task.id);
        onDragStart?.(task);
      }}
    >
      {draggable ? <GripVertical className="drag-handle" size={14} aria-hidden="true" /> : null}
      <TaskCheckbox title={task.title} checked={task.completed} disabled={busy} onChange={() => onToggle(task)} />
      <button type="button" className="task-card-main" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>
        <span className="task-title">{task.title}</span>
        <span className="task-meta">
          {task.course ? <CourseBadge course={task.course} /> : null}
          {task.dueTime ? <time dateTime={`${task.dueDate}T${task.dueTime}`}>{format(getTaskDeadline(task.dueDate, task.dueTime), "h:mm a")}</time> : null}
        </span>
        <UrgencyIndicator urgency={urgency} label={statusLabel} />
      </button>
      {task.assignmentUrl ? (
        <a
          className="task-link"
          href={task.assignmentUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open assignment for ${task.title}`}
          title="Open assignment"
        >
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      ) : null}
    </article>
  );
}
