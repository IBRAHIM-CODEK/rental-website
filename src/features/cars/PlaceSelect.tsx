// ---------------------------------------------------------------------
// The branch menu. Branches are grouped by city, each with its address
// and whether it is open now.
//   * In the car search: "Anywhere", a whole city, or one branch.
//   * In a car's price box: the branch the car goes back to, with what
//     returning it there costs.
// Keyboard: arrows, Enter, Escape, and typing the first letters.
// ---------------------------------------------------------------------
import type { ReactNode } from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { ChevronDownIcon, GlobeIcon, MapPinIcon, MapPinnedIcon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
} from "@/components/ui/select";
import { formatPrice } from "@/lib/format";
import type { Branch } from "@/types/site";
import { isOpenNow } from "./branchHours";
import { carCountText } from "./carOptions";
import { citiesOf, isInCity } from "./cities";
import { SEARCH_FIELD_STYLES, SearchFieldFace } from "./SearchField";

export const ANYWHERE = "anywhere";
// How a whole city is written in the menu's value.
export const CITY_PREFIX = "city:";

interface PlaceSelectProps {
  label: string;
  // A branch id, "city:<name>" or "anywhere".
  value: string;
  onChange: (value: string) => void;
  branches: Branch[];
  // Offer "Anywhere" and whole cities too (the car search).
  wholeCities?: boolean;
  // The branch the car is picked up from: the others show what it costs
  // to return the car there instead.
  returnFrom?: string;
  // The name to show until the branches have loaded.
  fallbackName?: string;
}

export function PlaceSelect({
  label,
  value,
  onChange,
  branches,
  wholeCities = false,
  returnFrom,
  fallbackName = "",
}: PlaceSelectProps) {
  const chosen = chosenPlace(value, branches, fallbackName);

  // On the right of a branch: what matters when choosing it.
  function sideText(branch: Branch): string {
    if (returnFrom === undefined) {
      return carCountText(branch.car_count);
    }
    if (branch.id === returnFrom || branch.one_way_fee === 0) {
      return "No extra fee";
    }
    return `+ ${formatPrice(branch.one_way_fee)}`;
  }

  return (
    <Select
      value={value}
      onValueChange={(next: string | null) => {
        if (next !== null) {
          onChange(next);
        }
      }}
    >
      <SelectPrimitive.Trigger
        aria-label={`${label}: ${chosen.name}`}
        className={SEARCH_FIELD_STYLES}
      >
        <SearchFieldFace
          icon={<MapPinIcon strokeWidth={1.75} />}
          label={label}
          value={chosen.name}
          detail={chosen.detail}
        />
        <ChevronDownIcon
          aria-hidden="true"
          className="size-5 shrink-0 self-center text-foreground/60 transition-transform duration-300 group-aria-expanded/field:rotate-180 motion-reduce:transition-none"
        />
      </SelectPrimitive.Trigger>

      <SelectContent
        align="start"
        sideOffset={8}
        alignItemWithTrigger={false}
        className="max-h-[min(26rem,var(--available-height))] min-w-[min(23rem,calc(100vw-2rem))] overscroll-contain rounded-[1.5rem]"
      >
        {wholeCities && (
          <SelectGroup className="pb-0">
            <PlaceItem
              value={ANYWHERE}
              icon={<GlobeIcon strokeWidth={1.75} />}
              name="Anywhere"
              detail="Every branch"
            />
          </SelectGroup>
        )}
        {citiesOf(branches).map((city) => {
          const inCity = branches.filter((branch) => isInCity(branch, city));
          return (
            <SelectGroup key={city}>
              <SelectLabel className="px-3 pt-2 pb-1 text-sm">{city}</SelectLabel>
              {wholeCities && inCity.length > 1 && (
                <PlaceItem
                  value={CITY_PREFIX + city}
                  icon={<MapPinnedIcon strokeWidth={1.75} />}
                  name={`All of ${city}`}
                  detail={`${inCity.length} branches`}
                  side={carCountText(inCity.reduce((sum, branch) => sum + branch.car_count, 0))}
                />
              )}
              {inCity.map((branch) => (
                <PlaceItem
                  key={branch.id}
                  value={branch.id}
                  icon={<MapPinIcon strokeWidth={1.75} />}
                  name={branch.name}
                  detail={branch.address}
                  side={sideText(branch)}
                  open={isOpenNow(branch.hours)}
                />
              ))}
            </SelectGroup>
          );
        })}
      </SelectContent>
    </Select>
  );
}

// The words on the closed box.
function chosenPlace(value: string, branches: Branch[], fallbackName: string) {
  if (value === ANYWHERE) {
    return { name: "Anywhere", detail: "Every branch" };
  }
  if (value.startsWith(CITY_PREFIX)) {
    const city = value.slice(CITY_PREFIX.length);
    return { name: city, detail: "All branches" };
  }
  const branch = branches.find((item) => item.id === value);
  return { name: branch?.name ?? fallbackName, detail: branch?.city ?? "" };
}

interface PlaceItemProps {
  value: string;
  icon: ReactNode;
  name: string;
  detail: string;
  side?: string;
  // Only branches have opening hours.
  open?: boolean;
}

function PlaceItem({ value, icon, name, detail, side, open }: PlaceItemProps) {
  return (
    <SelectItem
      value={value}
      label={name}
      className="cursor-pointer rounded-[1.125rem] py-2.5 pr-10 data-selected:bg-sky-300/10"
    >
      <span className="flex min-w-0 flex-1 items-start gap-3 text-base whitespace-normal">
        <span aria-hidden="true" className="mt-0.5 shrink-0 text-sky-300 [&_svg]:size-5">
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold tracking-[-0.01em]">{name}</span>
          <span className="text-sm font-normal text-foreground/70">{detail}</span>
        </span>
        {side !== undefined && (
          <span className="flex shrink-0 flex-col items-end text-sm">
            <span>{side}</span>
            {open === true && <span className="font-normal text-emerald-300">Open now</span>}
            {open === false && <span className="font-normal text-foreground/60">Closed now</span>}
          </span>
        )}
      </span>
    </SelectItem>
  );
}
