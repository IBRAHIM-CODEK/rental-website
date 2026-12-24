// ---------------------------------------------------------------------
// Privacy policy, written for the Australian Privacy Principles (APPs)
// in the Privacy Act 1988. It describes what the system really keeps
// (see the admin panel's tables), so update it when that changes.
// ---------------------------------------------------------------------
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { BusinessEmail, BusinessName } from "@/features/legal/BusinessDetails";
import { LegalPage } from "@/features/legal/LegalPage";
import { PRIVACY_REQUEST_DAYS, RECORD_YEARS } from "@/features/legal/policySettings";

export const Route = createFileRoute("/legal/privacy")({
  head: () => pageTitle("Privacy policy"),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro={
        <p>
          What <BusinessName /> collects about you, why we need it, who can see it, and how you can see, correct or
          ask about it. We follow the Australian Privacy Principles in the Privacy Act 1988 (Cth).
        </p>
      }
    >
      <section aria-labelledby="what-we-collect">
        <h2 id="what-we-collect">What we collect</h2>
        <p>We only ask for what we need to rent you a car and keep it safe.</p>
        <h3>Your account</h3>
        <ul>
          <li>Your full name, email address, phone number and city.</li>
          <li>Your password, which only the sign-in service holds. Our staff can't see it.</li>
          <li>
            If you sign in with Google: your name and email address from your Google account. We don't get your
            Google password or anything else in it.
          </li>
        </ul>
        <h3>Your driver licence</h3>
        <ul>
          <li>Your date of birth, licence number, the state that issued it and its expiry date.</li>
          <li>The photos or PDF of your licence you send us, so our staff can check it before you drive.</li>
        </ul>
        <h3>Your rentals</h3>
        <ul>
          <li>
            Your bookings: the car, branches and times, the price, and the name you type to sign the rental
            agreement.
          </li>
          <li>Payments made at the branch, and the tax invoices for them.</li>
          <li>
            Traffic and toll fines for times a car was rented to you, so we can pass them on as the law allows.
          </li>
          <li>
            Where the car is. Our cars have GPS trackers that record the car's location and speed, including while
            you rent it. We use this to find the car, recover it if it is stolen and handle accidents, damage and
            fines.
          </li>
        </ul>
        <h3>When you contact us</h3>
        <ul>
          <li>Questions about a car, complaints and what you tell us in them, and our replies.</li>
          <li>Messages we send you in your account.</li>
        </ul>
        <h3>What we don't collect</h3>
        <ul>
          <li>
            Card or bank details. The website never asks for them: you pay at the branch when you pick up the car.
          </li>
          <li>
            Tracking or advertising data. The website has no analytics, advertising or social media trackers (see{" "}
            <Link to="/legal/cookies">cookies and storage</Link>).
          </li>
        </ul>
      </section>

      <section aria-labelledby="why">
        <h2 id="why">Why we collect it</h2>
        <ul>
          <li>To create your account and let you sign in.</li>
          <li>To check you hold a valid licence and are old enough to drive our cars.</li>
          <li>To take, change and cancel bookings, and to prepare the car for you.</li>
          <li>To issue tax invoices and keep the records tax law requires.</li>
          <li>To answer your questions and complaints.</li>
          <li>To look after our cars and deal with accidents, damage, theft, tolls and fines.</li>
          <li>To meet our legal obligations, for example when a court or the police lawfully ask for records.</li>
        </ul>
        <p>
          We don't sell your information and we don't use it for advertising. We only send you messages about your
          account and rentals.
        </p>
        <p>
          You don't have to give us your details, but without them we can't confirm a booking or let you drive a
          car. You can look at cars and prices without an account.
        </p>
      </section>

      <section aria-labelledby="who-sees-it">
        <h2 id="who-sees-it">Who can see it</h2>
        <ul>
          <li>
            <strong>Our staff</strong>, through our admin system. Each staff role only sees what its job needs, and
            the system keeps a log of what staff change.
          </li>
          <li>
            <strong>The services that run our website and database.</strong> Our data is stored with Supabase, a
            cloud database service. Some of their systems may be outside Australia; where your information is held
            or handled overseas, we take reasonable steps to make sure it is protected to the standard of the
            Australian Privacy Principles.
          </li>
          <li>
            <strong>Google</strong>, only if you choose to sign in with Google.
          </li>
          <li>
            <strong>Authorities that issue fines and tolls</strong>, when we nominate you as the driver for a time
            the car was rented to you.
          </li>
          <li>
            <strong>Insurers, assessors and the police</strong>, when there is an accident, damage or theft, or when
            the law requires it.
          </li>
        </ul>
        <p>
          The car photos on this website load from Unsplash, a photo library. Like any website, Unsplash can see
          that your browser asked for a photo; it gets nothing from your account.
        </p>
      </section>

      <section aria-labelledby="keeping-it-safe">
        <h2 id="keeping-it-safe">Keeping it safe and how long we keep it</h2>
        <ul>
          <li>Everything is sent over encrypted connections (HTTPS).</li>
          <li>
            Database rules decide what each person can read: you can only see your own account, bookings and
            messages.
          </li>
          <li>Licence photos are stored privately and only staff who check licences can open them.</li>
        </ul>
        <p>
          We keep booking, payment and invoice records for at least {RECORD_YEARS} years, as tax law requires. When
          we no longer need information for any reason allowed by law, we delete it or remove what identifies you.
        </p>
      </section>

      <section aria-labelledby="your-choices">
        <h2 id="your-choices">Seeing and correcting your information</h2>
        <p>
          You can see and change most of your details yourself under{" "}
          <Link to="/account/profile">Details and licence</Link> in your account. For a copy of everything we hold
          about you, or to correct anything you can't change there, write to us at <BusinessEmail />. We answer
          within {PRIVACY_REQUEST_DAYS} days. There is no charge to ask.
        </p>
        <p>
          If we can't give you something (for example, because it would affect someone else's privacy), we tell you
          why in writing.
        </p>
      </section>

      <section aria-labelledby="data-breaches">
        <h2 id="data-breaches">If something goes wrong</h2>
        <p>
          If your information is lost or seen by someone who shouldn't see it, and that is likely to cause you
          serious harm, we will tell you and the Office of the Australian Information Commissioner (OAIC), as the
          Notifiable Data Breaches scheme requires, and tell you what you can do to protect yourself.
        </p>
      </section>

      <section aria-labelledby="privacy-complaints">
        <h2 id="privacy-complaints">Privacy complaints</h2>
        <p>
          Tell us first, at <BusinessEmail /> or through our <Link to="/legal/complaints">complaints process</Link>
          . We will look into it and reply in writing within {PRIVACY_REQUEST_DAYS} days.
        </p>
        <p>
          If you are not happy with our answer, you can complain to the OAIC at{" "}
          <a href="https://www.oaic.gov.au" rel="noreferrer">
            oaic.gov.au
          </a>{" "}
          or on 1300 363 992.
        </p>
      </section>

      <section aria-labelledby="changes">
        <h2 id="changes">Changes to this policy</h2>
        <p>
          When we change this policy we update the date at the top. If a change affects how we use information we
          already hold, we will tell you in your account first.
        </p>
      </section>
    </LegalPage>
  );
}
