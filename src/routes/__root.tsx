// ---------------------------------------------------------------------
// The outermost layout: wraps every page of the website with the
// loading bar, the header and the footer, and shows the "page not
// found" page for addresses that don't exist.
// ---------------------------------------------------------------------
import { useEffect, useRef } from "react";
import { createRootRoute, HeadContent, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { FormErrorAnnouncer } from "@/components/form/errorAnnouncer";
import { Button } from "@/components/ui/button";
import { GlobalLoadingBar } from "@/components/layout/GlobalLoadingBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SITE_NAME } from "@/lib/pageTitle";
import { EASE_OUT, motionAllowed } from "@/lib/lightMotion";

export const Route = createRootRoute({
  // Pages without their own title (each page sets one, see lib/pageTitle.ts).
  head: () => ({ meta: [{ title: SITE_NAME }] }),
  component: RootLayout,
  notFoundComponent: PageNotFound,
});

function RootLayout() {
  const mainRef = useRef<HTMLElement>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  // Each new page arrives with a short fade and rise (0.4 seconds, and
  // nothing waits for it). The home page has its own opening instead.
  useEffect(() => {
    const main = mainRef.current;
    if (main === null || pathname === "/" || !motionAllowed()) {
      return;
    }
    const arrival = main.animate(
      [
        { opacity: 0, transform: "translateY(14px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 400, easing: EASE_OUT },
    );
    return () => arrival.cancel();
  }, [pathname]);

  // After moving to another page, put keyboard and screen-reader focus
  // at the start of the new page (like a normal page load does), so
  // they don't stay on the link in the footer they just used. Not on
  // the first load, and not when only the search part changes.
  const firstPathname = useRef(pathname);
  useEffect(() => {
    if (pathname === firstPathname.current) {
      return;
    }
    firstPathname.current = "";
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    // overflow-x-clip: full-width sections (the home page photos) are as
    // wide as the window, scrollbar included; this stops a sideways scroll.
    <div className="flex min-h-screen flex-col overflow-x-clip">
      {/* Puts the current page's title in the browser tab. */}
      <HeadContent />
      {/* Keyboard users can jump past the header straight to the page.
          Hidden until it gets focus (the first Tab on every page). */}
      <a
        href="#main-content"
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>
      <GlobalLoadingBar />
      <SiteHeader />
      {/* tabIndex -1 lets the skip link move focus here without adding a
          Tab stop. */}
      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 pt-8 outline-none"
      >
        <Outlet />
      </main>
      <SiteFooter />
      <FormErrorAnnouncer />
    </div>
  );
}

function PageNotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">We can't find that page</h1>
      <p className="text-muted-foreground">The link may be old, or the page has moved.</p>
      <Button render={<Link to="/" />} nativeButton={false}>Go to the home page</Button>
    </div>
  );
}
