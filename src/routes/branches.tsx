// ---------------------------------------------------------------------
// Every branch: address, phone, opening hours, the one-way fee for
// returning a car there, and a link to its cars.
// ---------------------------------------------------------------------
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { usePageEntrance } from "@/lib/usePageEntrance";
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { LoadingCards } from "@/components/shared/LoadingCards";
import { PageTitle } from "@/components/shared/PageTitle";
import { hoursByDay } from "@/features/cars/branchHours";
import { useBranches } from "@/features/cars/useCatalog";
import { formatMoney } from "@/lib/format";
import { useAppDispatch } from "@/store/hooks";
import { changeCarSearch } from "@/store/slices/carSearchSlice";
import type { Branch } from "@/types/site";

export const Route = createFileRoute("/branches")({
  head: () => pageTitle("Branches and opening hours"),
  component: BranchesPage,
});

function BranchesPage() {
  const { branches, status, retry } = useBranches();
  // The branch cards rise in once they have loaded.
  const scope = usePageEntrance<HTMLDivElement>("[data-slot=card]", branches.length > 0);

  return (
    <div ref={scope} className="flex flex-col gap-8">
      <PageTitle
        title="Branches"
        description="Pick up your car at any of these. Opening hours are Sydney time."
      />
      <BranchList branches={branches} status={status} onRetry={retry} />
    </div>
  );
}

interface BranchListProps {
  branches: Branch[];
  status: string;
  onRetry: () => void;
}

function BranchList({ branches, status, onRetry }: BranchListProps) {
  if (status === "failed") {
    return <ErrorPanel message="We couldn't load the branches." onRetry={onRetry} />;
  }
  if (status !== "succeeded") {
    return <LoadingCards count={4} className="h-80" gridClassName="grid gap-4 md:grid-cols-2" />;
  }
  if (branches.length === 0) {
    return <p className="text-muted-foreground">No branches are open right now.</p>;
  }
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {branches.map((branch) => (
        <BranchCard key={branch.id} branch={branch} />
      ))}
    </div>
  );
}

function BranchCard({ branch }: { branch: Branch }) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const hours = hoursByDay(branch.hours);

  function showCars() {
    dispatch(changeCarSearch({ branchId: branch.id, city: "" }));
    void navigate({ to: "/cars" });
  }

  let carsText = `${branch.car_count} cars`;
  if (branch.car_count === 1) {
    carsText = "1 car";
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{branch.name}</CardTitle>
        <CardDescription>{branch.city}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        <ul className="flex flex-col gap-2">
          <li className="flex gap-2">
            <MapPinIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            {branch.address}
          </li>
          {branch.phone !== null && (
            <li className="flex gap-2">
              <PhoneIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <a href={`tel:${branch.phone}`} className="hover:underline">
                {branch.phone}
              </a>
            </li>
          )}
          {branch.email !== null && (
            <li className="flex gap-2">
              <MailIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <a href={`mailto:${branch.email}`} className="hover:underline">
                {branch.email}
              </a>
            </li>
          )}
        </ul>

        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-2 font-medium">
            <ClockIcon aria-hidden="true" className="size-4 text-muted-foreground" />
            Opening hours
          </p>
          {hours.length > 0 && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
              {hours.map((line) => (
                <div key={line.day} className="contents">
                  <dt className="text-muted-foreground">{line.day}</dt>
                  <dd>{line.hours}</dd>
                </div>
              ))}
            </dl>
          )}
          {branch.opening_hours !== null && <p className="text-muted-foreground">{branch.opening_hours}</p>}
          {hours.length === 0 && branch.opening_hours === null && (
            <p className="text-muted-foreground">Call the branch for opening hours.</p>
          )}
        </div>

        <ul className="flex flex-col gap-1 text-muted-foreground">
          {branch.after_hours_return && <li>Cars can be returned here after hours.</li>}
          {branch.one_way_fee > 0 && (
            <li>Returning a car here from another branch costs {formatMoney(branch.one_way_fee)}.</li>
          )}
        </ul>
      </CardContent>
      <CardFooter>
        <Button variant="secondary" onClick={showCars} disabled={branch.car_count === 0}>
          See the {carsText} here
        </Button>
      </CardFooter>
    </Card>
  );
}
