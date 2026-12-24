// ---------------------------------------------------------------------
// Opening hours in words: "Mon–Fri 8:00 am – 6:00 pm".
// ---------------------------------------------------------------------
import dayjs from "dayjs";
import type { BranchDay } from "@/types/site";

// weekday 1 = Monday ... 7 = Sunday (the database's numbering).
export const WEEKDAY_NAMES = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// "08:00" -> "8:00 am"
export function formatClock(time: string): string {
  return dayjs(`2000-01-01T${time}`).format("h:mm a");
}

export interface HoursLine {
  day: string;
  hours: string;
}

// One line per weekday, Monday first. A day with no row is "Closed".
// A branch with no hours at all hasn't set them: returns an empty list.
export function hoursByDay(days: BranchDay[]): HoursLine[] {
  const lines: HoursLine[] = [];
  if (days.length === 0) {
    return lines;
  }
  for (let weekday = 1; weekday <= 7; weekday++) {
    const day = days.find((item) => item.weekday === weekday);
    let hours = "Closed";
    if (day !== undefined && day.opens_at !== null && day.closes_at !== null) {
      hours = `${formatClock(day.opens_at)} – ${formatClock(day.closes_at)}`;
    }
    lines.push({ day: WEEKDAY_NAMES[weekday], hours: hours });
  }
  return lines;
}
