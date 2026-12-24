// ---------------------------------------------------------------------
// The four steps from finding a car to driving it away. They really are
// a sequence, so they are numbered.
//
// Motion: a line runs through the four step markers and fills in as you
// scroll through the section (tied to the scroll position, so it moves
// at your pace); each step lights up as the line reaches it.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";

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
      whenMotionAllowed(() => {
        const steps = gsap.utils.toArray<HTMLElement>("[data-step]");

        // The line fills from the first marker to the last while the
        // section scrolls through the middle of the screen.
        gsap.fromTo(
          "[data-step-line]",
          { scaleX: 0, scaleY: 0 },
          {
            scaleX: 1,
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-step-list]", start: "top 70%", end: "bottom 55%", scrub: 0.6 },
          },
        );

        // Each step fades up and its marker lights when the line reaches it.
        steps.forEach((step) => {
          gsap.from(step, {
            opacity: 0.25,
            y: 20,
            duration: 0.6,
            scrollTrigger: { trigger: step, start: "top 72%", toggleActions: "play none none reverse" },
          });
          gsap.from(step.querySelector("[data-step-marker]"), {
            backgroundColor: "transparent",
            color: "var(--muted-foreground)",
            scale: 0.8,
            duration: 0.4,
            scrollTrigger: { trigger: step, start: "top 68%", toggleActions: "play none none reverse" },
          });
        });
      });
    },
    { scope },
  );

  return (
    <section ref={scope} aria-labelledby="steps-title" className="flex flex-col gap-10">
      <div className="flex max-w-2xl flex-col gap-3">
        <h2 id="steps-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          From search to keys in four steps
        </h2>
        <p className="text-muted-foreground">You only do step two once. After that, booking takes a few minutes.</p>
      </div>

      <div data-step-list className="relative">
        {/* The track and the filling line: down the left side on phones,
            across the top on wide screens. Decoration only. */}
        <div
          aria-hidden="true"
          className="absolute top-5 bottom-5 left-5 w-px bg-border lg:right-[12.5%] lg:bottom-auto lg:h-px lg:w-auto"
        >
          <span
            data-step-line
            className="block size-full origin-top bg-gradient-to-b from-sky-300 to-primary lg:origin-left lg:bg-gradient-to-r"
          />
        </div>
        <ol className="relative grid gap-8 lg:grid-cols-4 lg:gap-6">
        {STEPS.map((step, index) => (
          <li key={step.title} data-step className="relative flex gap-5 lg:flex-col">
            <span
              data-step-marker
              className="flex size-10 shrink-0 items-center justify-center rounded-full border border-sky-300/50 bg-primary font-semibold text-primary-foreground tabular-nums"
            >
              {index + 1}
            </span>
            <span className="flex flex-col gap-2 pt-1.5 lg:pt-0">
              <span className="text-lg font-semibold">{step.title}</span>
              <span className="text-sm text-muted-foreground">{step.text}</span>
            </span>
          </li>
        ))}
        </ol>
      </div>
    </section>
  );
}
