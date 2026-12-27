import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { SelectOption } from "@/types/options";
import type { ReactNode } from "react";
import { Hint } from "./Hint";

interface FilterSelectProps {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  // Shown in front of the choice on the button.
  icon?: ReactNode;
  // Shown in front of each choice in the menu.
  optionIcon?: (value: string) => ReactNode;
}

// Radix does not allow <SelectItem value="">, so empty values (e.g. "All") are mapped to this.
const EMPTY_VALUE = "__empty__";

const PILL_STYLES =
  "cursor-pointer gap-2 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function FilterSelect({
  label,
  value,
  options,
  onChange,
  icon,
  optionIcon,
}: FilterSelectProps) {
  // Like a native select, fall back to the first option if nothing matches.
  const selected = options.find((option) => option.value === value) ?? options[0];

  return (
    <Select
      value={selected ? selected.value || EMPTY_VALUE : ""}
      onValueChange={(next: string | null) => {
        if (next === null) return;
        onChange(next === EMPTY_VALUE ? "" : next);
      }}
    >
      {/* The label (e.g. "Filter by status") shows on hover too. */}
      <Hint text={label}>
        <SelectTrigger
          aria-label={label}
          className={`${PILL_STYLES} px-3.5 text-base data-[size=default]:h-11`}
        >
          {icon}
          <SelectValue>{selected?.label}</SelectValue>
        </SelectTrigger>
      </Hint>
      <SelectContent align="start" sideOffset={8} alignItemWithTrigger={false} className="p-1.5">
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value || EMPTY_VALUE}
            className={`${PILL_STYLES} py-2.5 text-base`}
          >
            {optionIcon?.(option.value)}
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
