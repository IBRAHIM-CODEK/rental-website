// ---------------------------------------------------------------------
// When: the pickup and return boxes, and the panel they open, with a
// calendar for both days and a menu for each time. A pop-up under the
// boxes on wide screens, a sheet from the bottom on phones.
//
// Pick a pickup day and it moves on to the return day. The values are
// ISO text ("" when empty); what the customer sees and picks is local
// time, because that is the time at the branch.
// ---------------------------------------------------------------------
import { useRef, useState } from "react";
import type { ReactNode, Ref } from "react";
import dayjs from "dayjs";
import { CalendarArrowDownIcon, CalendarArrowUpIcon, ClockIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  addDays,
  isBranchOpenAt,
  isoToBusinessDay,
  isoToBusinessTime,
  businessToIso,
} from "@/lib/businessTime";
import { useMediaQuery } from "@/lib/useMediaQuery";
import type { BookedPeriod, BranchDay } from "@/types/site";
import { formatClock } from "./branchHours";
import { SEARCH_FIELD_STYLES, SearchFieldFace } from "./SearchField";
import { TripCalendar } from "./TripCalendar";

type TripEnd = "pickup" | "return";

export interface TripTimes {
  pickupAt: string;
  returnAt: string;
}

interface TripPickerProps extends TripTimes {
  onChange: (times: TripTimes) => void;
  // How many months fit side by side on a wide screen.
  months?: 1 | 2;
  // When this car is taken, and when its branch is open (car page only).
  booked?: BookedPeriod[];
  pickupHours?: BranchDay[];
  // Offer to empty both boxes (the car list can be searched without).
  canClear?: boolean;
}

// The time used until one is picked, and how many days a return is moved
// on when it would fall before the pickup.
const USUAL_TIME = "10:00";
const USUAL_DAYS = 3;

function dayIn(iso: string): string {
  return iso === "" ? "" : isoToBusinessDay(iso);
}

function timeIn(iso: string): string {
  return iso === "" ? USUAL_TIME : isoToBusinessTime(iso);
}

// "Tue 29 Dec"
function shortDay(iso: string): string {
  return dayjs(isoToBusinessDay(iso)).format("ddd D MMM");
}

export function TripPicker({
  pickupAt,
  returnAt,
  onChange,
  months = 1,
  booked,
  pickupHours = [],
  canClear = false,
}: TripPickerProps) {
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState<TripEnd>("pickup");
  const boxes = useRef<HTMLDivElement>(null);
  const pickupBox = useRef<HTMLButtonElement>(null);
  const returnBox = useRef<HTMLButtonElement>(null);
  const wide = useMediaQuery("(min-width: 48rem)");
  const lastBox = picking === "pickup" ? pickupBox : returnBox;

  function openFor(end: TripEnd) {
    setPicking(end);
    setOpen(true);
  }

  function pickDay(day: string) {
    if (picking === "return" && pickupAt !== "" && day >= dayIn(pickupAt)) {
      onChange({ pickupAt, returnAt: businessToIso(day, timeIn(returnAt)) });
      return;
    }
    // A day before the pickup is a new pickup day.
    let newReturn = returnAt;
    if (returnAt !== "" && dayIn(returnAt) <= day) {
      newReturn = businessToIso(addDays(day, USUAL_DAYS), timeIn(returnAt));
    }
    onChange({ pickupAt: businessToIso(day, timeIn(pickupAt)), returnAt: newReturn });
    setPicking("return");
  }

  const panel = (
    <div className="flex flex-col gap-5">
      <p className="text-foreground/75" aria-live="polite">
        {picking === "pickup" ? "Choose your pickup day." : "Choose your return day."}
      </p>
      <TripCalendar
        // Opened again for the other box: start at that box's month.
        key={String(open)}
        pickupDay={dayIn(pickupAt)}
        returnDay={dayIn(returnAt)}
        picking={picking}
        onPick={pickDay}
        months={wide ? months : 1}
        booked={booked}
      />
      <div className="flex flex-wrap items-end gap-3 border-t border-foreground/10 pt-4">
        <TimeSelect
          label="Pickup time"
          value={pickupAt}
          hours={pickupHours}
          onChange={(iso) => onChange({ pickupAt: iso, returnAt })}
        />
        <TimeSelect
          label="Return time"
          value={returnAt}
          onChange={(iso) => onChange({ pickupAt, returnAt: iso })}
        />
        <div className="ml-auto flex gap-2 max-sm:w-full">
          {canClear && (
            <Button
              type="button"
              variant="ghost"
              className="h-11 px-4 text-base"
              disabled={pickupAt === "" && returnAt === ""}
              onClick={() => {
                onChange({ pickupAt: "", returnAt: "" });
                setPicking("pickup");
              }}
            >
              Clear
            </Button>
          )}
          <Button
            type="button"
            className="h-11 flex-1 px-6 text-base"
            onClick={() => setOpen(false)}
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div ref={boxes} className="@container min-w-0">
        <div className="grid h-full grid-cols-2 gap-2">
          <TripBox
            boxRef={pickupBox}
            label="Pickup"
            icon={<CalendarArrowUpIcon strokeWidth={1.75} />}
            value={pickupAt}
            active={open && picking === "pickup"}
            onOpen={() => openFor("pickup")}
          />
          <TripBox
            boxRef={returnBox}
            label="Return"
            icon={<CalendarArrowDownIcon strokeWidth={1.75} />}
            value={returnAt}
            active={open && picking === "return"}
            onOpen={() => openFor("return")}
          />
        </div>
      </div>

      {wide && (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverContent
            anchor={boxes}
            align="center"
            sideOffset={10}
            finalFocus={lastBox}
            className={`max-h-(--available-height) overflow-y-auto rounded-[1.75rem] p-6 text-base ${months === 2 ? "w-[44rem]" : "w-[25rem]"}`}
          >
            <PopoverTitle className="sr-only">Pickup and return times</PopoverTitle>
            {panel}
          </PopoverContent>
        </Popover>
      )}
      {!wide && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="bottom"
            finalFocus={lastBox}
            className="max-h-[92svh] overflow-y-auto rounded-t-[1.75rem] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-base"
          >
            <SheetTitle className="text-xl">Pickup and return times</SheetTitle>
            <div className="mt-2">{panel}</div>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}

interface TripBoxProps {
  boxRef: Ref<HTMLButtonElement>;
  label: string;
  icon: ReactNode;
  value: string;
  active: boolean;
  onOpen: () => void;
}

function TripBox({ boxRef, label, icon, value, active, onOpen }: TripBoxProps) {
  let day = "Any day";
  let time = "Add a date";
  if (value !== "") {
    day = shortDay(value);
    time = formatClock(isoToBusinessTime(value));
  }
  return (
    <button
      ref={boxRef}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={active}
      onClick={onOpen}
      className={SEARCH_FIELD_STYLES}
    >
      <SearchFieldFace icon={icon} label={label} value={day} detail={time} empty={value === ""} />
    </button>
  );
}

// Every half hour of the day, "00:00" to "23:30".
const HALF_HOURS = Array.from({ length: 48 }, (_, index) => {
  const hour = String(Math.floor(index / 2)).padStart(2, "0");
  return `${hour}:${index % 2 === 0 ? "00" : "30"}`;
});

interface TimeSelectProps {
  label: string;
  // The whole pickup or return, ISO text.
  value: string;
  onChange: (iso: string) => void;
  // The branch's opening hours: times it is closed say so.
  hours?: BranchDay[];
}

function TimeSelect({ label, value, onChange, hours = [] }: TimeSelectProps) {
  const time = timeIn(value);
  const day = dayIn(value);
  // A time from an older search can fall between the half hours.
  const times = HALF_HOURS.includes(time) ? HALF_HOURS : [...HALF_HOURS, time].sort();

  return (
    <div className="flex min-w-0 flex-col gap-1.5 max-sm:flex-1">
      <span aria-hidden="true" className="text-sm text-foreground/70">
        {label}
      </span>
      <Select
        value={time}
        disabled={value === ""}
        onValueChange={(next: string | null) => {
          if (next !== null && day !== "") {
            onChange(businessToIso(day, next));
          }
        }}
      >
        <SelectTrigger
          aria-label={`${label}: ${formatClock(time)}`}
          className="w-full min-w-34 cursor-pointer rounded-xl px-3.5 text-base data-[size=default]:h-11"
        >
          <ClockIcon aria-hidden="true" strokeWidth={1.75} className="size-5 text-sky-300" />
          <span className="flex-1 text-left">{formatClock(time)}</span>
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          align="start"
          className="max-h-[min(18rem,var(--available-height))] rounded-2xl"
        >
          <SelectGroup>
            {times.map((item) => {
              const closed = day !== "" && !isBranchOpenAt(hours, businessToIso(day, item));
              return (
                <SelectItem
                  key={item}
                  value={item}
                  className="cursor-pointer rounded-xl text-base tabular-nums"
                >
                  <span className={closed ? "text-foreground/60" : ""}>{formatClock(item)}</span>
                  {closed && <span className="font-normal text-foreground/60">closed</span>}
                </SelectItem>
              );
            })}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
