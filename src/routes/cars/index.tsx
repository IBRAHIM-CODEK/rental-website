// ---------------------------------------------------------------------
// All cars, with filters. With pickup and return times picked, only
// cars free for that whole time are shown. The search lives in Redux,
// so it is still there after looking at a car.
// ---------------------------------------------------------------------
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { CarFrontIcon, SearchIcon, TagIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { CarTypeIcon, GearboxIcon, SeatIcon } from "@/components/shared/CarIcons";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { LoadingCards } from "@/components/shared/LoadingCards";
import { PageTitle } from "@/components/shared/PageTitle";
import { CarGrid } from "@/features/cars/CarGrid";
import { usePageEntrance } from "@/lib/usePageEntrance";
import { CarSearchBar } from "@/features/cars/CarSearchBar";
import {
  CATEGORY_CHOICES,
  priceChoices,
  SEAT_CHOICES,
  TRANSMISSION_CHOICES,
} from "@/features/cars/carOptions";
import { formatBusinessTime } from "@/lib/businessTime";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { changeCarSearch, clearCarSearch, searchCars } from "@/store/slices/carSearchSlice";
import type { CarSearch } from "@/services/catalogService";
import type { CarCategory } from "@/types/site";
import { localTimeName } from "@/lib/region";

export const Route = createFileRoute("/cars/")({
  head: () => pageTitle("Find a car"),
  component: CarsPage,
});

// "60" -> 60, "" -> null
function toNumberOrNull(value: string): number | null {
  if (value === "") {
    return null;
  }
  return Number(value);
}

// 60 -> "60", null -> ""
function toText(value: number | null): string {
  if (value === null) {
    return "";
  }
  return String(value);
}

// The shape of a car type in the type menu; "Any type" has none.
function typeIcon(value: string): ReactNode {
  if (value === "") {
    return <span className="w-10" />;
  }
  return <CarTypeIcon category={value as CarCategory} className="h-5! w-10! text-sky-300!" />;
}

// How long to wait after the last key press in the search box.
const TYPING_PAUSE_MS = 250;

function CarsPage() {
  const dispatch = useAppDispatch();
  const { filters, cars, loadStatus, errorMessage } = useAppSelector((state) => state.carSearch);

  // Search again whenever a filter changes: straight away, except while
  // the visitor is typing in the search box (then wait until they stop
  // for a moment).
  const lastSearchedText = useRef<string | null>(null);
  useEffect(() => {
    let wait = 0;
    if (lastSearchedText.current !== null && lastSearchedText.current !== filters.text) {
      wait = TYPING_PAUSE_MS;
    }
    const timer = window.setTimeout(() => {
      lastSearchedText.current = filters.text;
      void dispatch(searchCars(filters));
    }, wait);
    return () => window.clearTimeout(timer);
  }, [dispatch, filters]);

  function change(changes: Partial<CarSearch>) {
    dispatch(changeCarSearch(changes));
  }

  const [clearCount, setClearCount] = useState(0);
  function clearAll() {
    dispatch(clearCarSearch());
    setClearCount(clearCount + 1);
  }

  const hasTimes = filters.pickupAt !== "" && filters.returnAt !== "";
  let description = "Every car on the website. Pick your times to see only the free ones.";
  if (hasTimes) {
    description = `Free from ${formatBusinessTime(filters.pickupAt)} to ${formatBusinessTime(filters.returnAt)} (${localTimeName()}).`;
  }

  // The search and filters rise in after the title when the page opens. The
  // results have their own motion (see CarGrid).
  const scope = usePageEntrance<HTMLDivElement>(":scope > :nth-child(2), :scope > :nth-child(3)");

  const shownType = (filters.category || "compact") as CarCategory;

  let countText = `${cars.length} cars`;
  if (cars.length === 1) {
    countText = "1 car";
  }

  return (
    <div ref={scope} className="flex flex-col gap-8">
      <PageTitle title="Find a car" description={description} />
      {/* key: Clear all starts the search bar afresh, so it doesn't keep
          showing the place and times that were just cleared. */}
      <CarSearchBar key={clearCount} onSearch={change} buttonLabel="Update" suggestTimes={false} />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64">
          <SearchIcon
            aria-hidden="true"
            strokeWidth={1.5}
            className="pointer-events-none absolute top-1/2 left-4 z-10 size-5 -translate-y-1/2 text-sky-300"
          />
          <Input
            type="search"
            aria-label="Search by make or model"
            placeholder="Search make or model"
            value={filters.text}
            onChange={(event) => change({ text: event.target.value })}
            className="rounded-full pl-11 md:text-base"
          />
        </div>
        <FilterSelect
          label="Car type"
          value={filters.category}
          options={CATEGORY_CHOICES}
          icon={<CarTypeIcon category={shownType} className="h-5! w-10! text-sky-300" />}
          optionIcon={typeIcon}
          onChange={(value) => change({ category: value })}
        />
        <FilterSelect
          label="Gearbox"
          value={filters.transmission}
          options={TRANSMISSION_CHOICES}
          icon={
            <GearboxIcon
              gearbox={filters.transmission === "manual" ? "manual" : "automatic"}
              className="size-5! text-sky-300"
            />
          }
          onChange={(value) => change({ transmission: value })}
        />
        <FilterSelect
          label="Seats"
          value={toText(filters.minSeats)}
          options={SEAT_CHOICES}
          icon={<SeatIcon className="size-5! text-sky-300" />}
          onChange={(value) => change({ minSeats: toNumberOrNull(value) })}
        />
        <FilterSelect
          label="Price per day"
          value={toText(filters.maxDailyRate)}
          options={priceChoices()}
          icon={<TagIcon aria-hidden="true" strokeWidth={1.5} className="size-5! text-sky-300" />}
          onChange={(value) => change({ maxDailyRate: toNumberOrNull(value) })}
        />
        <Button variant="ghost" className="h-11 px-4 text-base" onClick={clearAll}>
          <XIcon data-icon="inline-start" />
          Clear all
        </Button>
      </div>

      <CarResults loadStatus={loadStatus} errorMessage={errorMessage} count={cars.length}>
        <p className="text-lg text-foreground/75" aria-live="polite">
          {countText}
        </p>
        <CarGrid cars={cars} />
      </CarResults>
    </div>
  );
}

interface CarResultsProps {
  loadStatus: string;
  errorMessage: string;
  count: number;
  children: ReactNode;
}

// Loading boxes, the error, "no cars", or the cars.
function CarResults({ loadStatus, errorMessage, count, children }: CarResultsProps) {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.carSearch.filters);

  if (loadStatus === "failed") {
    return <ErrorPanel message={errorMessage} onRetry={() => void dispatch(searchCars(filters))} />;
  }
  if (count === 0 && loadStatus !== "succeeded") {
    return (
      <LoadingCards className="h-112" gridClassName="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" />
    );
  }
  if (count === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CarFrontIcon />
          </EmptyMedia>
          <EmptyTitle>No cars match</EmptyTitle>
          <EmptyDescription>Try other times, another branch, or fewer filters.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return <div className="flex flex-col gap-6">{children}</div>;
}
