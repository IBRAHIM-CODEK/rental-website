// ---------------------------------------------------------------------
// Where the business is: its country, currency, time zone, distance
// unit and tax. Staff set them on the admin panel's Pricing page, so
// the same website works in any country.
//
// RegionGate (components/layout) loads them before any page shows.
// After that they can be used straight away, but only inside components
// and functions: files are read before the settings have loaded.
// ---------------------------------------------------------------------
import type { Region } from "@/types/site";

let currentRegion: Region | null = null;

export function setRegion(region: Region): void {
  currentRegion = region;
}

// There is no fallback on purpose: a guessed currency or time zone
// would show wrong prices and times without anyone noticing.
export function getRegion(): Region {
  if (currentRegion === null) {
    throw new Error("The business settings haven't loaded yet.");
  }
  return currentRegion;
}

// "en-GB": English, with numbers and money written the country's way.
export function numberLocale(): string {
  return `en-${getRegion().country_code}`;
}

// 12345 -> "12,345"
export function formatNumber(value: number): string {
  return value.toLocaleString(numberLocale());
}

// 300 -> "300 km" or "300 mi". Already in the business's unit.
export function formatDistance(distance: number): string {
  return `${formatNumber(distance)} ${getRegion().distance_unit}`;
}

// "kilometre" or "mile".
export function distanceUnitName(): string {
  return getRegion().distance_unit === "mi" ? "mile" : "kilometre";
}

// "Australian dollars", "euros", "Pakistani rupees".
export function currencyName(): string {
  const parts = new Intl.NumberFormat("en", {
    style: "currency",
    currency: getRegion().currency_code,
    currencyDisplay: "name",
  }).formatToParts(2);
  const name = parts.find((part) => part.type === "currency");
  return name?.value ?? getRegion().currency_code;
}

// "Sydney time" for Australia/Sydney, "New York time" for America/New_York.
export function localTimeName(): string {
  const zone = getRegion().time_zone;
  if (!zone.includes("/")) {
    return zone;
  }
  return `${zone.slice(zone.lastIndexOf("/") + 1).replaceAll("_", " ")} time`;
}

// Does the business charge a tax (GST, VAT...)? Prices always include it.
export function chargesTax(): boolean {
  return getRegion().tax_rate > 0;
}

// "Prices include GST.", or "" when there is no tax.
export function taxSentence(): string {
  return chargesTax() ? `Prices include ${getRegion().tax_name}.` : "";
}
