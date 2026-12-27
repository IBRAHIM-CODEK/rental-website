// ---------------------------------------------------------------------
// The top of the home page: a full-screen night photo, a very large
// two-line headline set off-balance (first line left, second line
// pushed right), a short promise and the car search.
//
// Motion (only when the device allows motion, see lib/motion.ts): one
// short entrance, in by about a second. The photo settles from a slight
// zoom as it fades in, the two headline lines rise from behind their
// line, and the promise and the search follow straight after. Nothing
// moves after that: the hero stands still while you scroll and while
// the mouse moves, so the search is easy to use.
// The search panel is never hidden or moved by scrolling, so it can be
// used straight away.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { CarSearchBar } from "@/features/cars/CarSearchBar";
import { gsap, SplitText, useGSAP, whenMotionAllowed } from "@/lib/motion";
import type { CarSearch } from "@/services/catalogService";
import "./home.css";

interface HomeHeroProps {
  onSearch: (changes: Partial<CarSearch>) => void;
}

export function HomeHero({ onSearch }: HomeHeroProps) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const intro = gsap.timeline();
        intro
          .from("[data-hero-photo]", { scale: 1.05, duration: 1, ease: "power3.out" }, 0)
          .from("[data-hero-aperture]", { opacity: 0, duration: 0.6, ease: "power1.out" }, 0);

        // Each headline line rises from behind its own edge (a mask), the
        // second 90ms after the first. autoSplit splits again when the
        // font loads or the window is resized.
        const split = SplitText.create("[data-hero-line]", {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, { yPercent: 105, duration: 0.8, stagger: 0.09, delay: 0.1 });
          },
        });

        // The promise and the search start by 0.3 seconds, so the search
        // is there to use almost at once.
        intro.from(
          "[data-hero-fade], [data-hero-search]",
          { opacity: 0, y: 16, duration: 0.7, stagger: 0.075, clearProps: "opacity,transform" },
          0.2,
        );

        return () => split.revert();
      });
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      aria-labelledby="home-title"
      // Full width (wider than the page column) and pulled up under the
      // floating header, so the photo runs behind the glass header.
      className="relative isolate -mt-[6.25rem] w-screen max-w-none self-center"
    >
      {/* The photo: the outer frame fades in, the inner one settles from
          a slight zoom (one job each). */}
      <div data-hero-aperture className="absolute inset-0 -z-10 overflow-hidden bg-background">
        <div className="absolute inset-0">
          <div className="absolute inset-0">
            <div data-hero-photo className="size-full">
              <SitePhoto
                folder="home"
                name="hero"
                widths={[1280, 1920, 2560]}
                sizes="100vw"
                alt=""
                priority="main"
                className="size-full"
                // Phones see a narrow slice: aim it at the car's lit front.
                imgClassName="object-[68%_62%] sm:object-[30%_62%]"
              />
            </div>
          </div>
        </div>
        <div data-hero-shade className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background/80 to-transparent" />
        </div>
      </div>

      <div className="flex min-h-[max(100svh,40rem)] flex-col px-4 pt-32 pb-6 sm:px-8 sm:pt-36 lg:px-12">
        <div data-hero-words className="flex flex-col gap-8">
          <h1
            id="home-title"
            className="text-[clamp(3rem,8.4vw,9.5rem)] leading-[0.86] font-semibold tracking-[-0.055em]"
          >
            <span data-hero-line="first" data-split-room className="block">
              Book online.
            </span>
            <span data-hero-line="second" data-split-room className="block sm:text-right">
              Collect the keys.
            </span>
          </h1>

          {/* Off-balance: the small text sits under the first line, in a
              narrow column, leaving the right side to the photo. */}
          <div className="grid gap-6 lg:grid-cols-12">
            <p
              data-hero-fade
              className="max-w-md text-lg text-pretty text-foreground/85 lg:col-span-4 lg:col-start-2"
            >
              Every car's real price, GST included, and the dates it's free. Request it here, then pay at the
              branch when you pick it up.
            </p>
          </div>
        </div>

        {/* Docked bottom left, not centred: the photo keeps the right. */}
        <div data-hero-search className="mt-auto pt-14 lg:w-[82%]">
          <CarSearchBar onSearch={onSearch} />
        </div>
      </div>
    </section>
  );
}
