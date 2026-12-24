// ---------------------------------------------------------------------
// On a booking page: the complaints made about this booking and where
// each one stands. Shows nothing until there is one.
// ---------------------------------------------------------------------
import { Link } from "@tanstack/react-router";
import { MessageSquareWarningIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDateTime } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";
import { fetchMyComplaints } from "@/services/helpService";
import { COMPLAINT_STATUS_LABELS } from "./complaintText";

export function BookingComplaints({ bookingNumber }: { bookingNumber: string }) {
  const { data: complaints } = useLoad(fetchMyComplaints);
  if (complaints === null) {
    return null;
  }
  const aboutThisBooking = complaints.filter((complaint) => complaint.booking_number === bookingNumber);
  if (aboutThisBooking.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquareWarningIcon aria-hidden="true" className="size-5 text-sky-300" />
          Your complaints about this booking
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        <ul className="flex flex-col gap-3">
          {aboutThisBooking.map((complaint) => (
            <li key={complaint.id} className="flex flex-col gap-1.5 border-b pb-3 last:border-none last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">{complaint.title}</span>
                <StatusBadge value={complaint.status} label={COMPLAINT_STATUS_LABELS[complaint.status]} />
              </div>
              <span className="text-xs text-muted-foreground">Sent {formatDateTime(complaint.created_at)}</span>
            </li>
          ))}
        </ul>
        <Link to="/account/complaints" className="self-start underline underline-offset-4">
          See the details and our replies
        </Link>
      </CardContent>
    </Card>
  );
}
