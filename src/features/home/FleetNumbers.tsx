// ---------------------------------------------------------------------
// The real size of Flux right now: cars you can book, branches, cities
// and the lowest daily rate, set very large on a broken grid (each
// figure sits at a different height). The numbers come from the same
// database the branches use, so they are always current.
//
// Motion: every digit is a strip of 0-9 behind a one-digit window, and
// the strips roll to the right digit when the band comes into view,
// like the odometer in a car's dashboard. Screen readers and people
// with motion turned off get the final number straight away: the
// strips are already parked on the right digit, and the real number is
// always in the page as text.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { formatPrice } from "@/lib/format";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";

interface FleetNumbersProps {
  totalCars: number;
  branchCount: number;
  cityCount: number;
  lowestDailyRate: number | null;
}

interface Figure {
  text: string;
  label: string;
}

// Each strip holds the digits twice (0-9, 0-9) so every digit rolls a
// full turn before it stops on the second round.
const STRIP = Array.from({ length: 20 }, (_, index) => index % 10);

// Broken grid: how far down each figure starts on wide screens.
const OFFSETS = ["lg:mt-0", "lg:mt-36", "lg:mt-12", "lg:mt-52"];

export function FleetNumbers({ totalCars, branchCount, cityCount, lowestDailyRate }: FleetNumbersProps) {
  const scope = useRef<HTMLElement>(null);

  const figures: Figure[] = [
    { text: totalCars.toLocaleString("en-AU"), label: "cars you can book online" },
    { text: branchCount.toLocaleString("en-AU"), label: "branches to pick up from" },
    { text: cityCount.toLocaleString("en-AU"), label: "cities" },
  ];
  if (lowestDailyRate !== null) {
    figures.push({ text: formatPrice(Math.round(lowestDailyRate)), label: "a day is the lowest rate, GST included" });
  }

  const ready = totalCars > 0;
  const signature = figures.map((figure) => figure.text).join("|");

  useGSAP(
    () => {
      if (!ready) {
        return;
      }
      whenMotionAllowed(() => {
        const trigger = { trigger: scope.current, start: "top 70%", once: true };
        const strips = gsap.utils.toArray<HTMLElement>("[data-strip]");

        // Park every strip on 0, then roll to its digit. Strips further
        // right turn a little later, like a real odometer.
        // GSAP reads the parked position (the CSS translate) into its own
        // y, so zero both before rolling, or the strip would move twice.
        gsap.set(strips, { translate: "none", y: 0, yPercent: 0 });
        strips.forEach((strip, index) => {
          const digit = Number(strip.dataset.strip);
          gsap.to(strip, {
            yPercent: -((10 + digit) * 100) / STRIP.length,
            duration: 2.4,
            ease: "power4.inOut",
            delay: 0.15 + index * 0.06,
            scrollTrigger: trigger,
          });
        });

        gsap.from("[data-figure-label]", {
          opacity: 0,
          y: 20,
          duration: 0.9,
          stagger: 0.1,
          delay: 0.9,
          scrollTrigger: trigger,
        });
        gsap.from("[data-figure-rule]", {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 1.4,
          stagger: 0.1,
          ease: "expo.inOut",
          delay: 0.4,
          scrollTrigger: trigger,
        });
      });
    },
    { scope, dependencies: [ready, signature] },
  );

  if (!ready) {
    return null;
  }

  return (
    <section
      ref={scope}
      aria-labelledby="fleet-title"
      className="relative isolate w-screen max-w-none self-center overflow-hidden border-y px-4 py-20 sm:px-8 sm:py-28 lg:px-12"
    >
      {/* A soft teal glow, the same colour as the admin panel's charts */}
      <div
        aria-hidden="true"
        className="absolute top-1/4 -left-1/4 -z-10 size-[52rem] rounded-full bg-[radial-gradient(closest-side,var(--chart-3),transparent)] opacity-20"
      />

      <div className="grid gap-16 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4">
          <h2 id="fleet-title" className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Live from our branches
          </h2>
          <p className="max-w-sm text-muted-foreground">
            The website shows the same cars, prices and free dates our branch staff see, so what you book is
            what's there.
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-14 lg:col-span-8 lg:grid-cols-4">
          {figures.map((figure, index) => (
            <div key={figure.label} className={`flex flex-col gap-4 ${OFFSETS[index % OFFSETS.length]}`}>
              <dt className="order-2 flex flex-col gap-3">
                <span data-figure-rule aria-hidden="true" className="block h-px w-full bg-sky-300/40" />
                <span data-figure-label className="text-sm text-muted-foreground">
                  {figure.label}
                </span>
              </dt>
              <dd className="order-1 text-[clamp(3.5rem,7vw,7.5rem)] leading-none font-semibold tracking-[-0.05em] tabular-nums">
                <Odometer text={figure.text} />
                <span className="sr-only">{figure.text}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

// Draws a number as rolling digit strips. Anything that isn't a digit
// ($ or a comma) is drawn as it is.
function Odometer({ text }: { text: string }) {
  return (
    <span aria-hidden="true" className="inline-flex">
      {Array.from(text).map((character, index) => {
        const key = `${character}-${index}`;
        if (!/[0-9]/.test(character)) {
          return <span key={key}>{character}</span>;
        }
        const digit = Number(character);
        return (
          // The window: exactly one digit tall.
          <span key={key} className="relative inline-block h-[1em] overflow-hidden">
            <span
              data-strip={digit}
              className="flex flex-col"
              // Parked on the digit (second round) without any script.
              style={{ translate: `0 ${-((10 + digit) * 100) / STRIP.length}%` }}
            >
              {STRIP.map((value, row) => (
                <span key={row} className="block h-[1em] leading-none">
                  {value}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
