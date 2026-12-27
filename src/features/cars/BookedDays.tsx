// ---------------------------------------------------------------------
// When a car is taken: the next weeks as a small calendar with the
// booked days striped, and the exact times as a list under it
// (screen readers get the list only).
//
// Motion: the first time it scrolls into view, the days light up in a
// slanted wave from the first to the last.
// ---------------------------------------------------------------------
import { useRef } from "react";
import dayjs from "dayjs";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";
import { addDays, formatSydney, sydneyToday, sydneyToIso } from "@/lib/sydneyTime";
import type { BookedPeriod } from "@/types/site";
import "./cars.css";

const WEEKS = 6;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type DayState = "past" | "free" | "part" | "booked";

interface CalendarDay {
  day: string;
  state: DayState;
}

// Booked all day, part of the day, or free.
function dayState(day: string, today: string, booked: BookedPeriod[]): DayState {
  if (day < today) {
    return "past";
  }
  const start = Date.parse(sydneyToIso(day, "00:00"));
  const end = Date.parse(sydneyToIso(addDays(day, 1), "00:00"));
  let state: DayState = "free";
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

// Whole weeks, Monday first, starting with this one.
function calendarDays(booked: BookedPeriod[]): CalendarDay[] {
  const today = sydneyToday();
  // dayjs counts Sunday as 0; here Monday is the first day.
  const sinceMonday = (dayjs(today).day() + 6) % 7;
  const monday = addDays(today, -sinceMonday);
  return Array.from({ length: WEEKS * 7 }, (_, index) => {
    const day = addDays(monday, index);
    return { day, state: dayState(day, today, booked) };
  });
}

const DAY_STYLES: Record<DayState, string> = {
  past: "text-foreground/35",
  free: "bg-foreground/[0.07] text-foreground",
  part: "booked-part text-foreground",
  booked: "booked-full text-foreground/80",
};

// "7", and "1 Jan" on the first of a month and in the first box.
function dayText(day: string, index: number): string {
  const date = dayjs(day);
  if (date.date() === 1 || index === 0) {
    return date.format("D MMM");
  }
  return date.format("D");
}

export function BookedDays({ booked }: { booked: BookedPeriod[] }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        gsap.from("[data-day]", {
          opacity: 0,
          scale: 0.7,
          duration: 0.45,
          stagger: { grid: [WEEKS, 7], from: "start", amount: 0.5 },
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: scope.current, start: "top 85%", once: true },
        });
      });
    },
    { scope },
  );

  return (
    <div className="flex flex-col gap-5">
      <div ref={scope} aria-hidden="true" className="flex max-w-xl flex-col gap-4">
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {WEEKDAYS.map((name) => (
            <span key={name} className="pb-1 text-center text-sm text-muted-foreground">
              {name}
            </span>
          ))}
          {calendarDays(booked).map((item, index) => (
            <span
              key={item.day}
              data-day
              className={`flex h-10 items-center justify-center rounded-lg text-sm tabular-nums sm:h-12 sm:text-base ${DAY_STYLES[item.state]}`}
            >
              {dayText(item.day, index)}
            </span>
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-foreground/75">
          <li className="flex items-center gap-2">
            <span className="size-4 rounded bg-foreground/[0.07]" /> Free
          </li>
          <li className="flex items-center gap-2">
            <span className="booked-part size-4 rounded" /> Free part of the day
          </li>
          <li className="flex items-center gap-2">
            <span className="booked-full size-4 rounded" /> Booked
          </li>
        </ul>
      </div>

      {booked.length === 0 && <p className="text-foreground/75">Free for the next 180 days.</p>}
      {booked.length > 0 && (
        <ul className="flex flex-col gap-1.5 text-foreground/75">
          {booked.map((period) => (
            <li key={period.from}>
              Booked {formatSydney(period.from)} to {formatSydney(period.to)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
