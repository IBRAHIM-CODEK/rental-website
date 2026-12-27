// ---------------------------------------------------------------------
// The numbers the home page shows, worked out from the cars that are
// really on the website right now (the same list the car search uses),
// so nothing on the home page is made up:
//   * the cheapest few cars,
//   * for each car type: how many there are and the lowest daily rate.
// (The live numbers further down have their own check: useLiveFleet.)
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import { fetchCars } from "@/services/catalogService";
import { EMPTY_CAR_SEARCH } from "@/store/slices/carSearchSlice";
import type { CarCategory, CarSummary } from "@/types/site";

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
    return { featuredCars: null, carTypes: [], failed };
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

  return { featuredCars, carTypes, failed };
}

