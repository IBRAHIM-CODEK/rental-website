// ---------------------------------------------------------------------
// The rental terms: the agreement customers sign when they book, and
// the fees in it (from the admin panel's rental settings).
// ---------------------------------------------------------------------
import { createFileRoute } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { usePageEntrance } from "@/lib/usePageEntrance";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { PageTitle } from "@/components/shared/PageTitle";
import { useRentalTerms } from "@/features/cars/useCatalog";
import { formatMoney } from "@/lib/format";
import type { RentalTerms } from "@/types/site";
import { distanceUnitName, formatDistance, getRegion } from "@/lib/region";

export const Route = createFileRoute("/terms")({
  head: () => pageTitle("Rental terms"),
  component: TermsPage,
});

function TermsPage() {
  const { terms, status, reload } = useRentalTerms();
  // The fees and the agreement rise in once they have loaded.
  const scope = usePageEntrance<HTMLDivElement>("[data-terms-part]", terms !== null);

  return (
    <div ref={scope} className="flex flex-col gap-12">
      <PageTitle title="Rental terms" description="What you agree to when you book a Flux car." />
      <TermsContent terms={terms} status={status} onRetry={reload} />
    </div>
  );
}

interface TermsContentProps {
  terms: RentalTerms | null;
  status: string;
  onRetry: () => void;
}

// How far the price covers. 0 = as far as you like.
function distanceFees(terms: RentalTerms): { label: string; value: string }[] {
  if (terms.daily_km_allowance === 0) {
    return [{ label: "Distance included", value: "Unlimited" }];
  }
  return [
    { label: "Distance included", value: `${formatDistance(terms.daily_km_allowance)} a day` },
    { label: `Each extra ${distanceUnitName()}`, value: formatMoney(terms.extra_km_fee) },
  ];
}

function TermsContent({ terms, status, onRetry }: TermsContentProps) {
  if (status === "failed") {
    return <ErrorPanel message="We couldn't load the rental terms." onRetry={onRetry} />;
  }
  if (terms === null) {
    return <Skeleton className="h-96 rounded-2xl" />;
  }

  const fees = [
    { label: "Youngest driver", value: `${terms.minimum_driver_age} years` },
    ...distanceFees(terms),
    { label: "Late return", value: `${terms.late_grace_minutes} minutes free, then charged` },
    { label: "Cleaning (if needed)", value: formatMoney(terms.cleaning_fee) },
    {
      label: "Refuelling",
      value: `${formatMoney(terms.refuel_fee_per_percent)} per 1% of the tank`,
    },
  ];

  return (
    <div className="flex flex-col gap-16">
      <section data-terms-part aria-labelledby="fees-title" className="flex flex-col gap-8">
        <div className="flex flex-col gap-1">
          <h2 id="fees-title" className="text-3xl font-semibold tracking-[-0.035em]">
            Fees and limits
          </h2>
          {terms.tax_rate > 0 && (
            <p className="text-foreground/75">
              Prices include {getRegion().tax_name} ({terms.tax_rate}%).
            </p>
          )}
        </div>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {fees.map((fee) => (
            <div key={fee.label} className="flex flex-col gap-1">
              <dt className="text-foreground/65">{fee.label}</dt>
              <dd className="text-2xl leading-tight font-semibold tracking-tight text-balance">
                {fee.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div data-terms-part className="grid gap-12 lg:grid-cols-12">
        <section aria-labelledby="agreement-title" className="flex flex-col gap-6 lg:col-span-8">
          <div className="flex flex-col gap-1">
            <h2 id="agreement-title" className="text-3xl font-semibold tracking-[-0.035em]">
              Rental agreement
            </h2>
            <p className="text-foreground/75">Version {terms.agreement_version}</p>
          </div>
          <div className="max-w-[68ch] leading-relaxed whitespace-pre-line text-foreground/85">
            {terms.agreement_text}
          </div>
        </section>
        <aside className="flex flex-col gap-1 self-start text-foreground/75 lg:sticky lg:top-28 lg:col-span-3 lg:col-start-10">
          <h2 className="mb-1 text-lg font-semibold text-foreground">{terms.business_name}</h2>
          {terms.business_tax_number !== null && (
            <p>
              {getRegion().tax_number_label} {terms.business_tax_number}
            </p>
          )}
          {terms.business_address !== null && <p>{terms.business_address}</p>}
          {terms.business_phone !== null && <p>{terms.business_phone}</p>}
          {terms.business_email !== null && <p className="break-words">{terms.business_email}</p>}
        </aside>
      </div>
    </div>
  );
}
