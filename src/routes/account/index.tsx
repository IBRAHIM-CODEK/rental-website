// ---------------------------------------------------------------------
// Account overview: the licence check, the next booking, and quick
// links to everything else.
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarDaysIcon,
  CarFrontIcon,
  LifeBuoyIcon,
  MailIcon,
  ReceiptTextIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageTitle } from "@/components/shared/PageTitle";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { verificationSummary } from "@/features/account/verificationText";
import { bookingStatusLabel } from "@/features/bookings/bookingText";
import { carName } from "@/features/cars/carOptions";
import { getErrorMessage } from "@/lib/siteErrors";
import { formatSydney } from "@/lib/sydneyTime";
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
  const [bookings, setBookings] = useState<BookingSummary[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchMyBookings()
      .then((found) => {
        if (!cancelled) {
          setBookings(found);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setBookings([]);
          toast.error(getErrorMessage(error));
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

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
      <PageTitle title={`Hi ${firstName}`} description="Your bookings, details and messages, all in one place." />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BadgeCheckIcon aria-hidden="true" className="size-5 text-sky-300" />
              Licence check
            </CardTitle>
            <CardDescription>{licenceText}</CardDescription>
          </CardHeader>
          <CardContent>
            <StatusBadge value={profile.verification_status} label={licence.label} />
          </CardContent>
          <CardFooter>
            {isVerified && !isOnHold && (
              <Button render={<Link to="/cars" />} nativeButton={false}>
                Find a car <ArrowRightIcon data-icon="inline-end" />
              </Button>
            )}
            {!isVerified && (
              <Button render={<Link to="/account/profile" />} nativeButton={false}>
                Go to details and licence <ArrowRightIcon data-icon="inline-end" />
              </Button>
            )}
          </CardFooter>
        </Card>

        <NextBookingCard bookings={bookings} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <QuickLink to="/account/bookings" icon={CalendarDaysIcon} title="Bookings" text="Payments, receipts, invoices." />
        <QuickLink to="/account/inbox" icon={MailIcon} title="Messages" text={messagesText} />
        <QuickLink to="/account/help" icon={LifeBuoyIcon} title="Help" text="Questions and complaints." />
        <QuickLink to="/account/fines" icon={ReceiptTextIcon} title="Traffic fines" text="Fines from your rentals." />
      </div>
    </>
  );
}

function NextBookingCard({ bookings }: { bookings: BookingSummary[] | null }) {
  if (bookings === null) {
    return <Skeleton className="h-52 rounded-2xl" />;
  }
  const next = upcomingBookings(bookings)[0];

  if (next === undefined) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CarFrontIcon aria-hidden="true" className="size-5 text-sky-300" />
            Your next rental
          </CardTitle>
          <CardDescription>Nothing booked yet.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button variant="secondary" render={<Link to="/cars" />} nativeButton={false}>
            Browse cars
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CarFrontIcon aria-hidden="true" className="size-5 text-sky-300" />
          Your next rental
        </CardTitle>
        <CardDescription>
          {carName(next.car)} · {next.booking_number}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 text-sm">
        <StatusBadge value={next.status} label={bookingStatusLabel(next.status)} />
        <p>
          <span className="text-muted-foreground">Pickup </span>
          {formatSydney(next.pickup_at)} at {next.pickup_branch.name}
        </p>
        <p>
          <span className="text-muted-foreground">Return </span>
          {formatSydney(next.return_at)} at {next.return_branch.name}
        </p>
      </CardContent>
      <CardFooter>
        <Button
          variant="secondary"
          render={<Link to="/account/bookings/$bookingId" params={{ bookingId: next.id }} />}
          nativeButton={false}
        >
          See the booking
        </Button>
      </CardFooter>
    </Card>
  );
}

interface QuickLinkProps {
  to: "/account/bookings" | "/account/inbox" | "/account/help" | "/account/fines";
  icon: typeof MailIcon;
  title: string;
  text: string;
}

function QuickLink({ to, icon: Icon, title, text }: QuickLinkProps) {
  return (
    <Link
      to={to}
      className="flex items-start gap-3 rounded-2xl border bg-card p-4 transition-colors outline-none hover:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sky-300" />
      <span className="flex flex-col">
        <span className="font-medium">{title}</span>
        <span className="text-sm text-muted-foreground">{text}</span>
      </span>
    </Link>
  );
}
