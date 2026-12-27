// ---------------------------------------------------------------------
// The frame of every legal page: a large title, a plain line on what
// the page is for and when it last changed, the text in one readable
// column, and the other legal pages in a menu at the side (under the
// text on phones). Every page ends with how to reach us.
//
// These are reading pages, so nothing moves here but the title, which
// rises in once like every page's (and the site-wide page change).
// ---------------------------------------------------------------------
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { RisingHeading } from "@/components/shared/RisingHeading";
import { BusinessDetails } from "./BusinessDetails";
import { LEGAL_PAGES } from "./legalPages";
import { POLICIES_UPDATED } from "./policySettings";
import "./legal.css";

interface LegalPageProps {
  title: string;
  // One or two sentences on what the page covers.
  intro: ReactNode;
  children: ReactNode;
  // Set false on a page that already ends with contact details.
  showContact?: boolean;
}

export function LegalPage({ title, intro, children, showContact = true }: LegalPageProps) {
  return (
    <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12">
      <div className="flex flex-col gap-5 lg:col-span-10">
        <RisingHeading
          as="h1"
          text={title}
          className="text-[clamp(2.75rem,7vw,6rem)] leading-[0.92] tracking-[-0.05em]"
        />
        <div className="flex max-w-2xl flex-col gap-2 text-lg text-pretty text-foreground/85">
          {intro}
        </div>
        <p className="text-sm text-muted-foreground">Last updated {POLICIES_UPDATED}</p>
      </div>

      <article className="legal-prose lg:col-span-8">
        {children}
        {showContact && (
          <section aria-labelledby="contact-us">
            <h2 id="contact-us">Contact us</h2>
            <BusinessDetails />
          </section>
        )}
      </article>

      <nav aria-label="Legal pages" className="lg:col-span-3 lg:col-start-10">
        <h2 className="mb-3 text-lg font-semibold tracking-tight">Other policies</h2>
        <ul className="flex flex-col border-l lg:sticky lg:top-28">
          {LEGAL_PAGES.map((page) => (
            <li key={page.to}>
              <Link
                to={page.to}
                className="-ml-px block border-l-2 border-transparent py-2 pl-4 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:border-sky-300 aria-[current=page]:font-medium aria-[current=page]:text-foreground"
              >
                {page.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
