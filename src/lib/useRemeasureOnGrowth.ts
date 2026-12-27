// ---------------------------------------------------------------------
// Keeps scroll animations in the right place on a page whose sections
// appear as their data arrives: when the page gets taller or shorter,
// everything below has moved, so ScrollTrigger measures again (a moment
// after the last change, once).
// ---------------------------------------------------------------------
import { useEffect } from "react";
import { ScrollTrigger } from "./motion";

const SETTLE_MS = 150;

export function useRemeasureOnGrowth() {
  useEffect(() => {
    let timer = 0;
    let measuredHeight = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (document.body.offsetHeight === measuredHeight) {
          return;
        }
        ScrollTrigger.refresh();
        // Pinned sections change the height themselves; don't answer that.
        measuredHeight = document.body.offsetHeight;
      }, SETTLE_MS);
    });
    observer.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);
}
