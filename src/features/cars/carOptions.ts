// ---------------------------------------------------------------------
// Words for the car values the database stores ("suv" -> "SUV"), and
// the choices for the car search.
// ---------------------------------------------------------------------
import type { SelectOption } from "@/types/options";
import type { CarCategory, FuelType, Transmission } from "@/types/site";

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

export const PRICE_CHOICES: SelectOption[] = [
  { value: "", label: "Any price" },
  { value: "60", label: "Up to $60 a day" },
  { value: "90", label: "Up to $90 a day" },
  { value: "120", label: "Up to $120 a day" },
  { value: "200", label: "Up to $200 a day" },
];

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
