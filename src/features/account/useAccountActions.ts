// ---------------------------------------------------------------------
// What to do when a customer's action fails. The message is shown as a
// toast. If the database says the account was closed or put on hold
// (an admin may have just done it), the website catches up: a closed
// account goes to its own page, and a held account reloads so the
// "on hold" notice shows.
// ---------------------------------------------------------------------
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { getErrorCode, getErrorMessage } from "@/lib/siteErrors";
import { getSession, loadProfile } from "@/lib/routeGuards";

export function useAccountActions() {
  const navigate = useNavigate();

  // Loads the profile again after a change. If that fails the change
  // itself still worked, so it isn't reported: the next page that needs
  // the profile loads it again.
  async function refreshProfile() {
    try {
      const session = await getSession();
      if (session !== null) {
        await loadProfile(session, true);
      }
    } catch {
      // See above.
    }
  }

  function handleError(error: unknown) {
    const code = getErrorCode(error);
    if (code === "account_closed") {
      void navigate({ to: "/account-closed" });
      return;
    }
    if (code === "not_signed_in") {
      toast.error("Please sign in again.");
      void navigate({ to: "/sign-in", search: { redirect: window.location.pathname } });
      return;
    }
    toast.error(getErrorMessage(error));
    if (code === "account_on_hold") {
      void refreshProfile();
    }
  }

  return { handleError, refreshProfile };
}
