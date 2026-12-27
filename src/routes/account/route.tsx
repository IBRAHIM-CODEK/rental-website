// ---------------------------------------------------------------------
// Layout for every page under /account. Only customers get in (see
// requireCustomer). It adds the account menu, and a notice when Flux
// has put the account on hold.
// ---------------------------------------------------------------------
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";
import { PauseCircleIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { requireCustomer } from "@/lib/routeGuards";
import { useAppSelector } from "@/store/hooks";

export const Route = createFileRoute("/account")({
  beforeLoad: async ({ location }) => {
    const profile = await requireCustomer(location.href);
    return { profile };
  },
  component: AccountLayout,
});

interface AccountLink {
  label: string;
  to: LinkProps["to"];
  exact?: boolean;
}

const ACCOUNT_LINKS: AccountLink[] = [
  { label: "Overview", to: "/account", exact: true },
  { label: "Bookings", to: "/account/bookings" },
  { label: "Details and licence", to: "/account/profile" },
  { label: "Help", to: "/account/help" },
  { label: "Complaints", to: "/account/complaints" },
  { label: "Messages", to: "/account/inbox" },
  { label: "Fines", to: "/account/fines" },
];

function AccountLayout() {
  const profile = useAppSelector((state) => state.auth.profile);
  const isOnHold = profile !== null && profile.status === "suspended";

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Account" className="-mx-1 flex gap-1 overflow-x-auto pb-1 print:hidden">
        {ACCOUNT_LINKS.map((link) => (
          <Link
            key={link.label}
            to={link.to}
            activeOptions={{ exact: link.exact === true }}
            className="shrink-0 rounded-full border px-3.5 py-1.5 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            activeProps={{ className: "border-primary bg-primary font-semibold text-primary-foreground hover:text-primary-foreground" }}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      {isOnHold && (
        <Alert className="border-amber-500/40 print:hidden">
          <PauseCircleIcon className="text-amber-300" />
          <AlertTitle>Your account is on hold</AlertTitle>
          <AlertDescription>
            Flux has paused this account. You can still see your bookings and cancel them, but
            you can't book or change your details. Contact your branch to sort it out.
          </AlertDescription>
        </Alert>
      )}

      <Outlet />
    </div>
  );
}
