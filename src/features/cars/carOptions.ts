// ---------------------------------------------------------------------
// Words for the car values the database stores ("suv" -> "SUV"), and
// the choices for the car search.
// ---------------------------------------------------------------------
import type { SelectOption } from "@/types/options";
import type { CarCategory, FuelType, Transmission } from "@/types/site";
import { formatPrice } from "@/lib/format";
import { getRegion } from "@/lib/region";

export const CATEGORY_LABELS: Record<CarCategory, string> = {
  economy: "Economy",
  compact: "Compact",
  midsize: "Mid-size",
  suv: "SUV",
  van: "Van",
  luxury: "Luxury",
};

export const TRANSMISSION_LABELS: Record<Transmission, string> = {
  automatic: "Automatic",
  manual: "Manual",
};

export const FUEL_LABELS: Record<FuelType, string> = {
  petrol: "Petrol",
  diesel: "Diesel",
  hybrid: "Hybrid",
  electric: "Electric",
};

// "" means "any" in every search dropdown.
export const CATEGORY_CHOICES: SelectOption[] = [
  { value: "", label: "Any type" },
  { value: "economy", label: "Economy" },
  { value: "compact", label: "Compact" },
  { value: "midsize", label: "Mid-size" },
  { value: "suv", label: "SUV" },
  { value: "van", label: "Van" },
  { value: "luxury", label: "Luxury" },
];

export const TRANSMISSION_CHOICES: SelectOption[] = [
  { value: "", label: "Any gearbox" },
  { value: "automatic", label: "Automatic" },
  { value: "manual", label: "Manual" },
];

export const SEAT_CHOICES: SelectOption[] = [
  { value: "", label: "Any seats" },
  { value: "4", label: "4 or more" },
  { value: "5", label: "5 or more" },
  { value: "7", label: "7 or more" },
  { value: "8", label: "8 or more" },
];

// Up to a round number: 59 -> 60, 1240 -> 1500, 8700 -> 9000.
function roundUpPrice(amount: number): number {
  const step = 5 * 10 ** (Math.floor(Math.log10(amount)) - 1);
  return Math.ceil(amount / step) * step;
}

// "Up to $60 a day"... The steps follow the prices of the cars on the
// website, so they make sense in any currency.
export function priceChoices(): SelectOption[] {
  const limits = new Set<number>();
  for (const level of getRegion().daily_rate_levels) {
    if (level > 0) {
      limits.add(roundUpPrice(level));
    }
  }
  const choices: SelectOption[] = [{ value: "", label: "Any price" }];
  for (const limit of limits) {
    choices.push({ value: String(limit), label: `Up to ${formatPrice(limit)} a day` });
  }
  return choices;
}

// "Toyota Corolla 2024"
export function carName(car: { make: string; model: string; year?: number }): string {
  if (car.year === undefined) {
    return `${car.make} ${car.model}`;
  }
  return `${car.make} ${car.model} ${car.year}`;
}

// 1 -> "1 car", 4 -> "4 cars"
export function carCountText(count: number): string {
  if (count === 1) {
    return "1 car";
  }
  return `${count} cars`;
}
