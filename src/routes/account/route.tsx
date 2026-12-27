// ---------------------------------------------------------------------
// Layout for every page under /account. Only customers get in (see
// requireCustomer). It adds the account menu, and a notice when Flux
// has put the account on hold.
// ---------------------------------------------------------------------
import { useLayoutEffect, useRef } from "react";
import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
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

  // One blue pill sits behind the current link and glides to the next one
  // (CSS; it jumps there when motion is off).
  const navRef = useRef<HTMLElement>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (nav === null) {
      return;
    }
    function place() {
      const pill = nav!.querySelector<HTMLElement>("[data-account-pill]");
      const current = nav!.querySelector<HTMLElement>("[aria-current=page]");
      if (pill === null || current === null) {
        return;
      }
      pill.style.translate = `${current.offsetLeft}px 0`;
      pill.style.width = `${current.offsetWidth}px`;
      // On phones the row scrolls sideways: keep the current link in view.
      nav!.scrollTo({ left: current.offsetLeft - (nav!.clientWidth - current.offsetWidth) / 2 });
    }
    place();
    // Again when the row changes size (the font loads, the window turns).
    const observer = new ResizeObserver(place);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <div className="flex flex-col gap-10">
      <nav
        ref={navRef}
        aria-label="Account"
        className="relative flex max-w-full gap-1 self-start overflow-x-auto rounded-full bg-card p-1 [scrollbar-width:none] print:hidden"
      >
        <span
          data-account-pill
          aria-hidden="true"
          className="absolute inset-y-1 left-0 w-0 rounded-full bg-primary transition-[translate,width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        />
        {ACCOUNT_LINKS.map((link) => (
          <Link
            key={link.label}
            to={link.to}
            activeOptions={{ exact: link.exact === true }}
            className="relative shrink-0 rounded-full px-4 py-2 text-sm text-foreground/75 transition-colors duration-300 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current=page]:font-medium aria-[current=page]:text-primary-foreground"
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
            Flux has paused this account. You can still see your bookings and cancel them, but you
            can't book or change your details. Contact your branch to sort it out.
          </AlertDescription>
        </Alert>
      )}

      <Outlet />
    </div>
  );
}
