// ---------------------------------------------------------------------
// Home page. From top to bottom:
//   1. the hero: full-screen night photo, headline and the car search
//   2. four facts about renting with Flux
//   3. a band of the cities we're in (from the admin panel's branches),
//      sliding gently with the scroll; choosing a city lists its cars
//   4. car types on a 3D ring that turns as you scroll: the page's one
//      big moment (a grid on phones and with motion off)
//   5. the cheapest cars
//   6. live numbers (checked every minute); the counts roll like an
//      odometer
//   7. the four steps, in a row
//   8. a closing call to action over the night-road photo
//   9. the branches, as a list of very large names
// Everything but the ring uses the site's one quiet reveal (see
// lib/motion.ts), so the ring is the part people remember.
// Everything shown comes from the database; nothing is made up.
// The animations are in each section's file (features/home/*). They
// only run when the visitor's device allows motion, and the big scroll
// set pieces only on wide screens (see lib/motion.ts).
// ---------------------------------------------------------------------
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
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

      <div className="flex flex-col gap-24 pt-4 sm:gap-36">
        <PromiseStrip />

        <CityBand cities={citiesOf(branches)} branches={branches} onChoose={(city) => openCarList({ city, branchId: "" })} />

        <CarTypes carTypes={carTypes} onChoose={(category: CarCategory) => openCarList({ category })} />

        <FeaturedCars cars={catalog.featuredCars} failed={catalog.failed} />

        <FleetNumbers fleet={liveFleet} />

        <HowItWorks />

        <ClosingBanner />

        {branches.length > 0 && (
          <section aria-labelledby="branches-title" className="flex flex-col gap-10">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <h2
                id="branches-title"
                className="text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.9] font-semibold tracking-[-0.045em] lg:col-span-7"
              >
                Pick up{" "}
                <br className="max-lg:hidden" />
                near you
              </h2>
              <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:col-start-9 lg:pb-2">
                <p className="text-muted-foreground">Choose a branch to see the cars waiting there.</p>
                <Button variant="outline" render={<Link to="/branches" />} nativeButton={false}>
                  Opening hours <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </div>
            </div>
            <BranchPicker branches={branches} onChoose={(branchId) => openCarList({ branchId, city: "" })} />
          </section>
        )}
      </div>
    </>
  );
}
