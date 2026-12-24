// ---------------------------------------------------------------------
// Shown when Flux closed the customer's account (an admin banned it in
// the admin panel). Nothing else on the website works for them.
// ---------------------------------------------------------------------
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { BanIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/features/account/AuthCard";
import { useRentalTerms } from "@/features/cars/useCatalog";
import { supabase } from "@/lib/supabaseClient";
import { useAppDispatch } from "@/store/hooks";
import { clearSession } from "@/store/slices/authSlice";

export const Route = createFileRoute("/account-closed")({
  head: () => pageTitle("Account closed"),
  component: AccountClosedPage,
});

function AccountClosedPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { terms } = useRentalTerms();

  async function handleSignOut() {
    await supabase.auth.signOut({ scope: "local" });
    dispatch(clearSession());
    await navigate({ to: "/" });
  }

  return (
    <AuthCard title="This account has been closed">
      <div className="flex flex-col items-start gap-4 text-sm">
        <BanIcon aria-hidden="true" className="size-10 text-destructive" />
        <p>Flux has closed this account, so it can't be used to book or manage rentals.</p>
        <p className="text-muted-foreground">
          If you think this is a mistake, contact us
          {terms !== null && terms.business_phone !== null && <> on {terms.business_phone}</>}
          {terms !== null && terms.business_email !== null && <> or at {terms.business_email}</>}.
        </p>
        <Button variant="secondary" onClick={() => void handleSignOut()}>
          Sign out
        </Button>
      </div>
    </AuthCard>
  );
}
