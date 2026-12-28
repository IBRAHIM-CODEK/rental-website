// ---------------------------------------------------------------------
// The few promises and dates the legal pages make, in one place so
// they are easy to change. Flux's name, tax number, address, phone
// and email, and the laws and regulators the pages name, are NOT here:
// they come from the admin panel (Pricing page), so they always match
// the invoices and the country.
//
// Have a local lawyer check the legal pages before relying on them, and
// update POLICIES_UPDATED whenever the words change.
// ---------------------------------------------------------------------

// The date the legal pages were last changed (shown under each title).
export const POLICIES_UPDATED = "28 December 2026";

// Complaints (see the complaints policy).
export const COMPLAINT_ACKNOWLEDGE_BUSINESS_DAYS = 2;
export const COMPLAINT_RESOLVE_DAYS = 30;

// Requests to see or correct personal information (privacy policy).
export const PRIVACY_REQUEST_DAYS = 30;
