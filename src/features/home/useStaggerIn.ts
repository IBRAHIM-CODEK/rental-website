// ---------------------------------------------------------------------
// Items rise into place one after another, once, when their group
// scrolls into view. Used for the home page's car cards.
//
//   const scope = useStaggerIn<HTMLDivElement>("[data-car]", cars.length > 0);
//   <div ref={scope}>…<div data-car>…</div>…</div>
// ---------------------------------------------------------------------
import { useRef } from "react";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";

export function useStaggerIn<T extends HTMLElement>(itemSelector: string, ready: boolean) {
  const scope = useRef<T>(null);

  useGSAP(
    () => {
      if (!ready) {
        return;
      }
      whenMotionAllowed(() => {
        gsap.from(itemSelector, {
          opacity: 0,
          y: 48,
          duration: 0.9,
          stagger: 0.08,
          ease: "expo.out",
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: scope.current, start: "top 82%", once: true },
        });
      });
    },
    { scope, dependencies: [ready] },
  );

  return scope;
}
