"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

export type ToastMessage = {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function ToastRegion({ toast, onDismiss }: { toast: ToastMessage | null; onDismiss: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 6_000);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);
  if (!toast) return <div className="toast-region" aria-live="polite" />;
  return (
    <div className="toast-region" aria-live="polite">
      <div className="toast">
        <span>{toast.message}</span>
        {toast.actionLabel && toast.onAction ? <button type="button" onClick={toast.onAction}>{toast.actionLabel}</button> : null}
        <button type="button" className="toast-close" onClick={onDismiss} aria-label="Dismiss message"><X size={15} /></button>
      </div>
    </div>
  );
}
