// ---------------------------------------------------------------------
// A band with the real size of Flux right now: cars you can book,
// branches, cities and the lowest daily rate. The numbers come from the
// same database the branches use, so they are always current.
//
// Motion: each number counts up from zero once, when the band comes
// into view. Screen readers and people with motion turned off get the
// final number straight away (the real number is always in the page;
// only what is drawn changes while counting).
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
  value: number;
  label: string;
  // How to write the number (money, or a plain count).
  format: (value: number) => string;
}

function plainNumber(value: number): string {
  return Math.round(value).toLocaleString("en-AU");
}

// While counting the number is between whole dollars, so round it.
function wholeDollars(value: number): string {
  return formatPrice(Math.round(value));
}

export function FleetNumbers({ totalCars, branchCount, cityCount, lowestDailyRate }: FleetNumbersProps) {
  const scope = useRef<HTMLElement>(null);

  const figures: Figure[] = [
    { value: totalCars, label: "cars you can book online", format: plainNumber },
    { value: branchCount, label: "branches to pick up from", format: plainNumber },
    { value: cityCount, label: "cities", format: plainNumber },
  ];
  if (lowestDailyRate !== null) {
    figures.push({ value: lowestDailyRate, label: "a day, GST included", format: wholeDollars });
  }

  const ready = totalCars > 0;

  useGSAP(
    () => {
      if (!ready) {
        return;
      }
      whenMotionAllowed(() => {
        const trigger = { trigger: scope.current, start: "top 75%", once: true };
        gsap.from("[data-figure]", { opacity: 0, y: 30, duration: 0.8, stagger: 0.1, scrollTrigger: trigger });

        // Count each number up. The visible digits are a separate element
        // (aria-hidden); the real value is in the screen-reader text.
        for (const element of gsap.utils.toArray<HTMLElement>("[data-count]")) {
          const index = Number(element.dataset.count);
          const figure = figures[index];
          const counter = { value: 0 };
          gsap.to(counter, {
            value: figure.value,
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: trigger,
            onUpdate: () => {
              element.textContent = figure.format(counter.value);
            },
            // Always finish on the exact number.
            onComplete: () => {
              element.textContent = figure.format(figure.value);
            },
          });
        }
        // When motion is switched off again, put the real numbers back.
        return () => {
          for (const element of gsap.utils.toArray<HTMLElement>("[data-count]")) {
            const figure = figures[Number(element.dataset.count)];
            element.textContent = figure.format(figure.value);
          }
        };
      });
    },
    { scope, dependencies: [ready, totalCars, branchCount, cityCount, lowestDailyRate] },
  );

  if (!ready) {
    return null;
  }

  return (
    <section
      ref={scope}
      aria-labelledby="fleet-title"
      className="relative isolate overflow-hidden rounded-3xl border bg-card px-6 py-12 sm:px-10 sm:py-16"
    >
      {/* A soft teal glow, the same colour as the admin panel's charts */}
      <div
        aria-hidden="true"
        className="absolute -top-1/2 -right-1/4 -z-10 size-[42rem] rounded-full bg-[radial-gradient(closest-side,var(--chart-3),transparent)] opacity-25"
      />
      <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:items-end">
        <div className="flex flex-col gap-3">
          <h2 id="fleet-title" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Live from our branches
          </h2>
          <p className="text-muted-foreground">
            The website shows the same cars, prices and free dates our branch staff see, so what you book is
            what's there.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
          {figures.map((figure, index) => (
            <div key={figure.label} data-figure className="flex flex-col gap-1 border-l border-sky-300/30 pl-4">
              <dt className="order-2 text-sm text-muted-foreground">{figure.label}</dt>
              <dd className="order-1 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                <span aria-hidden="true" data-count={index}>
                  {figure.format(figure.value)}
                </span>
                <span className="sr-only">{figure.format(figure.value)}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
