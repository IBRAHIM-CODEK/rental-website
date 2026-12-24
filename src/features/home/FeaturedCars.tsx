// ---------------------------------------------------------------------
// "Good value right now": the four cars with the lowest daily rate.
// The heading is set large on the left and the note and the "All cars"
// link sit low on the right (an off-balance header).
//
// Motion:
//   * Wide screens: the cards start as one stacked, fanned hand in the
//     middle and are dealt out to their places as the row scrolls up
//     the screen (tied to the scroll, so scrolling back gathers them).
//   * Small screens: the cards rise in one after another.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingCards } from "@/components/shared/LoadingCards";
import { CarCard } from "@/features/cars/CarCard";
import { gsap, MOTION_SETS, remeasureScroll, useGSAP } from "@/lib/motion";
import type { CarSummary } from "@/types/site";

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
      const media = gsap.matchMedia();
      media.add(MOTION_SETS, (context) => {
        const { wide } = context.conditions as { wide: boolean; narrow: boolean };
        const cards = gsap.utils.toArray<HTMLElement>("[data-car]");

        if (!wide) {
          gsap.from(cards, {
            opacity: 0,
            y: 60,
            duration: 1,
            stagger: 0.1,
            ease: "expo.out",
            scrollTrigger: { trigger: "[data-car-row]", start: "top 85%", once: true },
          });
          return;
        }

        // How far each card must move to sit in the middle of the row.
        // offsetLeft ignores transforms, so the answer is right even while
        // a card is mid-animation. Worked out again on every resize.
        function toMiddle(index: number) {
          const card = cards[index];
          const row = card?.parentElement;
          if (card === undefined || row === null || row === undefined) {
            return 0;
          }
          return row.clientWidth / 2 - (card.offsetLeft + card.offsetWidth / 2);
        }

        const middle = (count - 1) / 2;
        gsap.from(cards, {
          x: (index: number) => toMiddle(index),
          y: (index: number) => 80 + Math.abs(index - middle) * 26,
          rotate: (index: number) => (index - middle) * 7,
          scale: 0.86,
          ease: "power2.inOut",
          stagger: 0.04,
          scrollTrigger: {
            trigger: "[data-car-row]",
            start: "top 92%",
            end: "top 38%",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        remeasureScroll();
      });
      return () => media.revert();
    },
    { scope, dependencies: [count] },
  );

  return (
    <section ref={scope} aria-labelledby="cars-title" className="flex flex-col gap-10">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <h2
          id="cars-title"
          className="text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.9] font-semibold tracking-[-0.045em] lg:col-span-7"
        >
          Good value{" "}
          <br className="max-lg:hidden" />
          right now
        </h2>
        <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:col-start-9 lg:pb-2">
          <p className="text-muted-foreground">The lowest daily rates on the website today, GST included.</p>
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
    return <LoadingCards count={4} className="h-80" />;
  }
  if (failed) {
    return <p className="text-muted-foreground">The cars couldn't load. Refresh the page to try again.</p>;
  }
  if (cars.length === 0) {
    return <p className="text-muted-foreground">No cars are on the website right now. Check back soon.</p>;
  }
  return (
    <div data-car-row className="relative grid gap-x-6 gap-y-12 sm:grid-cols-2 sm:pb-16 lg:grid-cols-4">
      {cars.map((car) => (
        <div key={car.id} data-car className="flex sm:even:translate-y-16">
          {/* Far down the home page: photos load as they get near the screen. */}
          <CarCard car={car} />
        </div>
      ))}
    </div>
  );
}
