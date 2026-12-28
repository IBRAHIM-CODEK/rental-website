// ---------------------------------------------------------------------
// "Choose a car type": every type that has cars on the website, with how
// many there are and the lowest daily rate. Choosing one opens the car
// list filtered to that type.
//
// Wide screens: one photo per type, side by side in a single full-width
// band, cut by slanted edges like the strokes of the Flux logo. The one
// being pointed at (or tabbed to) opens wide and the others make room.
// Phones and tablets: the same photos as slanted bands under each other.
//
// Motion: the first time the band scrolls into view, the photos are
// uncovered one after another. While the page scrolls, each photo drifts
// a little sideways behind its edges. The page never stops scrolling.
// The opening and closing of the photos is CSS (home.css).
// ---------------------------------------------------------------------
import { useRef, useState } from "react";
import { ArrowRightIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CarTypeIcon } from "@/components/shared/CarIcons";
import { RisingHeading } from "@/components/shared/RisingHeading";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { CATEGORY_LABELS, carCountText } from "@/features/cars/carOptions";
import { formatPrice } from "@/lib/format";
import { gsap, sweepIn, useGSAP, whenMotionAllowed } from "@/lib/motion";
import type { CarCategory } from "@/types/site";
import type { CarTypeSummary } from "./useHomeCatalog";
import "./home.css";
import { chargesTax, getRegion } from "@/lib/region";

interface CarTypesProps {
  // null while the cars are loading.
  carTypes: CarTypeSummary[] | null;
  onChoose: (category: CarCategory) => void;
}

// Which part of each photo to keep in view when only a strip of it shows:
// the front of the car.
const PHOTO_FOCUS: Record<CarCategory, string> = {
  economy: "object-[72%_60%]",
  compact: "object-[74%_70%]",
  midsize: "object-[30%_60%]",
  suv: "object-[32%_50%]",
  van: "object-[30%_60%]",
  luxury: "object-[78%_65%]",
};

export function CarTypes({ carTypes, onChoose }: CarTypesProps) {
  if (carTypes === null) {
    return (
      <div aria-busy="true" aria-label="Loading">
        <Skeleton className="h-[34rem] w-full rounded-[2rem]" />
      </div>
    );
  }
  if (carTypes.length === 0) {
    return null;
  }
  return <TypeBand carTypes={carTypes} onChoose={onChoose} />;
}

function TypeBand({
  carTypes,
  onChoose,
}: {
  carTypes: CarTypeSummary[];
  onChoose: (category: CarCategory) => void;
}) {
  const scope = useRef<HTMLElement>(null);
  const count = carTypes.length;
  // Longer than "$1,500": "from" then gets its own line in every strip.
  const hasLongPrice = carTypes.some((type) => formatPrice(type.lowestDailyRate).length > 6);
  // The open one. It stays open when the pointer leaves, so the band is
  // never without a car in full view.
  const [open, setOpen] = useState<CarCategory>(carTypes[Math.min(3, count - 1)].category);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        sweepIn("[data-type-photo]", { trigger: "[data-type-band]", start: "top 78%" });
        gsap.fromTo(
          "[data-type-drift]",
          { xPercent: -3 },
          {
            xPercent: 3,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-type-band]",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope, dependencies: [count] },
  );

  return (
    <section
      ref={scope}
      aria-labelledby="types-title"
      className="flex w-screen max-w-[100rem] flex-col gap-8 self-center px-4 sm:px-8 lg:gap-12 lg:px-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <RisingHeading
          id="types-title"
          text="Choose a car type"
          onScroll
          className="text-[clamp(2.75rem,6.4vw,6rem)] leading-[0.92]"
        />
        <p className="text-foreground/75 lg:pb-2">
          Prices are per day{chargesTax() && ` and include ${getRegion().tax_name}`}.
        </p>
      </div>

      <ul data-type-band className="type-band">
        {carTypes.map((type) => (
          <li
            key={type.category}
            data-open={type.category === open ? "" : undefined}
            className="type-strip"
          >
            <button
              type="button"
              onClick={() => onChoose(type.category)}
              onPointerEnter={() => setOpen(type.category)}
              onFocus={() => setOpen(type.category)}
              className="group/type absolute inset-0 text-left outline-none"
            >
              <span data-type-photo className="absolute inset-0 block overflow-hidden bg-card">
                <span data-type-drift className="type-photo">
                  <SitePhoto
                    folder="home"
                    name={type.category}
                    widths={[640, 1080]}
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    alt=""
                    className="size-full"
                    imgClassName={PHOTO_FOCUS[type.category]}
                  />
                </span>
                <span className="type-shade" />
              </span>

              <span className="type-words">
                <CarTypeIcon category={type.category} className="type-icon" />
                <span className="type-name decoration-2 underline-offset-8 group-focus-visible/type:underline">
                  {CATEGORY_LABELS[type.category]}
                </span>
                <span className="type-price" data-long={hasLongPrice || undefined}>
                  <span className="type-price-from">from</span> {formatPrice(type.lowestDailyRate)}
                </span>
                <span className="type-more">
                  See {carCountText(type.carCount)}
                  <ArrowRightIcon aria-hidden="true" className="size-5" />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
