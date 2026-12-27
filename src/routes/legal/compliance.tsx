// ---------------------------------------------------------------------
// Compliance: the Australian laws and standards Flux follows, each with
// how the website and admin system keep to it. Only claims the system
// really backs up belong here.
// ---------------------------------------------------------------------
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { LegalPage } from "@/features/legal/LegalPage";
import { RECORD_YEARS } from "@/features/legal/policySettings";

export const Route = createFileRoute("/legal/compliance")({
  head: () => pageTitle("Compliance"),
  component: CompliancePage,
});

function CompliancePage() {
  return (
    <LegalPage
      title="Compliance"
      intro={<p>The Australian laws and standards we follow, and how this website and our systems keep to them.</p>}
    >
      <section aria-labelledby="consumer-law">
        <h2 id="consumer-law">Australian Consumer Law</h2>
        <ul>
          <li>
            Prices are shown in full: the daily rate includes GST, and every fee that can apply (extra kilometres,
            late return, cleaning, refuelling) is listed in the <Link to="/terms">rental terms</Link> before you
            book.
          </li>
          <li>
            Our services come with guarantees that can't be excluded under the Australian Consumer Law. Nothing in
            our terms takes them away.
          </li>
        </ul>
      </section>

      <section aria-labelledby="tax">
        <h2 id="tax">GST and tax invoices</h2>
        <ul>
          <li>Our tax invoices show our ABN and the GST amount, and you can open and print them in your account.</li>
          <li>We keep invoices and payment records for at least {RECORD_YEARS} years, as tax law requires.</li>
        </ul>
      </section>

      <section aria-labelledby="privacy">
        <h2 id="privacy">Privacy Act 1988</h2>
        <ul>
          <li>
            We handle personal information under the Australian Privacy Principles, as set out in our{" "}
            <Link to="/legal/privacy">privacy policy</Link>.
          </li>
          <li>
            Database rules decide who can see what: customers only see their own records, and staff roles only see
            what their job needs.
          </li>
          <li>We tell affected people and the OAIC about serious data breaches, as the law requires.</li>
          <li>We send only account and rental messages, never marketing, as the Spam Act 2003 expects.</li>
        </ul>
      </section>

      <section aria-labelledby="licences">
        <h2 id="licences">Driver licences and age</h2>
        <ul>
          <li>
            Our staff check every customer's driver licence before they can book, and check it again whenever the
            licence details change.
          </li>
          <li>The youngest age to drive and other rules are in the rental terms, and apply to every booking.</li>
        </ul>
      </section>

      <section aria-labelledby="signing">
        <h2 id="signing">Signing online</h2>
        <p>
          You sign the rental agreement by typing your full name. Under the Electronic Transactions Act 1999 this is
          as valid as signing on paper. We keep the agreement version you signed with your booking.
        </p>
      </section>

      <section aria-labelledby="fines">
        <h2 id="fines">Fines and tolls</h2>
        <p>
          When a traffic fine or toll notice arrives for a time a car was rented to you, we record it against that
          booking, show it under Fines in your account, and nominate the driver as the issuing agency allows.
        </p>
      </section>

      <section aria-labelledby="complaints">
        <h2 id="complaints">Complaints</h2>
        <p>
          Our <Link to="/legal/complaints">complaints process</Link> follows the Australian standard for complaint
          management (AS 10002:2022): it is free, every complaint has a named owner, and none can be closed without
          a written answer.
        </p>
      </section>

      <section aria-labelledby="accessibility">
        <h2 id="accessibility">Accessibility</h2>
        <p>
          This website is built to meet WCAG 2.2 level AA. See our <Link to="/legal/accessibility">accessibility
          statement</Link> for details and known gaps.
        </p>
      </section>
    </LegalPage>
  );
}
