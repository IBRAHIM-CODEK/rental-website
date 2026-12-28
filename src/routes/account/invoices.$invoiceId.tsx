// ---------------------------------------------------------------------
// A tax invoice, laid out to print (or "Save as PDF") on white paper.
// The branch issues invoices in the admin panel; they never change. A
// wrong one is marked void and a new one issued.
// ---------------------------------------------------------------------
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { ArrowLeftIcon, PrinterIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { fetchMyInvoice } from "@/services/bookingsService";

export const Route = createFileRoute("/account/invoices/$invoiceId")({
  loader: async ({ params }) => {
    const invoice = await fetchMyInvoice(params.invoiceId);
    if (invoice === null) {
      throw notFound();
    }
    return invoice;
  },
  head: ({ loaderData }) =>
    pageTitle(loaderData ? `Invoice ${loaderData.invoice_number}` : "Invoice"),
  component: InvoicePage,
  pendingComponent: () => <Skeleton className="h-[40rem] rounded-2xl" />,
  notFoundComponent: () => <p className="py-20 text-center">Invoice not found.</p>,
});

function InvoicePage() {
  const invoice = Route.useLoaderData();
  const balance = invoice.total - invoice.amount_paid;
  // A business that charges no tax issues plain invoices.
  const taxed = invoice.tax_rate > 0;

  return (
    <>
      <div className="flex flex-wrap justify-between gap-2" data-print-hide>
        <Button
          variant="ghost"
          size="sm"
          render={
            <Link to="/account/bookings/$bookingId" params={{ bookingId: invoice.booking_id }} />
          }
          nativeButton={false}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Booking {invoice.booking_number}
        </Button>
        <Button onClick={() => window.print()}>
          <PrinterIcon data-icon="inline-start" />
          Print or save as PDF
        </Button>
      </div>

      {/* The paper: always white with black text, on screen and printed. */}
      <article className="mx-auto w-full max-w-3xl rounded-2xl bg-white p-8 text-sm text-zinc-900 shadow-xl sm:p-12 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-zinc-200 pb-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <img src="/favicon.png" alt="" className="size-8 rounded-md bg-zinc-900 p-1" />
              <span className="text-lg font-semibold">{invoice.business_name}</span>
            </div>
            {invoice.business_tax_number !== null && (
              <p className="text-zinc-600">
                {invoice.tax_number_label} {invoice.business_tax_number}
              </p>
            )}
            {invoice.business_address !== null && (
              <p className="text-zinc-600">{invoice.business_address}</p>
            )}
          </div>
          <div className="flex flex-col gap-1 text-right">
            <h1 className="text-2xl font-semibold tracking-tight">
              {taxed ? "Tax invoice" : "Invoice"}
            </h1>
            <p>{invoice.invoice_number}</p>
            <p className="text-zinc-600">Issued {formatDate(invoice.issued_at)}</p>
            <p className="text-zinc-600">Booking {invoice.booking_number}</p>
          </div>
        </header>

        {invoice.status === "void" && (
          <p className="mt-6 rounded-lg border border-red-300 bg-red-50 p-3 font-medium text-red-700">
            VOID{invoice.voided_at !== null && <> since {formatDateTime(invoice.voided_at)}</>}
            {invoice.void_reason !== null && <>: {invoice.void_reason}</>}. This invoice no longer
            applies.
          </p>
        )}

        <section className="mt-6">
          <h2 className="font-semibold">Billed to</h2>
          <p className="font-medium">{invoice.customer_name}</p>
          <p className="text-zinc-600">{invoice.customer_email}</p>
        </section>

        <table className="mt-8 w-full border-collapse">
          <thead>
            <tr className="border-b border-zinc-300 text-left text-xs text-zinc-500">
              <th className="py-2 font-medium">Description</th>
              <th className="py-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((line, index) => (
              <tr key={`${line.description}-${index}`} className="border-b border-zinc-100">
                <td className="py-2 pr-4">{line.description}</td>
                <td className="py-2 text-right">
                  {formatMoney(line.amount, invoice.currency_code)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="mt-6 ml-auto flex w-full max-w-xs flex-col gap-1.5">
          <div className="flex justify-between font-semibold">
            <dt>Total{taxed && ` (${invoice.tax_name} included)`}</dt>
            <dd>{formatMoney(invoice.total, invoice.currency_code)}</dd>
          </div>
          {taxed && (
            <div className="flex justify-between text-zinc-600">
              <dt>
                {invoice.tax_name} ({invoice.tax_rate}%)
              </dt>
              <dd>{formatMoney(invoice.tax_amount, invoice.currency_code)}</dd>
            </div>
          )}
          <div className="flex justify-between text-zinc-600">
            <dt>Paid</dt>
            <dd>{formatMoney(invoice.amount_paid, invoice.currency_code)}</dd>
          </div>
          <div className="flex justify-between border-t border-zinc-300 pt-1.5 font-semibold">
            <dt>Balance</dt>
            <dd>{formatMoney(Math.max(balance, 0), invoice.currency_code)}</dd>
          </div>
        </dl>

        <p className="mt-10 text-xs text-zinc-500">
          Thank you for renting with {invoice.business_name}.
        </p>
      </article>
    </>
  );
}
