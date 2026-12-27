// ---------------------------------------------------------------------
// Calls one of the database's site_* functions and returns its answer.
// Every service file uses this, so errors are handled the same way
// everywhere: a failed call throws a SiteError with a message ready to
// show (see src/lib/siteErrors.ts).
// ---------------------------------------------------------------------
import { supabase } from "@/lib/supabaseClient";
import { toSiteError } from "@/lib/siteErrors";

export async function callSite<ResultType>(
  functionName: string,
  args?: Record<string, unknown>,
): Promise<ResultType> {
  const { data, error } = await supabase.rpc(functionName, args);
  if (error) {
    throw toSiteError(error);
  }
  return data as ResultType;
}
