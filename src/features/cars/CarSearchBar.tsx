// ---------------------------------------------------------------------
// Where and when: the city or branch, pickup time and return time. Used at the
// top of the home page and the cars page. The choices go into the
// Redux car search, so the cars page and car pages use them too.
// ---------------------------------------------------------------------
import { useState } from "react";
import type { FormEvent } from "react";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { suggestedTimes } from "@/lib/businessTime";
import { useAppSelector } from "@/store/hooks";
import type { CarSearch } from "@/services/catalogService";
import { ANYWHERE, CITY_PREFIX, PlaceSelect } from "./PlaceSelect";
import { TripPicker } from "./TripPicker";
import { useBranches } from "./useCatalog";

interface CarSearchBarProps {
  onSearch: (changes: Partial<CarSearch>) => void;
  buttonLabel?: string;
  // Fill in tomorrow's times when no times are picked yet. The home page
  // does (the visitor sends the bar, so the times are used). The cars
  // page doesn't: its results only use times that were sent, so empty
  // boxes there tell the truth ("every car, any time").
  suggestTimes?: boolean;
}

function placeValue(branchId: string, city: string): string {
  if (branchId !== "") {
    return branchId;
  }
  if (city !== "") {
    return CITY_PREFIX + city;
  }
  return ANYWHERE;
}

export function CarSearchBar({
  onSearch,
  buttonLabel = "Find cars",
  suggestTimes = true,
}: CarSearchBarProps) {
  const filters = useAppSelector((state) => state.carSearch.filters);
  const { branches } = useBranches();

  // Start from the search already in Redux, or the suggestion.
  let startTimes = { pickupAt: "", returnAt: "" };
  if (suggestTimes) {
    startTimes = suggestedTimes();
  }
  if (filters.pickupAt !== "" && filters.returnAt !== "") {
    startTimes = { pickupAt: filters.pickupAt, returnAt: filters.returnAt };
  }
  // "anywhere", "city:<name>" or a branch id.
  const [place, setPlace] = useState(placeValue(filters.branchId, filters.city));
  const [pickupAt, setPickupAt] = useState(startTimes.pickupAt);
  const [returnAt, setReturnAt] = useState(startTimes.returnAt);
  const [problem, setProblem] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Free cars can only be found for a whole time span.
    if ((pickupAt === "") !== (returnAt === "")) {
      setProblem("Pick both a pickup and a return time, or clear both.");
      return;
    }
    if (pickupAt !== "" && returnAt !== "" && returnAt <= pickupAt) {
      setProblem("The return has to be after the pickup.");
      return;
    }
    setProblem("");
    let branchId = place;
    let city = "";
    if (place === ANYWHERE) {
      branchId = "";
    }
    if (place.startsWith(CITY_PREFIX)) {
      branchId = "";
      city = place.slice(CITY_PREFIX.length);
    }
    onSearch({ branchId: branchId, city: city, pickupAt: pickupAt, returnAt: returnAt });
  }

  // <search> marks this as the site's search area for screen readers.
  return (
    <search>
      <form
        aria-label="Search for a car"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-2 rounded-[1.75rem] border border-white/10 bg-card/90 p-2 backdrop-blur-xl lg:grid-cols-[1fr_1.35fr_auto]"
      >
        <PlaceSelect
          label="Pick up from"
          value={place}
          onChange={setPlace}
          branches={branches}
          wholeCities
        />
        <TripPicker
          pickupAt={pickupAt}
          returnAt={returnAt}
          months={2}
          canClear
          onChange={(times) => {
            setPickupAt(times.pickupAt);
            setReturnAt(times.returnAt);
            setProblem("");
          }}
        />
        <Button type="submit" className="h-14 rounded-2xl px-8 text-lg lg:h-auto">
          <SearchIcon data-icon="inline-start" className="size-5" />
          {buttonLabel}
        </Button>
        {problem !== "" && (
          <p role="alert" className="px-3 pb-2 text-destructive lg:col-span-3">
            {problem}
          </p>
        )}
      </form>
    </search>
  );
}
