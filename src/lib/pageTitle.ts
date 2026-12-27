// ---------------------------------------------------------------------
// Page titles. Every page sets its own title (what the browser tab and
// screen readers say), with what is unique about the page first:
//   "Sign in | Flux car rental"
//
// Use it in a route's head option:
//   createFileRoute("/sign-in")({ head: () => pageTitle("Sign in"), ... })
// <HeadContent /> in routes/__root.tsx puts the title in the page.
// ---------------------------------------------------------------------
export const SITE_NAME = "Flux car rental";

export function pageTitle(page: string) {
  return { meta: [{ title: `${page} | ${SITE_NAME}` }] };
}
