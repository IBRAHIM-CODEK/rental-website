// ---------------------------------------------------------------------
// A full-width band of very large city names, two rows: the first in
// white with small car icons between the names, the second in teal
// with small rounded car photos set into the line.
//
// Motion: it only moves while the visitor scrolls (no endless loop):
// the rows slide in opposite directions with the scroll, and lean
// forward or back with the scroll speed, like a car's speed lines.
// When scrolling stops, the band stops and straightens.
// It repeats words already on the page, so screen readers skip it.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { CarFrontIcon } from "lucide-react";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { gsap, ScrollTrigger, useGSAP, whenMotionAllowed } from "@/lib/motion";

interface CityBandProps {
  cities: string[];
}

// Each row repeats the cities so it is always wider than the screen,
// even after it has slid.
const REPEATS = 3;

export function CityBand({ cities }: CityBandProps) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (cities.length === 0) {
        return;
      }
      whenMotionAllowed(() => {
        const passing = { trigger: scope.current, start: "top bottom", end: "bottom top", scrub: 0.4 };
        gsap.fromTo("[data-band-row='solid']", { xPercent: 0 }, { xPercent: -22, ease: "none", scrollTrigger: passing });
        gsap.fromTo("[data-band-row='photos']", { xPercent: -22 }, { xPercent: 0, ease: "none", scrollTrigger: passing });

        // Lean with the scroll speed: fast scrolling leans more. quickTo
        // eases toward each new value, so it settles back to 0 smoothly.
        const lean = gsap.quickTo("[data-band-row]", "skewX", { duration: 0.6, ease: "power3.out" });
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
    <div
      ref={scope}
      aria-hidden="true"
      className="flex w-screen max-w-none flex-col gap-2 self-center overflow-hidden py-6 select-none"
    >
      <BandRow kind="solid" words={words} />
      <BandRow kind="photos" words={words} />
    </div>
  );
}

// The car-type photos set into the words like inline pictures.
const PILL_PHOTOS = ["suv", "luxury", "compact", "van", "economy", "midsize"];

function BandRow({ kind, words }: { kind: "solid" | "photos"; words: string[] }) {
  let textClass = "text-foreground";
  if (kind === "photos") {
    textClass = "text-sky-300";
  }
  return (
    <div
      data-band-row={kind}
      className={`flex w-max items-center gap-[0.3em] text-[clamp(3.5rem,11vw,11rem)] leading-none font-semibold tracking-[-0.05em] whitespace-nowrap will-change-transform ${textClass}`}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="flex items-center gap-[0.3em]">
          {word}
          <Separator kind={kind} index={index} />
        </span>
      ))}
    </div>
  );
}

// Between words: a small car icon on the first row, a rounded photo of
// a car on the second.
function Separator({ kind, index }: { kind: "solid" | "photos"; index: number }) {
  if (kind === "solid") {
    return <CarFrontIcon className="size-[0.42em] shrink-0 text-sky-300/70" strokeWidth={1.5} />;
  }
  const photo = PILL_PHOTOS[index % PILL_PHOTOS.length];
  return (
    <span className="block h-[0.72em] w-[1.5em] shrink-0 overflow-hidden rounded-full">
      <SitePhoto folder="home" name={photo} widths={[640]} sizes="240px" alt="" className="size-full" />
    </span>
  );
}
