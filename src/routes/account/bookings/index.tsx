// ---------------------------------------------------------------------
// My bookings: upcoming ones first, then past ones. Each links to its
// own page with payments, receipts and invoices.
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { CalendarDaysIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { LoadingCards } from "@/components/shared/LoadingCards";
import { PageTitle } from "@/components/shared/PageTitle";
import { BookingCard } from "@/features/bookings/BookingCard";
import { usePageEntrance } from "@/lib/usePageEntrance";
import { getErrorMessage } from "@/lib/siteErrors";
import { fetchMyBookings } from "@/services/bookingsService";
import type { BookingSummary } from "@/types/site";

export const Route = createFileRoute("/account/bookings/")({
  head: () => pageTitle("Your bookings"),
  component: MyBookingsPage,
});

const UPCOMING_STATUSES = ["pending", "confirmed", "active"];

function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingSummary[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchMyBookings()
      .then((found) => {
        if (!cancelled) {
          setBookings(found);
          setLoadError("");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(getErrorMessage(error));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return (
    <>
      <PageTitle
        title="My bookings"
        actions={
          <Button render={<Link to="/cars" />} nativeButton={false}>
            Book a car
          </Button>
        }
      />
      <BookingLists
        bookings={bookings}
        loadError={loadError}
        onRetry={() => setAttempt(attempt + 1)}
      />
    </>
  );
}

interface BookingListsProps {
  bookings: BookingSummary[] | null;
  loadError: string;
  onRetry: () => void;
}

function BookingLists({ bookings, loadError, onRetry }: BookingListsProps) {
  // The bookings rise in one after another once they have loaded.
  const scope = usePageEntrance<HTMLDivElement>(
    "[data-booking-card]",
    bookings !== null && bookings.length > 0,
  );

  if (loadError !== "") {
    return <ErrorPanel message={loadError} onRetry={onRetry} />;
  }
  if (bookings === null) {
    return <LoadingCards count={3} className="h-44" gridClassName="grid gap-4" />;
  }
  if (bookings.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarDaysIcon />
          </EmptyMedia>
          <EmptyTitle>No bookings yet</EmptyTitle>
          <EmptyDescription>When you book a car, it shows up here.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button render={<Link to="/cars" />} nativeButton={false}>
            Find a car
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  const upcoming = bookings
    .filter((booking) => UPCOMING_STATUSES.includes(booking.status))
    .sort((a, b) => a.pickup_at.localeCompare(b.pickup_at));
  const past = bookings.filter((booking) => !UPCOMING_STATUSES.includes(booking.status));

  return (
    <div ref={scope} className="flex flex-col gap-12">
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">Upcoming</h2>
        {upcoming.length === 0 && (
          <p className="text-sm text-muted-foreground">Nothing coming up.</p>
        )}
        {upcoming.map((booking) => (
          <BookingCard key={booking.id} booking={booking} />
        ))}
      </section>
      {past.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">Past and cancelled</h2>
          {past.map((booking) => (
            <BookingCard key={booking.id} booking={booking} />
          ))}
        </section>
      )}
    </div>
  );
}
