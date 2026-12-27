// ---------------------------------------------------------------------
// All the legal pages in one list, linked from the footer.
// ---------------------------------------------------------------------
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRightIcon } from "lucide-react";
import { usePageEntrance } from "@/lib/usePageEntrance";
import { pageTitle } from "@/lib/pageTitle";
import { RisingHeading } from "@/components/shared/RisingHeading";
import { BusinessDetails } from "@/features/legal/BusinessDetails";
import { LEGAL_PAGES } from "@/features/legal/legalPages";

export const Route = createFileRoute("/legal/")({
  head: () => pageTitle("Legal and policies"),
  component: LegalHubPage,
});

function LegalHubPage() {
  // The policies rise in one after another when the page opens.
  const scope = usePageEntrance<HTMLDivElement>("ul > li");

  return (
    <div ref={scope} className="grid gap-12 lg:grid-cols-12">
      <div className="flex flex-col gap-5 lg:col-span-9">
        <RisingHeading
          as="h1"
          text="Legal and policies"
          className="text-[clamp(2.75rem,7vw,6rem)] leading-[0.92] tracking-[-0.05em]"
        />
        <p className="max-w-2xl text-lg text-pretty text-foreground/85">
          How we look after your details, the rules for renting and for this website, and what to do
          if something goes wrong.
        </p>
      </div>

      <ul className="flex flex-col border-t lg:col-span-12">
        {LEGAL_PAGES.map((page) => (
          <li key={page.to} className="border-b">
            <Link
              to={page.to}
              className="group grid gap-2 py-6 outline-none focus-visible:bg-muted/40 sm:grid-cols-[1fr_1.2fr_auto] sm:items-center sm:gap-8"
            >
              <span className="text-[clamp(1.6rem,3.2vw,2.6rem)] leading-tight font-semibold tracking-[-0.035em] transition-[color,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3 group-hover:text-sky-300 motion-reduce:transition-none">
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
