// ---------------------------------------------------------------------
// The cities Flux is in. There is no separate list of cities: a city is
// any city that has an open branch in the admin panel (Branches page).
// So adding a branch in a new city there adds the city everywhere on
// the website (home page, search, car list) with no change here, and a
// city whose branches are all closed drops off by itself.
// ---------------------------------------------------------------------
import type { Branch } from "@/types/site";

// Each city once, A to Z. "sydney " and "Sydney" count as one city (the
// first spelling found is shown).
export function citiesOf(branches: Branch[]): string[] {
  const byKey = new Map<string, string>();
  for (const branch of branches) {
    const name = branch.city.trim();
    const key = name.toLowerCase();
    if (name !== "" && !byKey.has(key)) {
      byKey.set(key, name);
    }
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
}

// True when the branch is in the city (ignoring case and spaces).
export function isInCity(branch: Branch, city: string): boolean {
  return branch.city.trim().toLowerCase() === city.trim().toLowerCase();
}
