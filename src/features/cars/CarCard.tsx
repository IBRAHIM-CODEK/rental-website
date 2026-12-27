// ---------------------------------------------------------------------
// One car in a list, drawn like an offset print:
//
//     ┌──┬────────────────────────┐
//     │ C│                        │   the photo plate, with a round
//     │ o│         photo          │   bite out of its corner where the
//     │ m│                    ( → )   go button sits
//     │ p└────────────────────────┘
//     └────────────────────────┘      a teal plate behind it, out of
//       Toyota Corolla      $69       register, with the car type along
//                           a day     its edge; then the caption, with
//       2022  5 seats  Automatic      no box
//       Sydney Airport
//
// The whole card is one link to the car's page. Pointing at it (or
// tabbing to it) slides the two plates closer together and turns the go
// button (CSS, in cars.css). With a mouse, the photo also drifts a
// little toward the pointer.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRightIcon, CalendarIcon, CogIcon, FuelIcon, MapPinIcon, UsersIcon } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { gsap, useGSAP, whenMouseMotionAllowed } from "@/lib/motion";
import type { CarSummary } from "@/types/site";
import { CATEGORY_LABELS, FUEL_LABELS, TRANSMISSION_LABELS } from "./carOptions";
import { CarPhoto, type PhotoPriority } from "./CarPhoto";
import "./cars.css";

interface CarCardProps {
  // How soon to fetch the photo (see CarPhoto). Default: when scrolled near.
  photoPriority?: PhotoPriority;
  car: CarSummary;
}

export function CarCard({ car, photoPriority = "lazy" }: CarCardProps) {
  const scope = useRef<HTMLAnchorElement>(null);
  const name = `${car.make} ${car.model}`;
  let seatsText = `${car.seats} seats`;
  if (car.seats === 1) {
    seatsText = "1 seat";
  }

  useGSAP(
    () => {
      whenMouseMotionAllowed(() => {
        const link = scope.current;
        const photo = link?.querySelector<HTMLElement>("[data-card-photo]");
        if (!link || !photo) {
          return;
        }
        // The photo is drawn a little larger than its frame, so it can
        // drift without showing an edge.
        gsap.set(photo, { scale: 1.08 });
        const moveX = gsap.quickTo(photo, "xPercent", { duration: 0.8, ease: "power3.out" });
        const moveY = gsap.quickTo(photo, "yPercent", { duration: 0.8, ease: "power3.out" });

        function follow(event: PointerEvent) {
          const box = link!.getBoundingClientRect();
          moveX(((event.clientX - box.left) / box.width - 0.5) * -4);
          moveY(((event.clientY - box.top) / box.height - 0.5) * -4);
        }
        function rest() {
          moveX(0);
          moveY(0);
        }
        link.addEventListener("pointermove", follow);
        link.addEventListener("pointerleave", rest);
        return () => {
          link.removeEventListener("pointermove", follow);
          link.removeEventListener("pointerleave", rest);
        };
      });
    },
    { scope },
  );

  return (
    <Link
      ref={scope}
      to="/cars/$carId"
      params={{ carId: car.id }}
      className="car-card group block w-full rounded-[1.75rem] outline-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-sky-300"
    >
      {/* The two plates */}
      <div className="relative pb-3 pl-7">
        <div
          aria-hidden="true"
          className="car-card-plate absolute top-6 right-7 bottom-0 left-0 rounded-[1.75rem] bg-[color-mix(in_oklch,var(--chart-3)_16%,var(--card))] ring-1 ring-white/[0.06]"
        >
          <span className="car-card-type absolute bottom-6 left-1.5 text-xs font-medium text-sky-200/80">
            {CATEGORY_LABELS[car.category]}
          </span>
        </div>

        <div className="car-card-photo-wrap relative">
          <div className="car-card-photo relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-muted">
            <div data-card-photo className="size-full">
              <CarPhoto
                imageUrl={car.image_url}
                alt={name}
                category={car.category}
                priority={photoPriority}
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </div>
          </div>
          {/* The go button, in the bite */}
          <span className="absolute right-[calc(2.1rem-1.65rem)] bottom-[calc(2.1rem-1.65rem)] flex size-[3.3rem] items-center justify-center rounded-full bg-sky-300 text-background transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45 group-focus-visible:rotate-45">
            <ArrowUpRightIcon aria-hidden="true" className="size-5" />
          </span>
        </div>
      </div>

      {/* The caption */}
      <div className="mt-4 flex flex-col gap-3 pr-1 pl-7">
        <div className="flex items-end justify-between gap-4">
          <h3 className="min-w-0 text-[1.6rem] leading-[1.05] font-semibold tracking-[-0.04em] text-balance">
            <span className="text-foreground/60">{car.make}</span> {car.model}
            {/* The type is drawn on the back plate, which screen readers skip. */}
            <span className="sr-only">, {CATEGORY_LABELS[car.category]}</span>
          </h3>
          <p className="flex shrink-0 flex-col items-end leading-tight">
            <span className="text-2xl font-semibold tracking-tight">{formatPrice(car.daily_rate)}</span>
            <span className="text-xs text-muted-foreground">a day</span>
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground/80">
          <li className="flex items-center gap-1.5">
            <CalendarIcon aria-hidden="true" className="size-3.5 text-sky-300" />
            {car.year}
          </li>
          <li className="flex items-center gap-1.5">
            <UsersIcon aria-hidden="true" className="size-3.5 text-sky-300" />
            {seatsText}
          </li>
          <li className="flex items-center gap-1.5">
            <CogIcon aria-hidden="true" className="size-3.5 text-sky-300" />
            {TRANSMISSION_LABELS[car.transmission]}
          </li>
          <li className="flex items-center gap-1.5">
            <FuelIcon aria-hidden="true" className="size-3.5 text-sky-300" />
            {FUEL_LABELS[car.fuel_type]}
          </li>
        </ul>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPinIcon aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="truncate">{car.branch_name}</span>
        </p>
      </div>
    </Link>
  );
}

// The first row of a card grid is on screen when the page opens, so its
// photos load straight away; the rest wait until scrolled near.
const CARDS_IN_FIRST_ROW = 3;

export function photoPriorityForCard(index: number): PhotoPriority {
  if (index < CARDS_IN_FIRST_ROW) {
    return "eager";
  }
  return "lazy";
}
