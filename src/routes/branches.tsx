// ---------------------------------------------------------------------
// Every branch: address, phone, opening hours, the one-way fee for
// returning a car there, and a link to its cars.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { LoadingCards } from "@/components/shared/LoadingCards";
import { PageTitle } from "@/components/shared/PageTitle";
import { hoursByDay, isOpenNow, businessWeekday, WEEKDAY_NAMES } from "@/features/cars/branchHours";
import { useBranches } from "@/features/cars/useCatalog";
import { formatMoney } from "@/lib/format";
import { gsap, reveal, useGSAP, whenMotionAllowed } from "@/lib/motion";
import { useAppDispatch } from "@/store/hooks";
import { changeCarSearch } from "@/store/slices/carSearchSlice";
import type { Branch } from "@/types/site";
import { localTimeName } from "@/lib/region";

export const Route = createFileRoute("/branches")({
  head: () => pageTitle("Branches and opening hours"),
  component: BranchesPage,
});

function BranchesPage() {
  const { branches, status, retry } = useBranches();
  const scope = useRef<HTMLDivElement>(null);

  // As each branch scrolls into view, its line draws across and its
  // three parts rise in one after another.
  useGSAP(
    () => {
      whenMotionAllowed(() => {
        gsap.utils.toArray<HTMLElement>("[data-branch]").forEach((row) => {
          gsap.from(row.querySelector("[data-branch-line]"), {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.1,
            scrollTrigger: { trigger: row, start: "top 90%", once: true },
          });
          reveal(row.querySelectorAll("[data-branch-part]"), { trigger: row, start: "top 85%" });
        });
      });
    },
    { scope, dependencies: [branches.length] },
  );

  return (
    <div ref={scope} className="flex flex-col gap-8">
      <PageTitle
        title="Branches"
        description={`Pick up your car at any of these. Opening hours are ${localTimeName()}.`}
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
    return <LoadingCards count={4} className="h-72" gridClassName="grid gap-6" />;
  }
  if (branches.length === 0) {
    return <p className="text-muted-foreground">No branches are open right now.</p>;
  }
  return (
    <ul className="flex flex-col">
      {branches.map((branch) => (
        <BranchRow key={branch.id} branch={branch} />
      ))}
    </ul>
  );
}

// One branch across the whole page: its name and cars, how to find and
// reach it, and its week with today picked out.
function BranchRow({ branch }: { branch: Branch }) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const hours = hoursByDay(branch.hours);
  const today = WEEKDAY_NAMES[businessWeekday()];
  const isOpen = isOpenNow(branch.hours);

  function showCars() {
    dispatch(changeCarSearch({ branchId: branch.id, city: "" }));
    void navigate({ to: "/cars" });
  }

  let carsText = `${branch.car_count} cars`;
  if (branch.car_count === 1) {
    carsText = "1 car";
  }

  return (
    <li data-branch className="relative grid gap-8 py-10 lg:grid-cols-12 lg:gap-10 lg:py-14">
      <span
        data-branch-line
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-border"
      />
      <div data-branch-part className="flex flex-col items-start gap-5 lg:col-span-5">
        <h2 className="text-[clamp(2.25rem,4.4vw,4rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance">
          {branch.name}
        </h2>
        {hours.length > 0 && (
          <p className="flex items-center gap-2.5 text-lg text-foreground/75">
            <span
              aria-hidden="true"
              className={`size-2.5 rounded-full ${isOpen ? "bg-emerald-300" : "border border-foreground/50"}`}
            />
            {isOpen ? "Open now" : "Closed now"}
          </p>
        )}
        <Button onClick={showCars} disabled={branch.car_count === 0}>
          See the {carsText} here
        </Button>
      </div>

      <div data-branch-part className="flex flex-col gap-4 lg:col-span-3">
        <ul className="flex flex-col gap-3">
          <li className="flex gap-3">
            <MapPinIcon aria-hidden="true" className="mt-1 size-4 shrink-0 text-sky-300" />
            {branch.address}
          </li>
          {branch.phone !== null && (
            <li className="flex gap-3">
              <PhoneIcon aria-hidden="true" className="mt-1 size-4 shrink-0 text-sky-300" />
              <a href={`tel:${branch.phone}`} className="hover:underline">
                {branch.phone}
              </a>
            </li>
          )}
          {branch.email !== null && (
            <li className="flex min-w-0 gap-3">
              <MailIcon aria-hidden="true" className="mt-1 size-4 shrink-0 text-sky-300" />
              <a href={`mailto:${branch.email}`} className="min-w-0 break-words hover:underline">
                {branch.email}
              </a>
            </li>
          )}
        </ul>
        {branch.after_hours_return && (
          <p className="text-foreground/75">Cars can be returned here after hours.</p>
        )}
        {branch.one_way_fee > 0 && (
          <p className="text-foreground/75">
            Returning a car here from another branch costs {formatMoney(branch.one_way_fee)}.
          </p>
        )}
      </div>

      <div data-branch-part className="flex flex-col gap-2 lg:col-span-4">
        <h3 className="sr-only">Opening hours</h3>
        {hours.length > 0 && (
          <dl className="flex flex-col">
            {hours.map((line) => (
              <div
                key={line.day}
                className={`flex justify-between gap-6 rounded-lg px-3 py-1.5 ${line.day === today ? "bg-sky-300 font-medium text-background" : "text-foreground/75"}`}
              >
                <dt>
                  {line.day}
                  {line.day === today && <span className="sr-only"> (today)</span>}
                </dt>
                <dd className="tabular-nums">{line.hours}</dd>
              </div>
            ))}
          </dl>
        )}
        {branch.opening_hours !== null && (
          <p className="px-3 text-foreground/75">{branch.opening_hours}</p>
        )}
        {hours.length === 0 && branch.opening_hours === null && (
          <p className="text-foreground/75">Call the branch for opening hours.</p>
        )}
      </div>
    </li>
  );
}
