// ---------------------------------------------------------------------
// "Choose a car type": one tall photo card per type that has cars on
// the website, with how many there are and the lowest daily rate.
// Choosing a card opens the car list filtered to that type.
//
// Motion: when the cards come into view they are uncovered from the
// bottom up (a clip-path wipe) while the photo inside settles from a
// slight zoom. With a mouse, hovering zooms the photo a little and turns
// the arrow (plain CSS, so it also works without GSAP).
// ---------------------------------------------------------------------
import { useRef } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { CATEGORY_LABELS } from "@/features/cars/carOptions";
import { formatPrice } from "@/lib/format";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";
import type { CarCategory } from "@/types/site";
import type { CarTypeSummary } from "./useHomeCatalog";

interface CarTypesProps {
  // null while the cars are loading.
  carTypes: CarTypeSummary[] | null;
  onChoose: (category: CarCategory) => void;
}

export function CarTypes({ carTypes, onChoose }: CarTypesProps) {
  const scope = useRef<HTMLUListElement>(null);
  const ready = carTypes !== null && carTypes.length > 0;

  useGSAP(
    () => {
      if (!ready) {
        return;
      }
      whenMotionAllowed(() => {
        const trigger = { trigger: scope.current, start: "top 80%", once: true };
        gsap.from("[data-type-card]", {
          clipPath: "inset(100% 0% 0% 0% round 1.5rem)",
          duration: 1.1,
          stagger: 0.09,
          ease: "expo.out",
          clearProps: "clipPath",
          scrollTrigger: trigger,
        });
        gsap.from("[data-type-photo]", { scale: 1.3, duration: 1.6, stagger: 0.09, ease: "expo.out", scrollTrigger: trigger });
        gsap.from("[data-type-words]", { opacity: 0, y: 16, duration: 0.7, stagger: 0.09, delay: 0.35, scrollTrigger: trigger });
      });
    },
    { scope, dependencies: [ready] },
  );

  if (carTypes === null) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3" aria-busy="true" aria-label="Loading">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="aspect-[4/5] rounded-3xl sm:aspect-[5/4]" />
        ))}
      </div>
    );
  }
  if (carTypes.length === 0) {
    return null;
  }

  return (
    <ul ref={scope} className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {carTypes.map((type) => (
        <li key={type.category}>
          <button
            type="button"
            data-type-card
            onClick={() => onChoose(type.category)}
            className="group relative isolate flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-3xl border p-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/60 sm:aspect-[5/4] sm:p-6"
          >
            <span className="absolute inset-0 -z-10 overflow-hidden">
              {/* GSAP zooms the outer layer on the way in; CSS zooms the
                  inner one on hover, so the two never fight. The photo is
                  decoration: the button's words already say what it is. */}
              <span data-type-photo className="block size-full">
                <span className="block size-full transition-transform duration-700 ease-out group-hover:scale-105">
                  <SitePhoto
                    folder="home"
                    name={type.category}
                    widths={[640, 1080]}
                    sizes="(min-width: 1024px) 384px, 50vw"
                    alt=""
                    className="size-full"
                  />
                </span>
              </span>
              <span className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/10 to-background/90" />
            </span>

            <span data-type-words className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {CATEGORY_LABELS[type.category]}
            </span>

            <span data-type-words className="flex items-end justify-between gap-3">
              <span className="flex flex-col text-xs sm:text-sm">
                <span className="font-medium whitespace-nowrap">From {formatPrice(type.lowestDailyRate)} a day</span>
                <span className="text-foreground/70">{carCountText(type.carCount)}</span>
              </span>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground sm:size-10 text-background transition-transform duration-300 group-hover:rotate-45 group-focus-visible:rotate-45">
                <ArrowUpRightIcon aria-hidden="true" className="size-4 sm:size-5" />
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function carCountText(count: number): string {
  if (count === 1) {
    return "1 car";
  }
  return `${count} cars`;
}
