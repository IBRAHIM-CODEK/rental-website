// ---------------------------------------------------------------------
// The catalog: branches, cars, prices and the rental terms.
// Anyone can call these, signed in or not.
// ---------------------------------------------------------------------
import { callSite } from "./callSite";
import { sharedRequest } from "./sharedRequest";
import { isUuid } from "@/lib/isUuid";
import type { Branch, CarDetails, CarSummary, Quote, Region, RentalTerms } from "@/types/site";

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

// Callers at the same moment share one request (the home page asks
// from several places at once).
export function fetchBranches(): Promise<Branch[]> {
  return sharedRequest("site_branches", 0, () => callSite<Branch[]>("site_branches"));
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
// The car page and the booking page after it both need the car: the
// answer is reused for a few seconds so going from one to the other
// doesn't ask twice. Booking or cancelling forgets it (bookingsService).
const CAR_KEEP_MS = 15_000;

export function carRequestKey(carId: string): string {
  return `site_car:${carId}`;
}

// An id that can't be a car's (a mistyped link) is "no such car".
export function fetchCar(carId: string): Promise<CarDetails | null> {
  if (!isUuid(carId)) {
    return Promise.resolve(null);
  }
  return sharedRequest(carRequestKey(carId), CAR_KEEP_MS, () =>
    callSite<CarDetails | null>("site_car", { target_car_id: carId }),
  );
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

// The country, currency and time zone. Needed before anything can show.
export function fetchRegion(): Promise<Region> {
  return sharedRequest("site_region", 0, () => callSite<Region>("site_region"));
}

export function fetchRentalTerms(): Promise<RentalTerms> {
  return callSite<RentalTerms>("site_rental_terms");
}
