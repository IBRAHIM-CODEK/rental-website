// ---------------------------------------------------------------------
// True while the window matches a CSS media query, and again whenever
// that changes. For parts that are built differently on phones (a sheet
// instead of a pop-up); plain looks belong in CSS.
//
//   const wide = useMediaQuery("(min-width: 48rem)");
// ---------------------------------------------------------------------
import { useCallback, useSyncExternalStore } from "react";

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
