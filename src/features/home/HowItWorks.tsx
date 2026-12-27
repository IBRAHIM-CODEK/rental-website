// ---------------------------------------------------------------------
// The four steps from finding a car to driving it away. They really are
// a sequence, so they are an ordered list with the step number set
// small at the start of each step.
//
// Layout: the heading, then the four steps side by side on wide
// screens (two by two on tablets, stacked on phones). A line over each
// step joins them into one road.
//
// Motion: the first time the steps scroll into view, the line draws
// from left to right and the steps fade in one after another (the
// site's quiet reveal). Nothing is pinned, so scrolling stays normal.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { gsap, reveal, useGSAP, whenMotionAllowed } from "@/lib/motion";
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
        const trigger = { trigger: "[data-steps-track]", start: "top 85%", once: true };
        gsap.from("[data-steps-road]", { scaleX: 0, transformOrigin: "left center", duration: 0.9, scrollTrigger: trigger });
        reveal("[data-step]", { trigger: "[data-steps-track]" });
      });
    },
    { scope },
  );

  return (
    <section ref={scope} aria-labelledby="steps-title" className="flex flex-col gap-12">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <h2
          id="steps-title"
          className="text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.9] font-semibold tracking-[-0.045em] text-balance lg:col-span-9"
        >
          From search to keys in four steps
        </h2>
        <p className="text-muted-foreground lg:col-span-3 lg:pb-2">
          You only do step two once. After that, booking takes a few minutes.
        </p>
      </div>

      <div className="relative">
        {/* The road joining the steps (wide screens). */}
        <span
          data-steps-road
          aria-hidden="true"
          className="absolute inset-x-0 top-0 hidden h-px bg-sky-300/40 lg:block"
        />
        <ol data-steps-track className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {STEPS.map((step, index) => (
            <li key={step.title} data-step className="flex flex-col gap-3 border-t border-sky-300/25 pt-6 lg:border-transparent">
              <span aria-hidden="true" className="text-sm font-medium text-sky-300 tabular-nums">
                {index + 1}
              </span>
              <h3 className="text-2xl font-semibold tracking-tight text-balance">
                <span className="sr-only">Step {index + 1}: </span>
                {step.title}
              </h3>
              <p className="max-w-xs text-pretty text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
