// Placeholder: this page is built in its own feature branch.
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/welcome")({
  component: Placeholder,
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    if (typeof search.redirect === "string") {
      return { redirect: search.redirect };
    }
    return {};
  },
});

function Placeholder() {
  return <h1 className="text-2xl font-semibold">Welcome</h1>;
}
