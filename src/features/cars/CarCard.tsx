// ---------------------------------------------------------------------
// One car in a list: name and type, the photo in its own frame, the
// main facts as small chips, then the price per day. The whole card is
// one link to the car's page ("View car" is only a visual cue, not a
// second link).
// Hover (mouse only, plain CSS): the border lights up, the photo zooms
// a little and the arrow moves.
// ---------------------------------------------------------------------
import { Link } from "@tanstack/react-router";
import { ArrowUpRightIcon, CogIcon, FuelIcon, MapPinIcon, UsersIcon } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { CarSummary } from "@/types/site";
import { CATEGORY_LABELS, FUEL_LABELS, TRANSMISSION_LABELS } from "./carOptions";
import { CarPhoto, type PhotoPriority } from "./CarPhoto";

interface CarCardProps {
  // How soon to fetch the photo (see CarPhoto). Default: when scrolled near.
  photoPriority?: PhotoPriority;
  car: CarSummary;
}

export function CarCard({ car, photoPriority = "lazy" }: CarCardProps) {
  const name = `${car.make} ${car.model}`;
  const facts = [
    { icon: UsersIcon, text: `${car.seats} seats` },
    { icon: CogIcon, text: TRANSMISSION_LABELS[car.transmission] },
    { icon: FuelIcon, text: FUEL_LABELS[car.fuel_type] },
  ];

  return (
    <Link
      to="/cars/$carId"
      params={{ carId: car.id }}
      className="group flex w-full flex-col gap-4 rounded-3xl border bg-card p-4 transition-colors outline-none hover:border-sky-300/40 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold tracking-tight">{name}</h3>
          <p className="text-sm text-muted-foreground">
            {CATEGORY_LABELS[car.category]}, {car.year}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl">
        <CarPhoto
          imageUrl={car.image_url}
          alt={name}
          priority={photoPriority}
          className="aspect-[16/10] w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </div>

      <ul className="flex flex-wrap gap-2 px-1">
        {facts.map((fact) => (
          <li
            key={fact.text}
            className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
          >
            <fact.icon aria-hidden="true" className="size-3.5" />
            {fact.text}
          </li>
        ))}
      </ul>

      <p className="flex items-center gap-1.5 px-1 text-sm text-muted-foreground">
        <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
        <span className="truncate">{car.branch_name}</span>
      </p>

      <div className="mt-auto flex items-center justify-between gap-3 border-t px-1 pt-4">
        <p>
          <span className="text-2xl font-semibold tracking-tight">{formatPrice(car.daily_rate)}</span>
          <span className="text-sm text-muted-foreground"> a day</span>
        </p>
        <span className="flex h-9 items-center gap-1 rounded-full bg-primary pr-3 pl-4 text-sm font-medium text-primary-foreground transition-colors group-hover:bg-primary/85">
          View car
          <ArrowUpRightIcon
            aria-hidden="true"
            className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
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
