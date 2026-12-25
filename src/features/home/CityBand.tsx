// ---------------------------------------------------------------------
// The cities Flux is in: every city with an open branch in the admin
// panel (see features/cars/cities.ts), so a branch in a new city shows
// up here by itself.
//
//   * A heading ("Rent in 3 cities") and one button per city with how
//     many cars wait there. Choosing one lists that city's cars.
//   * Under it, a full-width band of very large city names, two rows:
//     the first in white with small car icons between the names, the
//     second in teal with small rounded car photos set into the line.
//     With a mouse, the names in the band can be clicked too.
//
// Motion: it only moves while the visitor scrolls (no endless loop):
// the rows slide in opposite directions with the scroll, and lean
// forward or back with the scroll speed, like a car's speed lines.
// When scrolling stops, the band stops and straightens.
// The band repeats the buttons' words, so screen readers skip it.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { ArrowUpRightIcon, Car, CarFrontIcon } from "lucide-react";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { isInCity } from "@/features/cars/cities";
import { gsap, ScrollTrigger, useGSAP, whenMotionAllowed } from "@/lib/motion";
import { carCountText } from "@/features/cars/carOptions";
import type { Branch } from "@/types/site";
import { Separator } from "@/components/ui/separator";

interface CityBandProps {
  cities: string[];
  // The branches, for how many cars wait in each city.
  branches: Branch[];
  onChoose: (city: string) => void;
}

// Each row repeats the cities so it is always wider than the screen,
// even after it has slid.
const REPEATS = 3;

export function CityBand({ cities, branches, onChoose }: CityBandProps) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (cities.length === 0) {
        return;
      }
      whenMotionAllowed(() => {
        gsap.from("[data-city-choice]", {
          yPercent: 60,
          opacity: 0,
          duration: 0.7,
          stagger: 0.06,
          ease: "expo.out",
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: "[data-city-choices]", start: "top 90%", once: true },
        });
        const passing = {
          trigger: scope.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.4,
        };
        gsap.fromTo(
          "[data-band-row='solid']",
          { xPercent: 0 },
          { xPercent: -22, ease: "none", scrollTrigger: passing },
        );
        gsap.fromTo(
          "[data-band-row='photos']",
          { xPercent: -22 },
          { xPercent: 0, ease: "none", scrollTrigger: passing },
        );

        // Lean with the scroll speed: fast scrolling leans more. quickTo
        // eases toward each new value, so it settles back to 0 smoothly.
        const lean = gsap.quickTo("[data-band-row]", "skewX", {
          duration: 0.6,
          ease: "power3.out",
        });
        const speed = ScrollTrigger.create({
          trigger: scope.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate(self) {
            const skew = gsap.utils.clamp(-14, 14, self.getVelocity() / -180);
            lean(skew);
          },
          onLeave: () => lean(0),
          onLeaveBack: () => lean(0),
        });

        // With no scroll events, onUpdate stops: straighten after a pause.
        let settle = 0;
        function straightenSoon() {
          window.clearTimeout(settle);
          settle = window.setTimeout(() => lean(0), 140);
        }
        window.addEventListener("scroll", straightenSoon, { passive: true });
        return () => {
          window.clearTimeout(settle);
          window.removeEventListener("scroll", straightenSoon);
          speed.kill();
        };
      });
    },
    { scope, dependencies: [cities.length] },
  );

  if (cities.length === 0) {
    return null;
  }

  const words: string[] = [];
  for (let round = 0; round < REPEATS; round += 1) {
    words.push(...cities);
  }

  return (
    <section ref={scope} aria-labelledby="cities-title" className="flex flex-col gap-8">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <h2
          id="cities-title"
          className="text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.9] font-semibold tracking-[-0.045em] lg:col-span-6"
        >
          {citiesTitle(cities)}
        </h2>
        <ul data-city-choices className="flex flex-wrap gap-2 lg:col-span-6 lg:justify-end">
          {cities.map((city) => (
            <li key={city} data-city-choice>
              <button
                type="button"
                onClick={() => onChoose(city)}
                className="group flex items-center gap-3 rounded-full border bg-card/60 py-2 pr-2 pl-5 outline-none hover:border-sky-300/50 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="text-lg font-semibold tracking-tight">{city}</span>
                <span className="text-sm text-muted-foreground">
                  {carCountText(carsInCity(branches, city))}
                </span>
                <span className="flex size-8 items-center justify-center rounded-full bg-sky-300 text-background transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45 motion-reduce:transition-none">
                  <ArrowUpRightIcon aria-hidden="true" className="size-4" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div
        aria-hidden="true"
        className="flex w-screen max-w-none flex-col gap-2 self-center overflow-hidden py-6 select-none"
      >
        <BandRow kind="solid" words={words} onChoose={onChoose} />
        <BandRow kind="photos" words={words} onChoose={onChoose} />
      </div>
    </section>
  );
}

// "Rent in Sydney" for one city, "Rent in 3 cities" for more.
function citiesTitle(cities: string[]): string {
  if (cities.length === 1) {
    return `Rent in ${cities[0]}`;
  }
  return `Rent in ${cities.length} cities`;
}

function carsInCity(branches: Branch[], city: string): number {
  let total = 0;
  for (const branch of branches) {
    if (isInCity(branch, city)) {
      total += branch.car_count;
    }
  }
  return total;
}

// The car-type photos set into the words like inline pictures.
const PILL_PHOTOS = ["suv", "luxury", "compact", "van", "economy", "midsize"];

interface BandRowProps {
  kind: "solid" | "photos";
  words: string[];
  onChoose: (city: string) => void;
}

function BandRow({ kind, words, onChoose }: BandRowProps) {
  let textClass = "text-foreground";
  if (kind === "photos") {
    textClass = "text-sky-300";
  }
  return (
    <div
      data-band-row={kind}
      className={`flex w-max items-center gap-[0.3em] text-[clamp(3.5rem,11vw,11rem)] leading-none font-semibold tracking-tighter whitespace-nowrap will-change-transform ${textClass}`}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="flex items-center gap-[0.3em]">
          {/* Mouse only (the band is hidden from screen readers and the
              keyboard); the buttons above do the same for everyone. */}
          <span
            onClick={() => onChoose(word)}
            className="cursor-pointer transition-colors duration-300 hover:text-sky-200"
          >
            {word}
          </span>
          <SeparatorLocal kind={kind} index={index} />
        </span>
      ))}
    </div>
  );
}

// Between words: a small car icon on the first row, a rounded photo of
// a car on the second.
function SeparatorLocal({ kind, index }: { kind: "solid" | "photos"; index: number }) {
  if (kind === "solid") {
    return <Separator orientation="vertical" />;
  }
  const photo = PILL_PHOTOS[index % PILL_PHOTOS.length];
  return (
    <span className="block h-[0.72em] w-[1.5em] shrink-0 overflow-hidden rounded-full">
      <SitePhoto
        folder="home"
        name={photo}
        widths={[640]}
        sizes="240px"
        alt=""
        className="size-full"
      />
    </span>
  );
}
