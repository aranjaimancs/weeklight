"use client";

import { FormEvent, useId, useRef, useState } from "react";
import { Trash2, X } from "lucide-react";
import type { Course, PlannerTask } from "@/lib/domain/types";
import type { ValidCreateTask } from "@/lib/domain/validation";
import { createTaskSchema } from "@/lib/domain/validation";
import { useDialogKeyboard } from "@/hooks/use-dialog-keyboard";

type TaskEditorProps = {
  open: boolean;
  task?: PlannerTask | null;
  defaultDate: string;
  courses: Course[];
  saving?: boolean;
  onSave: (input: ValidCreateTask) => void | Promise<void>;
  onDelete?: (task: PlannerTask) => void | Promise<void>;
  onClose: () => void;
};

export function TaskEditor({ open, task, defaultDate, courses, saving, onSave, onDelete, onClose }: TaskEditorProps) {
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const courseListId = useId();
  const dialogRef = useDialogKeyboard<HTMLElement>(open, onClose, titleRef);

  if (!open) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = createTaskSchema.safeParse({
      title: form.get("title"),
      courseName: form.get("courseName"),
      dueDate: form.get("dueDate"),
      dueTime: form.get("dueTime"),
      assignmentUrl: form.get("assignmentUrl"),
      notes: form.get("notes"),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the details and try again.");
      return;
    }
    setError(null);
    await onSave(parsed.data);
  }

  return (
    <div className="dialog-layer" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section ref={dialogRef} className="task-editor" role="dialog" aria-modal="true" aria-labelledby="task-editor-title">
        <header className="editor-header">
          <div>
            <p className="eyebrow">{task ? "Assignment details" : "Quick add"}</p>
            <h2 id="task-editor-title">{task ? "Edit task" : "New task"}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close task editor"><X size={19} /></button>
        </header>
        <form className="task-form" onSubmit={handleSubmit}>
          <label className="field field-wide">Task
            <input ref={titleRef} name="title" defaultValue={task?.title ?? ""} autoComplete="off" />
          </label>
          <label className="field field-wide">Course
            <input name="courseName" defaultValue={task?.course?.name ?? ""} list={courseListId} autoComplete="off" placeholder="Optional" />
            <datalist id={courseListId}>{courses.map((course) => <option key={course.id} value={course.name} />)}</datalist>
          </label>
          <label className="field">Due Date
            <input type="date" name="dueDate" defaultValue={task?.dueDate ?? defaultDate} />
          </label>
          <label className="field">Due Time — optional
            <input type="time" name="dueTime" defaultValue={task?.dueTime ?? ""} />
          </label>
          <label className="field field-wide">Assignment Link — optional
            <input type="text" inputMode="url" name="assignmentUrl" defaultValue={task?.assignmentUrl ?? ""} placeholder="canvas.school.edu/assignment" />
          </label>
          <label className="field field-wide">Notes — optional
            <textarea name="notes" defaultValue={task?.notes ?? ""} rows={3} />
          </label>
          {error ? <p className="editor-error" role="alert">{error}</p> : null}
          <footer className="editor-actions">
            {task && onDelete ? <button type="button" className="delete-button" onClick={() => onDelete(task)}><Trash2 size={16} /> Delete</button> : <span />}
            <div>
              <button type="button" className="text-button" onClick={onClose}>Cancel</button>
              <button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving…" : task ? "Save Changes" : "Add Task"}</button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}
