// ---------------------------------------------------------------------
// Words and small rules shared by the complaint pieces (the Complaints
// page and the booking page).
// ---------------------------------------------------------------------
import { bookingStatusLabel } from "@/features/bookings/bookingText";
import { carName } from "@/features/cars/carOptions";
import { formatBusinessTime } from "@/lib/businessTime";
import type { BookingSummary, Complaint } from "@/types/site";

// The complaint's status, in customers' words.
export const COMPLAINT_STATUS_LABELS: Record<Complaint["status"], string> = {
  open: "Received",
  in_progress: "Being looked at",
  resolved: "Resolved",
  closed: "Closed",
};

// The car has been handed over: the rental is under way or finished.
// These are the bookings people most often need to complain about.
export function wasPickedUp(booking: BookingSummary): boolean {
  return booking.status === "active" || booking.status === "completed";
}

// "BK-000043 · Toyota Camry · 12 Dec 2026, 10:00 am · Car picked up"
export function complaintBookingLabel(booking: BookingSummary): string {
  return [
    booking.booking_number,
    carName(booking.car),
    formatBusinessTime(booking.pickup_at),
    bookingStatusLabel(booking.status),
  ].join(" · ");
}

// Which booking the form starts on: the one asked for (from a booking
// page), otherwise the latest rental where the car was picked up,
// otherwise the latest booking.
export function startingBookingId(bookings: BookingSummary[], askedFor: string): string {
  if (bookings.some((booking) => booking.id === askedFor)) {
    return askedFor;
  }
  const newestFirst = [...bookings].sort((a, b) => b.pickup_at.localeCompare(a.pickup_at));
  const pickedUp = newestFirst.find(wasPickedUp);
  if (pickedUp !== undefined) {
    return pickedUp.id;
  }
  if (newestFirst.length > 0) {
    return newestFirst[0].id;
  }
  return "";
}
