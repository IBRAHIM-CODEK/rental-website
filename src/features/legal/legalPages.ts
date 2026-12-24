// ---------------------------------------------------------------------
// Every legal page, in the order they are listed (footer, the legal
// page's side menu and the /legal page).
// ---------------------------------------------------------------------
export interface LegalPageLink {
  to:
    | "/legal/privacy"
    | "/legal/website-terms"
    | "/terms"
    | "/legal/complaints"
    | "/legal/cookies"
    | "/legal/accessibility"
    | "/legal/compliance";
  title: string;
  // One line on what is in it.
  summary: string;
}

export const LEGAL_PAGES: LegalPageLink[] = [
  {
    to: "/legal/privacy",
    title: "Privacy policy",
    summary: "What we collect about you, why, who sees it, and how to see or correct it.",
  },
  {
    to: "/legal/website-terms",
    title: "Website terms of use",
    summary: "The rules for using this website and your Flux account.",
  },
  {
    to: "/terms",
    title: "Rental terms",
    summary: "The agreement you sign when you book a car, with its fees and limits.",
  },
  {
    to: "/legal/complaints",
    title: "Complaints policy",
    summary: "How to tell us something went wrong, what happens next and how long it takes.",
  },
  {
    to: "/legal/cookies",
    title: "Cookies and storage",
    summary: "What this website keeps in your browser. No tracking, no ads.",
  },
  {
    to: "/legal/accessibility",
    title: "Accessibility",
    summary: "How the website works with a keyboard, screen readers and motion turned off.",
  },
  {
    to: "/legal/compliance",
    title: "Compliance",
    summary: "The Australian laws and standards we follow, and how the website keeps to them.",
  },
];
