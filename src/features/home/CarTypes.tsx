// ---------------------------------------------------------------------
// "Choose a car type": every type that has cars on the website, with how
// many there are and the lowest daily rate. Choosing one opens the car
// list filtered to that type.
//
// Wide screens: a showroom. The type names stand in a list on the left,
// always all in view, and a large photo of the lit one on the right.
//   * Pointing at a name, or tabbing to it, shows its car: the new photo
//     sweeps in over the last one behind a slanted edge (the site's
//     signature move, see lib/motion.ts).
//   * With motion allowed the section also stays on screen for a while
//     (pinned) and scrolling goes through the types one by one.
// Phones and tablets: the same types as photo cards in a grid, uncovered
// by the same sweep.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { RisingHeading } from "@/components/shared/RisingHeading";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { CATEGORY_LABELS, carCountText } from "@/features/cars/carOptions";
import { formatPrice } from "@/lib/format";
import {
  gsap,
  MOTION_SETS,
  remeasureScroll,
  ScrollTrigger,
  SWEEP_CLOSED,
  SWEEP_OPEN,
  sweepIn,
  useGSAP,
} from "@/lib/motion";
import { motionAllowed } from "@/lib/lightMotion";
import type { CarCategory } from "@/types/site";
import type { CarTypeSummary } from "./useHomeCatalog";
import "./home.css";

interface CarTypesProps {
  // null while the cars are loading.
  carTypes: CarTypeSummary[] | null;
  onChoose: (category: CarCategory) => void;
}

// How much scrolling each type gets while the showroom is pinned, in
// parts of the window's height.
const SCROLL_PER_TYPE = 0.42;

export function CarTypes({ carTypes, onChoose }: CarTypesProps) {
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
  return <Showroom carTypes={carTypes} onChoose={onChoose} />;
}

function Showroom({
  carTypes,
  onChoose,
}: {
  carTypes: CarTypeSummary[];
  onChoose: (category: CarCategory) => void;
}) {
  const scope = useRef<HTMLElement>(null);
  const count = carTypes.length;
  // The type on show, and how many photos have been laid down so far
  // (each new one goes on top).
  const shown = useRef(0);
  const layer = useRef(1);

  // Lights a name and lays its photo over the one before.
  function show(index: number) {
    const section = scope.current;
    if (section === null || index === shown.current) {
      return;
    }
    const photos = section.querySelectorAll<HTMLElement>("[data-showroom-photo]");
    const names = section.querySelectorAll<HTMLElement>("[data-showroom-name]");
    const previous = photos[shown.current];
    const next = photos[index];
    shown.current = index;
    names.forEach((name, place) => name.toggleAttribute("data-lit", place === index));

    layer.current += 1;
    next.style.zIndex = String(layer.current);
    next.setAttribute("data-shown", "");

    // Only the photo on top and the one it covers stay visible.
    function finish() {
      photos.forEach((photo, place) => {
        photo.toggleAttribute("data-shown", place === shown.current);
      });
    }
    if (!motionAllowed()) {
      finish();
      return;
    }
    photos.forEach((photo) => {
      if (photo !== next && photo !== previous) {
        photo.removeAttribute("data-shown");
      }
    });
    gsap.fromTo(
      next,
      { clipPath: SWEEP_CLOSED },
      {
        clipPath: SWEEP_OPEN,
        duration: 0.75,
        ease: "power3.inOut",
        overwrite: true,
        onComplete: finish,
      },
    );
    gsap.fromTo(
      next.firstElementChild,
      { xPercent: -7, scale: 1.12 },
      { xPercent: 0, scale: 1, duration: 1.1, ease: "power3.out", overwrite: true },
    );
  }

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_SETS, (context) => {
        const { wide } = context.conditions as { wide: boolean; narrow: boolean };
        if (!wide) {
          gsap.utils.toArray<HTMLElement>("[data-type-card]").forEach((card) => {
            sweepIn(card, { trigger: card, start: "top 92%" });
          });
          return;
        }
        sweepIn("[data-showroom-stage]", { trigger: scope.current, start: "top 60%" });
        if (count < 2) {
          return;
        }
        ScrollTrigger.create({
          trigger: scope.current,
          start: "top top",
          end: () => `+=${count * SCROLL_PER_TYPE * window.innerHeight}`,
          pin: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => show(Math.min(count - 1, Math.floor(self.progress * count))),
        });
        remeasureScroll();
      });
      return () => media.revert();
    },
    { scope, dependencies: [count] },
  );

  // The outer div is full width; the section inside is what gets pinned
  // (pinning wraps it in a spacer, which must sit inside the full-width
  // box, not in the page column).
  return (
    <div className="w-screen max-w-none self-center">
      <section ref={scope} aria-labelledby="types-title" className="bg-background">
        <div className="mx-auto flex max-w-[100rem] flex-col gap-8 px-4 sm:px-8 lg:grid lg:min-h-svh lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-12 lg:py-20">
          <div className="flex flex-col gap-8 lg:col-span-5">
            <div className="flex flex-col gap-3">
              <RisingHeading
                id="types-title"
                text="Choose a car type"
                onScroll
                className="text-4xl leading-[1] sm:text-5xl lg:text-4xl"
              />
              <p className="text-foreground/70">Prices are per day and include GST.</p>
            </div>

            <ul className="hidden flex-col lg:flex">
              {carTypes.map((type, index) => (
                <li key={type.category}>
                  <button
                    type="button"
                    data-showroom-name
                    data-lit={index === 0 ? "" : undefined}
                    onClick={() => onChoose(type.category)}
                    onPointerEnter={() => show(index)}
                    onFocus={() => show(index)}
                    className="group flex w-full items-baseline justify-between gap-6 rounded-xl py-1.5 text-left text-foreground/55 transition-colors duration-300 outline-none focus-visible:ring-3 focus-visible:ring-ring/60 data-lit:text-foreground"
                  >
                    <span className="flex items-baseline gap-4 text-[clamp(2.5rem,min(5vw,9svh),5.25rem)] leading-[1] font-semibold tracking-[-0.05em]">
                      {CATEGORY_LABELS[type.category]}
                      <ArrowRightIcon
                        aria-hidden="true"
                        className="size-[0.6em] shrink-0 self-center text-sky-300 opacity-0 transition-[opacity,translate] duration-500 group-data-lit:translate-x-1 group-data-lit:opacity-100 motion-reduce:transition-none"
                      />
                    </span>
                    <span className="flex shrink-0 flex-col items-end text-sm">
                      <span className="text-base font-medium">
                        from {formatPrice(type.lowestDailyRate)}
                      </span>
                      <span>{carCountText(type.carCount)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* The photos are decoration: the names already say it all. */}
          <div
            data-showroom-stage
            aria-hidden="true"
            className="relative isolate hidden aspect-[4/3] max-h-[78svh] w-full overflow-hidden rounded-[2.5rem] bg-card lg:col-span-7 lg:block"
          >
            {carTypes.map((type, index) => (
              <div
                key={type.category}
                data-showroom-photo
                data-shown={index === 0 ? "" : undefined}
                className="showroom-photo"
              >
                <SitePhoto
                  folder="home"
                  name={type.category}
                  widths={[640, 1080]}
                  sizes="(min-width: 1024px) 58vw, 1px"
                  alt=""
                  className="size-full"
                />
              </div>
            ))}
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:hidden">
            {carTypes.map((type) => (
              <li key={type.category}>
                <TypeCard type={type} onChoose={onChoose} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

// One type on phones and tablets: its photo with the words on it.
function TypeCard({
  type,
  onChoose,
}: {
  type: CarTypeSummary;
  onChoose: (category: CarCategory) => void;
}) {
  return (
    <button
      type="button"
      data-type-card
      onClick={() => onChoose(type.category)}
      className="relative isolate flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-3xl p-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/60 sm:aspect-[5/4] sm:p-6"
    >
      <span className="absolute inset-0 -z-10">
        <SitePhoto
          folder="home"
          name={type.category}
          widths={[640, 1080]}
          sizes="50vw"
          alt=""
          className="size-full"
        />
        <span className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/10 to-background/90" />
      </span>
      <span className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {CATEGORY_LABELS[type.category]}
      </span>
      <span className="flex items-end justify-between gap-3">
        <span className="flex flex-col text-sm">
          <span className="font-medium whitespace-nowrap">
            from {formatPrice(type.lowestDailyRate)} a day
          </span>
          <span className="text-foreground/80">{carCountText(type.carCount)}</span>
        </span>
        <ArrowUpRightIcon aria-hidden="true" className="size-6 shrink-0 text-sky-300" />
      </span>
    </button>
  );
}
