"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { getWeekStart, shiftWeek, toDateKey } from "@/lib/domain/dates";
import type { ValidPlannerBackup } from "@/lib/domain/backup";
import type { PlannerSnapshot, PlannerTask } from "@/lib/domain/types";
import type { ValidCourseUpdate, ValidCreateTask } from "@/lib/domain/validation";
import { plannerApi } from "@/lib/client/planner-api";
import { addOptimisticTask, removeTask, restoreTask, updateCourseInSnapshot, updateTaskInSnapshot } from "@/lib/client/planner-state";
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus";
import { AllTasksView } from "./all-tasks-view";
import { SettingsDialog } from "./settings-dialog";
import { TaskEditor } from "./task-editor";
import { ToastRegion, type ToastMessage } from "./toast-region";
import { TopNavigation } from "./top-navigation";
import type { PlannerView } from "./view-switcher";
import { WeekView } from "./week-view";

type EditorState = { task: PlannerTask | null; date: string } | null;

export function PlannerWorkspace({ initialSnapshot, initialNow }: { initialSnapshot: PlannerSnapshot; initialNow?: Date }) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const snapshotRef = useRef(initialSnapshot);
  const [now, setNow] = useState(initialNow ?? new Date());
  const [weekStart, setWeekStart] = useState(() => getWeekStart(initialNow ?? new Date()));
  const [view, setView] = useState<PlannerView>("week");
  const [editor, setEditor] = useState<EditorState>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const commitSnapshot = useCallback((next: PlannerSnapshot) => {
    snapshotRef.current = next;
    setSnapshot(next);
  }, []);

  const showToast = useCallback((message: string, options?: Pick<ToastMessage, "actionLabel" | "onAction">) => {
    setToast({ id: Date.now(), message, ...options });
  }, []);

  const refresh = useCallback(async () => {
    try { commitSnapshot(await plannerApi.refresh()); } catch { /* loaded data stays visible */ }
  }, [commitSnapshot]);
  useRefreshOnFocus(refresh);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const openNew = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key.toLowerCase() !== "n" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (target?.matches("input, textarea, select, [contenteditable='true']")) return;
      event.preventDefault();
      setEditor({ task: null, date: toDateKey(now) });
    };
    window.addEventListener("keydown", openNew);
    return () => window.removeEventListener("keydown", openNew);
  }, [now]);

  async function saveTask(input: ValidCreateTask) {
    if (saving || !editor) return;
    setSaving(true);
    const before = snapshotRef.current;
    try {
      if (editor.task) {
        commitSnapshot(updateTaskInSnapshot(before, editor.task.id, input));
        commitSnapshot(await plannerApi.updateTask(editor.task.id, input));
      } else {
        commitSnapshot(addOptimisticTask(before, input, {
          taskId: `temp-${crypto.randomUUID()}`,
          courseId: `temp-${crypto.randomUUID()}`,
        }));
        commitSnapshot(await plannerApi.createTask(input));
      }
      setEditor(null);
    } catch (error) {
      commitSnapshot(before);
      showToast(error instanceof Error ? error.message : "We couldn’t save that change. Try again in a moment.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task: PlannerTask) {
    if (saving) return;
    const before = snapshotRef.current;
    commitSnapshot(updateTaskInSnapshot(before, task.id, { completed: !task.completed }));
    try { commitSnapshot(await plannerApi.updateTask(task.id, { completed: !task.completed })); }
    catch (error) { commitSnapshot(before); showToast(error instanceof Error ? error.message : "We couldn’t save that change."); }
  }

  async function moveTask(taskId: string, dueDate: string) {
    const task = snapshotRef.current.tasks.find((item) => item.id === taskId);
    if (!task || task.dueDate === dueDate) return;
    const before = snapshotRef.current;
    commitSnapshot(updateTaskInSnapshot(before, taskId, { dueDate }));
    try { commitSnapshot(await plannerApi.updateTask(taskId, { dueDate })); }
    catch (error) { commitSnapshot(before); showToast(error instanceof Error ? error.message : "We couldn’t move that task."); }
  }

  async function deleteTask(task: PlannerTask) {
    const before = snapshotRef.current;
    setEditor(null);
    commitSnapshot(removeTask(before, task.id));
    try {
      commitSnapshot(await plannerApi.deleteTask(task.id));
      showToast("Task deleted", {
        actionLabel: "Undo",
        onAction: () => {
          const current = snapshotRef.current;
          commitSnapshot(restoreTask(current, task));
          void plannerApi.restoreTask(task).then(commitSnapshot).catch((error: unknown) => {
            commitSnapshot(current);
            showToast(error instanceof Error ? error.message : "We couldn’t restore that task.");
          });
        },
      });
    } catch (error) {
      commitSnapshot(before);
      showToast(error instanceof Error ? error.message : "We couldn’t delete that task.");
    }
  }

  async function updateCourse(courseId: string, input: ValidCourseUpdate) {
    const before = snapshotRef.current;
    commitSnapshot(updateCourseInSnapshot(before, courseId, input));
    try { commitSnapshot(await plannerApi.updateCourse(courseId, input)); }
    catch (error) { commitSnapshot(before); showToast(error instanceof Error ? error.message : "We couldn’t save that course."); }
  }

  async function updateCompletedPreference(value: boolean) {
    const before = snapshotRef.current;
    commitSnapshot({ ...before, preferences: { showCompleted: value } });
    try { commitSnapshot(await plannerApi.updatePreferences(value)); }
    catch (error) { commitSnapshot(before); showToast(error instanceof Error ? error.message : "We couldn’t save that preference."); }
  }

  async function exportBackup() {
    try {
      const backup = await plannerApi.getBackup();
      const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: "application/octet-stream" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `weeklight-backup-${backup.exportedAt.slice(0, 10)}.weeklight`;
      link.click();
      URL.revokeObjectURL(url);
      showToast("Planner backup exported");
    } catch (error) { showToast(error instanceof Error ? error.message : "We couldn’t export your planner."); }
  }

  async function importBackup(backup: ValidPlannerBackup) {
    try { commitSnapshot(await plannerApi.importBackup(backup)); showToast("Planner backup restored"); }
    catch (error) { showToast(error instanceof Error ? error.message : "We couldn’t restore that backup."); throw error; }
  }

  return (
    <main className="planner-shell">
      <TopNavigation
        view={view}
        weekStart={weekStart}
        onView={setView}
        onPrevious={() => setWeekStart((date) => shiftWeek(date, -1))}
        onNext={() => setWeekStart((date) => shiftWeek(date, 1))}
        onToday={() => setWeekStart(getWeekStart(now))}
        onAdd={() => setEditor({ task: null, date: toDateKey(now) })}
        onSettings={() => setSettingsOpen(true)}
      />
      {view === "week" ? (
        <WeekView weekStart={weekStart} tasks={snapshot.tasks} showCompleted={snapshot.preferences.showCompleted} now={now} onAdd={(date) => setEditor({ task: null, date })} onEdit={(task) => setEditor({ task, date: task.dueDate })} onToggle={toggleTask} onMove={moveTask} />
      ) : (
        <AllTasksView tasks={snapshot.tasks} now={now} showCompleted={snapshot.preferences.showCompleted} onEdit={(task) => setEditor({ task, date: task.dueDate })} onToggle={toggleTask} />
      )}
      <button type="button" className="mobile-quick-add" aria-label="Quick add task" onClick={() => setEditor({ task: null, date: toDateKey(now) })}><Plus size={24} /></button>
      <TaskEditor key={`${editor?.task?.id ?? "new"}-${editor?.date ?? "closed"}`} open={editor !== null} task={editor?.task} defaultDate={editor?.date ?? toDateKey(now)} courses={snapshot.courses} saving={saving} onSave={saveTask} onDelete={deleteTask} onClose={() => setEditor(null)} />
      <SettingsDialog open={settingsOpen} courses={snapshot.courses} showCompleted={snapshot.preferences.showCompleted} onClose={() => setSettingsOpen(false)} onCourseUpdate={updateCourse} onShowCompleted={updateCompletedPreference} onExport={exportBackup} onImport={importBackup} />
      <ToastRegion toast={toast} onDismiss={() => setToast(null)} />
    </main>
  );
}
