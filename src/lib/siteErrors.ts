// ---------------------------------------------------------------------
// Errors from the database, ready to show to a customer.
//
// The site_* functions already explain themselves ("Pick a pickup time
// at least 2 hours from now."). Some also send a short code in the
// error's "hint", so the website can react, e.g. send someone whose
// account was closed to the "account closed" page.
// ---------------------------------------------------------------------
import type { PostgrestError } from "@supabase/postgrest-js";

// The codes the site_* functions send (see the database migration
// 20261226000100_customer_website.sql).
export type SiteErrorCode =
  | "not_signed_in"
  | "no_customer_account"
  | "account_closed"
  | "account_on_hold"
  | "admin_login"
  | "email_taken"
  | "email_not_confirmed"
  | "not_verified"
  | "missing_licence"
  | "agreement_changed";

const KNOWN_CODES: string[] = [
  "not_signed_in",
  "no_customer_account",
  "account_closed",
  "account_on_hold",
  "admin_login",
  "email_taken",
  "email_not_confirmed",
  "not_verified",
  "missing_licence",
  "agreement_changed",
];

// An Error that also carries the database's code, when there is one.
export class SiteError extends Error {
  code: SiteErrorCode | null;

  constructor(message: string, code: SiteErrorCode | null) {
    super(message);
    this.name = "SiteError";
    this.code = code;
  }
}

// Postgres error codes (https://www.postgresql.org/docs/current/errcodes-appendix.html).
const PLAIN_MESSAGE_CODE = "P0001"; // raise exception '...' in a site_* function
const CHECK_FAILED_CODE = "23514"; // a check rule on a column failed

const UNEXPECTED_MESSAGE = "Something went wrong on our side. Please try again in a moment.";

// Turns a Supabase error into a SiteError with a friendly message.
export function toSiteError(error: PostgrestError): SiteError {
  let code: SiteErrorCode | null = null;
  if (error.hint !== null && KNOWN_CODES.includes(error.hint)) {
    code = error.hint as SiteErrorCode;
  }

  // "permission denied for function ..." means the session ran out.
  if (code === null && /permission denied/i.test(error.message)) {
    return new SiteError("Please sign in again.", "not_signed_in");
  }
  if (/Failed to fetch|NetworkError/i.test(error.message)) {
    return new SiteError("We couldn't reach Flux. Check your connection and try again.", null);
  }
  // Messages a site_* function wrote for customers on purpose come with
  // code P0001 or one of our hint codes. Anything else (a database rule,
  // an unexpected fault) is technical and can mention table or column
  // names, so it isn't shown as is.
  if (error.code !== PLAIN_MESSAGE_CODE && code === null) {
    if (error.code === CHECK_FAILED_CODE && /phone/i.test(error.message)) {
      return new SiteError("Enter a phone number, like 0400 000 000.", null);
    }
    return new SiteError(UNEXPECTED_MESSAGE, code);
  }
  return new SiteError(error.message, code);
}

// Anything that was thrown -> a message for a toast or the page.
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}

// The code of a SiteError, or null for any other error.
export function getErrorCode(error: unknown): SiteErrorCode | null {
  if (error instanceof SiteError) {
    return error.code;
  }
  return null;
}
