import { URGENCY_LABELS, type TaskUrgency } from "@/lib/domain/urgency";

export function UrgencyIndicator({ urgency, label }: { urgency: TaskUrgency; label?: string }) {
  return <span className="urgency-label">{label ?? URGENCY_LABELS[urgency]}</span>;
}
