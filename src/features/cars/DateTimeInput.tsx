// ---------------------------------------------------------------------
// A date box and a time box side by side, for pickup and return times.
// The value is ISO text ("" when empty); what the customer sees and
// types is Sydney time, because that is the time at the branch.
// ---------------------------------------------------------------------
import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isoToSydneyDay, isoToSydneyTime, sydneyToIso, sydneyToday } from "@/lib/sydneyTime";

interface DateTimeInputProps {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  // The earliest day that can be picked, "2026-12-24". Defaults to today.
  minDay?: string;
  // The time used when only the day is picked.
  defaultTime?: string;
}

export function DateTimeInput({
  label,
  value,
  onChange,
  minDay,
  defaultTime = "10:00",
}: DateTimeInputProps) {
  const id = useId();

  let day = "";
  let time = defaultTime;
  if (value !== "") {
    day = isoToSydneyDay(value);
    time = isoToSydneyTime(value);
  }

  function changeDay(newDay: string) {
    if (newDay === "") {
      onChange("");
      return;
    }
    onChange(sydneyToIso(newDay, time));
  }

  function changeTime(newTime: string) {
    if (day === "" || newTime === "") {
      return;
    }
    onChange(sydneyToIso(day, newTime));
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${id}-day`}>{label}</Label>
      {/* On the smallest phones the time goes under the date: side by side,
          the browser's own icons would cover the year or "AM". */}
      <div className="flex gap-2 max-[24rem]:flex-col">
        <Input
          id={`${id}-day`}
          type="date"
          value={day}
          min={minDay ?? sydneyToday()}
          onChange={(event) => changeDay(event.target.value)}
          className="min-w-0 flex-1 max-[24rem]:flex-none"
        />
        <Input
          aria-label={`${label}: time`}
          type="time"
          step={900}
          value={time}
          disabled={day === ""}
          onChange={(event) => changeTime(event.target.value)}
          className="w-34 shrink-0 max-[24rem]:w-full"
        />
      </div>
    </div>
  );
}
