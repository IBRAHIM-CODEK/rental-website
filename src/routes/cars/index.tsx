// ---------------------------------------------------------------------
// All cars, with filters. With pickup and return times picked, only
// cars free for that whole time are shown. The search lives in Redux,
// so it is still there after looking at a car.
// ---------------------------------------------------------------------
import { useEffect } from "react";
import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { CarFrontIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { LoadingCards } from "@/components/shared/LoadingCards";
import { PageTitle } from "@/components/shared/PageTitle";
import { CarCard, photoPriorityForCard } from "@/features/cars/CarCard";
import { usePageEntrance } from "@/lib/usePageEntrance";
import { CarSearchBar } from "@/features/cars/CarSearchBar";
import {
  CATEGORY_CHOICES,
  PRICE_CHOICES,
  SEAT_CHOICES,
  TRANSMISSION_CHOICES,
} from "@/features/cars/carOptions";
import { formatSydney } from "@/lib/sydneyTime";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { changeCarSearch, clearCarSearch, searchCars } from "@/store/slices/carSearchSlice";
import type { CarSearch } from "@/services/catalogService";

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

function CarsPage() {
  const dispatch = useAppDispatch();
  const { filters, cars, loadStatus, errorMessage } = useAppSelector((state) => state.carSearch);

  // Search again whenever a filter changes. The search box waits until
  // the visitor stops typing for a moment.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void dispatch(searchCars(filters));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [dispatch, filters]);

  function change(changes: Partial<CarSearch>) {
    dispatch(changeCarSearch(changes));
  }

  const hasTimes = filters.pickupAt !== "" && filters.returnAt !== "";
  let description = "Every car on the website. Pick your times to see only the free ones.";
  if (hasTimes) {
    description = `Free from ${formatSydney(filters.pickupAt)} to ${formatSydney(filters.returnAt)} (Sydney time).`;
  }

  // The title, search and filters rise in when the page opens. The
  // results are left alone: they change with every filter.
  const scope = usePageEntrance<HTMLDivElement>(":scope > :nth-child(-n+3)");

  let countText = `${cars.length} cars`;
  if (cars.length === 1) {
    countText = "1 car";
  }

  return (
    <div ref={scope} className="flex flex-col gap-8">
      <PageTitle title="Find a car" description={description} />
      <CarSearchBar onSearch={change} buttonLabel="Update" />

      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="search"
          aria-label="Search by make or model"
          placeholder="Search make or model"
          value={filters.text}
          onChange={(event) => change({ text: event.target.value })}
          className="w-full sm:w-60"
        />
        <FilterSelect
          label="Car type"
          value={filters.category}
          options={CATEGORY_CHOICES}
          onChange={(value) => change({ category: value })}
        />
        <FilterSelect
          label="Gearbox"
          value={filters.transmission}
          options={TRANSMISSION_CHOICES}
          onChange={(value) => change({ transmission: value })}
        />
        <FilterSelect
          label="Seats"
          value={toText(filters.minSeats)}
          options={SEAT_CHOICES}
          onChange={(value) => change({ minSeats: toNumberOrNull(value) })}
        />
        <FilterSelect
          label="Price per day"
          value={toText(filters.maxDailyRate)}
          options={PRICE_CHOICES}
          onChange={(value) => change({ maxDailyRate: toNumberOrNull(value) })}
        />
        <Button variant="ghost" size="sm" onClick={() => dispatch(clearCarSearch())}>
          <XIcon data-icon="inline-start" />
          Clear all
        </Button>
      </div>

      <CarResults loadStatus={loadStatus} errorMessage={errorMessage} count={cars.length}>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {countText}
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car, index) => (
            <CarCard key={car.id} car={car} photoPriority={photoPriorityForCard(index)} />
          ))}
        </div>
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
    return <LoadingCards />;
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
  return <div className="flex flex-col gap-4">{children}</div>;
}
