// ---------------------------------------------------------------------
// Where and when: the branch, pickup time and return time. Used at the
// top of the home page and the cars page. The choices go into the
// Redux car search, so the cars page and car pages use them too.
// ---------------------------------------------------------------------
import { useState } from "react";
import type { FormEvent } from "react";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { addDays, isoToSydneyDay, sydneyToIso, sydneyToday } from "@/lib/sydneyTime";
import { useAppSelector } from "@/store/hooks";
import type { CarSearch } from "@/services/catalogService";
import { DateTimeInput } from "./DateTimeInput";
import { useBranches } from "./useCatalog";

interface CarSearchBarProps {
  onSearch: (changes: Partial<CarSearch>) => void;
  buttonLabel?: string;
}

// Tomorrow 10 am and three days later, as a starting suggestion.
function suggestedTimes(): { pickupAt: string; returnAt: string } {
  const tomorrow = addDays(sydneyToday(), 1);
  return {
    pickupAt: sydneyToIso(tomorrow, "10:00"),
    returnAt: sydneyToIso(addDays(tomorrow, 3), "10:00"),
  };
}

export function CarSearchBar({ onSearch, buttonLabel = "Find cars" }: CarSearchBarProps) {
  const filters = useAppSelector((state) => state.carSearch.filters);
  const { branches } = useBranches();

  // Start from the search already in Redux, or the suggestion.
  let startTimes = suggestedTimes();
  if (filters.pickupAt !== "" && filters.returnAt !== "") {
    startTimes = { pickupAt: filters.pickupAt, returnAt: filters.returnAt };
  }
  const [branchId, setBranchId] = useState(filters.branchId);
  const [pickupAt, setPickupAt] = useState(startTimes.pickupAt);
  const [returnAt, setReturnAt] = useState(startTimes.returnAt);
  const [problem, setProblem] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pickupAt !== "" && returnAt !== "" && returnAt <= pickupAt) {
      setProblem("The return has to be after the pickup.");
      return;
    }
    setProblem("");
    onSearch({ branchId: branchId, pickupAt: pickupAt, returnAt: returnAt });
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
      className="grid gap-4 rounded-2xl border bg-card/90 p-4 shadow-lg backdrop-blur md:grid-cols-[1.1fr_1fr_1fr_auto] md:items-end"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="search-branch">Pick up from</Label>
        <NativeSelect
          id="search-branch"
          value={branchId}
          onChange={(event) => setBranchId(event.target.value)}
          className="w-full"
        >
          <NativeSelectOption value="">Any branch</NativeSelectOption>
          {branches.map((branch) => (
            <NativeSelectOption key={branch.id} value={branch.id}>
              {branch.name}, {branch.city}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <DateTimeInput label="Pickup" value={pickupAt} onChange={setPickupAt} />
      <DateTimeInput label="Return" value={returnAt} onChange={setReturnAt} minDay={earliestReturnDay} />
      <Button type="submit" size="lg">
        <SearchIcon data-icon="inline-start" />
        {buttonLabel}
      </Button>
      {problem !== "" && (
        <p role="alert" className="text-sm text-destructive md:col-span-4">
          {problem}
        </p>
      )}
    </form>
    </search>
  );
}
