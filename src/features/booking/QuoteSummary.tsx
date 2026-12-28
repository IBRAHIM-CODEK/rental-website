// ---------------------------------------------------------------------
// The price of a rental, line by line: days × daily rate, the one-way
// fee, the total and the tax in it. Also lists anything that stops the
// booking (car taken, branch closed at that time).
// ---------------------------------------------------------------------
import { CircleAlertIcon } from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { Quote } from "@/types/site";
import { chargesTax, getRegion } from "@/lib/region";

interface QuoteSummaryProps {
  quote: Quote;
}

export function QuoteSummary({ quote }: QuoteSummaryProps) {
  let dayWord = "days";
  if (quote.rental_days === 1) {
    dayWord = "day";
  }

  return (
    <div className="flex flex-col gap-3">
      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">
            {quote.rental_days} {dayWord} × {formatMoney(quote.daily_rate)}
          </dt>
          <dd>{formatMoney(quote.rental_total)}</dd>
        </div>
        {quote.pricing_note !== null && quote.daily_rate !== quote.base_daily_rate && (
          <div className="flex justify-between gap-4 text-xs text-muted-foreground">
            <dt>Usual rate</dt>
            <dd>
              {formatMoney(quote.base_daily_rate)} a day · {quote.pricing_note}
            </dd>
          </div>
        )}
        {quote.one_way_fee > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Return to another branch</dt>
            <dd>{formatMoney(quote.one_way_fee)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4 border-t pt-2 text-base font-semibold">
          <dt>Total</dt>
          <dd>{formatMoney(quote.total)}</dd>
        </div>
        {chargesTax() && (
          <div className="flex justify-between gap-4 text-xs text-muted-foreground">
            <dt>Includes {getRegion().tax_name} of</dt>
            <dd>{formatMoney(quote.tax_included)}</dd>
          </div>
        )}
      </dl>

      {quote.problems.length > 0 && (
        <ul
          className="flex flex-col gap-1.5 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
          role="alert"
        >
          {quote.problems.map((problem) => (
            <li key={problem} className="flex gap-2">
              <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {problem}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
