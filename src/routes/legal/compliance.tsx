// ---------------------------------------------------------------------
// Compliance: the laws and standards Flux follows, each with
// how the website and admin system keep to it. Only claims the system
// really backs up belong here.
// ---------------------------------------------------------------------
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { LegalPage } from "@/features/legal/LegalPage";
import { ConsumerLaw, PrivacyLaw } from "@/features/legal/Laws";
import { chargesTax, getRegion } from "@/lib/region";

export const Route = createFileRoute("/legal/compliance")({
  head: () => pageTitle("Compliance"),
  component: CompliancePage,
});

function CompliancePage() {
  return (
    <LegalPage
      title="Compliance"
      intro={
        <p>The laws and standards we follow, and how this website and our systems keep to them.</p>
      }
    >
      <section aria-labelledby="consumer-law">
        <h2 id="consumer-law">Consumer law</h2>
        <ul>
          <li>
            Prices are shown in full: the daily rate includes any tax, and every fee that can apply
            (extra distance, late return, cleaning, refuelling) is listed in the{" "}
            <Link to="/terms">rental terms</Link> before you book.
          </li>
          <li>
            Nothing in our terms takes away the rights you have under <ConsumerLaw />.
          </li>
        </ul>
      </section>

      <section aria-labelledby="tax">
        <h2 id="tax">Tax and invoices</h2>
        <ul>
          <li>
            {chargesTax() && (
              <>
                Our tax invoices show our {getRegion().tax_number_label} and the{" "}
                {getRegion().tax_name} amount.{" "}
              </>
            )}
            You can open and print your invoices in your account.
          </li>
          <li>We keep invoices and payment records for as long as tax law requires.</li>
        </ul>
      </section>

      <section aria-labelledby="privacy">
        <h2 id="privacy">Privacy</h2>
        <ul>
          <li>
            We handle personal information under <PrivacyLaw />, as set out in our{" "}
            <Link to="/legal/privacy">privacy policy</Link>.
          </li>
          <li>
            Database rules decide who can see what: customers only see their own records, and staff
            roles only see what their job needs.
          </li>
          <li>
            We tell affected people, and the privacy regulator, about serious data breaches as the
            law requires.
          </li>
          <li>We send only account and rental messages, never marketing.</li>
        </ul>
      </section>

      <section aria-labelledby="licences">
        <h2 id="licences">Driver licences and age</h2>
        <ul>
          <li>
            Our staff check every customer's driver licence before they can book, and check it again
            whenever the licence details change.
          </li>
          <li>
            The youngest age to drive and other rules are in the rental terms, and apply to every
            booking.
          </li>
        </ul>
      </section>

      <section aria-labelledby="signing">
        <h2 id="signing">Signing online</h2>
        <p>
          You sign the rental agreement by typing your full name, which is your electronic
          signature. We keep the agreement version you signed with your booking.
        </p>
      </section>

      <section aria-labelledby="fines">
        <h2 id="fines">Fines and tolls</h2>
        <p>
          When a traffic fine or toll notice arrives for a time a car was rented to you, we record
          it against that booking, show it under Fines in your account, and nominate the driver as
          the issuing agency allows.
        </p>
      </section>

      <section aria-labelledby="complaints">
        <h2 id="complaints">Complaints</h2>
        <p>
          Our <Link to="/legal/complaints">complaints process</Link> is open to everyone: it is
          free, every complaint has a named owner, and none can be closed without a written answer.
        </p>
      </section>

      <section aria-labelledby="accessibility">
        <h2 id="accessibility">Accessibility</h2>
        <p>
          This website is built to meet WCAG 2.2 level AA. See our{" "}
          <Link to="/legal/accessibility">accessibility statement</Link> for details and known gaps.
        </p>
      </section>
    </LegalPage>
  );
}
