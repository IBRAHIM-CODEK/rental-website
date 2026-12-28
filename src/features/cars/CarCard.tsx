// ---------------------------------------------------------------------
// One car in a list:
//
//     ┌──────────────────────────┐
//     │          photo           │   the price sits in a slanted notch
//     │               ╱──────────┤   cut out of the photo's corner (the
//     │              ╱ $69 a day │   slant of the Flux logo)
//     ├─────────────╱            │
//     │ Toyota Corolla           │
//     │ (shape) Compact, 2023    │
//     │ ──────────────────────── │   what people compare, always in the
//     │ 5 seats  Automatic  Petrol   same three places, each with its
//     │ ──────────────────────── │   icon
//     │ (pin) Sydney Airport     │
//     └──────────────────────────┘
//
// The whole card is one link to the car's page. Pointing at it (or
// tabbing to it) fills the price notch with light behind a slanted edge
// and passes a headlight beam over the photo (CSS, in cars.css). With a
// mouse, the photo also drifts a little toward the pointer. Choosing a
// car sends its photo travelling to the top of the car's page, in
// browsers that can (view transitions).
// ---------------------------------------------------------------------
import { useRef } from "react";
import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRightIcon, MapPinIcon } from "lucide-react";
import { CarTypeIcon, FuelTypeIcon, GearboxIcon, SeatIcon } from "@/components/shared/CarIcons";
import { formatPrice } from "@/lib/format";
import { gsap, useGSAP, whenMouseMotionAllowed } from "@/lib/motion";
import type { CarSummary } from "@/types/site";
import { CATEGORY_LABELS, FUEL_LABELS, TRANSMISSION_LABELS } from "./carOptions";
import { CarPhoto, type PhotoPriority } from "./CarPhoto";
import { photoCanTravel, sendPhotoTravelling } from "./photoTravel";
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

  const price = formatPrice(car.daily_rate);

  return (
    <Link
      ref={scope}
      to="/cars/$carId"
      params={{ carId: car.id }}
      // The photo travels to the car's page (index.css, "car-photo").
      viewTransition={photoCanTravel()}
      onClick={() => {
        const photo = scope.current?.querySelector<HTMLElement>(".car-card-photo");
        if (photo && photoCanTravel()) {
          sendPhotoTravelling(car.id, photo);
        }
      }}
      // The price notch grows with long prices ("Rs 13,900"), see cars.css.
      style={{ "--price-length": price.length } as CSSProperties}
      className="car-card group flex w-full flex-col overflow-hidden rounded-[1.75rem] bg-card outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
    >
      <div data-car-photo-frame className="relative">
        <div className="car-card-photo relative aspect-[3/2] overflow-hidden bg-muted">
          <div data-card-photo className="size-full">
            <CarPhoto
              imageUrl={car.image_url}
              alt={name}
              category={car.category}
              priority={photoPriority}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="size-full"
            />
          </div>
          <span aria-hidden="true" className="car-card-beam" />
        </div>
        <p className="car-card-price">
          <span className="text-2xl font-semibold tracking-[-0.03em]">{price}</span>
          <span className="text-sm">a day</span>
        </p>
      </div>

      <div data-car-caption className="flex flex-1 flex-col gap-5 p-5 pt-4">
        <div className="flex flex-1 flex-col gap-1.5">
          <h3 className="text-2xl leading-[1.1] font-semibold tracking-[-0.035em] text-balance">
            {name}
          </h3>
          <p className="flex items-center gap-2.5 text-foreground/75">
            <CarTypeIcon category={car.category} className="h-5 w-10 shrink-0 text-sky-300" />
            {CATEGORY_LABELS[car.category]}, {car.year}
          </p>
        </div>

        <ul className="flex flex-wrap justify-between gap-x-3 gap-y-2 border-y border-foreground/10 py-3.5 text-sm whitespace-nowrap">
          <li className="flex items-center gap-2">
            <SeatIcon className="size-5 shrink-0 text-foreground/65" />
            {seatsText}
          </li>
          <li className="flex items-center gap-2">
            <GearboxIcon
              gearbox={car.transmission}
              className="size-5 shrink-0 text-foreground/65"
            />
            {TRANSMISSION_LABELS[car.transmission]}
          </li>
          <li className="flex items-center gap-2">
            <FuelTypeIcon fuel={car.fuel_type} className="size-5 shrink-0 text-foreground/65" />
            {FUEL_LABELS[car.fuel_type]}
          </li>
        </ul>

        <p className="flex items-center gap-2 text-sm text-foreground/75">
          <MapPinIcon
            aria-hidden="true"
            strokeWidth={1.5}
            className="size-5 shrink-0 text-foreground/65"
          />
          <span className="min-w-0 truncate">{car.branch_name}</span>
          <ArrowRightIcon aria-hidden="true" className="car-card-go ml-auto size-5 shrink-0" />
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
