// ---------------------------------------------------------------------
// Loads the business's country, currency and time zone (lib/region.ts)
// before the first page shows, because every price and time needs them.
// It is one small request, once per visit.
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { setRegion } from "@/lib/region";
import { fetchRegion } from "@/services/catalogService";

type GateStatus = "loading" | "ready" | "failed";

export function RegionGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<GateStatus>("loading");
  // Goes up by one for every "Try again".
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchRegion()
      .then((region) => {
        if (!cancelled) {
          setRegion(region);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("failed");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function tryAgain() {
    setStatus("loading");
    setAttempt((count) => count + 1);
  }

  if (status === "failed") {
    return (
      <main className="mx-auto flex min-h-svh w-full max-w-xl flex-col justify-center px-4">
        <ErrorPanel
          message="We couldn't reach Flux. Check your connection and try again."
          onRetry={tryAgain}
        />
      </main>
    );
  }
  if (status === "loading") {
    return null;
  }
  return children;
}
