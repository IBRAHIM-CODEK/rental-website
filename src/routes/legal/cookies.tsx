// ---------------------------------------------------------------------
// Cookies and storage: exactly what the website keeps in the browser.
// Today that is only the sign-in session (Supabase keeps it in local
// storage). Update this page if anything else is ever stored.
// ---------------------------------------------------------------------
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { LegalPage } from "@/features/legal/LegalPage";

export const Route = createFileRoute("/legal/cookies")({
  head: () => pageTitle("Cookies and storage"),
  component: CookiesPage,
});

function CookiesPage() {
  return (
    <LegalPage
      title="Cookies and storage"
      intro={<p>This website keeps as little as possible in your browser, and nothing that tracks you.</p>}
    >
      <section aria-labelledby="what-we-store">
        <h2 id="what-we-store">What we keep in your browser</h2>
        <ul>
          <li>
            <strong>Your sign-in.</strong> When you sign in, your browser keeps a sign-in token in its local
            storage, so you stay signed in between visits. It is removed when you sign out.
          </li>
          <li>
            <strong>Your search</strong> (the city, dates and filters you chose) is kept only while the page is
            open, so going to a car and back doesn't lose it. It is gone when you close the tab.
          </li>
        </ul>
        <p>That's all. We don't set cookies of our own, so there is no cookie banner to click through.</p>
      </section>

      <section aria-labelledby="what-we-dont">
        <h2 id="what-we-dont">What we don't use</h2>
        <ul>
          <li>No analytics or visitor tracking.</li>
          <li>No advertising, retargeting or social media pixels.</li>
          <li>No fonts or scripts loaded from other companies' servers.</li>
        </ul>
        <p>
          The car photos load from Unsplash, a photo library. Your browser asks Unsplash for each photo, the same as
          for any picture on the web; Unsplash gets nothing from your account. If you sign in with Google, Google
          may set its own cookies on its sign-in page.
        </p>
      </section>

      <section aria-labelledby="control">
        <h2 id="control">Clearing it</h2>
        <p>
          Signing out removes the sign-in token. You can also clear this website's data in your browser's settings
          at any time; you will just need to sign in again. More about what we do with your details is in our{" "}
          <Link to="/legal/privacy">privacy policy</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
