// ---------------------------------------------------------------------
// The outermost layout: wraps every page of the website with the
// loading bar, the header and the footer, and shows the "page not
// found" page for addresses that don't exist.
// ---------------------------------------------------------------------
import { createRootRoute, Link, Outlet } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { GlobalLoadingBar } from "@/components/layout/GlobalLoadingBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: PageNotFound,
});

function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <GlobalLoadingBar />
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 pt-8">
        <Outlet />
      </main>
      <SiteFooter />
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
