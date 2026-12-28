// ---------------------------------------------------------------------
// Website terms of use: the rules for using the website and an account.
// The rental itself is covered by the rental agreement (/terms).
// ---------------------------------------------------------------------
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { BusinessName } from "@/features/legal/BusinessDetails";
import { LegalPage } from "@/features/legal/LegalPage";
import { ConsumerLaw } from "@/features/legal/Laws";
import { chargesTax, currencyName, getRegion } from "@/lib/region";

export const Route = createFileRoute("/legal/website-terms")({
  head: () => pageTitle("Website terms of use"),
  component: WebsiteTermsPage,
});

function WebsiteTermsPage() {
  return (
    <LegalPage
      title="Website terms of use"
      intro={
        <p>
          The rules for using this website and your Flux account. Renting a car is covered by the{" "}
          <Link to="/terms" className="underline underline-offset-4">
            rental terms
          </Link>{" "}
          you sign when you book.
        </p>
      }
    >
      <section aria-labelledby="agreeing">
        <h2 id="agreeing">Using this website</h2>
        <p>
          This website is run by <BusinessName />. By using it you agree to these terms. Nothing in
          them takes away your rights under <ConsumerLaw />.
        </p>
      </section>

      <section aria-labelledby="your-account">
        <h2 id="your-account">Your account</h2>
        <ul>
          <li>
            You must be at least 18 to open an account, and old enough under the rental terms to
            drive.
          </li>
          <li>Give us true, current details, and keep them up to date in your account.</li>
          <li>One account per person. Don't book for someone else in your name.</li>
          <li>
            Keep your password to yourself. Tell us straight away if you think someone else has used
            your account.
          </li>
          <li>
            We may put an account on hold or close it if it is used to break these terms, the rental
            terms or the law. We will tell you why, unless the law stops us.
          </li>
        </ul>
      </section>

      <section aria-labelledby="bookings">
        <h2 id="bookings">Bookings and prices</h2>
        <ul>
          <li>
            Prices are in {currencyName()}
            {chargesTax() && ` and include ${getRegion().tax_name}`}. The price shown when you send
            a booking is the price for that booking.
          </li>
          <li>
            A booking you send is a request until our branch confirms it. If we can't confirm it
            (for example, because the car is no longer available), we tell you in your account and
            you pay nothing.
          </li>
          <li>
            You pay at the branch when you pick up the car. The website never asks for card details.
          </li>
          <li>
            Car photos show the model. The car you get may look a little different (for example, its
            colour).
          </li>
          <li>
            We work hard to keep the cars, prices and free dates right. If we make an obvious
            mistake, we will tell you and you can cancel without paying anything.
          </li>
        </ul>
      </section>

      <section aria-labelledby="fair-use">
        <h2 id="fair-use">Fair use</h2>
        <p>Please don't:</p>
        <ul>
          <li>try to get into accounts, data or parts of the system that aren't yours;</li>
          <li>send harmful code, or overload or copy the website with automated tools;</li>
          <li>send abusive, threatening or false messages to our staff.</li>
        </ul>
      </section>

      <section aria-labelledby="content">
        <h2 id="content">Our content</h2>
        <p>
          The Flux name, logo, text and design of this website belong to <BusinessName />. Car
          photos are used under the Unsplash licence. You may use the website for your own rentals,
          but not copy it for anything else.
        </p>
      </section>

      <section aria-labelledby="liability">
        <h2 id="liability">Our responsibility</h2>
        <p>
          We try to keep the website running and correct, but it may sometimes be unavailable or
          have mistakes. As far as the law allows, we are not responsible for loss caused by that.
          This does not limit any guarantee or right you have under <ConsumerLaw /> that can't be
          excluded.
        </p>
      </section>

      <section aria-labelledby="law">
        <h2 id="law">Law and changes</h2>
        <p>
          These terms are governed by the law of the place where our business is based (its address
          is below). If we change them, we update the date at the top of this page; the terms in
          place when you send a booking apply to that booking.
        </p>
        <p>
          See also our <Link to="/legal/privacy">privacy policy</Link> and{" "}
          <Link to="/legal/complaints">complaints policy</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
