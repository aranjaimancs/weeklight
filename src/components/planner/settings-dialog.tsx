"use client";

import { useRef } from "react";
import { X } from "lucide-react";
import type { Course } from "@/lib/domain/types";
import type { ValidPlannerBackup } from "@/lib/domain/backup";
import type { ValidCourseUpdate } from "@/lib/domain/validation";
import { CourseSettings } from "./course-settings";
import { DataSettings } from "./data-settings";
import { useDialogKeyboard } from "@/hooks/use-dialog-keyboard";

type SettingsDialogProps = {
  open: boolean;
  courses: Course[];
  showCompleted: boolean;
  onClose: () => void;
  onCourseUpdate: (id: string, input: ValidCourseUpdate) => void;
  onShowCompleted: (value: boolean) => void;
  onExport: () => Promise<void>;
  onImport: (backup: ValidPlannerBackup) => Promise<void>;
};

export function SettingsDialog(props: SettingsDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useDialogKeyboard<HTMLElement>(props.open, props.onClose, closeRef);
  if (!props.open) return null;
  return (
    <div className="dialog-layer" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && props.onClose()}>
      <section ref={dialogRef} className="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <header className="editor-header"><div><p className="eyebrow">Weeklight</p><h2 id="settings-title">Settings</h2></div><button ref={closeRef} type="button" className="icon-button" onClick={props.onClose} aria-label="Close settings"><X size={19} /></button></header>
        <div className="settings-content">
          <CourseSettings courses={props.courses} onUpdate={props.onCourseUpdate} />
          <section className="settings-section" aria-labelledby="preferences-title">
            <div className="settings-section-heading"><h3 id="preferences-title">Preferences</h3><p>Keep your week as quiet or complete as you like.</p></div>
            <label className="switch-row"><span><strong>Show completed tasks</strong><small>Leave finished work visible in your week.</small></span><input type="checkbox" checked={props.showCompleted} onChange={(event) => props.onShowCompleted(event.target.checked)} /></label>
          </section>
          <DataSettings onExport={props.onExport} onImport={props.onImport} />
        </div>
      </section>
    </div>
  );
}
