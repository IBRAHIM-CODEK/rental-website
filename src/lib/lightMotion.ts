// ---------------------------------------------------------------------
// Small animations for the parts of the site every page loads (the
// header, the footer, the page change). They use the browser's own
// animation support instead of GSAP, so the first page a customer opens
// doesn't have to download the animation library first. GSAP (motion.ts)
// is only loaded by the pages that use it.
//
// Same rules as motion.ts: nothing moves for people who turned on
// "Reduce motion", and nothing waits for an animation.
// ---------------------------------------------------------------------

// True when the device allows motion. Asked each time, so changing the
// setting takes effect on the next animation.
export function motionAllowed() {
  return window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
}

// True for a mouse (or trackpad) on a device that allows motion.
export function mouseMotionAllowed() {
  return motionAllowed() && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

// The site's usual curve (the same feel as GSAP's "power3.out").
export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
