// ---------------------------------------------------------------------
// The closing call to action: a full-screen photo of a road under the
// stars, a very large question low on the left, and two buttons.
//
// Motion: as it comes up the screen the photo opens from a rounded frame
// to the full window, the question's lines rise from behind their edge,
// and the words and buttons fade in. The buttons stay put under the
// pointer, so they are easy to press.
// With motion off it is simply the full photo with the words on it.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { RisingHeading } from "@/components/shared/RisingHeading";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { gsap, reveal, useGSAP, whenMotionAllowed } from "@/lib/motion";
import { useAppSelector } from "@/store/hooks";

export function ClosingBanner() {
  const scope = useRef<HTMLElement>(null);
  const isSignedIn = useAppSelector((state) => state.auth.session !== null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        // The photo opens from a rounded frame to the full width of the
        // window as it comes up the screen (the hero's exit, backwards),
        // and settles inside it.
        const arriving = {
          trigger: scope.current,
          start: "top bottom",
          end: "top 10%",
          scrub: true,
        };
        gsap.fromTo(
          "[data-banner-frame]",
          { clipPath: "inset(12% 14% 12% 14% round 3rem)" },
          { clipPath: "inset(0% 0% 0% 0% round 0rem)", ease: "none", scrollTrigger: arriving },
        );
        gsap.fromTo(
          "[data-banner-photo]",
          { scale: 1.25 },
          { scale: 1, ease: "none", scrollTrigger: { ...arriving, end: "bottom bottom" } },
        );
        reveal("[data-banner-fade]", { trigger: "[data-banner-words]", start: "top 80%" });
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
      <Button
        size="lg"
        variant="outline"
        render={<Link to="/account/bookings" />}
        nativeButton={false}
      >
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

      <div
        data-banner-words
        className="mx-auto flex w-full max-w-[100rem] flex-col gap-8 px-4 pt-32 pb-16 sm:px-8 sm:pb-20 lg:px-12"
      >
        <RisingHeading
          id="banner-title"
          text="Long drive coming up?"
          onScroll
          className="max-w-5xl text-[clamp(3rem,8.4vw,9rem)] leading-[0.88] tracking-[-0.05em]"
        />
        <div className="flex max-w-lg flex-col gap-6">
          <p data-banner-fade className="text-lg text-foreground/85">
            Choose your dates and see which cars are free, with the full price before you ask for
            anything.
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
