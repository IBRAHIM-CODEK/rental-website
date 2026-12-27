// ---------------------------------------------------------------------
// The rental terms: the agreement customers sign when they book, and
// the fees in it (from the admin panel's rental settings).
// ---------------------------------------------------------------------
import { createFileRoute } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { usePageEntrance } from "@/lib/usePageEntrance";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { PageTitle } from "@/components/shared/PageTitle";
import { useRentalTerms } from "@/features/cars/useCatalog";
import { formatMoney } from "@/lib/format";
import type { RentalTerms } from "@/types/site";

export const Route = createFileRoute("/terms")({
  head: () => pageTitle("Rental terms"),
  component: TermsPage,
});

function TermsPage() {
  const { terms, status, reload } = useRentalTerms();
  // The agreement and the fee cards rise in once they have loaded.
  const scope = usePageEntrance<HTMLDivElement>("[data-slot=card]", terms !== null);

  return (
    <div ref={scope} className="flex flex-col gap-8">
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

function TermsContent({ terms, status, onRetry }: TermsContentProps) {
  if (status === "failed") {
    return <ErrorPanel message="We couldn't load the rental terms." onRetry={onRetry} />;
  }
  if (terms === null) {
    return <Skeleton className="h-96 rounded-2xl" />;
  }

  const fees = [
    { label: "Youngest driver", value: `${terms.minimum_driver_age} years` },
    { label: "Kilometres included", value: `${terms.daily_km_allowance} km a day` },
    { label: "Each extra kilometre", value: formatMoney(terms.extra_km_fee) },
    { label: "Late return", value: `${terms.late_grace_minutes} minutes free, then charged` },
    { label: "Cleaning (if needed)", value: formatMoney(terms.cleaning_fee) },
    { label: "Refuelling", value: `${formatMoney(terms.refuel_fee_per_percent)} per 1% of the tank` },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <Card>
        <CardHeader>
          <CardTitle>Rental agreement</CardTitle>
          <CardDescription>Version {terms.agreement_version}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
            {terms.agreement_text}
          </div>
        </CardContent>
      </Card>
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Fees and limits</CardTitle>
            <CardDescription>Prices include GST ({terms.gst_rate}%).</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="flex flex-col gap-3 text-sm">
              {fees.map((fee) => (
                <div key={fee.label} className="flex flex-col">
                  <dt className="text-muted-foreground">{fee.label}</dt>
                  <dd>{fee.value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{terms.business_name}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground">
            {terms.business_abn !== null && <p>ABN {terms.business_abn}</p>}
            {terms.business_address !== null && <p>{terms.business_address}</p>}
            {terms.business_phone !== null && <p>{terms.business_phone}</p>}
            {terms.business_email !== null && <p>{terms.business_email}</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
