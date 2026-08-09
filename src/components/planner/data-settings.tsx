"use client";

import { ChangeEvent, useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { plannerBackupSchema, type ValidPlannerBackup } from "@/lib/domain/backup";

type DataSettingsProps = {
  onExport: () => Promise<void>;
  onImport: (backup: ValidPlannerBackup) => Promise<void>;
};

export function DataSettings({ onExport, onImport }: DataSettingsProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<ValidPlannerBackup | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = plannerBackupSchema.parse(JSON.parse(await file.text()));
      setPending(parsed);
      setMessage(null);
    } catch {
      setPending(null);
      setMessage("That file isn’t a valid Weeklight backup.");
    } finally {
      event.target.value = "";
    }
  }

  async function confirmImport() {
    if (!pending) return;
    setBusy(true);
    try {
      await onImport(pending);
      setPending(null);
      setMessage("Your planner backup is restored.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="settings-section" aria-labelledby="data-settings-title">
      <div className="settings-section-heading"><h3 id="data-settings-title">Planner backup</h3><p>Keep a copy or move your planner back to an earlier one.</p></div>
      <div className="backup-actions">
        <button type="button" className="secondary-button" onClick={onExport}><Download size={16} /> Export Planner Backup</button>
        <button type="button" className="secondary-button" onClick={() => inputRef.current?.click()}><Upload size={16} /> Import Planner Backup</button>
        <input ref={inputRef} className="visually-hidden" type="file" accept=".weeklight,application/json" aria-label="Choose planner backup" onChange={chooseFile} />
      </div>
      {pending ? (
        <div className="import-confirmation" role="alertdialog" aria-labelledby="replace-title">
          <strong id="replace-title">Replace your current planner?</strong>
          <p>This will replace every current task, course, and preference with the selected backup.</p>
          <div><button type="button" className="text-button" onClick={() => setPending(null)}>Keep current planner</button><button type="button" className="danger-button" disabled={busy} onClick={confirmImport}>{busy ? "Replacing…" : "Replace Planner"}</button></div>
        </div>
      ) : null}
      {message ? <p className="settings-message" role="status">{message}</p> : null}
    </section>
  );
}
