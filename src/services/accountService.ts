// ---------------------------------------------------------------------
// The signed-in customer's account: profile, details and licence check.
// ---------------------------------------------------------------------
import { getStorage } from "@/lib/supabaseClient";
import { SiteError } from "@/lib/siteErrors";
import { callSite } from "./callSite";
import type { DocumentType, Profile } from "@/types/site";

// The customer, or null when this login has no customer account yet
// (they signed up but didn't finish, or it is a brand new Google login).
export function fetchMyProfile(): Promise<Profile | null> {
  return callSite<Profile | null>("site_my_profile");
}

// Creates the customer account for the signed-in login.
export function startCustomerAccount(fullName: string, phone: string): Promise<Profile> {
  return callSite<Profile>("site_start_customer_account", {
    full_name: fullName,
    phone: phone,
  });
}

export interface ProfileChanges {
  fullName: string;
  phone: string;
  city: string;
  // "" when not filled in.
  dateOfBirth: string;
  licenceNumber: string;
  licenceState: string;
  licenceExpiry: string;
}

function emptyToNull(value: string): string | null {
  if (value.trim() === "") {
    return null;
  }
  return value.trim();
}

export function updateMyProfile(changes: ProfileChanges): Promise<Profile> {
  return callSite<Profile>("site_update_my_profile", {
    full_name: changes.fullName,
    phone: emptyToNull(changes.phone),
    city: emptyToNull(changes.city),
    date_of_birth: emptyToNull(changes.dateOfBirth),
    licence_number: emptyToNull(changes.licenceNumber),
    licence_state: emptyToNull(changes.licenceState),
    licence_expiry: emptyToNull(changes.licenceExpiry),
  });
}

// ---------------------------------------------------------------------
// Licence check: a request, then up to 5 photos or PDFs of the document.
// ---------------------------------------------------------------------

// The Storage bucket the admin panel reads the files from.
const DOCUMENTS_BUCKET = "verification-documents";

// The same limits the database and Storage use.
export const MAX_FILES = 5;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
];

// Starts a request and returns its id.
export function submitVerification(documentType: DocumentType, documentNumber: string): Promise<string> {
  return callSite<string>("site_submit_verification", {
    document_type: documentType,
    document_number: documentNumber,
  });
}

// A file name that is safe in a storage path: letters, digits, dots and
// dashes only. The original name is kept in the database.
function safeFileName(name: string): string {
  const cleaned = name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-").slice(-80);
  return `${crypto.randomUUID()}-${cleaned}`;
}

// Uploads one file into <customer id>/<request id>/ and lists it on the
// request. The database checks the folder, type, size and count again.
export async function uploadVerificationFile(
  customerId: string,
  requestId: string,
  file: File,
): Promise<void> {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    throw new SiteError(`${file.name}: use a photo (JPG, PNG, WEBP, HEIC) or a PDF.`, null);
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new SiteError(`${file.name} is bigger than 10 MB.`, null);
  }

  const storagePath = `${customerId}/${requestId}/${safeFileName(file.name)}`;
  const storage = await getStorage();
  const { error: uploadError } = await storage
    .from(DOCUMENTS_BUCKET)
    .upload(storagePath, file, { contentType: file.type, upsert: false });
  if (uploadError) {
    // Storage's own messages are technical, so they aren't shown as is.
    // "row-level security": the storage rules refused it (a file with
    // that name is already there, or the request has its 5 files).
    let reason = "Check your connection and try again.";
    if (/row-level security|already exists|Duplicate/i.test(uploadError.message)) {
      reason = `A request can have up to ${MAX_FILES} files, each with its own name.`;
    }
    throw new SiteError(`${file.name} couldn't be uploaded. ${reason}`, null);
  }

  await callSite<string>("site_add_verification_file", {
    request: requestId,
    storage_path: storagePath,
    file_name: file.name,
    content_type: file.type,
    size_bytes: file.size,
  });
}
