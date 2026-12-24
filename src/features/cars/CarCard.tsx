// ---------------------------------------------------------------------
// One car in the search results: photo, name, the main facts and the
// price per day. The whole card links to the car's page.
// ---------------------------------------------------------------------
import { Link } from "@tanstack/react-router";
import { FuelIcon, MapPinIcon, UsersIcon, CogIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/format";
import type { CarSummary } from "@/types/site";
import { CATEGORY_LABELS, FUEL_LABELS, TRANSMISSION_LABELS, carName } from "./carOptions";
import { CarPhoto } from "./CarPhoto";

interface CarCardProps {
  car: CarSummary;
}

export function CarCard({ car }: CarCardProps) {
  return (
    <Link
      to="/cars/$carId"
      params={{ carId: car.id }}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-colors outline-none hover:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="relative">
        <CarPhoto imageUrl={car.image_url} alt={carName(car)} className="aspect-[16/10] w-full" />
        <Badge variant="secondary" className="absolute top-3 left-3">
          {CATEGORY_LABELS[car.category]}
        </Badge>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-semibold">
            {car.make} {car.model}
          </h3>
          <p className="text-sm text-muted-foreground">{car.year}</p>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <UsersIcon aria-hidden="true" className="size-4" />
            {car.seats} seats
          </li>
          <li className="flex items-center gap-1.5">
            <CogIcon aria-hidden="true" className="size-4" />
            {TRANSMISSION_LABELS[car.transmission]}
          </li>
          <li className="flex items-center gap-1.5">
            <FuelIcon aria-hidden="true" className="size-4" />
            {FUEL_LABELS[car.fuel_type]}
          </li>
        </ul>
        <div className="mt-auto flex items-end justify-between gap-2 border-t pt-3">
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPinIcon aria-hidden="true" className="size-4" />
            {car.branch_name}
          </p>
          <p className="text-right">
            <span className="text-lg font-semibold">{formatMoney(car.daily_rate)}</span>
            <span className="text-sm text-muted-foreground"> / day</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
