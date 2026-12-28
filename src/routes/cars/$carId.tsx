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
  CalendarDaysIcon,
  MapPinIcon,
  MessageCircleQuestionIcon,
  PaintBucketIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CarTypeIcon, FuelTypeIcon, GearboxIcon, SeatIcon } from "@/components/shared/CarIcons";
import { RisingHeading } from "@/components/shared/RisingHeading";
import { HelpTip } from "@/components/shared/HelpTip";
import { QuoteSummary } from "@/features/booking/QuoteSummary";
import { useQuote } from "@/features/booking/useQuote";
import { BookedDays } from "@/features/cars/BookedDays";
import { photoHasTravelled } from "@/features/cars/photoTravel";
import { CarPhoto } from "@/features/cars/CarPhoto";
import {
  CATEGORY_LABELS,
  FUEL_LABELS,
  TRANSMISSION_LABELS,
  carName,
} from "@/features/cars/carOptions";
import { PlaceSelect } from "@/features/cars/PlaceSelect";
import { TripPicker } from "@/features/cars/TripPicker";
import { useBranches } from "@/features/cars/useCatalog";
import { formatLabel, formatMoney } from "@/lib/format";
import { gsap, SWEEP_CLOSED, SWEEP_OPEN, useGSAP, whenMotionAllowed } from "@/lib/motion";
import { firstFreeTimes } from "@/lib/businessTime";
import { fetchBranches, fetchCar } from "@/services/catalogService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { changeCarSearch } from "@/store/slices/carSearchSlice";
import type { BranchDay, CarDetails } from "@/types/site";
import { chargesTax, getRegion, localTimeName } from "@/lib/region";

export const Route = createFileRoute("/cars/$carId")({
  loader: async ({ params }) => {
    // The branches give the opening hours, so the price box can start on
    // a day the car's branch is open. The page still works without them.
    const [car, branches] = await Promise.all([
      fetchCar(params.carId),
      fetchBranches().catch(() => []),
    ]);
    if (car === null) {
      throw notFound();
    }
    const branch = branches.find((item) => item.id === car.branch.id);
    return { car, hours: branch?.hours ?? [] };
  },
  head: ({ loaderData }) => pageTitle(loaderData ? carName(loaderData.car) : "Car"),
  component: CarPage,
  notFoundComponent: CarNotFound,
  pendingComponent: CarPageLoading,
});

function CarPage() {
  const { car, hours } = Route.useLoaderData();
  const name = carName(car);
  const scope = useRef<HTMLDivElement>(null);

  // Nothing waits for the opening. The photo sweeps open (unless it has
  // just travelled here from the car's card), the name rises over its
  // lower edge, and the facts and the price box follow. While the page
  // scrolls, the photo drifts a little slower than the page.
  useGSAP(
    () => {
      whenMotionAllowed(() => {
        if (!photoHasTravelled(car.id)) {
          gsap.fromTo(
            "[data-car-photo]",
            { clipPath: SWEEP_CLOSED },
            { clipPath: SWEEP_OPEN, duration: 1.1, ease: "power3.inOut", clearProps: "clipPath" },
          );
        }
        gsap.from("[data-car-rise]", {
          opacity: 0,
          y: 20,
          duration: 0.8,
          stagger: 0.08,
          delay: 0.15,
          clearProps: "opacity,transform",
        });
        gsap.fromTo(
          "[data-car-drift]",
          { yPercent: 0 },
          {
            yPercent: 10,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-car-photo]",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope, dependencies: [car.id] },
  );

  return (
    <div ref={scope} className="flex flex-col gap-10">
      <div className="flex flex-col gap-5">
        <Button
          variant="ghost"
          size="sm"
          className="self-start"
          render={<Link to="/cars" />}
          nativeButton={false}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          All cars
        </Button>

        <div className="relative">
          <div
            data-car-photo
            className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-card sm:aspect-[2/1] lg:aspect-auto lg:h-[min(62svh,40rem)] lg:rounded-[2.5rem]"
            style={{ viewTransitionName: "car-photo" }}
          >
            <div data-car-drift className="size-full">
              <CarPhoto
                imageUrl={car.image_url}
                alt={name}
                category={car.category}
                priority="main"
                sizes="(min-width: 1280px) 1232px, 100vw"
                className="size-full"
              />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-background/95 via-background/45 to-transparent" />
          </div>
          {/* Named too, so the words stay on top of the travelling photo. */}
          <div
            className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 p-5 sm:p-8 lg:p-10"
            style={{ viewTransitionName: "car-words" }}
          >
            <RisingHeading
              as="h1"
              text={`${car.make} ${car.model}`}
              className="text-[clamp(2.25rem,7vw,6.5rem)] leading-[0.9] tracking-[-0.05em]"
            />
            <p className="text-lg sm:text-xl">
              <span className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {formatMoney(car.daily_rate)}
              </span>{" "}
              a day{chargesTax() && `, ${getRegion().tax_name} included`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <div className="flex flex-col gap-14 max-lg:order-2">
          <div data-car-rise>
            <CarFacts car={car} />
          </div>
          <section data-car-rise aria-labelledby="booked-title" className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2 id="booked-title" className="text-3xl font-semibold tracking-[-0.035em]">
                When it's free
              </h2>
              <p className="text-foreground/75">
                Pick times outside the booked days. All times are {localTimeName()}.
              </p>
            </div>
            <BookedDays booked={car.booked} />
          </section>
          <Insurance car={car} />
        </div>

        <div data-car-rise className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <PriceBox car={car} hours={hours} />
          <Button
            variant="secondary"
            render={<Link to="/account/help" search={{ car: car.id }} />}
            nativeButton={false}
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
  const iconStyle = "size-6 text-sky-300";
  const lucideStyle = { "aria-hidden": true, strokeWidth: 1.5, className: iconStyle } as const;
  const facts = [
    {
      label: "Type",
      value: CATEGORY_LABELS[car.category],
      icon: <CarTypeIcon category={car.category} className="h-6 w-12 text-sky-300" />,
    },
    {
      label: "Seats",
      value: String(car.seats),
      icon: <SeatIcon className={iconStyle} />,
    },
    {
      label: "Gearbox",
      value: TRANSMISSION_LABELS[car.transmission],
      icon: <GearboxIcon gearbox={car.transmission} className={iconStyle} />,
    },
    {
      label: "Fuel",
      value: FUEL_LABELS[car.fuel_type],
      icon: <FuelTypeIcon fuel={car.fuel_type} className={iconStyle} />,
    },
    { label: "Year", value: String(car.year), icon: <CalendarDaysIcon {...lucideStyle} /> },
    {
      label: "Colour",
      value: car.color ?? "Ask the branch",
      icon: <PaintBucketIcon {...lucideStyle} />,
    },
  ];
  return (
    <div className="flex flex-col gap-8">
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.label} className="flex flex-col rounded-2xl bg-card p-4 sm:p-5">
            <dt className="flex flex-col gap-4 text-foreground/70">
              {fact.icon}
              {fact.label}
            </dt>
            <dd className="text-xl font-semibold tracking-tight sm:text-2xl">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="flex items-start gap-3 text-lg">
        <MapPinIcon aria-hidden="true" className="mt-1 size-5 shrink-0 text-sky-300" />
        <span>
          Pick up at {car.branch.name}, {car.branch.address}
        </span>
      </p>
    </div>
  );
}

function Insurance({ car }: { car: CarDetails }) {
  let excessText = "Ask the branch";
  if (car.insurance_excess !== null) {
    excessText = formatMoney(car.insurance_excess);
  }
  return (
    <section aria-labelledby="insurance-title" className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 id="insurance-title" className="text-3xl font-semibold tracking-[-0.035em]">
          Insurance
        </h2>
        <p className="text-foreground/75">Included in the price.</p>
      </div>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-3">
        <div>
          <dt className="text-foreground/65">Cover</dt>
          <dd className="text-2xl font-semibold tracking-tight">
            {formatLabel(car.insurance_cover ?? "comprehensive")}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-foreground/65">
            Excess
            <HelpTip
              topic="Excess"
              text="The most you pay if the car is damaged or stolen while you have it."
            />
          </dt>
          <dd className="text-2xl font-semibold tracking-tight">{excessText}</dd>
        </div>
      </dl>
    </section>
  );
}

// The times the price box starts with: the visitor's search, or the
// first three free days from tomorrow (10 am to 10 am) that start and
// end on a day the branch is open.
function startingTimes(car: CarDetails, hours: BranchDay[], pickupAt: string, returnAt: string) {
  if (pickupAt !== "" && returnAt !== "") {
    return { pickupAt, returnAt };
  }
  return firstFreeTimes(car.booked, { hours, after_hours_return: car.branch.after_hours_return });
}

function PriceBox({ car, hours }: { car: CarDetails; hours: BranchDay[] }) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const search = useAppSelector((state) => state.carSearch.filters);
  const { branches } = useBranches();

  const start = startingTimes(car, hours, search.pickupAt, search.returnAt);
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

  let canBook = false;
  if (quote !== null && quote.can_book && !loading) {
    canBook = true;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your rental</CardTitle>
        <CardDescription>
          Pick up at {car.branch.name}. Times are {localTimeName()}.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <TripPicker
            pickupAt={pickupAt}
            returnAt={returnAt}
            booked={car.booked}
            pickupHours={hours}
            onChange={(times) => {
              setPickupAt(times.pickupAt);
              setReturnAt(times.returnAt);
            }}
          />
          <PlaceSelect
            label="Return to"
            value={returnBranchId}
            onChange={setReturnBranchId}
            branches={branches}
            returnFrom={car.branch.id}
            fallbackName={car.branch.name}
          />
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
      <p className="text-muted-foreground">
        It may have been taken off the website. Have a look at the others.
      </p>
      <Button render={<Link to="/cars" />} nativeButton={false}>
        See all cars
      </Button>
    </div>
  );
}

function CarPageLoading() {
  return (
    <Skeleton className="mt-14 aspect-[4/3] w-full rounded-[2.5rem] sm:aspect-[2/1] lg:aspect-auto lg:h-[min(62svh,40rem)]" />
  );
}
