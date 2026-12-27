// ---------------------------------------------------------------------
// The licence check in words, for the account pages.
// ---------------------------------------------------------------------
import type { DocumentType, Profile } from "@/types/site";
import type { SelectOption } from "@/types/options";

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  driving_license: "Driving licence",
  passport: "Passport",
  national_id: "National ID card",
};

export const DOCUMENT_TYPE_CHOICES: SelectOption[] = [
  { value: "driving_license", label: "Driving licence" },
  { value: "passport", label: "Passport" },
  { value: "national_id", label: "National ID card" },
];

export const LICENCE_STATE_CHOICES: SelectOption[] = [
  { value: "", label: "Pick a state" },
  { value: "ACT", label: "ACT" },
  { value: "NSW", label: "NSW" },
  { value: "NT", label: "NT" },
  { value: "QLD", label: "QLD" },
  { value: "SA", label: "SA" },
  { value: "TAS", label: "TAS" },
  { value: "VIC", label: "VIC" },
  { value: "WA", label: "WA" },
];

// The short status and one sentence about what happens next.
export function verificationSummary(profile: Profile): { label: string; text: string } {
  if (profile.verification_status === "verified") {
    return { label: "Checked", text: "Your licence is checked. You can book any car." };
  }
  if (profile.verification_status === "pending") {
    return {
      label: "Being checked",
      text: "We are checking your licence. This usually takes less than a day.",
    };
  }
  if (profile.verification_status === "rejected") {
    return {
      label: "Not accepted",
      text: "We couldn't accept your licence. See why and send it again.",
    };
  }
  return { label: "Not checked yet", text: "Send us your licence so you can book." };
}

// True when the licence details a booking needs are filled in.
export function hasLicenceDetails(profile: Profile): boolean {
  return profile.licence_number !== null && profile.licence_expiry !== null && profile.date_of_birth !== null;
}
