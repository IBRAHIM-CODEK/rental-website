// ---------------------------------------------------------------------
// Lets several parts of a page share one request instead of each
// asking the database the same question at the same moment (for
// example the header's bell and the Messages page both want the
// inbox when the page opens).
//
//   sharedRequest("site_branches", 0, () => fetch...)
//
// While a request with the same key is still running, callers get that
// same request. keepForMs > 0 also reuses a finished answer for that
// long (good for data that hardly changes from one page to the next).
// A failed request is forgotten straight away, so the next call tries
// again.
// ---------------------------------------------------------------------
interface Entry {
  promise: Promise<unknown>;
  // When the answer arrived (0 while still running).
  doneAt: number;
}

const entries = new Map<string, Entry>();

export function sharedRequest<ResultType>(
  key: string,
  keepForMs: number,
  run: () => Promise<ResultType>,
): Promise<ResultType> {
  const existing = entries.get(key);
  if (existing !== undefined) {
    const stillRunning = existing.doneAt === 0;
    const stillFresh = Date.now() - existing.doneAt < keepForMs;
    if (stillRunning || stillFresh) {
      return existing.promise as Promise<ResultType>;
    }
  }

  const entry: Entry = { promise: Promise.resolve(), doneAt: 0 };
  entry.promise = run().then(
    (result) => {
      entry.doneAt = Date.now();
      if (keepForMs === 0 && entries.get(key) === entry) {
        entries.delete(key);
      }
      return result;
    },
    (error: unknown) => {
      if (entries.get(key) === entry) {
        entries.delete(key);
      }
      throw error;
    },
  );
  entries.set(key, entry);
  return entry.promise as Promise<ResultType>;
}

// Forget a saved answer (after a change that makes it out of date).
export function forgetSharedRequest(key: string) {
  entries.delete(key);
}
