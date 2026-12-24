// ---------------------------------------------------------------------
// One car: photo, facts, insurance, when it is already booked, and a
// price box. Picking times shows the full price straight away; "Book
// this car" goes on to the booking page with those times.
// ---------------------------------------------------------------------
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import {
  ArrowLeftIcon,
  CalendarXIcon,
  CogIcon,
  FuelIcon,
  MapPinIcon,
  MessageCircleQuestionIcon,
  PaletteIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { HelpTip } from "@/components/shared/HelpTip";
import { QuoteSummary } from "@/features/booking/QuoteSummary";
import { useQuote } from "@/features/booking/useQuote";
import { CarPhoto } from "@/features/cars/CarPhoto";
import { CATEGORY_LABELS, FUEL_LABELS, TRANSMISSION_LABELS, carName } from "@/features/cars/carOptions";
import { DateTimeInput } from "@/features/cars/DateTimeInput";
import { useBranches } from "@/features/cars/useCatalog";
import { formatMoney } from "@/lib/format";
import { gsap, SplitText, useGSAP, whenMotionAllowed } from "@/lib/motion";
import { addDays, formatSydney, isoToSydneyDay, sydneyToIso, sydneyToday } from "@/lib/sydneyTime";
import { fetchCar } from "@/services/catalogService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { changeCarSearch } from "@/store/slices/carSearchSlice";
import type { CarDetails } from "@/types/site";

export const Route = createFileRoute("/cars/$carId")({
  loader: async ({ params }) => {
    const car = await fetchCar(params.carId);
    if (car === null) {
      throw notFound();
    }
    return car;
  },
  head: ({ loaderData }) => pageTitle(loaderData ? carName(loaderData) : "Car"),
  component: CarPage,
  notFoundComponent: CarNotFound,
  pendingComponent: CarPageLoading,
});

function CarPage() {
  const car = Route.useLoaderData();
  const name = carName(car);
  const scope = useRef<HTMLDivElement>(null);

  // The page opens in well under a second and nothing waits for it: the
  // photo is uncovered from a window in its middle as it settles, the
  // name rises letter by letter, and the rest (facts, price box) rises
  // in behind. Only when the browser allows motion.
  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const opening = gsap.timeline({ defaults: { ease: "expo.out" } });
        opening.from("[data-car-photo]", {
          clipPath: "inset(18% 22% 18% 22% round 1.5rem)",
          scale: 1.08,
          duration: 1,
          clearProps: "clipPath,transform",
        });
        const title = SplitText.create("[data-car-title]", { type: "chars", mask: "chars" });
        opening.from(title.chars, { yPercent: 110, duration: 0.7, stagger: 0.02 }, 0.1);
        opening.from(
          "[data-car-rise]",
          { opacity: 0, y: 18, duration: 0.6, stagger: 0.06, ease: "power3.out", clearProps: "opacity,transform" },
          0.2,
        );
      });
    },
    { scope, dependencies: [car.id] },
  );

  return (
    <div ref={scope} className="flex flex-col gap-8">
      <Button variant="ghost" size="sm" className="self-start" render={<Link to="/cars" />} nativeButton={false}>
        <ArrowLeftIcon data-icon="inline-start" />
        All cars
      </Button>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-6">
          <div data-car-photo className="overflow-hidden rounded-3xl">
            <CarPhoto
              imageUrl={car.image_url}
              alt={name}
              category={car.category}
              priority="main"
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="aspect-[16/9] w-full rounded-3xl border"
            />
          </div>

          <div className="flex flex-col gap-2">
            <h1 data-car-title data-split-room className="text-4xl font-semibold tracking-tight sm:text-5xl">
              {car.make} {car.model}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{CATEGORY_LABELS[car.category]}</Badge>
              <span className="text-sm text-muted-foreground">{car.year} model</span>
            </div>
            <p className="text-lg">
              <span className="font-semibold">{formatMoney(car.daily_rate)}</span>
              <span className="text-muted-foreground"> a day, GST included</span>
            </p>
          </div>

          <div data-car-rise className="flex flex-col gap-6">
            <CarFacts car={car} />
            <InsuranceCard car={car} />
            <BookedTimes car={car} />
          </div>
        </div>

        <div data-car-rise className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <PriceBox car={car} />
          <Button
            variant="secondary"
            render={<Link to="/account/help" search={{ car: car.id, tab: "questions" }} />} nativeButton={false}
          >
            <MessageCircleQuestionIcon data-icon="inline-start" />
            Ask a question about this car
          </Button>
        </div>
      </div>
    </div>
  );
}

function CarFacts({ car }: { car: CarDetails }) {
  const facts = [
    { icon: UsersIcon, label: "Seats", value: String(car.seats) },
    { icon: CogIcon, label: "Gearbox", value: TRANSMISSION_LABELS[car.transmission] },
    { icon: FuelIcon, label: "Fuel", value: FUEL_LABELS[car.fuel_type] },
    { icon: PaletteIcon, label: "Colour", value: car.color ?? "—" },
    { icon: MapPinIcon, label: "Pick up at", value: `${car.branch.name}, ${car.branch.city}` },
  ];
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {facts.map((fact) => (
        <div key={fact.label} className="flex items-start gap-3 rounded-2xl border bg-card p-4">
          <fact.icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sky-300" />
          <div>
            <dt className="text-xs text-muted-foreground">{fact.label}</dt>
            <dd className="text-sm font-medium">{fact.value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

function InsuranceCard({ car }: { car: CarDetails }) {
  let excessText = "Ask the branch";
  if (car.insurance_excess !== null) {
    excessText = formatMoney(car.insurance_excess);
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheckIcon aria-hidden="true" className="size-5 text-emerald-300" />
          Insurance
        </CardTitle>
        <CardDescription>Included in the price.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">Cover</p>
          <p>{car.insurance_cover ?? "Comprehensive"}</p>
        </div>
        <div>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            Excess
            <HelpTip topic="Excess" text="The most you pay if the car is damaged or stolen while you have it." />
          </p>
          <p>{excessText}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function BookedTimes({ car }: { car: CarDetails }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarXIcon aria-hidden="true" className="size-5 text-amber-300" />
          Already booked
        </CardTitle>
        <CardDescription>Pick times outside these. All times are Sydney time.</CardDescription>
      </CardHeader>
      <CardContent>
        {car.booked.length === 0 && (
          <p className="text-sm text-muted-foreground">Free for the next 180 days.</p>
        )}
        {car.booked.length > 0 && (
          <ul className="flex flex-col gap-2 text-sm">
            {car.booked.map((period) => (
              <li key={period.from} className="rounded-xl bg-muted px-3 py-2">
                {formatSydney(period.from)} → {formatSydney(period.to)}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

// The times the price box starts with: the visitor's search, or
// tomorrow 10 am for three days.
function startingTimes(pickupAt: string, returnAt: string) {
  if (pickupAt !== "" && returnAt !== "") {
    return { pickupAt, returnAt };
  }
  const tomorrow = addDays(sydneyToday(), 1);
  return {
    pickupAt: sydneyToIso(tomorrow, "10:00"),
    returnAt: sydneyToIso(addDays(tomorrow, 3), "10:00"),
  };
}

function PriceBox({ car }: { car: CarDetails }) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const search = useAppSelector((state) => state.carSearch.filters);
  const { branches } = useBranches();

  const start = startingTimes(search.pickupAt, search.returnAt);
  const [pickupAt, setPickupAt] = useState(start.pickupAt);
  const [returnAt, setReturnAt] = useState(start.returnAt);
  const [returnBranchId, setReturnBranchId] = useState(car.branch.id);

  const { quote, loading, error } = useQuote({
    carId: car.id,
    pickupBranchId: car.branch.id,
    returnBranchId: returnBranchId,
    pickupAt: pickupAt,
    returnAt: returnAt,
  });

  function handleBook() {
    // Keep the times for the rest of the visit.
    dispatch(changeCarSearch({ pickupAt: pickupAt, returnAt: returnAt }));
    void navigate({
      to: "/book/$carId",
      params: { carId: car.id },
      search: { pickup: pickupAt, return: returnAt, returnBranch: returnBranchId },
    });
  }

  let earliestReturnDay = sydneyToday();
  if (pickupAt !== "") {
    earliestReturnDay = isoToSydneyDay(pickupAt);
  }

  let canBook = false;
  if (quote !== null && quote.can_book && !loading) {
    canBook = true;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your rental</CardTitle>
        <CardDescription>
          Pick up at {car.branch.name}. Times are Sydney time.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <DateTimeInput label="Pickup" value={pickupAt} onChange={setPickupAt} />
        <DateTimeInput label="Return" value={returnAt} onChange={setReturnAt} minDay={earliestReturnDay} />
        <div className="flex flex-col gap-2">
          <Label htmlFor="return-branch" className="flex items-center gap-1">
            Return to
            <HelpTip topic="Return branch" text="Returning the car to another branch adds that branch's one-way fee." />
          </Label>
          <NativeSelect
            id="return-branch"
            value={returnBranchId}
            onChange={(event) => setReturnBranchId(event.target.value)}
            className="w-full"
          >
            {branches.length === 0 && (
              <NativeSelectOption value={car.branch.id}>{car.branch.name}</NativeSelectOption>
            )}
            {branches.map((branch) => (
              <NativeSelectOption key={branch.id} value={branch.id}>
                {branch.name}, {branch.city}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>

        <PriceArea loading={loading} error={error}>
          {quote !== null && <QuoteSummary quote={quote} />}
        </PriceArea>

        <Button size="lg" disabled={!canBook} onClick={handleBook}>
          Book this car
        </Button>
        <p className="text-xs text-muted-foreground">
          Nothing is charged online. You pay at the branch when you pick the car up.
        </p>
      </CardContent>
    </Card>
  );
}

interface PriceAreaProps {
  loading: boolean;
  error: string;
  children: ReactNode;
}

function PriceArea({ loading, error, children }: PriceAreaProps) {
  if (error !== "") {
    return (
      <p role="alert" className="text-sm text-destructive">
        {error}
      </p>
    );
  }
  if (loading) {
    return <Skeleton className="h-24 rounded-xl" />;
  }
  return <>{children}</>;
}

function CarNotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">This car isn't available</h1>
      <p className="text-muted-foreground">It may have been taken off the website. Have a look at the others.</p>
      <Button render={<Link to="/cars" />} nativeButton={false}>See all cars</Button>
    </div>
  );
}

function CarPageLoading() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <Skeleton className="aspect-[16/9] w-full rounded-3xl" />
      <Skeleton className="h-96 rounded-2xl" />
    </div>
  );
}
