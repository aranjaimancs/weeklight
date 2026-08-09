import { ChevronLeft, ChevronRight } from "lucide-react";
import { getWeekRangeLabel } from "@/lib/domain/dates";

type WeekNavigatorProps = {
  weekStart: Date;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
};

export function WeekNavigator({ weekStart, onPrevious, onNext, onToday }: WeekNavigatorProps) {
  return (
    <div className="week-navigator" aria-label="Week navigation">
      <button type="button" className="icon-button" onClick={onPrevious} aria-label="Previous week"><ChevronLeft size={19} /></button>
      <p aria-live="polite">{getWeekRangeLabel(weekStart)}</p>
      <button type="button" className="icon-button" onClick={onNext} aria-label="Next week"><ChevronRight size={19} /></button>
      <button type="button" className="today-button" onClick={onToday}>Today</button>
    </div>
  );
}
