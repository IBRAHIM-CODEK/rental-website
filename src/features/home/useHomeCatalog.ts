// ---------------------------------------------------------------------
// The numbers the home page shows, worked out from the cars that are
// really on the website right now (the same list the car search uses),
// so nothing on the home page is made up:
//   * the cheapest few cars,
//   * for each car type: how many there are and the lowest daily rate,
//   * how many cars, branches and cities there are in total.
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import { fetchCars } from "@/services/catalogService";
import { EMPTY_CAR_SEARCH } from "@/store/slices/carSearchSlice";
import type { Branch, CarCategory, CarSummary } from "@/types/site";

// How many cars the "cars to start with" row shows.
const FEATURED_CAR_COUNT = 4;

export interface CarTypeSummary {
  category: CarCategory;
  carCount: number;
  lowestDailyRate: number;
}

export interface HomeCatalog {
  // null while loading.
  featuredCars: CarSummary[] | null;
  carTypes: CarTypeSummary[];
  totalCars: number;
  lowestDailyRate: number | null;
  failed: boolean;
}

// The order the car types are shown in (small to big).
const TYPE_ORDER: CarCategory[] = ["economy", "compact", "midsize", "suv", "van", "luxury"];

export function useHomeCatalog(): HomeCatalog {
  const [cars, setCars] = useState<CarSummary[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchCars(EMPTY_CAR_SEARCH)
      .then((found) => {
        if (!cancelled) {
          setCars(found);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCars([]);
          setFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (cars === null) {
    return { featuredCars: null, carTypes: [], totalCars: 0, lowestDailyRate: null, failed };
  }

  // The list comes sorted by daily rate, cheapest first.
  const featuredCars = cars.slice(0, FEATURED_CAR_COUNT);

  const carTypes: CarTypeSummary[] = [];
  for (const category of TYPE_ORDER) {
    const ofThisType = cars.filter((car) => car.category === category);
    if (ofThisType.length > 0) {
      carTypes.push({
        category,
        carCount: ofThisType.length,
        lowestDailyRate: Math.min(...ofThisType.map((car) => car.daily_rate)),
      });
    }
  }

  let lowestDailyRate: number | null = null;
  if (cars.length > 0) {
    lowestDailyRate = Math.min(...cars.map((car) => car.daily_rate));
  }

  return { featuredCars, carTypes, totalCars: cars.length, lowestDailyRate, failed };
}

// How many different cities the open branches are in.
export function countCities(branches: Branch[]): number {
  return new Set(branches.map((branch) => branch.city.trim().toLowerCase())).size;
}
