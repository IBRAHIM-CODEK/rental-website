// ---------------------------------------------------------------------
// The road between pickup and return on a booking's page, with a small
// car on it: at the start before pickup, along the way while the
// customer has the car (by how much of the time has passed), and at the
// end once it is back. Decoration: the page says the same in words.
//
// Motion: when the page opens, the car drives to its place.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";
import type { BookingSummary } from "@/types/site";

function tripProgress(booking: BookingSummary): number {
  if (booking.status === "completed") {
    return 1;
  }
  if (booking.status !== "active") {
    return 0;
  }
  const start = Date.parse(booking.pickup_at);
  const end = Date.parse(booking.return_at);
  return gsap.utils.clamp(0, 1, (Date.now() - start) / (end - start));
}

export function TripRoad({ booking }: { booking: BookingSummary }) {
  const scope = useRef<HTMLDivElement>(null);
  const percent = tripProgress(booking) * 100;
  const hasCar = booking.status !== "cancelled" && booking.status !== "no_show";

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const drive = { duration: 1.4, ease: "power3.inOut", delay: 0.2 };
        gsap.from("[data-trip-lane]", { scaleX: 0, transformOrigin: "left center", ...drive });
        gsap.from("[data-trip-car]", { left: "0%", opacity: 0, ...drive });
      });
    },
    { scope, dependencies: [percent], revertOnUpdate: true },
  );

  return (
    <div
      ref={scope}
      aria-hidden="true"
      className="relative h-10 overflow-hidden rounded-full bg-background/70 px-9"
    >
      <div className="relative h-full">
        <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,var(--muted-foreground)_0_14px,transparent_14px_30px)] opacity-60" />
        <span
          data-trip-lane
          className="absolute top-1/2 left-0 h-0.5 -translate-y-1/2 bg-sky-300"
          style={{ width: `${percent}%` }}
        />
        {hasCar && (
          <span data-trip-car className="absolute top-1/2" style={{ left: `${percent}%` }}>
            <svg
              width="44"
              height="24"
              viewBox="-30 -15 60 30"
              className="absolute -translate-x-1/2 -translate-y-1/2"
            >
              <rect x="-30" y="-15" width="60" height="30" rx="10" fill="var(--foreground)" />
              <path d="M 6 -12 Q 17 0 6 12 L -2 10 L -2 -10 Z" fill="var(--background)" />
              <path d="M -22 -10 Q -26 0 -22 10 L -16 8 L -16 -8 Z" fill="var(--background)" />
              <path d="M 24 -12 h 4 v 5 h -4 z M 24 7 h 4 v 5 h -4 z" fill="var(--color-sky-300)" />
            </svg>
          </span>
        )}
      </div>
    </div>
  );
}
