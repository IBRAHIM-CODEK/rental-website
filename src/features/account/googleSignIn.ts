// ---------------------------------------------------------------------
// "Continue with Google". Google sends the browser back to the welcome
// page, which finishes setting up the account if this is the first time.
// ---------------------------------------------------------------------
import { supabase } from "@/lib/supabaseClient";

// Returns an error message, or "" when the browser is on its way to Google.
export async function continueWithGoogle(redirectAfter: string): Promise<string> {
  const welcomeUrl = new URL("/welcome", window.location.origin);
  welcomeUrl.searchParams.set("redirect", redirectAfter);
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: welcomeUrl.toString() },
  });
  if (error) {
    return error.message;
  }
  return "";
}
