// ---------------------------------------------------------------------
// The four steps from finding a car to driving it away. They really are
// a sequence, so they are numbered, with very large numbers filled
// with the photo of the night road (the photo shows through the digits).
//
// Two layouts, the same steps:
//   * Wide screens with motion allowed: the section stays on screen
//     (pinned) and scrolling down drives the steps sideways, like a road
//     going past. A bar along the bottom shows how far along you are,
//     each big number slides a little faster than its step (depth), and
//     each step's words brighten as they reach the middle.
//   * Everyone else: the steps stacked in a plain grid, rising in once.
// The sideways row's own CSS is in home.css ([data-sideways="on"]).
// ---------------------------------------------------------------------
import { useRef } from "react";
import { gsap, MOTION_SETS, remeasureScroll, ScrollTrigger, useGSAP } from "@/lib/motion";
import "./home.css";

const STEPS = [
  {
    title: "Find a car",
    text: "Search by branch and dates. Every car shows its full price, GST included, and when it's free.",
  },
  {
    title: "Get your licence checked",
    text: "Create an account and send a photo of your licence. We check it once, usually within a day.",
  },
  {
    title: "Send the request",
    text: "Pick your times, sign the rental agreement online and send it. We confirm it by message.",
  },
  {
    title: "Pick up and pay",
    text: "Come to the branch at pickup time, pay there and drive away.",
  },
];

export function HowItWorks() {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_SETS, (context) => {
        const { wide } = context.conditions as { wide: boolean; narrow: boolean };
        const section = scope.current;
        const track = section?.querySelector<HTMLElement>("[data-steps-track]");
        if (section === null || track === null || track === undefined) {
          return;
        }

        if (!wide) {
          gsap.from("[data-step]", {
            opacity: 0,
            y: 50,
            duration: 1,
            stagger: 0.12,
            ease: "expo.out",
            scrollTrigger: { trigger: track, start: "top 80%", once: true },
          });
          return;
        }

        section.dataset.sideways = "on";

        // How far the row must travel so its last step ends at the
        // right edge. Measured again on every resize.
        const distance = () => Math.max(0, track.scrollWidth - section.clientWidth);

        const drive = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        gsap.fromTo(
          "[data-steps-progress]",
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: () => `+=${distance()}`, scrub: 1 } },
        );

        // Per step, timed by the sideways movement (containerAnimation).
        for (const step of gsap.utils.toArray<HTMLElement>("[data-step]")) {
          const passing = { trigger: step, containerAnimation: drive, start: "left right", end: "right left", scrub: true };
          gsap.fromTo(
            step.querySelector("[data-step-number]"),
            { xPercent: 18, backgroundPosition: "0% 50%" },
            { xPercent: -18, backgroundPosition: "100% 50%", ease: "none", scrollTrigger: passing },
          );
          gsap.fromTo(
            step.querySelector("[data-step-words]"),
            { opacity: 0.15, y: 40 },
            {
              opacity: 1,
              y: 0,
              ease: "power2.out",
              scrollTrigger: { trigger: step, containerAnimation: drive, start: "left 85%", end: "left 45%", scrub: true },
            },
          );
        }

        remeasureScroll();
        return () => {
          delete section.dataset.sideways;
          ScrollTrigger.refresh();
        };
      });
      return () => media.revert();
    },
    { scope },
  );

  return (
    // The outer div is full width; the section inside is what gets
    // pinned (see CarTypes for why).
    <div className="w-screen max-w-none self-center">
      <section
        ref={scope}
        aria-labelledby="steps-title"
        className="flex min-h-svh flex-col justify-center gap-12 overflow-hidden px-4 py-24 sm:px-8 lg:px-12"
      >
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2
            id="steps-title"
            className="text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.9] font-semibold tracking-[-0.045em] lg:col-span-8"
          >
            From search to keys{" "}
            <br className="max-lg:hidden" />
            in four steps
          </h2>
          <p className="text-muted-foreground lg:col-span-3 lg:col-start-10 lg:pb-2">
            You only do step two once. After that, booking takes a few minutes.
          </p>
        </div>

        <ol data-steps-track className="grid gap-12 sm:grid-cols-2 lg:gap-8">
          {STEPS.map((step, index) => (
            <li key={step.title} data-step className="flex items-end gap-6 border-t border-sky-300/25 pt-6 lg:pr-16">
              <span
                data-step-number
                aria-hidden="true"
                className="w-[0.8em] shrink-0 text-[clamp(7rem,21vw,23rem)] leading-[0.8] font-semibold tracking-[-0.06em] bg-[url(/images/home/road-stars-1280.webp)] bg-cover bg-clip-text bg-[position:30%_50%] text-transparent"
              >
                {index + 1}
              </span>
              <div data-step-words className="flex max-w-sm flex-col gap-3 pb-3">
                <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  <span className="sr-only">Step {index + 1}: </span>
                  {step.title}
                </h3>
                <p className="text-pretty text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        {/* How far along the steps you are (sideways mode only). */}
        <div aria-hidden="true" className="hidden h-px w-full bg-border [[data-sideways]_&]:block">
          <div data-steps-progress className="h-px origin-left bg-sky-300" />
        </div>
      </section>
    </div>
  );
}
