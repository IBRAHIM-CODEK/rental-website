// ---------------------------------------------------------------------
// Who Flux is and how to reach us, from the admin panel's settings
// (the same details as on tax invoices). Shown on every legal page.
// While they load, a short line stands in; if they can't load, the
// page still says to use the Help page.
// ---------------------------------------------------------------------
import { useRentalTerms } from "@/features/cars/useCatalog";

export function BusinessDetails() {
  const { terms, status } = useRentalTerms();

  if (terms === null && status === "failed") {
    return (
      <p className="text-muted-foreground">
        Our contact details didn't load. Signed-in customers can reach us from the Help page.
      </p>
    );
  }
  if (terms === null) {
    return <p className="text-muted-foreground">Loading our contact details…</p>;
  }

  return (
    <address className="flex flex-col gap-1 not-italic">
      <span className="font-semibold">{terms.business_name}</span>
      {terms.business_abn !== null && <span>ABN {formatAbn(terms.business_abn)}</span>}
      {terms.business_address !== null && <span>{terms.business_address}</span>}
      {terms.business_phone !== null && (
        <a href={`tel:${terms.business_phone.replace(/\s/g, "")}`} className="underline underline-offset-4">
          {terms.business_phone}
        </a>
      )}
      {terms.business_email !== null && (
        <a href={`mailto:${terms.business_email}`} className="underline underline-offset-4">
          {terms.business_email}
        </a>
      )}
    </address>
  );
}

// The business email, for "write to us at ..." in the text. Falls back
// to a plain phrase while it loads.
export function BusinessEmail() {
  const { terms } = useRentalTerms();
  if (terms === null || terms.business_email === null) {
    return <>the email address below</>;
  }
  return (
    <a href={`mailto:${terms.business_email}`} className="underline underline-offset-4">
      {terms.business_email}
    </a>
  );
}

// The business name in the text ("Flux Car Rental"), or "Flux".
export function BusinessName() {
  const { terms } = useRentalTerms();
  if (terms === null) {
    return <>Flux</>;
  }
  return <>{terms.business_name}</>;
}

// "51824753556" -> "51 824 753 556", the usual way an ABN is written.
function formatAbn(abn: string): string {
  const digits = abn.replace(/\D/g, "");
  if (digits.length !== 11) {
    return abn;
  }
  return `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
}
