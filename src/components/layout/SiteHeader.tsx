// ---------------------------------------------------------------------
// The bar at the top of every page. It floats above the page like the
// admin panel's sidebar: the Flux logo, the main links, and on the
// right either Sign in / Sign up or the customer's inbox and menu.
// On phones the links move into a menu that slides in.
// ---------------------------------------------------------------------
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";
import { BellIcon, MenuIcon, UserRoundIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Hint } from "@/components/shared/Hint";
import { mouseMotionAllowed } from "@/lib/lightMotion";
import { supabase } from "@/lib/supabaseClient";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearSession } from "@/store/slices/authSlice";
import { useNewMessageCount } from "./useNewMessageCount";

interface NavLink {
  label: string;
  to: LinkProps["to"];
}

// The links everyone sees.
const PUBLIC_LINKS: NavLink[] = [
  { label: "Cars", to: "/cars" },
  { label: "Branches", to: "/branches" },
];

// The links customers see once signed in.
const ACCOUNT_LINKS: NavLink[] = [
  { label: "My bookings", to: "/account/bookings" },
  { label: "Help", to: "/account/help" },
];

// The logo and name, linking to the home page.
function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <img src="/favicon.png" alt="" className="size-8 shrink-0" />
      <span className="text-lg font-semibold tracking-tight">Flux</span>
    </Link>
  );
}

const LINK_CLASS =
  "rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 outline-none";
// The page you're on: a filled pill and bolder text, so it doesn't rely on
// colour alone. The router also marks the link aria-current="page" for
// screen readers.
const ACTIVE_LINK_CLASS = "bg-muted font-semibold text-foreground";

export function SiteHeader() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.auth.session);
  const profile = useAppSelector((state) => state.auth.profile);
  const newMessages = useNewMessageCount();
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const isSignedIn = session !== null;
  // A closed account has nothing to manage, so it gets no account links.
  const isClosed = profile !== null && profile.status === "banned";
  let links = PUBLIC_LINKS;
  if (isSignedIn && !isClosed) {
    links = [...PUBLIC_LINKS, ...ACCOUNT_LINKS];
  }

  let firstName = "Account";
  if (profile !== null) {
    firstName = profile.full_name.split(" ")[0];
  }

  async function handleSignOut() {
    setMenuOpen(false);
    await supabase.auth.signOut({ scope: "local" });
    dispatch(clearSession());
    await navigate({ to: "/" });
  }

  // With a mouse: a soft highlight glides under the link you point at,
  // from link to link, and fades when the pointer leaves the links.
  useEffect(() => {
    const nav = navRef.current;
    const pill = nav?.querySelector<HTMLElement>("[data-nav-pill]");
    if (!nav || !pill || !mouseMotionAllowed()) {
      return;
    }
    let visible = false;
    function point(event: PointerEvent) {
      const link = (event.target as HTMLElement).closest("a");
      if (!pill || link === null) {
        return;
      }
      if (!visible) {
        // First link: appear in place instead of sliding in from the left.
        pill.style.transition = "opacity 0.2s";
        visible = true;
      } else {
        pill.style.transition = "opacity 0.2s, translate 0.4s var(--ease-out-soft), width 0.4s var(--ease-out-soft)";
      }
      pill.style.translate = `${link.offsetLeft}px 0`;
      pill.style.width = `${link.offsetWidth}px`;
      pill.style.opacity = "1";
    }
    function leave() {
      visible = false;
      if (pill) {
        pill.style.opacity = "0";
      }
    }
    nav.addEventListener("pointerover", point);
    nav.addEventListener("pointerleave", leave);
    return () => {
      nav.removeEventListener("pointerover", point);
      nav.removeEventListener("pointerleave", leave);
    };
  }, [links.length]);

  let inboxLabel = "Messages";
  if (newMessages > 0) {
    inboxLabel = `Messages: ${newMessages} new`;
  }

  return (
    <header className="sticky top-3 z-40 mx-3 mt-3 print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-2xl border bg-card/85 px-3 shadow-lg backdrop-blur-md sm:px-4">
        <Brand />

        {/* Links (bigger screens) */}
        <nav ref={navRef} aria-label="Main" className="relative ml-4 hidden items-center gap-1 md:flex">
          <span
            data-nav-pill
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-full rounded-lg bg-white/[0.06] opacity-0 [--ease-out-soft:cubic-bezier(0.22,1,0.36,1)]"
          />
          {links.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={LINK_CLASS}
              activeProps={{ className: ACTIVE_LINK_CLASS }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          {!isSignedIn && (
            <>
              <Button variant="ghost" size="sm" render={<Link to="/sign-in" />} nativeButton={false}>
                Sign in
              </Button>
              <Button size="sm" render={<Link to="/sign-up" />} nativeButton={false}>
                Sign up
              </Button>
            </>
          )}

          {isSignedIn && !isClosed && (
            <Hint text={inboxLabel}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative"
                  aria-label={inboxLabel}
                  render={<Link to="/account/inbox" />} nativeButton={false}
                >
                  <BellIcon />
                  {newMessages > 0 && (
                    <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                      {newMessages}
                    </span>
                  )}
                </Button>
            </Hint>
          )}

          {isSignedIn && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="secondary" size="sm" className="hidden md:inline-flex" />}
                >
                  <UserRoundIcon data-icon="inline-start" />
                  {firstName}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>{profile?.email ?? session.user.email}</DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => void navigate({ to: "/account" })}>
                    My account
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => void navigate({ to: "/account/bookings" })}>
                    My bookings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => void navigate({ to: "/account/profile" })}>
                    Details and licence
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => void handleSignOut()}>Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
          )}

          {/* Menu button (phones) */}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open the menu" />}
            >
              <MenuIcon />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>
                  <Brand />
                </SheetTitle>
              </SheetHeader>
              <nav aria-label="Main" className="flex flex-col gap-1 px-4">
                {links.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className={LINK_CLASS + " text-base"}
                    activeProps={{ className: ACTIVE_LINK_CLASS }}
                  >
                    {link.label}
                  </Link>
                ))}
                {isSignedIn && !isClosed && (
                    <Link
                      to="/account"
                      onClick={() => setMenuOpen(false)}
                      className={LINK_CLASS + " text-base"}
                      activeOptions={{ exact: true }}
                      activeProps={{ className: ACTIVE_LINK_CLASS }}
                    >
                      My account
                    </Link>
                )}
                {isSignedIn && (
                    <Button variant="secondary" className="mt-4" onClick={() => void handleSignOut()}>
                      Sign out
                    </Button>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
