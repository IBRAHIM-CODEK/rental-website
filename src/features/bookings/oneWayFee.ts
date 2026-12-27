// A booking returned to a different branch pays a one-way fee. The
// branch adds it as a charge when the car is picked up, so until then
// the amount to pay doesn't include it yet: these say so.
import type { BookingSummary } from "@/types/site";

export function oneWayFeeStillToCome(booking: BookingSummary): boolean {
  const isOneWay = booking.pickup_branch.id !== booking.return_branch.id;
  const notPickedUpYet = booking.status === "pending" || booking.status === "confirmed";
  return isOneWay && notPickedUpYet;
}

export const ONE_WAY_FEE_NOTE = "Plus the one-way fee, added when you pick the car up.";
