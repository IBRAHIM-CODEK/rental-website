// ---------------------------------------------------------------------
// Home page. From top to bottom:
//   1. the hero: night photo, headline and the car search
//   2. four facts about renting with Flux
//   3. car types (photo cards with real counts and prices)
//   4. a few cars to start with
//   5. live numbers (cars, branches, cities, lowest rate)
//   6. the four steps from search to keys
//   7. a closing call to action
//   8. the branches
// Everything shown comes from the database; nothing is made up.
// The animations are in each section's file (features/home/*), and
// only run when the visitor's device allows motion.
// ---------------------------------------------------------------------
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageTitle } from "@/lib/pageTitle";
import { LoadingCards } from "@/components/shared/LoadingCards";
import { CarCard, photoPriorityForCard } from "@/features/cars/CarCard";
import { useBranches } from "@/features/cars/useCatalog";
import { BranchPicker } from "@/features/home/BranchPicker";
import { CarTypes } from "@/features/home/CarTypes";
import { ClosingBanner } from "@/features/home/ClosingBanner";
import { FleetNumbers } from "@/features/home/FleetNumbers";
import { HomeHero } from "@/features/home/HomeHero";
import { HowItWorks } from "@/features/home/HowItWorks";
import { PromiseStrip } from "@/features/home/PromiseStrip";
import { useStaggerIn } from "@/features/home/useStaggerIn";
import { countCities, useHomeCatalog, type CarTypeSummary } from "@/features/home/useHomeCatalog";
import { changeCarSearch } from "@/store/slices/carSearchSlice";
import { useAppDispatch } from "@/store/hooks";
import type { CarSearch } from "@/services/catalogService";
import type { CarCategory, CarSummary } from "@/types/site";

export const Route = createFileRoute("/")({
  head: () => pageTitle("Rent a car"),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { branches } = useBranches();
  const catalog = useHomeCatalog();

  // Every way into the car list from here (the search, a car type, a
  // branch) sets the search first, then opens the list.
  function openCarList(changes: Partial<CarSearch>) {
    dispatch(changeCarSearch(changes));
    void navigate({ to: "/cars" });
  }

  // null while the cars are still loading (the cards show placeholders).
  let carTypes: CarTypeSummary[] | null = null;
  if (catalog.featuredCars !== null) {
    carTypes = catalog.carTypes;
  }

  return (
    <>
      <HomeHero onSearch={openCarList} />

      <div className="flex flex-col gap-24 pt-4 sm:gap-32">
        <PromiseStrip />

        <section aria-labelledby="types-title" className="flex flex-col gap-8">
          <SectionHeading
            id="types-title"
            title="Choose a car type"
            text="From small city cars to people-movers. Prices are per day and include GST."
          />
          <CarTypes carTypes={carTypes} onChoose={(category: CarCategory) => openCarList({ category })} />
        </section>

        <section aria-labelledby="cars-title" className="flex flex-col gap-8">
          <SectionHeading
            id="cars-title"
            title="Good value right now"
            text="The lowest daily rates on the website today."
            action={
              <Button variant="outline" render={<Link to="/cars" />} nativeButton={false}>
                All cars <ArrowRightIcon data-icon="inline-end" />
              </Button>
            }
          />
          <FeaturedCars cars={catalog.featuredCars} failed={catalog.failed} />
        </section>

        <FleetNumbers
          totalCars={catalog.totalCars}
          branchCount={branches.length}
          cityCount={countCities(branches)}
          lowestDailyRate={catalog.lowestDailyRate}
        />

        <HowItWorks />

        <ClosingBanner />

        {branches.length > 0 && (
          <section aria-labelledby="branches-title" className="flex flex-col gap-8">
            <SectionHeading
              id="branches-title"
              title="Pick up near you"
              text="Choose a branch to see the cars waiting there."
              action={
                <Button variant="outline" render={<Link to="/branches" />} nativeButton={false}>
                  Opening hours <ArrowRightIcon data-icon="inline-end" />
                </Button>
              }
            />
            <BranchPicker branches={branches} onChoose={(branchId) => openCarList({ branchId })} />
          </section>
        )}
      </div>
    </>
  );
}

interface SectionHeadingProps {
  id: string;
  title: string;
  text: string;
  action?: React.ReactNode;
}

function SectionHeading({ id, title, text, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex max-w-2xl flex-col gap-3">
        <h2 id={id} className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h2>
        <p className="text-muted-foreground">{text}</p>
      </div>
      {action}
    </div>
  );
}

interface FeaturedCarsProps {
  cars: CarSummary[] | null;
  failed: boolean;
}

function FeaturedCars({ cars, failed }: FeaturedCarsProps) {
  const scope = useStaggerIn<HTMLDivElement>("[data-car]", cars !== null && cars.length > 0);

  if (cars === null) {
    return <LoadingCards count={4} className="h-80" />;
  }
  if (failed) {
    return <p className="text-muted-foreground">The cars couldn't load. Refresh the page to try again.</p>;
  }
  if (cars.length === 0) {
    return <p className="text-muted-foreground">No cars are on the website right now. Check back soon.</p>;
  }
  return (
    <div ref={scope} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cars.map((car, index) => (
        <div key={car.id} data-car className="flex">
          <CarCard car={car} photoPriority={photoPriorityForCard(index)} />
        </div>
      ))}
    </div>
  );
}
