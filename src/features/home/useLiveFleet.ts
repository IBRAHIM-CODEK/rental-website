// ---------------------------------------------------------------------
// The "Live from our branches" numbers, read from the database now and
// again every minute while the page is on screen:
//   * cars free to pick up in the next hour (no booking in the way),
//   * how many branches are open right now, out of all open branches
//     (each branch's opening hours from the admin panel, in its own time zone),
//   * how many cities have a branch,
//   * the lowest daily rate among the cars free right now.
// If a check fails, the last numbers stay on screen.
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import { citiesOf } from "@/features/cars/cities";
import { isOpenNow } from "@/features/cars/branchHours";
import { fetchBranches, fetchCars } from "@/services/catalogService";
import { EMPTY_CAR_SEARCH } from "@/store/slices/carSearchSlice";

// How often the numbers are checked again.
const REFRESH_EVERY_MS = 60_000;
const ONE_HOUR_MS = 60 * 60 * 1000;

export interface LiveFleet {
  freeNow: number;
  openNow: number;
  branchCount: number;
  cityCount: number;
  lowestDailyRate: number | null;
  // When these numbers were read (ISO text).
  checkedAt: string;
}

// null until the first check has come back.
export function useLiveFleet(): LiveFleet | null {
  const [fleet, setFleet] = useState<LiveFleet | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      // A hidden tab doesn't need fresh numbers; it checks on return.
      if (document.visibilityState === "hidden") {
        return;
      }
      const now = new Date();
      try {
        const [freeCars, branches] = await Promise.all([
          fetchCars({
            ...EMPTY_CAR_SEARCH,
            pickupAt: now.toISOString(),
            returnAt: new Date(now.getTime() + ONE_HOUR_MS).toISOString(),
          }),
          fetchBranches(),
        ]);
        if (cancelled) {
          return;
        }
        let lowestDailyRate: number | null = null;
        if (freeCars.length > 0) {
          lowestDailyRate = Math.min(...freeCars.map((car) => car.daily_rate));
        }
        setFleet({
          freeNow: freeCars.length,
          openNow: branches.filter((branch) => isOpenNow(branch.hours, now)).length,
          branchCount: branches.length,
          cityCount: citiesOf(branches).length,
          lowestDailyRate,
          checkedAt: now.toISOString(),
        });
      } catch {
        // Keep showing the last numbers; the next check tries again.
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") {
        void check();
      }
    }

    void check();
    const timer = window.setInterval(() => void check(), REFRESH_EVERY_MS);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return fleet;
}
