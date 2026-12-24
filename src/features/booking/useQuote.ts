// ---------------------------------------------------------------------
// Gets the price for a car and times, again each time they change
// (waiting a moment, so typing a time doesn't send a request per key).
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import { fetchQuote } from "@/services/catalogService";
import type { QuoteRequest } from "@/services/catalogService";
import { getErrorMessage } from "@/lib/siteErrors";
import type { Quote } from "@/types/site";

interface QuoteState {
  quote: Quote | null;
  loading: boolean;
  error: string;
}

// The answer we got, and which request it was for.
interface Answer {
  forRequest: string;
  quote: Quote | null;
  error: string;
}

export function useQuote(request: QuoteRequest): QuoteState {
  const { carId, pickupBranchId, returnBranchId, pickupAt, returnAt } = request;
  const [answer, setAnswer] = useState<Answer>({ forRequest: "", quote: null, error: "" });

  // Problems we can see without asking the database.
  let inputProblem = "";
  if (carId === "" || pickupBranchId === "" || returnBranchId === "" || pickupAt === "" || returnAt === "") {
    inputProblem = "Pick a pickup and return time.";
  } else if (returnAt <= pickupAt) {
    inputProblem = "The return has to be after the pickup.";
  }

  // One text that changes whenever any part of the request changes.
  const requestKey = [carId, pickupBranchId, returnBranchId, pickupAt, returnAt].join("|");

  useEffect(() => {
    if (inputProblem !== "") {
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      fetchQuote({ carId, pickupBranchId, returnBranchId, pickupAt, returnAt })
        .then((quote) => {
          if (!cancelled) {
            setAnswer({ forRequest: requestKey, quote: quote, error: "" });
          }
        })
        .catch((error: unknown) => {
          if (!cancelled) {
            setAnswer({ forRequest: requestKey, quote: null, error: getErrorMessage(error) });
          }
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [inputProblem, requestKey, carId, pickupBranchId, returnBranchId, pickupAt, returnAt]);

  if (inputProblem !== "") {
    return { quote: null, loading: false, error: inputProblem };
  }
  if (answer.forRequest !== requestKey) {
    // Still waiting for the answer to this request.
    return { quote: null, loading: true, error: "" };
  }
  return { quote: answer.quote, loading: false, error: answer.error };
}
