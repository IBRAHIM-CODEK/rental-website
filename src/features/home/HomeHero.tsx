// ---------------------------------------------------------------------
// The top of the home page: a car parked at night, the headline in the
// dark sky above it, and the car search on the road in front of it.
//
// Motion (only when the device allows motion, see lib/motion.ts):
//   * Opening, about a second and a half: the street is dark, the car's
//     two headlights come on, and their light spreads until the whole
//     street is lit. The headline and the search don't wait for it.
//   * Scrolling away: the photo draws in from the edges of the window and
//     rounds its corners, as the next section comes up.
// The search is never hidden or moved by scrolling, so it can be used
// straight away.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { RisingHeading } from "@/components/shared/RisingHeading";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { CarSearchBar } from "@/features/cars/CarSearchBar";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";
import type { CarSearch } from "@/services/catalogService";
import "./home.css";

interface HomeHeroProps {
  onSearch: (changes: Partial<CarSearch>) => void;
}

// The photo's own size, and where the headlights are in it (0 to 1).
const PHOTO = { width: 1280, height: 853 };
const HEADLIGHTS = [
  { x: 0.573, y: 0.634 },
  { x: 0.777, y: 0.634 },
];

// Where a point of the photo ends up on screen: the photo covers its
// frame (object-fit: cover), cropped as its object-position says.
function pointOnScreen(
  image: HTMLImageElement,
  frame: HTMLElement,
  point: { x: number; y: number },
) {
  const scale = Math.max(image.clientWidth / PHOTO.width, image.clientHeight / PHOTO.height);
  const [alignX, alignY] = getComputedStyle(image)
    .objectPosition.split(" ")
    .map((value) => parseFloat(value) / 100);
  const width = PHOTO.width * scale;
  const height = PHOTO.height * scale;
  // From the photo's own corner to the frame's (on phones the photo
  // starts lower than the frame).
  const photoBox = image.getBoundingClientRect();
  const frameBox = frame.getBoundingClientRect();
  return {
    x: photoBox.left - frameBox.left + (image.clientWidth - width) * alignX + point.x * width,
    y: photoBox.top - frameBox.top + (image.clientHeight - height) * alignY + point.y * height,
  };
}

export function HomeHero({ onSearch }: HomeHeroProps) {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const image = scope.current?.querySelector<HTMLImageElement>("[data-hero-photo] img");
        const night = scope.current?.querySelector<HTMLElement>("[data-hero-night]");
        const lamps = gsap.utils.toArray<HTMLElement>("[data-hero-lamp]");
        if (!image || !night) {
          return;
        }

        // Put the lamps on the headlights, and the light's centre on the
        // nearer one.
        HEADLIGHTS.forEach((headlight, index) => {
          const place = pointOnScreen(image, night, headlight);
          gsap.set(lamps[index], { left: place.x, top: place.y });
          if (index === 0) {
            gsap.set(night, { "--light-x": `${place.x}px`, "--light-y": `${place.y}px` });
          }
        });

        gsap.set(night, { opacity: 1, "--light": 0 });
        const opening = gsap
          .timeline()
          // The headlights: a flicker, then on.
          .fromTo(
            lamps,
            { opacity: 0, scale: 0.4 },
            { opacity: 0.8, scale: 0.8, duration: 0.07, ease: "none" },
            0.12,
          )
          .to(lamps, { opacity: 0.15, duration: 0.06, ease: "none" }, 0.2)
          .to(lamps, { opacity: 1, scale: 1.25, duration: 0.35, ease: "power2.out" }, 0.28)
          // The street lights up from there.
          .to(night, { "--light": 160, duration: 1.3, ease: "power2.inOut" }, 0.3)
          .to(lamps, { opacity: 0, scale: 1.6, duration: 0.8, ease: "power1.inOut" }, 0.85)
          .set(night, { opacity: 0 });
        // A slow device draws fewer frames and GSAP stretches the opening to
        // match. If it's still dark after two seconds, hurry the rest.
        const hurry = window.setTimeout(() => opening.timeScale(4), 2000);

        gsap.from("[data-hero-fade], [data-hero-search]", {
          opacity: 0,
          y: 16,
          duration: 0.7,
          stagger: 0.075,
          delay: 0.2,
          clearProps: "opacity,transform",
        });

        // Leaving: the frame draws in while the photo drifts inside it.
        const leaving = {
          trigger: scope.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        };
        gsap.fromTo(
          "[data-hero-frame]",
          { clipPath: "inset(0% 0% 0% 0% round 0rem)" },
          { clipPath: "inset(0% 5% 0% 5% round 3rem)", ease: "none", scrollTrigger: leaving },
        );
        gsap.to("[data-hero-photo]", {
          yPercent: 9,
          scale: 1.06,
          ease: "none",
          scrollTrigger: leaving,
        });

        return () => window.clearTimeout(hurry);
      });
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      aria-labelledby="home-title"
      // Full width (wider than the page column) and pulled up under the
      // floating header, so the photo runs behind it.
      className="relative isolate -mt-[8rem] w-screen max-w-none self-center"
    >
      <div data-hero-frame className="absolute inset-0 -z-10 overflow-hidden bg-background">
        {/* On phones the photo stops above most of the search, so the car
            stays in view between the words and the boxes. */}
        <div className="absolute inset-x-0 top-24 bottom-72 overflow-hidden sm:top-0 sm:bottom-0">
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
              imgClassName="object-[76%_70%] sm:object-[50%_70%]"
            />
          </div>
          {/* Darker sky behind the words, darker road behind the search. */}
          <div className="absolute inset-x-0 top-0 h-3/5 bg-gradient-to-b from-background via-background/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background to-transparent" />
        </div>
        {/* The dark street before the lights come on (GSAP shows it). */}
        <div data-hero-night aria-hidden="true" className="hero-night absolute inset-0 opacity-0" />
        <span data-hero-lamp aria-hidden="true" className="hero-lamp" />
        <span data-hero-lamp aria-hidden="true" className="hero-lamp" />
      </div>

      <div className="mx-auto flex min-h-[max(100svh,42rem)] max-w-[100rem] flex-col px-4 pt-28 pb-6 sm:px-8 sm:pt-32 lg:px-12 lg:pb-10">
        <div className="grid items-end gap-x-10 gap-y-5 lg:grid-cols-[1fr_22rem]">
          <RisingHeading
            as="h1"
            id="home-title"
            text="Book online. Collect the keys."
            className="max-w-[11ch] text-[clamp(3.25rem,8vw,8.5rem)] leading-[0.88] tracking-[-0.055em]"
          />
          <p data-hero-fade className="max-w-md text-lg text-pretty text-foreground/90 lg:pb-3">
            See each car's real price and the dates it's free. Request it here and pay when you pick
            it up.
          </p>
        </div>

        <div data-hero-search className="mt-auto pt-64 sm:pt-40">
          <CarSearchBar onSearch={onSearch} />
        </div>
      </div>
    </section>
  );
}
