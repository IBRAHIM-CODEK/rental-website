// ---------------------------------------------------------------------
// All the legal pages in one list, linked from the footer.
// ---------------------------------------------------------------------
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRightIcon } from "lucide-react";
import { pageTitle } from "@/lib/pageTitle";
import { BusinessDetails } from "@/features/legal/BusinessDetails";
import { LEGAL_PAGES } from "@/features/legal/legalPages";

export const Route = createFileRoute("/legal/")({
  head: () => pageTitle("Legal and policies"),
  component: LegalHubPage,
});

function LegalHubPage() {
  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="flex flex-col gap-5 lg:col-span-9">
        <h1 className="text-[clamp(2.75rem,7vw,6rem)] leading-[0.92] font-semibold tracking-[-0.05em] text-balance">
          Legal and policies
        </h1>
        <p className="max-w-2xl text-lg text-pretty text-foreground/85">
          How we look after your details, the rules for renting and for this website, and what to do if something
          goes wrong. Written to be read, not skimmed past.
        </p>
      </div>

      <ul className="flex flex-col border-t lg:col-span-12">
        {LEGAL_PAGES.map((page) => (
          <li key={page.to} className="border-b">
            <Link
              to={page.to}
              className="group grid gap-2 py-6 outline-none focus-visible:bg-muted/40 sm:grid-cols-[1fr_1.2fr_auto] sm:items-center sm:gap-8"
            >
              <span className="text-[clamp(1.6rem,3.2vw,2.6rem)] leading-tight font-semibold tracking-[-0.035em] transition-colors group-hover:text-sky-300">
                {page.title}
              </span>
              <span className="text-pretty text-muted-foreground">{page.summary}</span>
              <span className="hidden size-10 items-center justify-center rounded-full border transition-colors group-hover:border-sky-300 group-hover:bg-sky-300 group-hover:text-background sm:flex">
                <ArrowUpRightIcon aria-hidden="true" className="size-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="who-we-are" className="flex flex-col gap-3 lg:col-span-5">
        <h2 id="who-we-are" className="text-2xl font-semibold tracking-tight">
          Who we are
        </h2>
        <BusinessDetails />
      </section>
    </div>
  );
}
