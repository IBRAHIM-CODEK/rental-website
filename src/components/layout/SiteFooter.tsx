// ---------------------------------------------------------------------
// The bottom of every page: the main links set large, the legal pages,
// and the small print every page needs (prices, time zone).
// ---------------------------------------------------------------------
import { Link } from "@tanstack/react-router";
import { LEGAL_PAGES } from "@/features/legal/legalPages";
import { chargesTax, currencyName, getRegion, localTimeName } from "@/lib/region";

// Worked out once when the website loads.
const THIS_YEAR = new Date().getFullYear();

const MAIN_LINKS = [
  { to: "/cars", label: "Find a car" },
  { to: "/branches", label: "Branches and hours" },
  { to: "/account/help", label: "Help and questions" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-card/50 print:hidden">
      <div className="mx-auto flex max-w-7xl flex-col gap-14 px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <nav aria-label="Footer" className="flex flex-col items-start gap-2 lg:col-span-7">
            {MAIN_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="rounded-md text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.15] font-semibold tracking-[-0.04em] transition-[color,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none hover:translate-x-2 hover:text-sky-300 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {/* The legal pages, from the same list as the /legal page. */}
          <nav
            aria-label="Legal"
            className="grid content-start gap-x-8 gap-y-3 sm:grid-cols-2 lg:col-span-5"
          >
            {LEGAL_PAGES.map((page) => (
              <Link key={page.to} to={page.to} className="text-foreground/75 hover:text-foreground">
                {page.title}
              </Link>
            ))}
            <Link to="/legal" className="text-foreground/75 hover:text-foreground">
              All policies
            </Link>
          </nav>
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-2 text-foreground">
            <img src="/favicon.png" alt="" className="size-7" />
            <span className="font-semibold">Flux</span>
          </span>
          <p>
            Prices are in {currencyName()}
            {chargesTax() && ` and include ${getRegion().tax_name}`}.
          </p>
          <p>All pickup and return times are {localTimeName()}.</p>
          <p className="lg:ml-auto">© {THIS_YEAR} Flux</p>
        </div>
      </div>
    </footer>
  );
}
