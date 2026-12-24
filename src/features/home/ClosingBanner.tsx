// ---------------------------------------------------------------------
// The last call to action on the home page: a wide night-sky photo with
// a short line and the two next steps.
//
// Motion:
//   * as the banner scrolls into view its corners open out (clip-path)
//     and the photo settles from a zoom, tied to the scroll position;
//   * with a mouse, the main button leans a little towards the pointer
//     (a "magnetic" button). Touch screens and reduced motion get a
//     normal button.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { gsap, useGSAP, whenMotionAllowed, whenMouseMotionAllowed } from "@/lib/motion";
import { useAppSelector } from "@/store/hooks";

export function ClosingBanner() {
  const scope = useRef<HTMLElement>(null);
  const isSignedIn = useAppSelector((state) => state.auth.session !== null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const passing = { trigger: scope.current, start: "top bottom", end: "top 25%", scrub: 0.5 };
        gsap.fromTo(
          "[data-banner-frame]",
          { clipPath: "inset(6% 3% 6% 3% round 2.5rem)" },
          { clipPath: "inset(0% 0% 0% 0% round 1.5rem)", ease: "none", scrollTrigger: passing },
        );
        gsap.fromTo("[data-banner-photo]", { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: passing });
        gsap.from("[data-banner-words] > *", {
          opacity: 0,
          y: 24,
          duration: 0.8,
          stagger: 0.1,
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: scope.current, start: "top 60%", once: true },
        });
      });

      // The magnetic button: quickTo makes one smooth tween per axis
      // and reuses it on every mouse move, which keeps it cheap.
      whenMouseMotionAllowed(() => {
        const button = scope.current?.querySelector<HTMLElement>("[data-magnetic]");
        if (!button) {
          return;
        }
        const moveX = gsap.quickTo(button, "x", { duration: 0.5, ease: "power3.out" });
        const moveY = gsap.quickTo(button, "y", { duration: 0.5, ease: "power3.out" });
        function follow(event: PointerEvent) {
          const box = button!.getBoundingClientRect();
          moveX((event.clientX - (box.left + box.width / 2)) * 0.3);
          moveY((event.clientY - (box.top + box.height / 2)) * 0.3);
        }
        function settle() {
          moveX(0);
          moveY(0);
        }
        button.addEventListener("pointermove", follow);
        button.addEventListener("pointerleave", settle);
        return () => {
          button.removeEventListener("pointermove", follow);
          button.removeEventListener("pointerleave", settle);
        };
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
    <section ref={scope} aria-labelledby="banner-title">
      <div data-banner-frame className="relative isolate overflow-hidden rounded-3xl border">
        <div className="absolute inset-0 -z-10">
          <div data-banner-photo className="size-full">
            <SitePhoto
              folder="home"
              name="road-stars"
              widths={[1280, 1920, 2560]}
              sizes="(min-width: 1152px) 1152px, 100vw"
              alt=""
              className="size-full"
              imgClassName="object-[60%_55%]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
        </div>

        <div data-banner-words className="flex min-h-[28rem] max-w-xl flex-col justify-center gap-5 px-6 py-14 sm:px-12">
          <h2 id="banner-title" className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Long drive coming up?
          </h2>
          <p className="text-lg text-foreground/80">
            Choose your dates and see which cars are free, with the full price before you ask for anything.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button data-magnetic size="lg" render={<Link to="/cars" />} nativeButton={false}>
              Find a car
            </Button>
            {secondAction}
          </div>
        </div>
      </div>
    </section>
  );
}
