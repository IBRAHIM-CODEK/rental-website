// ---------------------------------------------------------------------
// One booking in the list: car, times, status, total and what is owed.
// The whole card links to the booking's page.
// ---------------------------------------------------------------------
import { Link } from "@tanstack/react-router";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { CarPhoto } from "@/features/cars/CarPhoto";
import { carName } from "@/features/cars/carOptions";
import { formatMoney } from "@/lib/format";
import { formatSydney } from "@/lib/sydneyTime";
import type { BookingSummary } from "@/types/site";
import { oneWayFeeStillToCome } from "./oneWayFee";
import { bookingStatusLabel } from "./bookingText";

export function BookingCard({ booking }: { booking: BookingSummary }) {
  const owed = booking.money.rental_owed + booking.money.charges_owed;

  return (
    <Link
      to="/account/bookings/$bookingId"
      params={{ bookingId: booking.id }}
      data-booking-card
      className="group flex flex-col gap-5 rounded-3xl bg-card p-4 transition-colors duration-300 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 sm:flex-row sm:items-center sm:pr-7"
    >
      <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl sm:w-56">
        <CarPhoto
          imageUrl={booking.car.image_url}
          alt={carName(booking.car)}
          category={booking.car.category}
          sizes="(min-width: 640px) 224px, 100vw"
          className="size-full transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="text-2xl font-semibold tracking-[-0.03em]">{carName(booking.car)}</span>
          <StatusBadge value={booking.status} label={bookingStatusLabel(booking.status)} />
        </div>
        <p className="text-foreground/75">
          {formatSydney(booking.pickup_at)} to {formatSydney(booking.return_at)}
        </p>
        <p className="text-foreground/75">
          {booking.pickup_branch.name}, {booking.booking_number}
        </p>
      </div>
      <div className="flex flex-col sm:items-end">
        <span className="text-2xl font-semibold tracking-tight">
          {formatMoney(booking.total_amount)}
        </span>
        {owed > 0 && booking.status !== "cancelled" && (
          <span className="text-sm text-amber-300">{formatMoney(owed)} to pay</span>
        )}
        {oneWayFeeStillToCome(booking) && (
          <span className="text-xs text-muted-foreground">+ one-way fee at pickup</span>
        )}
      </div>
    </Link>
  );
}
