// ---------------------------------------------------------------------
// The one Supabase client the whole website uses.
//
// It only ever has the publishable (anon) key. The website never reads
// or writes database tables directly: it calls the database's site_*
// functions (see src/services), which decide what a visitor or customer
// may see and do. It is the same database the Flux admin panel uses, so
// staff see everything customers do here.
//
// Why not createClient() from @supabase/supabase-js? That bundles every
// Supabase service (live updates, edge functions, file storage) into
// the code every page downloads, and the website only needs two of
// them on most pages. So the client is put together from the same
// Supabase packages, with the same settings createClient() uses:
//   auth     sign-in, sign-up and the saved session (@supabase/auth-js)
//   rpc()    calls to the site_* functions (@supabase/postgrest-js)
//   storage  only for licence uploads, loaded when first needed
//            (see getStorage below)
// The saved session keeps the same name ("sb-<project>-auth-token"), so
// people who were signed in before stay signed in.
// ---------------------------------------------------------------------
import { AuthClient } from "@supabase/auth-js";
import { PostgrestClient } from "@supabase/postgrest-js";
import type { StorageClient } from "@supabase/storage-js";
import { fetchAndCount } from "@/lib/runningRequests";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Without these two the app can't start: say so plainly in the browser
// console, instead of a confusing "undefined is not a valid URL".
if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY is missing. Copy .env.example to .env.local, fill in both values, then restart the dev server.",
  );
}

// "https://abcd.supabase.co" -> "abcd" (createClient's naming rule).
const projectRef = new URL(supabaseUrl).hostname.split(".")[0];

const auth = new AuthClient({
  url: `${supabaseUrl}/auth/v1`,
  headers: { Authorization: `Bearer ${supabaseKey}`, apikey: supabaseKey },
  storageKey: `sb-${projectRef}-auth-token`,
  autoRefreshToken: true,
  persistSession: true,
  // Google sign-in and password reset links come back with the session
  // in the address; read it from there.
  detectSessionInUrl: true,
  flowType: "implicit",
  // fetchAndCount lets the loading bar at the top know a request is running.
  fetch: fetchAndCount,
});

// Every request to the database carries the publishable key, and the
// customer's sign-in token when they are signed in (otherwise the key
// itself), exactly like createClient() does.
async function fetchWithSession(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const { data } = await auth.getSession();
  const headers = new Headers(init?.headers);
  if (!headers.has("apikey")) {
    headers.set("apikey", supabaseKey);
  }
  if (!headers.has("Authorization")) {
    const token = data.session?.access_token ?? supabaseKey;
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetchAndCount(input, { ...init, headers });
}

const database = new PostgrestClient(`${supabaseUrl}/rest/v1`, { fetch: fetchWithSession });

export const supabase = {
  auth,
  // Calls one database function (see src/services/callSite.ts).
  rpc(functionName: string, args?: Record<string, unknown>) {
    return database.rpc(functionName, args);
  },
};

// File storage, downloaded the first time it is needed (licence
// uploads), then reused.
let storage: StorageClient | null = null;

export async function getStorage(): Promise<StorageClient> {
  if (storage === null) {
    const { StorageClient } = await import("@supabase/storage-js");
    storage = new StorageClient(`${supabaseUrl}/storage/v1`, { apikey: supabaseKey }, fetchWithSession);
  }
  return storage;
}
