// ---------------------------------------------------------------------
// The closing call to action: a full-screen photo of a road under the
// stars, a very large question low on the left, and two buttons.
//
// Motion: the first time it scrolls into view, the photo settles from a
// slight zoom, the question's lines rise from behind their edge, and the
// words and buttons fade in (the site's quiet reveal). The buttons stay
// put under the pointer, so they are easy to press.
// With motion off it is simply the full photo with the words on it.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { gsap, reveal, SplitText, useGSAP, whenMotionAllowed } from "@/lib/motion";
import { useAppSelector } from "@/store/hooks";
import "./home.css";

export function ClosingBanner() {
  const scope = useRef<HTMLElement>(null);
  const isSignedIn = useAppSelector((state) => state.auth.session !== null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const trigger = { trigger: scope.current, start: "top 70%", once: true };
        gsap.from("[data-banner-photo]", { scale: 1.05, duration: 1.2, scrollTrigger: trigger });

        const split = SplitText.create("[data-banner-title]", {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, { yPercent: 105, duration: 0.8, stagger: 0.09, scrollTrigger: trigger });
          },
        });

        reveal("[data-banner-fade]", { trigger: scope.current, start: "top 70%" });

        return () => split.revert();
      });
    },
    { scope },
  );

  let secondAction = (
    <Button size="lg" variant="outline" render={<Link to="/sign-up" />} nativeButton={false}>
      Create an account
    </Button>
  );
  if (isSignedIn) {
    secondAction = (
      <Button size="lg" variant="outline" render={<Link to="/account/bookings" />} nativeButton={false}>
        My bookings
      </Button>
    );
  }

  return (
    <section
      ref={scope}
      aria-labelledby="banner-title"
      className="relative isolate flex min-h-[max(100svh,36rem)] w-screen max-w-none flex-col justify-end self-center"
    >
      <div data-banner-frame className="absolute inset-0 -z-10 overflow-hidden">
        <div data-banner-photo className="size-full">
          <SitePhoto
            folder="home"
            name="road-stars"
            widths={[1280, 1920, 2560]}
            sizes="100vw"
            alt=""
            className="size-full"
            imgClassName="object-[62%_55%]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-tr from-background via-background/55 to-transparent" />
      </div>

      <div className="flex flex-col gap-8 px-4 pt-32 pb-16 sm:px-8 sm:pb-20 lg:px-12">
        <h2
          id="banner-title"
          data-banner-title
          data-split-room
          className="max-w-5xl text-[clamp(3rem,8vw,8.5rem)] leading-[0.88] text-balance font-semibold tracking-[-0.05em]"
        >
          Long drive coming up?
        </h2>
        <div className="flex flex-col gap-6 lg:ml-[8%] lg:max-w-lg">
          <p data-banner-fade className="text-lg text-foreground/85">
            Choose your dates and see which cars are free, with the full price before you ask for anything.
          </p>
          <div data-banner-fade className="flex flex-wrap gap-3">
            <Button size="lg" render={<Link to="/cars" />} nativeButton={false}>
              Find a car
            </Button>
            {secondAction}
          </div>
        </div>
      </div>
    </section>
  );
}
