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
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// Draggable + InertiaPlugin: things you can drag or swipe that keep
// gliding after you let go (the car-type ring).
gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin, useGSAP);

// One gentle curve for the whole site, so everything feels related.
gsap.defaults({ ease: "power3.out", duration: 0.8 });

// The media query for "this person is fine with motion".
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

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
export const FINE_POINTER_MOTION_OK = `${MOTION_OK} and (hover: hover) and (pointer: fine)`;

export function whenMouseMotionAllowed(setup: () => void | (() => void)) {
  const media = gsap.matchMedia();
  media.add(FINE_POINTER_MOTION_OK, setup);
  return media;
}

// The big scroll set pieces (pinned sections, the 3D ring, sideways
// scrolling) need room, so they only run on wide screens. Phones and
// tablets get the plain layout of the same content.
export const WIDE_MOTION_OK = `${MOTION_OK} and (min-width: 1024px)`;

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

export { Draggable, gsap, ScrollTrigger, SplitText, useGSAP };
