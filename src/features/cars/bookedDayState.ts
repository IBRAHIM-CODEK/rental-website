// ---------------------------------------------------------------------
// Is a car booked on a day: all of it, part of it, or not at all? Used
// by both calendars (BookedDays and TripCalendar).
// ---------------------------------------------------------------------
import { addDays, businessToIso } from "@/lib/businessTime";
import type { BookedPeriod } from "@/types/site";

export function bookedState(day: string, booked: BookedPeriod[]): "free" | "part" | "booked" {
  if (booked.length === 0) {
    return "free";
  }
  const start = Date.parse(businessToIso(day, "00:00"));
  const end = Date.parse(businessToIso(addDays(day, 1), "00:00"));
  let state: "free" | "part" = "free";
  for (const period of booked) {
    const from = Date.parse(period.from);
    const to = Date.parse(period.to);
    if (from <= start && to >= end) {
      return "booked";
    }
    if (from < end && to > start) {
      state = "part";
    }
  }
  return state;
}
