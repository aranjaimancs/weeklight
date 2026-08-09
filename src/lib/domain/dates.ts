import {
  addDays,
  addWeeks,
  endOfDay,
  format,
  isSameMonth,
  isSameYear,
  startOfWeek,
} from "date-fns";

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromDateKey(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new Error("Invalid calendar date");

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
  if (toDateKey(date) !== value) throw new Error("Invalid calendar date");
  return date;
}

export function getWeekStart(date: Date): Date {
  return startOfWeek(date, { weekStartsOn: 0 });
}

export function getWeekDays(date: Date): Date[] {
  const start = getWeekStart(date);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function shiftWeek(date: Date, amount: number): Date {
  return addWeeks(getWeekStart(date), amount);
}

export function getWeekRangeLabel(date: Date): string {
  const [start, , , , , , end] = getWeekDays(date);

  if (isSameMonth(start, end)) {
    return `${format(start, "MMMM d")}–${format(end, "d, yyyy")}`;
  }

  if (isSameYear(start, end)) {
    return `${format(start, "MMMM d")} – ${format(end, "MMMM d, yyyy")}`;
  }

  return `${format(start, "MMMM d, yyyy")} – ${format(end, "MMMM d, yyyy")}`;
}

export function getTaskDeadline(dueDate: string, dueTime: string | null): Date {
  const date = fromDateKey(dueDate);
  if (!dueTime) return endOfDay(date);

  const match = /^(\d{2}):(\d{2})$/.exec(dueTime);
  if (!match) throw new Error("Invalid due time");

  date.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return date;
}
