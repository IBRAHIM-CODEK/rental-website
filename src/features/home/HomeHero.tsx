// ---------------------------------------------------------------------
// The top of the home page: a full-width night photo, the headline and
// the car search docked on the photo's bottom edge.
//
// Motion (only when the device allows motion, see lib/motion.ts):
//   * on load: the photo eases in from slightly zoomed, the headline
//     rises line by line from behind a mask, then the text and the
//     search panel follow;
//   * on scroll: the photo moves slower than the page (parallax) and the
//     headline drifts up and fades as the hero leaves the screen.
// The search panel is never hidden or moved by scrolling, so it can be
// used straight away.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { CarSearchBar } from "@/features/cars/CarSearchBar";
import { gsap, SplitText, useGSAP, whenMotionAllowed } from "@/lib/motion";
import type { CarSearch } from "@/services/catalogService";

interface HomeHeroProps {
  onSearch: (changes: Partial<CarSearch>) => void;
}

export function HomeHero({ onSearch }: HomeHeroProps) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        // Split the headline into lines, each inside a mask, so the words
        // can rise into view. autoSplit re-splits when the font loads or
        // the window is resized, so the lines always match the screen.
        const split = SplitText.create("[data-hero-title]", {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, { yPercent: 110, duration: 1.1, stagger: 0.12, ease: "expo.out", delay: 0.15 });
          },
        });

        const intro = gsap.timeline();
        intro
          .from("[data-hero-photo]", { scale: 1.14, duration: 2.2, ease: "power2.out" }, 0)
          .from("[data-hero-photo]", { opacity: 0, duration: 0.9, ease: "none" }, 0)
          .from("[data-hero-lede]", { opacity: 0, y: 18, duration: 0.8 }, 0.55)
          .from("[data-hero-search]", { opacity: 0, y: 28, duration: 0.9, clearProps: "opacity,transform" }, 0.7);

        // While the hero scrolls away: the photo lags behind (parallax)
        // and the words drift up and fade.
        const leaving = { trigger: scope.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to("[data-hero-photo-layer]", { yPercent: 18, ease: "none", scrollTrigger: leaving });
        gsap.to("[data-hero-words]", { yPercent: -25, opacity: 0.2, ease: "none", scrollTrigger: { ...leaving, end: "70% top" } });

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
      {/* The photo and the shading that keeps the text readable */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {/* Two wrappers, so the load-in zoom and the scroll parallax
            don't fight over the same transform. */}
        <div data-hero-photo-layer className="absolute inset-0">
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
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-background via-background/70 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background/80 to-transparent" />
      </div>

      <div className="mx-auto flex min-h-[min(94svh,900px)] max-w-6xl flex-col px-4 pt-36 pb-10 sm:pt-44">
        <div data-hero-words className="flex max-w-3xl flex-col gap-6">
          <h1
            id="home-title"
            data-hero-title
            className="text-5xl leading-[0.95] font-semibold tracking-tighter text-balance sm:text-7xl lg:text-8xl"
          >
            Book online. Collect the keys.
          </h1>
          <p data-hero-lede className="max-w-xl text-lg text-pretty text-foreground/80 sm:text-xl">
            Every car's real price, GST included, and the dates it's free. Request it here, then pay at the
            branch when you pick it up.
          </p>
        </div>

        <div data-hero-search className="mt-auto pt-16">
          <CarSearchBar onSearch={onSearch} />
        </div>
      </div>
    </section>
  );
}
