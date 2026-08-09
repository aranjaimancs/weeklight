import { describe, expect, it } from "vitest";
import { getWeekDays, getWeekRangeLabel, toDateKey } from "./dates";

describe("weekly date calculations", () => {
  it("returns Sunday through Saturday around a midweek date", () => {
    const days = getWeekDays(new Date(2026, 7, 12, 12));

    expect(days.map(toDateKey)).toEqual([
      "2026-08-09",
      "2026-08-10",
      "2026-08-11",
      "2026-08-12",
      "2026-08-13",
      "2026-08-14",
      "2026-08-15",
    ]);
  });

  it("keeps a week correct across the end of a year", () => {
    const days = getWeekDays(new Date(2026, 11, 31, 12));

    expect(days.map(toDateKey)).toEqual([
      "2026-12-27",
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ]);
    expect(getWeekRangeLabel(days[0])).toBe("December 27, 2026 – January 2, 2027");
  });

  it("includes leap day without skipping a calendar date", () => {
    const days = getWeekDays(new Date(2024, 1, 29, 12));

    expect(days.map(toDateKey)).toContain("2024-02-29");
    expect(days.map(toDateKey)).toEqual([
      "2024-02-25",
      "2024-02-26",
      "2024-02-27",
      "2024-02-28",
      "2024-02-29",
      "2024-03-01",
      "2024-03-02",
    ]);
  });

  it("formats a same-month range compactly", () => {
    expect(getWeekRangeLabel(new Date(2026, 7, 9, 12))).toBe("August 9–15, 2026");
  });
});
