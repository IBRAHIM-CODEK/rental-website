// ---------------------------------------------------------------------
// The bar at the top of every page, as three separate floating
// "islands" instead of one box:
//
//   (logo Flux)         ( Cars  Branches  My bookings  Help )      ( bell  (O) Olivia )
//
//   * Brand: the logo, which turns once when pointed at.
//   * Links (bigger screens): each word rolls up to a teal copy when
//     pointed at, a soft highlight glides from link to link, the page
//     you're on has a dot under it, and a thin teal line along the
//     bottom fills up as you read down the page.
//   * Account: Sign in / Sign up, or the inbox and the account menu.
//
// While you scroll down the islands step out of the way (slide up);
// scrolling up, or tabbing into the header, brings them back. At the
// very top of a page they are see-through; once you scroll they get a
// frosted background so they stay readable over photos.
//
// Phones: a "Menu" pill opens a full-screen menu with very large links
// that rise in one after another.
//
// All of this uses CSS and the browser's own animation (no GSAP), so the
// first page doesn't wait for the animation library. The CSS is in
// index.css ([data-site-header] rules). Nothing moves for people who
// turned on "Reduce motion".
// ---------------------------------------------------------------------
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";
import { ArrowUpRightIcon, BellIcon } from "lucide-react";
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

// One look for the three islands. data-scrolled on the header gives
// them the frosted background (see index.css).
const ISLAND_CLASS = "header-island flex items-center rounded-full border p-1";

// Scrolled further than this, scrolling down hides the header.
const HIDE_AFTER = 160;

// The logo and name, linking to the home page.
function Brand() {
  return (
    <Link
      to="/"
      className="group flex items-center gap-2 rounded-full py-1 pr-3 pl-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <img
        src="/favicon.png"
        alt=""
        className="size-8 shrink-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[360deg] motion-reduce:transition-none"
      />
      <span className="text-lg font-semibold tracking-[-0.04em]">Flux</span>
    </Link>
  );
}

// A word drawn twice, one copy under the other: pointing at the link
// rolls the first copy up and the teal one into its place (index.css,
// [data-roll]). Screen readers get the word once.
function RollText({ text }: { text: string }) {
  return (
    <span data-roll className="relative block overflow-hidden">
      <span data-roll-top className="block">
        {text}
      </span>
      <span data-roll-bottom aria-hidden="true" className="absolute inset-x-0 top-full block text-sky-300">
        {text}
      </span>
    </span>
  );
}

export function SiteHeader() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.auth.session);
  const profile = useAppSelector((state) => state.auth.profile);
  const newMessages = useNewMessageCount();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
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
  const initial = firstName.charAt(0).toUpperCase();

  async function handleSignOut() {
    setMenuOpen(false);
    await supabase.auth.signOut({ scope: "local" });
    dispatch(clearSession());
    await navigate({ to: "/" });
  }

  // Scrolling: frosted once off the top; out of the way while scrolling
  // down, back when scrolling up or when focus moves into the header.
  useEffect(() => {
    const header = headerRef.current;
    if (header === null) {
      return;
    }
    let lastY = window.scrollY;
    let queued = false;
    function update() {
      queued = false;
      const y = window.scrollY;
      header!.toggleAttribute("data-scrolled", y > 8);
      if (y > lastY + 4 && y > HIDE_AFTER && !header!.contains(document.activeElement)) {
        header!.setAttribute("data-hidden", "");
      } else if (y < lastY - 4 || y <= HIDE_AFTER) {
        header!.removeAttribute("data-hidden");
      }
      lastY = y;
    }
    function onScroll() {
      // At most once per frame.
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    }
    function show() {
      header!.removeAttribute("data-hidden");
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("focusin", show);
    return () => {
      window.removeEventListener("scroll", onScroll);
      header.removeEventListener("focusin", show);
    };
  }, []);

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
        pill.style.transition = "opacity 0.2s, translate 0.45s var(--ease-soft), width 0.45s var(--ease-soft)";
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
    <header ref={headerRef} data-site-header className="group/header sticky top-0 z-40 px-3 pt-3 print:hidden">
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <div className={ISLAND_CLASS} style={{ "--drop": 0 } as CSSProperties}>
          <Brand />
        </div>

        {/* Links (bigger screens) */}
        <nav
          ref={navRef}
          aria-label="Main"
          className={`${ISLAND_CLASS} relative hidden md:flex`}
          style={{ "--drop": 1 } as CSSProperties}
        >
          <span
            data-nav-pill
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-sky-300/10 opacity-0"
          />
          {links.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="nav-link relative rounded-full px-4 py-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:font-medium aria-[current=page]:text-foreground"
            >
              <RollText text={link.label} />
            </Link>
          ))}
          {/* Reading progress: fills as you scroll down the page (CSS). */}
          <span data-read-progress aria-hidden="true" className="absolute inset-x-5 bottom-0 h-px rounded-full bg-sky-300" />
        </nav>

        <div className={`${ISLAND_CLASS} ml-auto gap-1`} style={{ "--drop": 2 } as CSSProperties}>
          {!isSignedIn && (
            <>
              <Link
                to="/sign-in"
                className="rounded-full px-4 py-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <RollText text="Sign in" />
              </Link>
              <Link
                to="/sign-up"
                className="group flex items-center gap-1.5 rounded-full bg-sky-300 py-2 pr-2 pl-4 text-sm font-medium text-background outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Sign up
                <span className="flex size-5 items-center justify-center rounded-full bg-background/15 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45 motion-reduce:transition-none">
                  <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
                </span>
              </Link>
            </>
          )}

          {isSignedIn && !isClosed && (
            <Hint text={inboxLabel}>
              <Button
                variant="ghost"
                size="icon"
                className="relative rounded-full"
                aria-label={inboxLabel}
                render={<Link to="/account/inbox" />}
                nativeButton={false}
              >
                <BellIcon />
                {newMessages > 0 && (
                  <span className="absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-sky-300 text-[10px] font-semibold text-background">
                    {newMessages}
                  </span>
                )}
              </Button>
            </Hint>
          )}

          {isSignedIn && (
            <DropdownMenu>
              <DropdownMenuTrigger
                className="hidden items-center gap-2 rounded-full py-1 pr-3.5 pl-1 text-sm outline-none hover:bg-white/[0.06] focus-visible:ring-3 focus-visible:ring-ring/50 md:flex"
              >
                <span
                  aria-hidden="true"
                  className="flex size-7 items-center justify-center rounded-full bg-sky-300 text-xs font-semibold text-background"
                >
                  {initial}
                </span>
                {firstName}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>{profile?.email ?? session.user.email}</DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void navigate({ to: "/account" })}>My account</DropdownMenuItem>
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
            <SheetTrigger className="flex items-center gap-2 rounded-full py-2 pr-3 pl-4 text-sm font-medium outline-none hover:bg-white/[0.06] focus-visible:ring-3 focus-visible:ring-ring/50 md:hidden">
              Menu
              <span aria-hidden="true" className="flex w-4 flex-col gap-1">
                <span className="h-0.5 rounded-full bg-current" />
                <span className="h-0.5 w-2/3 self-end rounded-full bg-current" />
              </span>
            </SheetTrigger>
            <SheetContent
              side="top"
              className="phone-menu overflow-y-auto border-none data-[side=top]:h-dvh bg-background bg-[radial-gradient(ellipse_at_80%_0%,color-mix(in_oklch,var(--chart-3)_22%,transparent),transparent_60%)]"
            >
              <SheetHeader className="px-5 pt-5">
                <SheetTitle>
                  <Brand />
                </SheetTitle>
              </SheetHeader>
              <nav aria-label="Main" className="flex flex-col px-5 pt-6">
                {links.map((link, index) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    style={{ "--i": index } as CSSProperties}
                    className="phone-menu-link flex items-center justify-between border-b border-white/[0.07] py-4 text-[clamp(2.5rem,12vw,3.75rem)] leading-none font-semibold tracking-[-0.05em] text-foreground/70 outline-none focus-visible:text-sky-300 aria-[current=page]:text-foreground"
                  >
                    {link.label}
                    <ArrowUpRightIcon aria-hidden="true" className="size-7 text-sky-300" />
                  </Link>
                ))}
                {isSignedIn && !isClosed && (
                  <Link
                    to="/account"
                    onClick={() => setMenuOpen(false)}
                    activeOptions={{ exact: true }}
                    style={{ "--i": links.length } as CSSProperties}
                    className="phone-menu-link flex items-center justify-between border-b border-white/[0.07] py-4 text-[clamp(2.5rem,12vw,3.75rem)] leading-none font-semibold tracking-[-0.05em] text-foreground/70 outline-none focus-visible:text-sky-300 aria-[current=page]:text-foreground"
                  >
                    My account
                    <ArrowUpRightIcon aria-hidden="true" className="size-7 text-sky-300" />
                  </Link>
                )}
              </nav>
              <div
                className="phone-menu-link mt-auto flex flex-col gap-3 px-5 pt-10 pb-8"
                style={{ "--i": links.length + 1 } as CSSProperties}
              >
                {!isSignedIn && (
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      size="lg"
                      variant="outline"
                      className="rounded-full"
                      render={<Link to="/sign-in" onClick={() => setMenuOpen(false)} />}
                      nativeButton={false}
                    >
                      Sign in
                    </Button>
                    <Button
                      size="lg"
                      className="rounded-full"
                      render={<Link to="/sign-up" onClick={() => setMenuOpen(false)} />}
                      nativeButton={false}
                    >
                      Sign up
                    </Button>
                  </div>
                )}
                {isSignedIn && (
                  <Button size="lg" variant="secondary" className="rounded-full" onClick={() => void handleSignOut()}>
                    Sign out
                  </Button>
                )}
                <p className="text-sm text-muted-foreground">Prices include GST. Times are Sydney time.</p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
