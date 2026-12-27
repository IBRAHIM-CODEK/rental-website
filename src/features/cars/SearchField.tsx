// ---------------------------------------------------------------------
// The face of one box in the car search and the price box: an icon, a
// small label, the choice in larger letters, and a detail under it.
// The boxes themselves are buttons (PlaceSelect, TripPicker) that open
// a menu or a calendar; they share this look.
// ---------------------------------------------------------------------
import type { ReactNode } from "react";

export const SEARCH_FIELD_STYLES =
  "group/field flex w-full min-w-0 cursor-pointer items-start gap-3 rounded-2xl bg-foreground/[0.06] px-3 py-3 text-left transition-colors duration-200 outline-none select-none hover:bg-foreground/[0.1] focus-visible:ring-3 focus-visible:ring-sky-300/60 aria-expanded:bg-foreground/[0.13]";

interface SearchFieldFaceProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  detail?: string;
  // Grey the value while nothing is chosen.
  empty?: boolean;
}

export function SearchFieldFace({
  icon,
  label,
  value,
  detail,
  empty = false,
}: SearchFieldFaceProps) {
  return (
    <>
      {/* No icon where two boxes share a very narrow row (TripPicker). */}
      <span
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-sky-300 @max-[21rem]:hidden [&_svg]:size-5"
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm text-foreground/70">{label}</span>
        <span
          className={`truncate text-lg leading-snug font-semibold tracking-[-0.02em] ${empty ? "text-foreground/60" : ""}`}
        >
          {value}
        </span>
        {detail !== undefined && (
          <span className="truncate text-sm text-foreground/70">{detail}</span>
        )}
      </span>
    </>
  );
}
