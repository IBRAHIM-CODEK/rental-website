// ---------------------------------------------------------------------
// Flux runs on Sydney time: branches open and close in Sydney time, and
// every pickup and return time on the website is a Sydney time, even
// when the visitor's computer is somewhere else.
//
// The database stores times as ISO text ("2027-01-06T23:00:00Z"). These
// helpers turn the date and time a customer picks into that, and back.
//
// Daylight saving: on the morning clocks go forward, 2:30 am doesn't
// exist and becomes 3:30 am; on the morning they go back, 2:30 am
// happens twice and the first one is used. That is the same rule as the
// modern Temporal API's default ("compatible"). Temporal isn't in Safari
// yet, so dayjs is kept instead of loading a polyfill; switch these
// helpers to Temporal.ZonedDateTime once every browser has it.
// ---------------------------------------------------------------------
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import type { BranchDay } from "@/types/site";

dayjs.extend(utc);
dayjs.extend(timezone);

export const BUSINESS_TIME_ZONE = "Australia/Sydney";

// Today's date in Sydney, e.g. "2026-12-24".
export function sydneyToday(): string {
  return dayjs().tz(BUSINESS_TIME_ZONE).format("YYYY-MM-DD");
}

// A Sydney date and time ("2027-01-07", "10:00") as ISO text for the database.
export function sydneyToIso(day: string, time: string): string {
  return dayjs.tz(`${day}T${time}`, BUSINESS_TIME_ZONE).toISOString();
}

// ISO text -> the Sydney date, e.g. "2027-01-07".
export function isoToSydneyDay(iso: string): string {
  return dayjs(iso).tz(BUSINESS_TIME_ZONE).format("YYYY-MM-DD");
}

// ISO text -> the Sydney time, e.g. "10:00".
export function isoToSydneyTime(iso: string): string {
  return dayjs(iso).tz(BUSINESS_TIME_ZONE).format("HH:mm");
}

// ISO text -> "Thu 7 Jan 2027, 10:00 am" in Sydney time.
export function formatSydney(iso: string | null): string {
  if (iso === null || iso === "") {
    return "—";
  }
  return dayjs(iso).tz(BUSINESS_TIME_ZONE).format("ddd D MMM YYYY, h:mm a");
}

// A Sydney date ("2027-01-07") moved by some days.
export function addDays(day: string, days: number): string {
  return dayjs(day).add(days, "day").format("YYYY-MM-DD");
}

// The rental times forms start with: tomorrow 10 am, back three days
// later at 10 am (Sydney time).
export function suggestedTimes(): { pickupAt: string; returnAt: string } {
  const tomorrow = addDays(sydneyToday(), 1);
  return {
    pickupAt: sydneyToIso(tomorrow, "10:00"),
    returnAt: sydneyToIso(addDays(tomorrow, 3), "10:00"),
  };
}

// Is the branch open at this time? A branch that hasn't set its hours
// takes bookings at any time.
export function isBranchOpenAt(hours: BranchDay[], iso: string): boolean {
  if (hours.length === 0) {
    return true;
  }
  // dayjs counts Sunday as 0; the database counts Monday 1 ... Sunday 7.
  const weekday = dayjs(iso).tz(BUSINESS_TIME_ZONE).day() || 7;
  const time = isoToSydneyTime(iso);
  const day = hours.find((item) => item.weekday === weekday);
  if (day === undefined || day.opens_at === null || day.closes_at === null) {
    return false;
  }
  return day.opens_at <= time && time <= day.closes_at;
}

// The car's branch: when it is open, and if cars can come back after hours.
export interface PickupBranch {
  hours: BranchDay[];
  after_hours_return: boolean;
}

// Enough tries to get past closed days and several bookings.
const MAX_TRIES = 60;

// The suggested three days, moved past any time the car is already
// booked and any day the branch is closed, so a car page doesn't open on
// times that can't be booked. Each clash moves the pickup to 10 am the
// day after that booking ends; a closed day moves it one day on. Gives
// up after a while and returns the last try (the price box then says why
// it can't be booked).
export function firstFreeTimes(
  booked: { from: string; to: string }[],
  branch: PickupBranch,
): { pickupAt: string; returnAt: string } {
  let times = suggestedTimes();
  for (let tries = 0; tries < MAX_TRIES; tries++) {
    // Compared as times, not text: the database writes "+00:00", the
    // browser "Z".
    const start = Date.parse(times.pickupAt);
    const end = Date.parse(times.returnAt);
    const clash = booked.find(
      (period) => start < Date.parse(period.to) && Date.parse(period.from) < end,
    );
    const canPickUp = isBranchOpenAt(branch.hours, times.pickupAt);
    const canReturn = branch.after_hours_return || isBranchOpenAt(branch.hours, times.returnAt);
    if (clash === undefined && canPickUp && canReturn) {
      return times;
    }
    let nextDay = addDays(isoToSydneyDay(times.pickupAt), 1);
    if (clash !== undefined) {
      nextDay = addDays(isoToSydneyDay(clash.to), 1);
    }
    times = {
      pickupAt: sydneyToIso(nextDay, "10:00"),
      returnAt: sydneyToIso(addDays(nextDay, 3), "10:00"),
    };
  }
  return times;
}
