// ---------------------------------------------------------------------
// The catalog: branches, cars, prices and the rental terms.
// Anyone can call these, signed in or not.
// ---------------------------------------------------------------------
import { callSite } from "./callSite";
import type { Branch, CarDetails, CarSummary, Quote, RentalTerms } from "@/types/site";

// What the car search can filter by. Empty text / null = any.
export interface CarSearch {
  branchId: string;
  // A city (any of its branches). Used only when no branch is picked.
  // The database search doesn't know cities, so the car search keeps
  // the cars at that city's branches (see searchCars).
  city: string;
  category: string;
  transmission: string;
  minSeats: number | null;
  maxDailyRate: number | null;
  // Both ISO times, or both "": with times, only cars free for the
  // whole time are listed.
  pickupAt: string;
  returnAt: string;
  text: string;
}

// "" -> null, so the database treats it as "any".
function emptyToNull(value: string): string | null {
  if (value.trim() === "") {
    return null;
  }
  return value;
}

export function fetchBranches(): Promise<Branch[]> {
  return callSite<Branch[]>("site_branches");
}

export function fetchCars(search: CarSearch): Promise<CarSummary[]> {
  return callSite<CarSummary[]>("site_cars", {
    branch: emptyToNull(search.branchId),
    car_category: emptyToNull(search.category),
    car_transmission: emptyToNull(search.transmission),
    min_seats: search.minSeats,
    max_daily_rate: search.maxDailyRate,
    pickup: emptyToNull(search.pickupAt),
    return_by: emptyToNull(search.returnAt),
    search: emptyToNull(search.text),
  });
}

// One car, or null if it isn't on the website (any more).
export function fetchCar(carId: string): Promise<CarDetails | null> {
  return callSite<CarDetails | null>("site_car", { target_car_id: carId });
}

export interface QuoteRequest {
  carId: string;
  pickupBranchId: string;
  returnBranchId: string;
  pickupAt: string;
  returnAt: string;
}

export function fetchQuote(request: QuoteRequest): Promise<Quote> {
  return callSite<Quote>("site_quote", {
    target_car_id: request.carId,
    pickup_branch: request.pickupBranchId,
    return_branch: request.returnBranchId,
    pickup: request.pickupAt,
    return_by: request.returnAt,
  });
}

export function fetchRentalTerms(): Promise<RentalTerms> {
  return callSite<RentalTerms>("site_rental_terms");
}
