// ---------------------------------------------------------------------
// The full-screen menu on phones. SiteHeader only downloads this file
// the first time the Menu button is pressed (or pointed at), so pages
// don't carry the sheet's code until someone needs it.
// ---------------------------------------------------------------------
import type { CSSProperties, RefObject } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Brand } from "./Brand";
import type { NavLink } from "./headerLinks";
import { localTimeName, taxSentence } from "@/lib/region";

interface PhoneMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  links: NavLink[];
  isSignedIn: boolean;
  isClosed: boolean;
  onSignOut: () => void;
  // Where focus goes back to when the menu closes (the Menu button).
  returnFocusTo: RefObject<HTMLButtonElement | null>;
}

const LINK_CLASS =
  "phone-menu-link flex items-center justify-between border-b border-white/[0.07] py-4 text-[clamp(2.5rem,12vw,3.75rem)] leading-none font-semibold tracking-[-0.05em] text-foreground/70 outline-none focus-visible:text-sky-300 aria-[current=page]:text-foreground";

export default function PhoneMenu({
  open,
  onOpenChange,
  links,
  isSignedIn,
  isClosed,
  onSignOut,
  returnFocusTo,
}: PhoneMenuProps) {
  function close() {
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="top"
        finalFocus={returnFocusTo}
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
              onClick={close}
              style={{ "--i": index } as CSSProperties}
              className={LINK_CLASS}
            >
              {link.label}
              <ArrowUpRightIcon aria-hidden="true" className="size-7 text-sky-300" />
            </Link>
          ))}
          {isSignedIn && !isClosed && (
            <Link
              to="/account"
              onClick={close}
              activeOptions={{ exact: true }}
              style={{ "--i": links.length } as CSSProperties}
              className={LINK_CLASS}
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
                render={<Link to="/sign-in" onClick={close} />}
                nativeButton={false}
              >
                Sign in
              </Button>
              <Button
                size="lg"
                className="rounded-full"
                render={<Link to="/sign-up" onClick={close} />}
                nativeButton={false}
              >
                Sign up
              </Button>
            </div>
          )}
          {isSignedIn && (
            <Button size="lg" variant="secondary" className="rounded-full" onClick={onSignOut}>
              Sign out
            </Button>
          )}
          <p className="text-sm text-muted-foreground">
            {taxSentence()} Times are {localTimeName()}.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
