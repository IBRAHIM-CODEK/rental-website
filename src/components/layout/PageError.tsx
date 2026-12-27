// ---------------------------------------------------------------------
// Shown in place of a page that failed to load (the connection dropped,
// or something unexpected went wrong). The header and footer stay, so
// the visitor can try again or go somewhere else.
// ---------------------------------------------------------------------
import { Link, useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function PageError({ reset }: ErrorComponentProps) {
  const router = useRouter();

  function tryAgain() {
    reset();
    void router.invalidate();
  }

  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">This page didn't load</h1>
      <p className="max-w-md text-muted-foreground">
        Check your internet connection and try again. If it keeps happening, come back in a few minutes.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={tryAgain}>Try again</Button>
        <Button variant="outline" render={<Link to="/" />} nativeButton={false}>
          Go to the home page
        </Button>
      </div>
    </div>
  );
}
