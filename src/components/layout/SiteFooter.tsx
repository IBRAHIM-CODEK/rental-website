// ---------------------------------------------------------------------
// The bottom of every page: the brand, the main links and the small
// print every page needs (prices, time zone).
// ---------------------------------------------------------------------
import { Link } from "@tanstack/react-router";
import { LEGAL_PAGES } from "@/features/legal/legalPages";

// Worked out once when the website loads.
const THIS_YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t print:hidden">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <img src="/favicon.png" alt="" className="size-7" />
            <span className="font-semibold">Flux</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Car rental across Australia. Book online, pick up at the branch.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <Link to="/cars" className="text-muted-foreground hover:text-foreground">
            Find a car
          </Link>
          <Link to="/branches" className="text-muted-foreground hover:text-foreground">
            Branches and opening hours
          </Link>
          <Link to="/account/help" className="text-muted-foreground hover:text-foreground">
            Help and questions
          </Link>
          <Link to="/legal" className="text-muted-foreground hover:text-foreground">
            Legal and policies
          </Link>
        </nav>
        {/* The legal pages, from the same list as the /legal page. */}
        <nav aria-label="Legal" className="flex flex-col gap-2 text-sm">
          {LEGAL_PAGES.map((page) => (
            <Link key={page.to} to={page.to} className="text-muted-foreground hover:text-foreground">
              {page.title}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <p>Prices are in Australian dollars and include GST.</p>
          <p>All pickup and return times are Sydney time.</p>
          <p>© {THIS_YEAR} Flux</p>
        </div>
      </div>

    </footer>
  );
}
