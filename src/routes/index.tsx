// ---------------------------------------------------------------------
// Home page: what Flux is, a search for where and when, some cars to
// start with, how booking works and the branches.
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { ArrowRightIcon, BadgeCheckIcon, CalendarCheckIcon, KeyRoundIcon, MapPinIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingCards } from "@/components/shared/LoadingCards";
import { CarCard } from "@/features/cars/CarCard";
import { CarSearchBar } from "@/features/cars/CarSearchBar";
import { useBranches } from "@/features/cars/useCatalog";
import { EMPTY_CAR_SEARCH, changeCarSearch } from "@/store/slices/carSearchSlice";
import { useAppDispatch } from "@/store/hooks";
import { fetchCars } from "@/services/catalogService";
import type { CarSearch } from "@/services/catalogService";
import type { CarSummary } from "@/types/site";

export const Route = createFileRoute("/")({
  head: () => pageTitle("Rent a car"),
  component: HomePage,
});

// How many cars the home page shows.
const FEATURED_CAR_COUNT = 6;

const STEPS = [
  {
    icon: BadgeCheckIcon,
    title: "Get your licence checked",
    text: "Sign up and send a photo of your driving licence. We check it once, usually within a day.",
  },
  {
    icon: CalendarCheckIcon,
    title: "Book online",
    text: "Pick a car and your times, see the full price straight away and sign the agreement online.",
  },
  {
    icon: KeyRoundIcon,
    title: "Pick it up",
    text: "We confirm your booking. Pay at the branch when you collect the keys.",
  },
];

function HomePage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { branches } = useBranches();
  const [cars, setCars] = useState<CarSummary[] | null>(null);

  // A few cars to start with (the cheapest, from any branch).
  useEffect(() => {
    let cancelled = false;
    fetchCars(EMPTY_CAR_SEARCH)
      .then((found) => {
        if (!cancelled) {
          setCars(found.slice(0, FEATURED_CAR_COUNT));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCars([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function handleSearch(changes: Partial<CarSearch>) {
    dispatch(changeCarSearch(changes));
    void navigate({ to: "/cars" });
  }

  return (
    <>
      {/* The big welcome at the top */}
      <section className="relative -mt-2 overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/35 via-card to-background px-5 py-12 sm:px-10 sm:py-16">
        <div className="flex max-w-2xl flex-col gap-4">
          <p className="text-sm font-medium text-sky-300">Car rental across Australia</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            The right car, booked in minutes.
          </h1>
          <p className="text-lg text-muted-foreground">
            See every car, its real price and when it's free. Book online and pick it up at your
            nearest Flux branch.
          </p>
        </div>
        <div className="mt-8">
          <CarSearchBar onSearch={handleSearch} />
        </div>
      </section>

      {/* A few cars */}
      <section className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Cars from great prices</h2>
            <p className="text-muted-foreground">Prices per day, GST included.</p>
          </div>
          <Button variant="ghost" render={<Link to="/cars" />} nativeButton={false}>
            All cars <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
        <FeaturedCars cars={cars} />
      </section>

      {/* How it works */}
      <section className="grid gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <div key={step.title} className="flex flex-col gap-3 rounded-2xl border bg-card p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <step.icon aria-hidden="true" className="size-5" />
              </span>
              <span className="text-sm text-muted-foreground">Step {index + 1}</span>
            </div>
            <h3 className="font-semibold">{step.title}</h3>
            <p className="text-sm text-muted-foreground">{step.text}</p>
          </div>
        ))}
      </section>

      {/* Branches */}
      {branches.length > 0 && (
        <section className="flex flex-col gap-5">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">Our branches</h2>
            <Button variant="ghost" render={<Link to="/branches" />} nativeButton={false}>
              Opening hours <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {branches.map((branch) => (
              <li key={branch.id}>
                <button
                  type="button"
                  onClick={() => handleSearch({ branchId: branch.id })}
                  className="flex w-full items-start gap-3 rounded-2xl border bg-card p-4 text-left transition-colors hover:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/50 outline-none"
                >
                  <MapPinIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sky-300" />
                  <span className="flex flex-col">
                    <span className="font-medium">{branch.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {branch.city} · {branch.car_count} cars
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function FeaturedCars({ cars }: { cars: CarSummary[] | null }) {
  if (cars === null) {
    return <LoadingCards count={3} />;
  }
  if (cars.length === 0) {
    return <p className="text-muted-foreground">No cars are on the website right now. Check back soon.</p>;
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cars.map((car) => (
        <CarCard key={car.id} car={car} />
      ))}
    </div>
  );
}
