// ---------------------------------------------------------------------
// "Good value right now": the four cars with the lowest daily rate.
// The heading is set large on the left and the note and the "All cars"
// link sit low on the right (an off-balance header).
//
// Motion: the first time the row scrolls into view, a slanted edge
// sweeps across each photo in turn and the captions fade in after it.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingCards } from "@/components/shared/LoadingCards";
import { RisingHeading } from "@/components/shared/RisingHeading";
import { CarCard } from "@/features/cars/CarCard";
import { reveal, sweepIn, useGSAP, whenMotionAllowed } from "@/lib/motion";
import type { CarSummary } from "@/types/site";
import { chargesTax, getRegion } from "@/lib/region";

interface FeaturedCarsProps {
  cars: CarSummary[] | null;
  failed: boolean;
}

export function FeaturedCars({ cars, failed }: FeaturedCarsProps) {
  const scope = useRef<HTMLElement>(null);
  const count = cars?.length ?? 0;

  useGSAP(
    () => {
      if (count === 0) {
        return;
      }
      whenMotionAllowed(() => {
        sweepIn("[data-car-photo-frame]", { trigger: "[data-car-row]" });
        reveal("[data-car-caption]", { trigger: "[data-car-row]", start: "top 70%" });
      });
    },
    { scope, dependencies: [count] },
  );

  return (
    <section
      ref={scope}
      aria-labelledby="cars-title"
      // As wide as the car types above it, so four cards fit side by side.
      className="flex flex-col gap-10 xl:w-[min(100vw-6rem,94rem)] xl:self-center"
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <RisingHeading
          id="cars-title"
          text="Good value right now"
          onScroll
          className="max-w-[10ch] text-[clamp(2.75rem,6.4vw,6rem)] leading-[0.92] lg:col-span-8"
        />
        <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:col-start-9 lg:pb-2">
          <p className="text-foreground/75">
            The lowest daily rates on the website today
            {chargesTax() && `, ${getRegion().tax_name} included`}.
          </p>
          <Button variant="outline" render={<Link to="/cars" />} nativeButton={false}>
            All cars <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </div>

      <FeaturedCarsRow cars={cars} failed={failed} />
    </section>
  );
}

function FeaturedCarsRow({ cars, failed }: FeaturedCarsProps) {
  if (cars === null) {
    return (
      <LoadingCards
        count={4}
        className="h-104"
        gridClassName="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
      />
    );
  }
  if (failed) {
    return (
      <p className="text-muted-foreground">
        The cars couldn't load. Refresh the page to try again.
      </p>
    );
  }
  if (cars.length === 0) {
    return (
      <p className="text-muted-foreground">
        No cars are on the website right now. Check back soon.
      </p>
    );
  }
  return (
    <div data-car-row className="relative grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {cars.map((car) => (
        <div key={car.id} data-car className="flex">
          {/* Far down the home page: photos load as they get near the screen. */}
          <CarCard car={car} />
        </div>
      ))}
    </div>
  );
}
