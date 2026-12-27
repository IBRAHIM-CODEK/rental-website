// ---------------------------------------------------------------------
// Complaints policy. It follows the steps the system really uses: a
// complaint made on the Complaints page goes to the admin panel's
// Complaints page, a staff member is assigned, and it can only be
// marked resolved with a written resolution the customer can read.
// The guiding standard is AS 10002:2022 (complaint management).
// ---------------------------------------------------------------------
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { BusinessEmail } from "@/features/legal/BusinessDetails";
import { LegalPage } from "@/features/legal/LegalPage";
import { COMPLAINT_ACKNOWLEDGE_BUSINESS_DAYS, COMPLAINT_RESOLVE_DAYS } from "@/features/legal/policySettings";

export const Route = createFileRoute("/legal/complaints")({
  head: () => pageTitle("Complaints policy"),
  component: ComplaintsPolicyPage,
});

function ComplaintsPolicyPage() {
  return (
    <LegalPage
      title="Complaints policy"
      intro={
        <p>
          If something went wrong, we want to hear about it. Here is how to tell us, what happens next and how long
          it takes. Making a complaint is free and never affects your future bookings.
        </p>
      }
    >
      <section aria-labelledby="how-to-complain">
        <h2 id="how-to-complain">How to make a complaint</h2>
        <ul>
          <li>
            <strong>About a booking:</strong> sign in and go to{" "}
            <Link to="/account/complaints">Complaints</Link>
            . Pick the booking, sum it up in a few words and tell us what happened. You can also start from the
            booking itself: open it under Bookings and choose Make a complaint. This is the fastest way: it goes
            straight to our team with the booking attached.
          </li>
          <li>
            <strong>About anything else</strong>, or if you'd rather not use the website: email us at{" "}
            <BusinessEmail />, call us, or tell the staff at any branch. We will record it for you.
          </li>
        </ul>
        <p>
          You can ask someone else (a family member, friend or advocate) to complain for you. If you need help
          writing it down, ask us and we will help.
        </p>
      </section>

      <section aria-labelledby="what-happens">
        <h2 id="what-happens">What happens next</h2>
        <p>You can follow your complaint under Complaints in your account. It goes through these steps:</p>
        <ol>
          <li>
            <strong>Received.</strong> We confirm we have it within {COMPLAINT_ACKNOWLEDGE_BUSINESS_DAYS} business
            days.
          </li>
          <li>
            <strong>Being looked at.</strong> A named staff member is put in charge of it. They look at the booking,
            the car's records and anything you sent, and may contact you for more details.
          </li>
          <li>
            <strong>Resolved.</strong> We write down what we found and what we will do, and you can read it in your
            account. We can't mark a complaint resolved without that written answer.
          </li>
          <li>
            <strong>Closed.</strong> Once you have our answer. If you're not happy with it, tell us and we will look
            at it again.
          </li>
        </ol>
        <p>
          We aim to resolve complaints within {COMPLAINT_RESOLVE_DAYS} days. If it will take longer (for example,
          because we are waiting on an insurer or repairer), we tell you why and when to expect an answer. We send
          updates to Messages in your account.
        </p>
      </section>

      <section aria-labelledby="how-we-handle">
        <h2 id="how-we-handle">How we handle complaints</h2>
        <ul>
          <li>We treat every complaint fairly and look at the facts, not who made it.</li>
          <li>Only the staff who need to see your complaint can see it.</li>
          <li>
            We keep a history of each complaint (notes, status changes and who handled it), so nothing gets lost
            when it moves between staff.
          </li>
          <li>We use complaints to find and fix problems, so they don't happen to anyone else.</li>
        </ul>
      </section>

      <section aria-labelledby="fines">
        <h2 id="fines">Traffic fines and tolls</h2>
        <p>
          Fines are issued by the government agency named on the notice, not by us. If you think a fine is wrong,
          follow the review steps on the notice. If you think we nominated the wrong driver or the wrong rental,
          make a complaint about that booking and we will check our records.
        </p>
      </section>

      <section aria-labelledby="escalate">
        <h2 id="escalate">If you're still not happy</h2>
        <p>You can contact an independent body at any time:</p>
        <ul>
          <li>
            <strong>Consumer issues</strong> (prices, refunds, faulty service): the fair trading or consumer affairs
            office in your state or territory, for example{" "}
            <a href="https://www.fairtrading.nsw.gov.au" rel="noreferrer">
              NSW Fair Trading
            </a>
            .
          </li>
          <li>
            <strong>Privacy issues</strong>: the Office of the Australian Information Commissioner at{" "}
            <a href="https://www.oaic.gov.au" rel="noreferrer">
              oaic.gov.au
            </a>{" "}
            or 1300 363 992.
          </li>
          <li>
            <strong>Your rights under the Australian Consumer Law</strong>: the ACCC at{" "}
            <a href="https://www.accc.gov.au" rel="noreferrer">
              accc.gov.au
            </a>
            .
          </li>
        </ul>
      </section>
    </LegalPage>
  );
}
