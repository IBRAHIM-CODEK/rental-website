// ---------------------------------------------------------------------
// Account overview: the next rental, the licence check, and links to
// everything else.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import dayjs from "dayjs";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { PageTitle } from "@/components/shared/PageTitle";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { verificationSummary } from "@/features/account/verificationText";
import { bookingStatusLabel } from "@/features/bookings/bookingText";
import { CarPhoto } from "@/features/cars/CarPhoto";
import { carName } from "@/features/cars/carOptions";
import { useLoad } from "@/lib/useLoad";
import { reveal, sweepIn, useGSAP, whenMotionAllowed } from "@/lib/motion";
import { formatBusinessTime, isoToBusinessDay, businessToday } from "@/lib/businessTime";
import { fetchMyBookings } from "@/services/bookingsService";
import { useAppSelector } from "@/store/hooks";
import type { BookingSummary } from "@/types/site";

export const Route = createFileRoute("/account/")({
  head: () => pageTitle("Your account"),
  component: AccountOverviewPage,
});

// Bookings still to come or happening now, soonest first.
function upcomingBookings(bookings: BookingSummary[]): BookingSummary[] {
  return bookings
    .filter((booking) => ["pending", "confirmed", "active"].includes(booking.status))
    .sort((a, b) => a.pickup_at.localeCompare(b.pickup_at));
}

function AccountOverviewPage() {
  const profile = useAppSelector((state) => state.auth.profile);
  const newMessages = useAppSelector((state) => state.auth.newMessages);
  const { data: bookings, error: bookingsError, reload: reloadBookings } = useLoad(fetchMyBookings);

  if (profile === null) {
    return null;
  }

  const firstName = profile.full_name.split(" ")[0];
  const licence = verificationSummary(profile);
  const isVerified = profile.verification_status === "verified";
  const isOnHold = profile.status === "suspended";
  let licenceText = licence.text;
  if (isVerified && isOnHold) {
    licenceText = "Your licence is checked, but you can't book while your account is on hold.";
  }

  let messagesText = "Messages from Flux.";
  if (newMessages > 0) {
    messagesText = `${newMessages} new.`;
  }

  return (
    <>
      <PageTitle
        title={`Hi ${firstName}`}
        description="Your bookings, details and messages, all in one place."
      />

      {bookingsError !== "" && <ErrorPanel message={bookingsError} onRetry={reloadBookings} />}
      {bookingsError === "" && <NextRental bookings={bookings} />}

      <section
        aria-labelledby="licence-title"
        className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5 rounded-3xl bg-card p-6 sm:p-8"
      >
        <div className="flex max-w-xl flex-col gap-1.5">
          <h2
            id="licence-title"
            className="flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight"
          >
            Licence check
            <StatusBadge value={profile.verification_status} label={licence.label} />
          </h2>
          <p className="text-foreground/75">{licenceText}</p>
        </div>
        {isVerified && !isOnHold && (
          <Button variant="outline" render={<Link to="/cars" />} nativeButton={false}>
            Find a car <ArrowRightIcon data-icon="inline-end" />
          </Button>
        )}
        {!isVerified && (
          <Button render={<Link to="/account/profile" />} nativeButton={false}>
            Go to details and licence <ArrowRightIcon data-icon="inline-end" />
          </Button>
        )}
      </section>

      <ul className="flex flex-col">
        <QuickLink to="/account/bookings" title="Bookings" text="Payments, receipts, invoices." />
        <QuickLink to="/account/inbox" title="Messages" text={messagesText} />
        <QuickLink to="/account/help" title="Help" text="Ask us a question." />
        <QuickLink to="/account/complaints" title="Complaints" text="Tell us what went wrong." />
        <QuickLink to="/account/fines" title="Traffic fines" text="Fines from your rentals." />
      </ul>
    </>
  );
}

// The next rental, large: the car's photo, how long until pickup, and
// where and when.
function NextRental({ bookings }: { bookings: BookingSummary[] | null }) {
  const scope = useRef<HTMLElement>(null);
  const ready = bookings !== null;

  // The photo sweeps open and the words rise in beside it.
  useGSAP(
    () => {
      if (!ready) {
        return;
      }
      whenMotionAllowed(() => {
        sweepIn("[data-next-photo]", { trigger: scope.current, start: "top bottom" });
        reveal("[data-next-words] > *", { trigger: scope.current, start: "top bottom" });
      });
    },
    { scope, dependencies: [ready] },
  );

  if (bookings === null) {
    return <Skeleton className="h-80 rounded-[2rem]" />;
  }
  const next = upcomingBookings(bookings)[0];

  if (next === undefined) {
    return (
      <section
        ref={scope}
        aria-labelledby="next-title"
        className="grid overflow-hidden rounded-[2rem] bg-card lg:grid-cols-2"
      >
        <div data-next-words className="flex flex-col items-start justify-center gap-5 p-6 sm:p-10">
          <h2 id="next-title" className="text-4xl leading-none font-semibold tracking-[-0.04em]">
            Nothing booked yet
          </h2>
          <p className="text-lg text-foreground/75">Pick your dates and see which cars are free.</p>
          <Button size="lg" render={<Link to="/cars" />} nativeButton={false}>
            Browse cars
          </Button>
        </div>
        <div data-next-photo className="aspect-[16/10] lg:aspect-auto lg:min-h-80">
          <SitePhoto
            folder="home"
            name="suv"
            widths={[640, 1080]}
            sizes="(min-width: 1024px) 40rem, 100vw"
            alt=""
            className="size-full"
          />
        </div>
      </section>
    );
  }

  return (
    <section
      ref={scope}
      aria-labelledby="next-title"
      className="grid overflow-hidden rounded-[2rem] bg-card lg:grid-cols-2"
    >
      <div data-next-words className="flex flex-col items-start justify-center gap-5 p-6 sm:p-10">
        <StatusBadge value={next.status} label={bookingStatusLabel(next.status)} />
        <h2
          id="next-title"
          className="text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance"
        >
          {nextRentalTitle(next)}
        </h2>
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          <div>
            <dt className="text-foreground/65">Pickup</dt>
            <dd>{formatBusinessTime(next.pickup_at)}</dd>
            <dd>{next.pickup_branch.name}</dd>
          </div>
          <div>
            <dt className="text-foreground/65">Return</dt>
            <dd>{formatBusinessTime(next.return_at)}</dd>
            <dd>{next.return_branch.name}</dd>
          </div>
        </dl>
        <Button
          render={<Link to="/account/bookings/$bookingId" params={{ bookingId: next.id }} />}
          nativeButton={false}
        >
          See booking {next.booking_number}
        </Button>
      </div>
      <div data-next-photo className="aspect-[16/10] max-lg:order-first lg:aspect-auto lg:min-h-96">
        <CarPhoto
          imageUrl={next.car.image_url}
          alt={carName(next.car)}
          category={next.car.category}
          priority="main"
          sizes="(min-width: 1024px) 40rem, 100vw"
          className="size-full"
        />
      </div>
    </section>
  );
}

// "Toyota RAV4 in 3 days", counted in days at the business.
function nextRentalTitle(booking: BookingSummary): string {
  const name = `${booking.car.make} ${booking.car.model}`;
  if (booking.status === "active") {
    return `You have the ${name}`;
  }
  const days = dayjs(isoToBusinessDay(booking.pickup_at)).diff(dayjs(businessToday()), "day");
  if (days < 0) {
    return name;
  }
  if (days === 0) {
    return `${name} today`;
  }
  if (days === 1) {
    return `${name} tomorrow`;
  }
  return `${name} in ${days} days`;
}

interface QuickLinkProps {
  to:
    | "/account/bookings"
    | "/account/inbox"
    | "/account/help"
    | "/account/complaints"
    | "/account/fines";
  title: string;
  text: string;
}

function QuickLink({ to, title, text }: QuickLinkProps) {
  return (
    <li className="border-b first:border-t">
      <Link
        to={to}
        className="group flex items-center justify-between gap-6 rounded-lg py-5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="flex flex-1 flex-wrap items-baseline gap-x-8 gap-y-1">
          <span className="text-2xl font-semibold tracking-[-0.03em] transition-[color,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 group-hover:text-sky-300 motion-reduce:transition-none sm:w-56 sm:text-3xl">
            {title}
          </span>
          <span className="text-foreground/75">{text}</span>
        </span>
        <ArrowRightIcon aria-hidden="true" className="size-5 shrink-0 text-sky-300" />
      </Link>
    </li>
  );
}
