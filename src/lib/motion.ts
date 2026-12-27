// ---------------------------------------------------------------------
// Animation setup (GSAP), shared by every page that moves.
//
// The rules every animation on the website follows:
//   * It only runs when the customer's device allows motion. People who
//     turned on "Reduce motion" (Windows: Settings > Accessibility >
//     Visual effects; Mac and phones have the same switch) get the
//     finished page straight away, with nothing hidden.
//   * Nothing waits for an animation: links, buttons and forms work the
//     moment the page shows.
//   * Only transform and opacity (and clip-path for a few reveals) are
//     animated, so the browser can do it smoothly.
//
// How to animate a component:
//
//   const scope = useRef<HTMLDivElement>(null);
//   useGSAP(() => {
//     whenMotionAllowed(() => {
//       gsap.from(".card", { opacity: 0, y: 24, stagger: 0.06 });
//     });
//   }, { scope });
//
// useGSAP (from @gsap/react) runs before the page is painted, so the
// starting position is set before anyone sees it, and it undoes every
// animation when the component goes away.
// ---------------------------------------------------------------------
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// One curve for the whole site, so everything feels related: a fast
// start that settles softly (close to the CSS cubic-bezier(0.22, 1,
// 0.36, 1) that lightMotion.ts uses). Never a bounce.
gsap.defaults({ ease: "power4.out", duration: 0.7 });

// The quiet reveal every section uses when it scrolls into view: the
// parts fade in and rise a little (16px for words, 14px for pictures),
// once, about 75ms apart, and everything that arrives together is in
// within a quarter of a second. Calm on purpose, so the big moments on
// the home page (the headlights and the road) are the ones people notice.
//
//   reveal("[data-card]", { trigger: section });
export function reveal(
  targets: gsap.TweenTarget,
  {
    trigger,
    y = 16,
    start = "top 85%",
  }: { trigger: Element | string | null; y?: number; start?: string },
) {
  const parts = gsap.utils.toArray<HTMLElement>(targets);
  if (parts.length === 0) {
    return;
  }
  gsap.from(parts, {
    opacity: 0,
    y: y,
    duration: 0.7,
    stagger: { each: 0.075, amount: Math.min(0.24, (parts.length - 1) * 0.075) },
    clearProps: "opacity,transform",
    scrollTrigger: { trigger: trigger ?? parts[0], start: start, once: true },
  });
}

// The site's signature move: a picture is uncovered by a slanted edge that
// sweeps across it, like headlights passing. The edge leans the way the
// strokes of the Flux logo do. SLANT is how far it leans (in % of the
// picture's width).
const SLANT = 22;

function slantedEdge(position: number) {
  return `polygon(-${SLANT}% 0%, ${position + SLANT}% 0%, ${position}% 100%, -${SLANT}% 100%)`;
}
export const SWEEP_CLOSED = slantedEdge(-SLANT);
export const SWEEP_OPEN = slantedEdge(100);

// Uncovers pictures with the slanted sweep, once, when they scroll into
// view. The photos inside start downloading a screen earlier (a covered
// photo would otherwise wait for the browser's lazy loading).
//
//   sweepIn("[data-card-photo]", { trigger: section });
export function sweepIn(
  targets: gsap.TweenTarget,
  {
    trigger,
    start = "top 85%",
    delay = 0,
  }: { trigger: Element | string | null; start?: string; delay?: number },
) {
  const pictures = gsap.utils.toArray<HTMLElement>(targets);
  if (pictures.length === 0) {
    return;
  }
  const watched = trigger ?? pictures[0];
  ScrollTrigger.create({
    trigger: watched,
    start: "top bottom+=100%",
    once: true,
    onEnter: () => {
      pictures.forEach((picture) => {
        picture.querySelectorAll("img").forEach((image) => {
          image.loading = "eager";
        });
      });
    },
  });
  gsap.fromTo(
    pictures,
    { clipPath: SWEEP_CLOSED },
    {
      clipPath: SWEEP_OPEN,
      duration: 1,
      ease: "power3.inOut",
      delay,
      stagger: { each: 0.09, amount: Math.min(0.36, (pictures.length - 1) * 0.09) },
      clearProps: "clipPath",
      scrollTrigger: { trigger: watched, start, once: true },
    },
  );
}

// The media query for "this person is fine with motion".
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

// Runs `setup` only when motion is allowed. If the setting changes while
// the page is open, GSAP undoes the animations (everything jumps to its
// finished place) or sets them up again.
// Call it inside useGSAP so it is cleaned up with the component.
export function whenMotionAllowed(setup: () => void | (() => void)) {
  const media = gsap.matchMedia();
  media.add(MOTION_OK, setup);
  return media;
}

// For mouse effects (tilt, magnetic buttons): only with a real mouse,
// never on touch screens, and only when motion is allowed.
const FINE_POINTER_MOTION_OK = `${MOTION_OK} and (hover: hover) and (pointer: fine)`;

export function whenMouseMotionAllowed(setup: () => void | (() => void)) {
  const media = gsap.matchMedia();
  media.add(FINE_POINTER_MOTION_OK, setup);
  return media;
}

// The big scroll set pieces (pinned sections, sweeping photos, sideways
// scrolling) need room, so they only run on wide screens. Phones and
// tablets get the plain layout of the same content.
const WIDE_MOTION_OK = `${MOTION_OK} and (min-width: 1024px)`;

// For components that pick between "wide set piece", "small screen
// motion" and "no motion". Use it with gsap.matchMedia().add(MOTION_SETS,
// (context) => { const { wide, narrow } = context.conditions!; ... }).
// When motion is off neither is true, so nothing is set up.
export const MOTION_SETS = {
  wide: WIDE_MOTION_OK,
  narrow: `${MOTION_OK} and (max-width: 1023.98px)`,
};

// After a section that waited for data adds a pinned set piece, the
// sections below it must measure their scroll positions again (a pin
// adds scroll length above them). Call this once the new triggers exist.
export function remeasureScroll() {
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
