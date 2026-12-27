// ---------------------------------------------------------------------
// Home page. From top to bottom:
//   1. the hero: a car at night whose headlights light the street, the
//      headline and the car search
//   2. four facts about renting with Flux
//   3. car types as a showroom: a list of names and one large photo that
//      changes as you scroll or point (a grid of cards on phones)
//   4. the cheapest cars
//   5. what is free right now, as one live sentence
//   6. the four steps along a road, with a car driving down it as you
//      scroll
//   7. the cities we're in (from the admin panel's branches) and every
//      branch as a list of very large names
//   8. a closing call to action over the night-road photo
// Everything shown comes from the database; nothing is made up.
// The animations are in each section's file (features/home/*). They
// only run when the visitor's device allows motion (see lib/motion.ts).
// ---------------------------------------------------------------------
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRemeasureOnGrowth } from "@/lib/useRemeasureOnGrowth";
import { pageTitle } from "@/lib/pageTitle";
import { citiesOf } from "@/features/cars/cities";
import { useBranches } from "@/features/cars/useCatalog";
import { BranchPicker } from "@/features/home/BranchPicker";
import { CarTypes } from "@/features/home/CarTypes";
import { CityBand } from "@/features/home/CityBand";
import { ClosingBanner } from "@/features/home/ClosingBanner";
import { FeaturedCars } from "@/features/home/FeaturedCars";
import { FleetNumbers } from "@/features/home/FleetNumbers";
import { HomeHero } from "@/features/home/HomeHero";
import { HowItWorks } from "@/features/home/HowItWorks";
import { PromiseStrip } from "@/features/home/PromiseStrip";
import { useHomeCatalog, type CarTypeSummary } from "@/features/home/useHomeCatalog";
import { useLiveFleet } from "@/features/home/useLiveFleet";
import { changeCarSearch } from "@/store/slices/carSearchSlice";
import { useAppDispatch } from "@/store/hooks";
import type { CarSearch } from "@/services/catalogService";
import type { CarCategory } from "@/types/site";

export const Route = createFileRoute("/")({
  head: () => pageTitle("Rent a car"),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { branches } = useBranches();
  const catalog = useHomeCatalog();
  const liveFleet = useLiveFleet();
  useRemeasureOnGrowth();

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

      <div className="-mb-20 flex flex-col gap-28 pt-8 sm:gap-44 sm:pt-12">
        <PromiseStrip />

        <CarTypes
          carTypes={carTypes}
          onChoose={(category: CarCategory) => openCarList({ category })}
        />

        <FeaturedCars cars={catalog.featuredCars} failed={catalog.failed} />

        <FleetNumbers fleet={liveFleet} />

        <HowItWorks />

        {branches.length > 0 && (
          <div className="flex flex-col gap-14">
            <CityBand
              cities={citiesOf(branches)}
              branches={branches}
              onChoose={(city) => openCarList({ city, branchId: "" })}
            />
            <section aria-labelledby="branches-title" className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h2 id="branches-title" className="text-2xl font-semibold tracking-tight">
                    Pick up near you
                  </h2>
                  <p className="text-foreground/75">
                    Choose a branch to see the cars waiting there.
                  </p>
                </div>
                <Button variant="outline" render={<Link to="/branches" />} nativeButton={false}>
                  Opening hours <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </div>
              <BranchPicker
                branches={branches}
                onChoose={(branchId) => openCarList({ branchId, city: "" })}
              />
            </section>
          </div>
        )}

        <ClosingBanner />
      </div>
    </>
  );
}
