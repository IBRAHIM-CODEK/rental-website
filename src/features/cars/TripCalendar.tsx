// ---------------------------------------------------------------------
// One or two months to pick a pickup day and a return day in. The days
// between them are shaded; days the car is already booked are striped
// like the "When it's free" calendar on the car's page.
//
// Keyboard: arrows move by a day or a week, Page Up and Page Down by a
// month, Home and End to the ends of the week, Enter picks the day.
// Motion: the months slide sideways when you change month.
// ---------------------------------------------------------------------
import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import dayjs from "dayjs";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { gsap, useGSAP } from "@/lib/motion";
import { motionAllowed } from "@/lib/lightMotion";
import { addDays, businessToday } from "@/lib/businessTime";
import type { BookedPeriod } from "@/types/site";
import { bookedState } from "./bookedDayState";
import "./cars.css";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface TripCalendarProps {
  // Days as "2027-01-07", "" when not picked.
  pickupDay: string;
  returnDay: string;
  // Which of the two the next click sets (decides the month shown first).
  picking: "pickup" | "return";
  onPick: (day: string) => void;
  months: 1 | 2;
  booked?: BookedPeriod[];
}

// "2027-01-07" -> "2027-01-01"
function monthOf(day: string): string {
  return `${day.slice(0, 7)}-01`;
}

function addMonths(day: string, count: number): string {
  return dayjs(day).add(count, "month").format("YYYY-MM-DD");
}

export function TripCalendar({
  pickupDay,
  returnDay,
  picking,
  onPick,
  months,
  booked = [],
}: TripCalendarProps) {
  const scope = useRef<HTMLDivElement>(null);
  const today = businessToday();

  let startDay = pickupDay || today;
  if (picking === "return" && months === 1) {
    startDay = returnDay || startDay;
  }
  // The first month on show, and the one day Tab stops at (arrow keys
  // move it).
  const [firstMonth, setFirstMonth] = useState(monthOf(startDay));
  const [cursor, setCursor] = useState(startDay < today ? today : startDay);
  // Which way the months just moved, and if the keyboard moved them.
  const moved = useRef(0);
  const focusCursor = useRef(false);

  function showMonth(month: string) {
    moved.current = month > firstMonth ? 1 : -1;
    setFirstMonth(month);
  }

  function turnPage(by: number) {
    const month = addMonths(firstMonth, by);
    showMonth(month);
    setCursor(month < today ? today : month);
  }

  function moveCursor(day: string) {
    const next = day < today ? today : day;
    focusCursor.current = true;
    setCursor(next);
    const month = monthOf(next);
    if (month < firstMonth) {
      showMonth(month);
    } else if (month > addMonths(firstMonth, months - 1)) {
      showMonth(addMonths(month, 1 - months));
    }
  }

  function handleKeys(event: KeyboardEvent) {
    // dayjs counts Sunday as 0; here Monday is the first day.
    const weekday = (dayjs(cursor).day() + 6) % 7;
    const moves: Record<string, string> = {
      ArrowLeft: addDays(cursor, -1),
      ArrowRight: addDays(cursor, 1),
      ArrowUp: addDays(cursor, -7),
      ArrowDown: addDays(cursor, 7),
      Home: addDays(cursor, -weekday),
      End: addDays(cursor, 6 - weekday),
      PageUp: addMonths(cursor, -1),
      PageDown: addMonths(cursor, 1),
    };
    const next = moves[event.key];
    if (next !== undefined) {
      event.preventDefault();
      moveCursor(next);
    }
  }

  useGSAP(
    () => {
      if (focusCursor.current) {
        focusCursor.current = false;
        scope.current?.querySelector<HTMLElement>(`[data-trip-day="${cursor}"]`)?.focus();
      }
      if (moved.current !== 0 && motionAllowed()) {
        gsap.from("[data-month]", {
          x: moved.current * 28,
          opacity: 0,
          duration: 0.4,
          overwrite: true,
          clearProps: "transform,opacity",
        });
      }
      moved.current = 0;
    },
    { scope, dependencies: [firstMonth, cursor] },
  );

  const shown = Array.from({ length: months }, (_, index) => addMonths(firstMonth, index));

  return (
    <div ref={scope} className="relative" onKeyDown={handleKeys}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Earlier month"
        disabled={firstMonth <= monthOf(today)}
        onClick={() => turnPage(-1)}
        className="absolute -top-1 left-0 z-10"
      >
        <ChevronLeftIcon className="size-5" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Later month"
        onClick={() => turnPage(1)}
        className="absolute -top-1 right-0 z-10"
      >
        <ChevronRightIcon className="size-5" />
      </Button>
      <div className={months === 2 ? "grid grid-cols-2 gap-8" : ""}>
        {shown.map((month) => (
          <Month
            key={month}
            month={month}
            today={today}
            cursor={cursor}
            pickupDay={pickupDay}
            returnDay={returnDay}
            booked={booked}
            onPick={(day) => {
              setCursor(day);
              onPick(day);
            }}
          />
        ))}
      </div>
    </div>
  );
}

interface MonthProps {
  month: string;
  today: string;
  cursor: string;
  pickupDay: string;
  returnDay: string;
  booked: BookedPeriod[];
  onPick: (day: string) => void;
}

function Month({ month, today, cursor, pickupDay, returnDay, booked, onPick }: MonthProps) {
  const name = dayjs(month).format("MMMM YYYY");
  const emptyBoxes = (dayjs(month).day() + 6) % 7;
  const days = Array.from({ length: dayjs(month).daysInMonth() }, (_, index) =>
    addDays(month, index),
  );

  return (
    <div data-month role="group" aria-label={name} className="flex flex-col gap-3">
      <p aria-hidden="true" className="text-center text-lg font-semibold tracking-[-0.02em]">
        {name}
      </p>
      <div className="grid grid-cols-7 gap-y-1">
        {WEEKDAYS.map((weekday) => (
          <span
            key={weekday}
            aria-hidden="true"
            className="pb-1 text-center text-sm text-foreground/60"
          >
            {weekday}
          </span>
        ))}
        {days.map((day, index) => (
          <DayButton
            key={day}
            day={day}
            firstColumn={index === 0 ? emptyBoxes + 1 : undefined}
            past={day < today}
            tabStop={day === cursor}
            place={placeInTrip(day, pickupDay, returnDay)}
            state={bookedState(day, booked)}
            onPick={onPick}
          />
        ))}
      </div>
    </div>
  );
}

type TripPlace = "outside" | "start" | "between" | "end" | "only";

function placeInTrip(day: string, pickupDay: string, returnDay: string): TripPlace {
  if (day === pickupDay) {
    return returnDay === "" || returnDay === pickupDay ? "only" : "start";
  }
  if (day === returnDay) {
    return pickupDay === "" ? "only" : "end";
  }
  if (pickupDay !== "" && returnDay !== "" && day > pickupDay && day < returnDay) {
    return "between";
  }
  return "outside";
}

const PLACE_STYLES: Record<TripPlace, string> = {
  outside: "rounded-xl hover:bg-foreground/10",
  start: "trip-day-start rounded-l-xl bg-primary font-semibold text-primary-foreground",
  between: "bg-sky-300/15 hover:bg-sky-300/25",
  end: "trip-day-end rounded-r-xl bg-primary font-semibold text-primary-foreground",
  only: "rounded-xl bg-primary font-semibold text-primary-foreground",
};

const PLACE_WORDS: Record<TripPlace, string> = {
  outside: "",
  start: ", pickup",
  between: ", part of your rental",
  end: ", return",
  only: ", pickup",
};

interface DayButtonProps {
  day: string;
  // The weekday column of the 1st; the rest follow on.
  firstColumn?: number;
  past: boolean;
  tabStop: boolean;
  place: TripPlace;
  state: "free" | "part" | "booked";
  onPick: (day: string) => void;
}

function DayButton({ day, firstColumn, past, tabStop, place, state, onPick }: DayButtonProps) {
  let bookedStyle = "";
  let bookedWords = "";
  if (place === "outside" && !past && state !== "free") {
    bookedStyle = state === "booked" ? "booked-full text-foreground/60" : "booked-part";
  }
  if (state === "booked") {
    bookedWords = ", booked";
  } else if (state === "part") {
    bookedWords = ", booked for part of the day";
  }

  return (
    <button
      type="button"
      data-trip-day={day}
      disabled={past || state === "booked"}
      tabIndex={tabStop ? 0 : -1}
      aria-pressed={place !== "outside" && place !== "between"}
      aria-label={dayjs(day).format("dddd D MMMM YYYY") + PLACE_WORDS[place] + bookedWords}
      onClick={() => onPick(day)}
      style={{ gridColumnStart: firstColumn }}
      className={`flex h-11 items-center justify-center text-base tabular-nums transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-inset disabled:cursor-default disabled:text-foreground/35 ${PLACE_STYLES[place]} ${bookedStyle}`}
    >
      {dayjs(day).date()}
    </button>
  );
}
