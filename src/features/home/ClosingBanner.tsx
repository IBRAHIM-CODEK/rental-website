// ---------------------------------------------------------------------
// The closing call to action: a full-screen photo of a road under the
// stars, a very large question low on the left, and two buttons.
//
// Motion (tied to the scroll, so it moves at the visitor's pace):
//   * the photo starts as a small window right of centre and opens out
//     to the full width of the screen as the section scrolls up, while
//     the photo inside settles from a zoom;
//   * the question's words rise from behind their lines in step with
//     the opening;
//   * with a mouse, the "Find a car" button leans toward the pointer
//     (a "magnetic" button).
// With motion off it is simply the full photo with the words on it.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { gsap, SplitText, useGSAP, whenMotionAllowed, whenMouseMotionAllowed } from "@/lib/motion";
import { useAppSelector } from "@/store/hooks";
import "./home.css";

export function ClosingBanner() {
  const scope = useRef<HTMLElement>(null);
  const isSignedIn = useAppSelector((state) => state.auth.session !== null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const opening = { trigger: scope.current, start: "top bottom", end: "top top", scrub: 0.6 };
        gsap.fromTo(
          "[data-banner-frame]",
          { clipPath: "inset(22% 12% 22% 46% round 2rem)" },
          { clipPath: "inset(0% 0% 0% 0% round 0rem)", ease: "power1.inOut", scrollTrigger: opening },
        );
        gsap.fromTo("[data-banner-photo]", { scale: 1.5 }, { scale: 1, ease: "none", scrollTrigger: opening });

        const split = SplitText.create("[data-banner-title]", {
          type: "lines,words",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.words, {
              yPercent: 110,
              stagger: 0.08,
              ease: "power2.out",
              scrollTrigger: { trigger: scope.current, start: "top 55%", end: "top 5%", scrub: 0.6 },
            });
          },
        });

        gsap.from("[data-banner-fade]", {
          opacity: 0,
          y: 24,
          stagger: 0.1,
          duration: 0.9,
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: scope.current, start: "top 15%", once: true },
        });

        return () => split.revert();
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
          moveX((event.clientX - (box.left + box.width / 2)) * 0.35);
          moveY((event.clientY - (box.top + box.height / 2)) * 0.35);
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
