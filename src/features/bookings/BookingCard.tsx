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
      className="flex flex-col gap-4 rounded-2xl border bg-card p-4 transition-colors outline-none hover:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/50 sm:flex-row sm:items-center"
    >
      <CarPhoto
        imageUrl={booking.car.image_url}
        alt={carName(booking.car)}
        category={booking.car.category}
        sizes="160px"
        className="aspect-[16/10] w-full shrink-0 rounded-xl sm:w-40"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{carName(booking.car)}</span>
          <StatusBadge value={booking.status} label={bookingStatusLabel(booking.status)} />
        </div>
        <p className="text-sm text-muted-foreground">
          {formatSydney(booking.pickup_at)} → {formatSydney(booking.return_at)}
        </p>
        <p className="text-sm text-muted-foreground">
          {booking.pickup_branch.name} · {booking.booking_number}
        </p>
      </div>
      <div className="flex flex-col sm:items-end">
        <span className="text-lg font-semibold">{formatMoney(booking.total_amount)}</span>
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
