// ---------------------------------------------------------------------
// The one Supabase client the whole website uses.
//
// It only ever has the publishable (anon) key. The website never reads
// or writes database tables directly: it calls the database's site_*
// functions (see src/services), which decide what a visitor or customer
// may see and do. It is the same database the Flux admin panel uses, so
// staff see everything customers do here.
// ---------------------------------------------------------------------
import { createClient } from "@supabase/supabase-js";
import { fetchAndCount } from "@/lib/runningRequests";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// fetchAndCount lets the loading bar at the top know a request is running.
export const supabase = createClient(supabaseUrl, supabaseKey, {
  global: { fetch: fetchAndCount },
});
