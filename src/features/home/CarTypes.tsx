// ---------------------------------------------------------------------
// "Choose a car type": one photo card per type that has cars on the
// website, with how many there are and the lowest daily rate.
// Choosing a card opens the car list filtered to that type.
//
// Two layouts, the same cards:
//   * Wide screens with motion allowed: a 3D ring. The section stays on
//     screen (pinned) while scrolling turns the ring one card at a time,
//     and the name of the card in front is set very large on the left.
//     Cards turned away fade back. Tabbing to a card scrolls the ring
//     round to it, so keyboard users get the same tour.
//   * Everyone else (phones, tablets, reduced motion): a plain grid.
//     With motion allowed the cards are uncovered from the bottom up.
// The ring's own CSS is in home.css (the [data-ring="on"] rules).
// ---------------------------------------------------------------------
import { useRef, type CSSProperties } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { CATEGORY_LABELS } from "@/features/cars/carOptions";
import { formatPrice } from "@/lib/format";
import { gsap, MOTION_SETS, remeasureScroll, ScrollTrigger, useGSAP } from "@/lib/motion";
import type { CarCategory } from "@/types/site";
import type { CarTypeSummary } from "./useHomeCatalog";
import "./home.css";

interface CarTypesProps {
  // null while the cars are loading.
  carTypes: CarTypeSummary[] | null;
  onChoose: (category: CarCategory) => void;
}

// Ring size. The radius is worked out so the cards just touch, plus a gap.
const RING_CARD_WIDTH = 300;
const RING_GAP = 90;
// A ring needs enough cards to go round; with fewer, keep the grid.
const RING_MIN_CARDS = 4;

export function CarTypes({ carTypes, onChoose }: CarTypesProps) {
  const scope = useRef<HTMLElement>(null);
  const count = carTypes?.length ?? 0;

  useGSAP(
    () => {
      if (count === 0) {
        return;
      }
      const media = gsap.matchMedia();
      media.add(MOTION_SETS, (context) => {
        const { wide } = context.conditions as { wide: boolean; narrow: boolean };
        const section = scope.current;
        if (section === null) {
          return;
        }

        if (!wide || count < RING_MIN_CARDS) {
          // Small screens: uncover the grid cards from the bottom up.
          const trigger = { trigger: "[data-ring-track]", start: "top 80%", once: true };
          gsap.from("[data-type-card]", {
            clipPath: "inset(100% 0% 0% 0% round 1.5rem)",
            duration: 1.1,
            stagger: 0.08,
            ease: "expo.out",
            clearProps: "clipPath",
            scrollTrigger: trigger,
          });
          gsap.from("[data-type-photo]", { scale: 1.3, duration: 1.5, stagger: 0.08, ease: "expo.out", scrollTrigger: trigger });
          return;
        }

        // --- The ring ---
        const step = 360 / count;
        const radius = RING_CARD_WIDTH / 2 / Math.tan(Math.PI / count) + RING_GAP;
        section.dataset.ring = "on";
        section.style.setProperty("--ring-card-width", `${RING_CARD_WIDTH}px`);
        section.style.setProperty("--ring-step", `${step}deg`);
        section.style.setProperty("--ring-radius", `${radius}px`);

        const items = gsap.utils.toArray<HTMLElement>("[data-ring-track] > li");
        const labels = gsap.utils.toArray<HTMLElement>("[data-ring-label]");
        const fullTurn = -step * (count - 1);

        // Fade cards by how far they face away from the front, and mark
        // the one in front so its big name shows.
        let shown = -1;
        function paint(rotation: number) {
          items.forEach((item, index) => {
            let angle = (index * step + rotation) % 360;
            if (angle > 180) angle -= 360;
            if (angle < -180) angle += 360;
            const away = Math.min(Math.abs(angle) / 150, 1);
            gsap.set(item, { opacity: 1 - away * 0.85 });
          });
          const front = Math.round(-rotation / step);
          if (front !== shown) {
            shown = front;
            labels.forEach((label, index) => {
              label.toggleAttribute("data-active", index === front);
            });
          }
        }

        gsap.set("[data-ring-track]", { rotationX: -7, rotationY: 0 });
        paint(0);

        const turn = gsap.to("[data-ring-track]", {
          rotationY: fullTurn,
          ease: "none",
          onUpdate() {
            paint(Number(gsap.getProperty("[data-ring-track]", "rotationY")));
          },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: `+=${(count - 1) * 55}%`,
            pin: true,
            scrub: 1,
            // Settle on the nearest card. inertia: false stops a jump (like
            // the keyboard one below) from being read as a fast fling
            // that carries on to the last card.
            snap: { snapTo: 1 / (count - 1), inertia: false, duration: { min: 0.2, max: 0.6 }, ease: "power2.inOut" },
          },
        });

        // The ring arrives: cards fly in from deep in the screen.
        gsap.from("[data-type-card]", {
          z: -900,
          opacity: 0,
          duration: 1.4,
          stagger: 0.07,
          ease: "expo.out",
          scrollTrigger: { trigger: section, start: "top 70%", once: true },
        });

        // Keyboard: tabbing to a card scrolls to where it is in front.
        function bringToFront(event: FocusEvent) {
          const item = (event.target as HTMLElement).closest("li");
          const index = items.indexOf(item as HTMLElement);
          const trigger = turn.scrollTrigger;
          if (index < 0 || trigger === undefined) {
            return;
          }
          const top = trigger.start + (index / (count - 1)) * (trigger.end - trigger.start);
          // The browser scrolls a focused element into view itself, right
          // after this event; wait a frame so our position wins.
          requestAnimationFrame(() => window.scrollTo({ top, behavior: "instant" }));
        }
        section.addEventListener("focusin", bringToFront);

        remeasureScroll();

        return () => {
          section.removeEventListener("focusin", bringToFront);
          delete section.dataset.ring;
          labels.forEach((label) => label.removeAttribute("data-active"));
          gsap.set(items, { clearProps: "opacity" });
          ScrollTrigger.refresh();
        };
      });
      return () => media.revert();
    },
    { scope, dependencies: [count] },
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

  // The outer div is full width; the section inside is what gets pinned
  // (pinning wraps it in a spacer, which must sit inside the full-width
  // box, not in the page column).
  return (
    <div className="w-screen max-w-none self-center">
    <section
      ref={scope}
      aria-labelledby="types-title"
      className="overflow-hidden px-4 sm:px-8 lg:px-12"
    >
      <div data-ring-layout className="flex flex-col gap-8">
        <div className="flex flex-col gap-6">
          <div className="flex max-w-xl flex-col gap-3">
            <h2 id="types-title" className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Choose a car type
            </h2>
            <p className="text-muted-foreground">
              From small city cars to people-movers. Prices are per day and include GST.
            </p>
          </div>

          {/* Ring mode only: the type in front, set very large. Screen
              readers get the same words from the cards themselves. */}
          <div data-ring-only aria-hidden="true" className="mt-6">
            <div className="grid">
              {carTypes.map((type) => (
                <div key={type.category} data-ring-label className="flex flex-col gap-4">
                  <span className="text-[clamp(4rem,9vw,9rem)] leading-[0.85] font-semibold tracking-[-0.05em]">
                    {CATEGORY_LABELS[type.category]}
                  </span>
                  <span className="text-lg text-foreground/80">
                    From {formatPrice(type.lowestDailyRate)} a day, {carCountText(type.carCount)}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-10 text-sm text-muted-foreground">Scroll to turn. Choose a card to see those cars.</p>
          </div>
        </div>

        <div data-ring-stage>
          <ul data-ring-track className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {carTypes.map((type, index) => (
              <li key={type.category} style={{ "--ring-index": index } as CSSProperties}>
                <TypeCard type={type} onChoose={onChoose} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
    </div>
  );
}

function TypeCard({ type, onChoose }: { type: CarTypeSummary; onChoose: (category: CarCategory) => void }) {
  return (
    <button
      type="button"
      data-type-card
      onClick={() => onChoose(type.category)}
      className="group relative isolate flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-3xl border p-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/60 sm:aspect-[5/4] sm:p-6"
    >
      <span className="absolute inset-0 -z-10 overflow-hidden">
        {/* GSAP zooms the outer layer on the way in; CSS zooms the inner
            one on hover, so the two never fight. The photo is decoration:
            the button's words already say what it is. */}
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

      <span className="text-2xl font-semibold tracking-tight sm:text-3xl">{CATEGORY_LABELS[type.category]}</span>

      <span className="flex items-end justify-between gap-3">
        <span className="flex flex-col text-xs sm:text-sm">
          <span className="font-medium whitespace-nowrap">From {formatPrice(type.lowestDailyRate)} a day</span>
          <span className="text-foreground/70">{carCountText(type.carCount)}</span>
        </span>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-300 group-hover:rotate-45 group-focus-visible:rotate-45 sm:size-10">
          <ArrowUpRightIcon aria-hidden="true" className="size-4 sm:size-5" />
        </span>
      </span>
    </button>
  );
}

function carCountText(count: number): string {
  if (count === 1) {
    return "1 car";
  }
  return `${count} cars`;
}
