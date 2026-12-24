// ---------------------------------------------------------------------
// "Choose a car type": one photo card per type that has cars on the
// website, with how many there are and the lowest daily rate.
// Choosing a card opens the car list filtered to that type.
//
// With motion allowed, the cards stand on a 3D ring:
//   * Drag it sideways (mouse or finger) to turn it; let go and it
//     glides on and settles on a card. The arrow buttons and tabbing to
//     a card turn it too, and the type in front is set very large.
//   * Wide screens: the section also stays on screen (pinned) while
//     scrolling turns the ring one card at a time.
//   * Phones: no pinning (scrolling stays normal); the ring turns round
//     and round as you swipe.
// With motion turned off, the same cards are a plain grid.
// The ring's own CSS is in home.css (the [data-ring="on"] rules).
// ---------------------------------------------------------------------
import { useRef, type CSSProperties } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { CATEGORY_LABELS } from "@/features/cars/carOptions";
import { formatPrice } from "@/lib/format";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Draggable, gsap, MOTION_SETS, remeasureScroll, ScrollTrigger, useGSAP } from "@/lib/motion";
import type { CarCategory } from "@/types/site";
import type { CarTypeSummary } from "./useHomeCatalog";
import "./home.css";

interface CarTypesProps {
  // null while the cars are loading.
  carTypes: CarTypeSummary[] | null;
  onChoose: (category: CarCategory) => void;
}

// Ring sizes. The radius is worked out so the cards just touch, plus
// the gap.
const RING_WIDE = { cardWidth: 300, gap: 90, perspective: 1500 };
const RING_NARROW = { cardWidth: 200, gap: 36, perspective: 900 };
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
        const stage = section?.querySelector<HTMLElement>("[data-ring-stage]");
        const track = section?.querySelector<HTMLElement>("[data-ring-track]");
        if (!section || !stage || !track) {
          return;
        }

        if (count < RING_MIN_CARDS) {
          // Too few cards for a ring: uncover the grid cards instead.
          const trigger = { trigger: track, start: "top 80%", once: true };
          gsap.from("[data-type-card]", {
            clipPath: "inset(100% 0% 0% 0% round 1.5rem)",
            duration: 1.1,
            stagger: 0.08,
            ease: "expo.out",
            clearProps: "clipPath",
            scrollTrigger: trigger,
          });
          return;
        }

        // --- Set the ring up ---
        const size = wide ? RING_WIDE : RING_NARROW;
        const step = 360 / count;
        const radius = size.cardWidth / 2 / Math.tan(Math.PI / count) + size.gap;
        section.dataset.ring = "on";
        section.style.setProperty("--ring-card-width", `${size.cardWidth}px`);
        section.style.setProperty("--ring-step", `${step}deg`);
        section.style.setProperty("--ring-radius", `${radius}px`);
        section.style.setProperty("--ring-perspective", `${size.perspective}px`);

        const items = gsap.utils.toArray<HTMLElement>("[data-ring-track] > li");
        const labels = gsap.utils.toArray<HTMLElement>("[data-ring-label]");
        // Scrolling (wide screens) turns the ring from the first card to
        // the last; dragging on a phone can go round and round.
        const fullTurn = -step * (count - 1);

        // Which card faces the front for a given turn (wraps round).
        function frontIndex(rotation: number) {
          return gsap.utils.wrap(0, count, Math.round(-rotation / step));
        }

        // Draw the ring at a turn: rotate it, fade cards by how far they
        // face away, and show the big name of the one in front.
        let shown = -1;
        function paint(rotation: number) {
          gsap.set(track!, { rotationY: rotation });
          items.forEach((item, index) => {
            const angle = gsap.utils.wrap(-180, 180, index * step + rotation);
            const away = Math.min(Math.abs(angle) / 150, 1);
            gsap.set(item, { opacity: 1 - away * 0.85 });
          });
          const front = frontIndex(rotation);
          if (front !== shown) {
            shown = front;
            labels.forEach((label, index) => label.toggleAttribute("data-active", index === front));
          }
        }

        // The turn the ring is showing now. glideTo eases it to a new turn.
        const ring = { rotation: 0 };
        function glideTo(rotation: number, duration = 0.7) {
          gsap.to(ring, {
            rotation,
            duration,
            ease: "power3.out",
            overwrite: true,
            onUpdate: () => paint(ring.rotation),
          });
        }
        gsap.set(track, { rotationX: -7 });
        paint(0);

        // The ring arrives: cards fly in from deep in the screen.
        gsap.from("[data-type-card]", {
          z: -900,
          opacity: 0,
          duration: 1.4,
          stagger: 0.07,
          ease: "expo.out",
          scrollTrigger: { trigger: section, start: "top 70%", once: true },
        });

        // Wide screens: the section stays on screen while scrolling turns
        // the ring. Settle on the nearest card; inertia: false stops a jump
        // (keyboard, buttons, dragging) being read as a fast fling.
        let scroller: ScrollTrigger | null = null;
        if (wide) {
          scroller = ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: `+=${(count - 1) * 55}%`,
            pin: true,
            snap: { snapTo: 1 / (count - 1), inertia: false, duration: { min: 0.2, max: 0.6 }, ease: "power2.inOut" },
            onUpdate: (self) => glideTo(self.progress * fullTurn, 0.5),
          });
        }

        // Turn to a card. Wide screens move the page to where that card is
        // in front (so scrolling and dragging never disagree); phones turn
        // the ring the short way round.
        function showCard(index: number) {
          if (scroller !== null) {
            const target = gsap.utils.clamp(0, count - 1, index);
            const top = scroller.start + (target / (count - 1)) * (scroller.end - scroller.start);
            window.scrollTo({ top, behavior: "instant" });
            return;
          }
          const current = Math.round(-ring.rotation / step);
          const difference = gsap.utils.wrap(-count / 2, count / 2, index - current);
          glideTo(-(current + difference) * step);
        }

        // --- Dragging, with a mouse or a finger ---
        // A hidden "proxy" element is what actually gets dragged; we read
        // how far it moved and turn the ring by that much. Only sideways
        // drags count, so a finger can still scroll the page up and down.
        const proxy = document.createElement("div");
        const DEGREES_PER_PIXEL = wide ? 0.28 : 0.4;
        let startRotation = 0;
        let startScroll = 0;
        const [dragger] = Draggable.create(proxy, {
          trigger: stage,
          type: "x",
          inertia: true,
          cursor: "grab",
          activeCursor: "grabbing",
          // Let go: keep gliding, then land exactly on a card, at most two
          // cards on from where it was let go (a hard fling doesn't spin
          // the ring round and round).
          throwResistance: 2500,
          maxDuration: 1.1,
          snap: {
            x(endX: number) {
              const toRotation = (x: number) => startRotation + (x - dragger.startX) * DEGREES_PER_PIXEL;
              const released = toRotation(dragger.x);
              const wanted = gsap.utils.clamp(released - 2 * step, released + 2 * step, toRotation(endX));
              const landing = Math.round(wanted / step) * step;
              return dragger.startX + (landing - startRotation) / DEGREES_PER_PIXEL;
            },
          },
          onPress() {
            startRotation = ring.rotation;
            startScroll = window.scrollY;
            gsap.killTweensOf(ring);
          },
          onDrag: follow,
          onThrowUpdate: follow,
        });

        function follow(this: Draggable) {
          const rotation = startRotation + (this.x - this.startX) * DEGREES_PER_PIXEL;
          if (scroller !== null) {
            // Turn by scrolling, so the pinned section and the ring agree.
            const perDegree = (scroller.end - scroller.start) / -fullTurn;
            const top = gsap.utils.clamp(scroller.start, scroller.end, startScroll + (startRotation - rotation) * perDegree);
            window.scrollTo({ top, behavior: "instant" });
            return;
          }
          gsap.killTweensOf(ring);
          ring.rotation = rotation;
          paint(rotation);
        }

        // --- Buttons and keyboard ---
        function onButton(event: MouseEvent) {
          const button = (event.target as HTMLElement).closest<HTMLElement>("[data-ring-turn]");
          if (button === null) {
            return;
          }
          const direction = Number(button.dataset.ringTurn);
          showCard(frontIndex(ring.rotation) + direction);
        }
        function onFocus(event: FocusEvent) {
          const item = (event.target as HTMLElement).closest("li");
          const index = items.indexOf(item as HTMLElement);
          if (index < 0) {
            return;
          }
          // The browser scrolls a focused element into view itself, right
          // after this event; wait a frame so our position wins.
          requestAnimationFrame(() => showCard(index));
        }
        section.addEventListener("click", onButton);
        track.addEventListener("focusin", onFocus);

        remeasureScroll();

        return () => {
          section.removeEventListener("click", onButton);
          track.removeEventListener("focusin", onFocus);
          dragger.kill();
          scroller?.kill();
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
          </div>

          {/* Ring mode only: turn buttons and how to use it. */}
          <div data-ring-only className="mt-2">
            <div className="flex items-center gap-3">
              <Button data-ring-turn="-1" variant="outline" size="icon-lg" aria-label="Previous car type">
                <ArrowLeftIcon />
              </Button>
              <Button data-ring-turn="1" variant="outline" size="icon-lg" aria-label="Next car type">
                <ArrowRightIcon />
              </Button>
              <p className="ml-2 text-sm text-muted-foreground">Drag the ring to turn it. Choose a card to see those cars.</p>
            </div>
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
