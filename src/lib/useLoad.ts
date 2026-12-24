// ---------------------------------------------------------------------
// Loads something when a component appears, and remembers whether it
// worked, so a page can tell "nothing there" apart from "didn't load":
//
//   const { data, error, reload } = useLoad(fetchMyBookings);
//   data   null while loading (or when it failed), then the answer
//   error  "" or a message ready to show (e.g. in <ErrorPanel>)
//   reload loads it again (a Try again button, or after a change)
//
// "load" must stay the same function between renders: pass a service
// function itself, or wrap it in useCallback.
// ---------------------------------------------------------------------
import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "@/lib/siteErrors";

export function useLoad<ResultType>(load: () => Promise<ResultType>) {
  const [data, setData] = useState<ResultType | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    load().then(
      (result) => {
        if (!cancelled) {
          setData(result);
          setError("");
        }
      },
      (loadError: unknown) => {
        if (!cancelled) {
          setError(getErrorMessage(loadError));
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  return { data, error, reload };
}
