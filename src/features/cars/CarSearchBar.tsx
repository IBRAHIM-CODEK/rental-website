// ---------------------------------------------------------------------
// Where and when: the city or branch, pickup time and return time. Used at the
// top of the home page and the cars page. The choices go into the
// Redux car search, so the cars page and car pages use them too.
// ---------------------------------------------------------------------
import { useState } from "react";
import type { FormEvent } from "react";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { isoToSydneyDay, suggestedTimes, sydneyToday } from "@/lib/sydneyTime";
import { useAppSelector } from "@/store/hooks";
import type { CarSearch } from "@/services/catalogService";
import { citiesOf, isInCity } from "./cities";
import { DateTimeInput } from "./DateTimeInput";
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

// How a whole city is written in the "Pick up from" choice.
const CITY_PREFIX = "city:";

function placeValue(branchId: string, city: string): string {
  if (branchId !== "") {
    return branchId;
  }
  if (city !== "") {
    return CITY_PREFIX + city;
  }
  return "";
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
  // The "Pick up from" choice: "" (anywhere), "city:<name>" or a
  // branch id.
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
    if (place.startsWith(CITY_PREFIX)) {
      branchId = "";
      city = place.slice(CITY_PREFIX.length);
    }
    onSearch({ branchId: branchId, city: city, pickupAt: pickupAt, returnAt: returnAt });
  }

  // The return day can't be before the pickup day.
  let earliestReturnDay = sydneyToday();
  if (pickupAt !== "") {
    earliestReturnDay = isoToSydneyDay(pickupAt);
  }

  // <search> marks this as the site's search area for screen readers.
  return (
    <search>
      <form
        aria-label="Search for a car"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4 rounded-3xl border border-white/10 bg-card/85 p-4 backdrop-blur-xl sm:p-5 lg:grid-cols-[1.1fr_1fr_1fr_auto] lg:items-end"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="search-branch">Pick up from</Label>
          <NativeSelect
            id="search-branch"
            value={place}
            onChange={(event) => setPlace(event.target.value)}
            className="w-full"
          >
            <NativeSelectOption value="">Anywhere</NativeSelectOption>
            {/* One group per city (from the admin panel's branches): the
              whole city first, then each branch in it. */}
            {citiesOf(branches).map((city) => (
              <NativeSelectOptGroup key={city} label={city}>
                <NativeSelectOption value={CITY_PREFIX + city}>All of {city}</NativeSelectOption>
                {branches
                  .filter((branch) => isInCity(branch, city))
                  .map((branch) => (
                    <NativeSelectOption key={branch.id} value={branch.id}>
                      {branch.name}
                    </NativeSelectOption>
                  ))}
              </NativeSelectOptGroup>
            ))}
          </NativeSelect>
        </div>
        <DateTimeInput label="Pickup" value={pickupAt} onChange={setPickupAt} />
        <DateTimeInput
          label="Return"
          value={returnAt}
          onChange={setReturnAt}
          minDay={earliestReturnDay}
        />
        <Button type="submit" size="lg">
          <SearchIcon data-icon="inline-start" />
          {buttonLabel}
        </Button>
        {problem !== "" && (
          <p role="alert" className="text-sm text-destructive lg:col-span-4">
            {problem}
          </p>
        )}
      </form>
    </search>
  );
}
