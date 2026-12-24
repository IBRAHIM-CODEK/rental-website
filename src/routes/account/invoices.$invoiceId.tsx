// Placeholder: this page is built in its own feature branch.
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/account/invoices/$invoiceId")({
  component: Placeholder,
});

function Placeholder() {
  return <h1 className="text-2xl font-semibold">Invoice</h1>;
}
