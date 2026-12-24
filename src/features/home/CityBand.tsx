// ---------------------------------------------------------------------
// A full-width band of very large city names, two rows: the first in
// solid letters, the second as outlines.
//
// Motion: it only moves while the visitor scrolls (no endless loop):
// the rows slide in opposite directions with the scroll, and lean
// forward or back with the scroll speed, like a car's speed lines.
// When scrolling stops, the band stops and straightens.
// It repeats words already on the page, so screen readers skip it.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { CarFrontIcon } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP, whenMotionAllowed } from "@/lib/motion";

interface CityBandProps {
  cities: string[];
}

// Each row repeats the cities so it is always wider than the screen,
// even after it has slid.
const REPEATS = 4;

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
        gsap.fromTo("[data-band-row='outline']", { xPercent: -22 }, { xPercent: 0, ease: "none", scrollTrigger: passing });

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
      <BandRow kind="outline" words={words} />
    </div>
  );
}

function BandRow({ kind, words }: { kind: "solid" | "outline"; words: string[] }) {
  let textClass = "text-foreground";
  if (kind === "outline") {
    // Outline letters: transparent fill, a thin line in the accent colour.
    textClass = "text-transparent [-webkit-text-stroke:1.5px_var(--color-sky-300)]";
  }
  return (
    <div
      data-band-row={kind}
      className={`flex w-max items-center gap-[0.35em] text-[clamp(3.5rem,11vw,11rem)] leading-none font-semibold tracking-[-0.05em] whitespace-nowrap will-change-transform ${textClass}`}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="flex items-center gap-[0.35em]">
          {word}
          <CarFrontIcon className="size-[0.45em] shrink-0 text-sky-300/70" strokeWidth={1.5} />
        </span>
      ))}
    </div>
  );
}
