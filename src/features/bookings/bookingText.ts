// ---------------------------------------------------------------------
// Booking words for customers: statuses, payment kinds and methods.
// ---------------------------------------------------------------------
import type { BookingPayment, BookingStatus } from "@/types/site";

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Waiting for Flux to confirm",
  confirmed: "Confirmed",
  active: "Car picked up",
  completed: "Finished",
  cancelled: "Cancelled",
  no_show: "Not picked up",
};

export function bookingStatusLabel(status: BookingStatus): string {
  return STATUS_LABELS[status];
}

// What each status means for the customer.
const STATUS_EXPLANATIONS: Record<BookingStatus, string> = {
  pending: "We have your request. The branch checks the car and confirms it, usually within a few hours.",
  confirmed: "Your car is booked. Bring your licence to the branch at pickup and pay there.",
  active: "You have the car. Return it to the branch by the return time.",
  completed: "You returned the car. Thanks for renting with Flux.",
  cancelled: "This booking was cancelled.",
  no_show: "The car wasn't picked up, so the booking was closed.",
};

export function bookingStatusExplanation(status: BookingStatus): string {
  return STATUS_EXPLANATIONS[status];
}

export const PAYMENT_KIND_LABELS: Record<BookingPayment["kind"], string> = {
  rental: "Rental",
  deposit: "Deposit",
  extra_charge: "Extra charges",
  refund: "Refund",
};

export const PAYMENT_METHOD_LABELS: Record<BookingPayment["method"], string> = {
  card: "Card",
  cash: "Cash",
  bank_transfer: "Bank transfer",
  deposit: "From the deposit",
};
