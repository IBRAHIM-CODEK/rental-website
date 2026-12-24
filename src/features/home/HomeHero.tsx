// ---------------------------------------------------------------------
// The top of the home page: a full-screen night photo, a very large
// two-line headline set off-balance (first line left, second line
// pushed right), a short promise and the car search.
//
// Motion (only when the device allows motion, see lib/motion.ts):
//   * on load ("aperture"): the photo first shows through a small window
//     to the right, then the window opens to the full screen while the
//     photo settles from a zoom. The headline letters rise one by one
//     from behind their line, then the rest fades in.
//   * on scroll: the two headline lines slide apart (left one left,
//     right one right), the photo zooms slowly and the screen darkens,
//     as if the car were driving off.
//   * with a mouse: the photo drifts a little with the pointer and the
//     headline the other way, which gives the screen some depth.
// The search panel is never hidden or moved by scrolling, so it can be
// used straight away.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { CarSearchBar } from "@/features/cars/CarSearchBar";
import { gsap, SplitText, useGSAP, whenMotionAllowed, whenMouseMotionAllowed } from "@/lib/motion";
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
        const intro = gsap.timeline({ defaults: { ease: "expo.inOut" } });

        // 1. The window: a small rounded frame right of centre that opens
        //    to the whole screen.
        intro
          .fromTo(
            "[data-hero-aperture]",
            { clipPath: "inset(26% 14% 30% 52% round 28px)" },
            { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.7, clearProps: "clipPath" },
            0.1,
          )
          .from("[data-hero-photo]", { scale: 1.45, duration: 2.2, ease: "expo.out" }, 0.1)
          .from("[data-hero-shade]", { opacity: 0, duration: 1.2, ease: "power2.out" }, 0.9);

        // 2. The headline: split into letters inside masked lines, so each
        //    letter rises from behind its line. autoSplit splits again when
        //    the font loads or the window is resized.
        const split = SplitText.create("[data-hero-line]", {
          type: "lines,chars",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.chars, {
              yPercent: 120,
              rotate: 8,
              duration: 1.2,
              stagger: 0.022,
              ease: "expo.out",
              delay: 0.75,
            });
          },
        });

        intro
          .from("[data-hero-fade]", { opacity: 0, y: 24, duration: 1, stagger: 0.1, ease: "power3.out" }, 1.35)
          .from(
            "[data-hero-search]",
            { opacity: 0, y: 40, duration: 1.1, ease: "power3.out", clearProps: "opacity,transform" },
            1.45,
          );

        // 3. Scrolling away: the lines part, the photo zooms and darkens.
        const leaving = { trigger: scope.current, start: "top top", end: "bottom top", scrub: 0.5 };
        gsap.to("[data-hero-line='first']", { xPercent: -14, ease: "none", scrollTrigger: leaving });
        gsap.to("[data-hero-line='second']", { xPercent: 14, ease: "none", scrollTrigger: leaving });
        gsap.to("[data-hero-drift]", { scale: 1.15, yPercent: 8, ease: "none", scrollTrigger: leaving });
        gsap.fromTo("[data-hero-night]", { opacity: 0 }, { opacity: 0.75, ease: "none", scrollTrigger: leaving });

        return () => split.revert();
      });

      // 4. Depth with a mouse: the photo and the words drift apart.
      whenMouseMotionAllowed(() => {
        const section = scope.current;
        if (section === null) {
          return;
        }
        const photoX = gsap.quickTo("[data-hero-pointer]", "x", { duration: 1.2, ease: "power3.out" });
        const photoY = gsap.quickTo("[data-hero-pointer]", "y", { duration: 1.2, ease: "power3.out" });
        const wordsX = gsap.quickTo("[data-hero-words]", "x", { duration: 1.4, ease: "power3.out" });
        const wordsY = gsap.quickTo("[data-hero-words]", "y", { duration: 1.4, ease: "power3.out" });

        function follow(event: PointerEvent) {
          // -0.5 (left/top edge) to 0.5 (right/bottom edge).
          const x = event.clientX / window.innerWidth - 0.5;
          const y = event.clientY / window.innerHeight - 0.5;
          photoX(x * -28);
          photoY(y * -18);
          wordsX(x * 14);
          wordsY(y * 8);
        }
        section.addEventListener("pointermove", follow);
        return () => section.removeEventListener("pointermove", follow);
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
      {/* The photo. Wrappers from outside in: the opening window, the
          scroll zoom, the mouse drift, the load-in zoom. One job each,
          so no two animations fight over the same transform. */}
      <div data-hero-aperture className="absolute inset-0 -z-10 overflow-hidden bg-background">
        <div data-hero-drift className="absolute inset-0">
          <div data-hero-pointer className="absolute -inset-8">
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
        {/* Darkens while the hero scrolls away. */}
        <div data-hero-night className="absolute inset-0 bg-background opacity-0" />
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
