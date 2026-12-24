// Placeholder: this page is built in its own feature branch.
import { createFileRoute } from "@tanstack/react-router";

export type HelpTab = "questions" | "complaints";

export interface HelpSearch {
  tab?: HelpTab;
  // Ask about this car / complain about this booking.
  car?: string;
  booking?: string;
}

export const Route = createFileRoute("/account/help")({
  component: Placeholder,
  validateSearch: (search: Record<string, unknown>): HelpSearch => {
    const result: HelpSearch = {};
    if (search.tab === "questions" || search.tab === "complaints") {
      result.tab = search.tab;
    }
    if (typeof search.car === "string") {
      result.car = search.car;
    }
    if (typeof search.booking === "string") {
      result.booking = search.booking;
    }
    return result;
  },
});

function Placeholder() {
  return <h1 className="text-2xl font-semibold">Help</h1>;
}
