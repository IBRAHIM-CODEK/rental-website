// ---------------------------------------------------------------------
// What the header and the phone menu share: the links, and the logo.
// Kept apart from the menus so they can load on their own (see
// SiteHeader: the menus are only downloaded when they are needed).
// ---------------------------------------------------------------------
import type { LinkProps } from "@tanstack/react-router";

export interface NavLink {
  label: string;
  to: LinkProps["to"];
}

// The links everyone sees.
export const PUBLIC_LINKS: NavLink[] = [
  { label: "Cars", to: "/cars" },
  { label: "Branches", to: "/branches" },
];

// The links customers see once signed in.
export const ACCOUNT_LINKS: NavLink[] = [
  { label: "My bookings", to: "/account/bookings" },
  { label: "Help", to: "/account/help" },
];
