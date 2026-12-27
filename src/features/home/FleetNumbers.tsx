// ---------------------------------------------------------------------
// Flux right now, read live from the database (see useLiveFleet): cars
// free to pick up in the next hour, branches open right now, cities and
// the lowest daily rate, set very large on a broken grid (each figure
// sits at a different height). The numbers are checked again every
// minute, and the time of the last check is shown.
//
// Motion: every digit of a count is a strip of 0-9 behind a one-digit
// window, and the strips roll to the right digit (in about a second)
// when the band comes into view or a number changes, like a car's
// odometer. The price doesn't roll: a price that spins reads like a
// slot machine, so it simply fades in with the labels. Screen readers and people
// with motion turned off get the final number straight away: the
// strips are already parked on the right digit, and the real number is
// always in the page as text.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { formatPrice } from "@/lib/format";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";
import { isoToSydneyTime } from "@/lib/sydneyTime";
import { formatClock } from "@/features/cars/branchHours";
import type { LiveFleet } from "./useLiveFleet";

interface FleetNumbersProps {
  // null until the first check has come back.
  fleet: LiveFleet | null;
}

interface Figure {
  // As drawn ("3/4") and as read out ("3 of 4").
  text: string;
  spoken: string;
  label: string;
  // Counts roll like an odometer; a price is shown as it is.
  roll: boolean;
}

// Each strip holds the digits twice (0-9, 0-9) so every digit rolls a
// full turn before it stops on the second round.
const STRIP = Array.from({ length: 20 }, (_, index) => index % 10);

// Broken grid: how far down each figure starts on wide screens.
const OFFSETS = ["lg:mt-0", "lg:mt-36", "lg:mt-12", "lg:mt-52"];

export function FleetNumbers({ fleet }: FleetNumbersProps) {
  const scope = useRef<HTMLElement>(null);

  const figures: Figure[] = [];
  if (fleet !== null) {
    const free = fleet.freeNow.toLocaleString("en-AU");
    figures.push({ text: free, spoken: free, label: "cars free to pick up in the next hour", roll: true });
    figures.push({
      text: `${fleet.openNow}/${fleet.branchCount}`,
      spoken: `${fleet.openNow} of ${fleet.branchCount}`,
      label: "branches open right now",
      roll: true,
    });
    const cities = fleet.cityCount.toLocaleString("en-AU");
    figures.push({ text: cities, spoken: cities, label: "cities with a branch", roll: true });
    if (fleet.lowestDailyRate !== null) {
      // The exact rate: whole dollars as "$59", cents only when there
      // are some ("$86.25"), so the big number is never rounded wrong.
      const price = formatPrice(fleet.lowestDailyRate);
      figures.push({
        text: price,
        spoken: price,
        label: "a day, the lowest rate free right now, GST included",
        roll: false,
      });
    }
  }

  const ready = fleet !== null && fleet.branchCount > 0;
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
            duration: 1.1,
            ease: "power4.inOut",
            delay: index * 0.04,
            scrollTrigger: trigger,
          });
        });

        gsap.from("[data-figure-label], [data-figure-still]", {
          opacity: 0,
          y: 16,
          duration: 0.7,
          stagger: 0.075,
          delay: 0.2,
          clearProps: "opacity,transform",
          scrollTrigger: trigger,
        });
        gsap.from("[data-figure-rule]", {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.8,
          stagger: 0.06,
          delay: 0.1,
          scrollTrigger: trigger,
        });
      });
    },
    { scope, dependencies: [ready, signature] },
  );

  if (!ready || fleet === null) {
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
            Read from the same system our branch staff use, so what you see is what's there.
          </p>
          <p className="flex items-center gap-2 text-sm text-foreground/80">
            <span aria-hidden="true" className="size-2 rounded-full bg-sky-300" />
            Checked at {formatClock(isoToSydneyTime(fleet.checkedAt))} Sydney time, again every minute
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
                {figure.roll ? (
                  <Odometer text={figure.text} />
                ) : (
                  <span data-figure-still aria-hidden="true" className="inline-block">
                    {figure.text}
                  </span>
                )}
                <span className="sr-only">{figure.spoken}</span>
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
