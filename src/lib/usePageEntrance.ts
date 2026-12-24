// ---------------------------------------------------------------------
// The one small entrance used on pages people mostly read (branches,
// terms, a car's page, the car list, the sign-in card): the chosen
// parts rise a little and fade in once, quickly, when the page opens.
// No scroll effects, nothing that repeats, and it is over in well under
// a second, so it never stands between someone and a button.
//
// Usage:
//   const scope = usePageEntrance<HTMLDivElement>(":scope > *");
//   <div ref={scope}>…the parts…</div>
//
// `parts` is a CSS selector inside the scope, e.g. ":scope > *" (the
// direct children) or "[data-slot=card]" (every card).
// `ready` (default true) waits for data: pass false while the page is
// still loading, so the entrance plays once the real content is there.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { gsap, useGSAP, whenMotionAllowed } from "./motion";

export function usePageEntrance<T extends HTMLElement>(parts: string, ready = true) {
  const scope = useRef<T>(null);

  useGSAP(
    () => {
      if (!ready) {
        return;
      }
      whenMotionAllowed(() => {
        const elements = gsap.utils.toArray<HTMLElement>(parts);
        if (elements.length === 0) {
          return;
        }
        gsap.from(elements, {
          opacity: 0,
          y: 16,
          duration: 0.5,
          // However many parts there are, the last one starts within
          // 0.3 seconds.
          stagger: { amount: Math.min(0.3, elements.length * 0.06) },
          clearProps: "opacity,transform",
        });
      });
    },
    { scope, dependencies: [ready] },
  );

  return scope;
}
