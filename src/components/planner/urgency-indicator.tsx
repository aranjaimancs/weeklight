import { URGENCY_LABELS, type TaskUrgency } from "@/lib/domain/urgency";

export function UrgencyIndicator({ urgency }: { urgency: TaskUrgency }) {
  return <span className="urgency-label">{URGENCY_LABELS[urgency]}</span>;
}
