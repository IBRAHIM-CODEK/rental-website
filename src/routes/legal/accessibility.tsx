// ---------------------------------------------------------------------
// Accessibility statement: what the website does for people using a
// keyboard, screen reader or reduced motion, the known gaps, and how
// to get help. Aim: WCAG 2.2 level AA.
// ---------------------------------------------------------------------
import { createFileRoute } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { BusinessEmail } from "@/features/legal/BusinessDetails";
import { LegalPage } from "@/features/legal/LegalPage";

export const Route = createFileRoute("/legal/accessibility")({
  head: () => pageTitle("Accessibility"),
  component: AccessibilityPage,
});

function AccessibilityPage() {
  return (
    <LegalPage
      title="Accessibility"
      intro={
        <p>
          Everyone should be able to find and book a car. We build this website to meet the Web
          Content Accessibility Guidelines (WCAG) 2.2 at level AA.
        </p>
      }
    >
      <section aria-labelledby="what-works">
        <h2 id="what-works">What the website does</h2>
        <ul>
          <li>
            Every page works with a keyboard alone, with a visible outline on whatever has focus.
          </li>
          <li>A "Skip to content" link is the first thing on every page.</li>
          <li>
            Pages have real headings, labelled forms and clear error messages that screen readers
            announce.
          </li>
          <li>
            If you turn on "reduce motion" in your device's settings, the moving effects stop and
            everything appears in place.
          </li>
          <li>Text can be enlarged to 200% and the pages reflow to fit small screens.</li>
          <li>Colours are chosen for strong contrast on the dark background.</li>
        </ul>
      </section>

      <section aria-labelledby="known-gaps">
        <h2 id="known-gaps">Known gaps</h2>
        <ul>
          <li>
            The large moving bands of city names on the home page are decoration and are hidden from
            screen readers; the same cities are listed as buttons right above them.
          </li>
          <li>
            Uploaded licence photos and PDFs can't be described automatically. Staff check them by
            eye; if you can't send photos, ask at a branch and we will check your licence in person.
          </li>
        </ul>
      </section>

      <section aria-labelledby="help">
        <h2 id="help">Need help or found a problem?</h2>
        <p>
          If anything on the website is hard to use, email us at <BusinessEmail /> or call us, and
          tell us the page and what happened. We can take your booking by phone or at a branch in
          the meantime, at the same price.
        </p>
      </section>
    </LegalPage>
  );
}
