// ---------------------------------------------------------------------
// The laws and regulators the legal pages name. They differ per country,
// so staff set them on the admin panel's Pricing page. One that isn't
// set (or hasn't loaded) is described in plain words instead.
// ---------------------------------------------------------------------
import { useRentalTerms } from "@/features/cars/useCatalog";

// "the Australian Consumer Law", or "consumer law".
export function ConsumerLaw() {
  const { terms } = useRentalTerms();
  if (terms === null || terms.consumer_law_name === null) {
    return <>consumer law</>;
  }
  return <>the {terms.consumer_law_name}</>;
}

// "the Privacy Act 1988", or "the privacy laws that apply to us".
export function PrivacyLaw() {
  const { terms } = useRentalTerms();
  if (terms === null || terms.privacy_law_name === null) {
    return <>the privacy laws that apply to us</>;
  }
  return <>the {terms.privacy_law_name}</>;
}

// The regulator's name, linked to its website when there is one.
function Regulator({ name, url }: { name: string; url: string | null }) {
  if (url === null) {
    return <>{name}</>;
  }
  return (
    <a href={url} rel="noreferrer">
      {name}
    </a>
  );
}

export function PrivacyRegulator() {
  const { terms } = useRentalTerms();
  if (terms === null || terms.privacy_regulator_name === null) {
    return <>your country's privacy or data protection authority</>;
  }
  return <Regulator name={terms.privacy_regulator_name} url={terms.privacy_regulator_url} />;
}

export function ConsumerRegulator() {
  const { terms } = useRentalTerms();
  if (terms === null || terms.consumer_regulator_name === null) {
    return <>your local consumer protection office</>;
  }
  return <Regulator name={terms.consumer_regulator_name} url={terms.consumer_regulator_url} />;
}
