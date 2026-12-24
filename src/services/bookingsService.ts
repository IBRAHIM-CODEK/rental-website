// ---------------------------------------------------------------------
// The customer's bookings: book a car, see bookings, cancel, invoices.
// ---------------------------------------------------------------------
import { callSite } from "./callSite";
import { carRequestKey } from "./catalogService";
import { forgetSharedRequest } from "./sharedRequest";
import { isUuid } from "@/lib/isUuid";
import type { BookingDetails, BookingSummary, Invoice } from "@/types/site";

export interface NewBooking {
  carId: string;
  pickupBranchId: string;
  returnBranchId: string;
  pickupAt: string;
  returnAt: string;
  // The customer's full name, typed as their signature.
  signedName: string;
  // The version of the rental agreement they read.
  agreementVersion: string;
  notes: string;
}

// Books the car. Returns the new booking's id and number. The booking
// is "pending" until Flux confirms it.
export async function bookCar(booking: NewBooking): Promise<{ id: string; booking_number: string }> {
  let notes: string | null = null;
  if (booking.notes.trim() !== "") {
    notes = booking.notes.trim();
  }
  const result = await callSite<{ id: string; booking_number: string }>("site_book_car", {
    target_car_id: booking.carId,
    pickup_branch: booking.pickupBranchId,
    return_branch: booking.returnBranchId,
    pickup: booking.pickupAt,
    return_by: booking.returnAt,
    signed_name: booking.signedName,
    agreement_version: booking.agreementVersion,
    notes: notes,
  });
  // The car's booked times just changed.
  forgetSharedRequest(carRequestKey(booking.carId));
  return result;
}

export function fetchMyBookings(): Promise<BookingSummary[]> {
  return callSite<BookingSummary[]>("site_my_bookings");
}

// One booking with its charges, payments, invoices and fines, or null
// if it isn't one of the customer's.
export function fetchMyBooking(bookingId: string): Promise<BookingDetails | null> {
  if (!isUuid(bookingId)) {
    return Promise.resolve(null);
  }
  return callSite<BookingDetails | null>("site_my_booking", { target_booking_id: bookingId });
}

export async function cancelMyBooking(bookingId: string, reason: string): Promise<BookingDetails> {
  const booking = await callSite<BookingDetails>("site_cancel_my_booking", {
    target_booking_id: bookingId,
    reason: reason,
  });
  // The car is free again for those times.
  forgetSharedRequest(carRequestKey(booking.car.id));
  return booking;
}

export function fetchMyInvoice(invoiceId: string): Promise<Invoice | null> {
  if (!isUuid(invoiceId)) {
    return Promise.resolve(null);
  }
  return callSite<Invoice | null>("site_my_invoice", { target_invoice_id: invoiceId });
}
