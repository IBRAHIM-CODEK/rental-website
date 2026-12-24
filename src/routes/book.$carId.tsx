// Placeholder: this page is built in its own feature branch.
import { createFileRoute } from "@tanstack/react-router";

export interface BookSearch {
  pickup?: string;
  return?: string;
  returnBranch?: string;
}

export const Route = createFileRoute("/book/$carId")({
  component: Placeholder,
  validateSearch: (search: Record<string, unknown>): BookSearch => {
    const result: BookSearch = {};
    if (typeof search.pickup === "string") {
      result.pickup = search.pickup;
    }
    if (typeof search.return === "string") {
      result.return = search.return;
    }
    if (typeof search.returnBranch === "string") {
      result.returnBranch = search.returnBranch;
    }
    return result;
  },
});

function Placeholder() {
  return <h1 className="text-2xl font-semibold">Book</h1>;
}
