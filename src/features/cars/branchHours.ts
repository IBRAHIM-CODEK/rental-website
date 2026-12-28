// ---------------------------------------------------------------------
// Opening hours in words: "Mon–Fri 8:00 am – 6:00 pm".
// ---------------------------------------------------------------------
import dayjs from "dayjs";
// Also sets up dayjs's time zones.
import "@/lib/businessTime";
import { getRegion } from "@/lib/region";
import type { BranchDay } from "@/types/site";

// weekday 1 = Monday ... 7 = Sunday (the database's numbering).
export const WEEKDAY_NAMES = [
  "",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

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

// Today's weekday at the business, in the database's numbering. (dayjs counts
// Sunday as 0; the database counts Monday 1 ... Sunday 7.)
export function businessWeekday(now: Date = new Date()): number {
  const day = dayjs(now).tz(getRegion().time_zone).day();
  if (day === 0) {
    return 7;
  }
  return day;
}

// Is the branch open at this moment (in the business's time)? A branch with no
// hours set counts as closed, so the website never claims more than the
// branch has told us. Times are "HH:MM", so they compare as text.
export function isOpenNow(days: BranchDay[], now: Date = new Date()): boolean {
  const local = dayjs(now).tz(getRegion().time_zone);
  const weekday = businessWeekday(now);
  const time = local.format("HH:mm");
  const today = days.find((day) => day.weekday === weekday);
  if (today === undefined || today.opens_at === null || today.closes_at === null) {
    return false;
  }
  return today.opens_at <= time && time < today.closes_at;
}
