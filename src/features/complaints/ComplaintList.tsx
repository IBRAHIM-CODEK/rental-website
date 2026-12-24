// ---------------------------------------------------------------------
// A customer's complaints, newest first, each with where it stands and,
// once resolved, what Flux did about it.
// ---------------------------------------------------------------------
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { carName } from "@/features/cars/carOptions";
import { formatDateTime } from "@/lib/format";
import type { Complaint } from "@/types/site";
import { COMPLAINT_STATUS_LABELS } from "./complaintText";

export function ComplaintList({ complaints }: { complaints: Complaint[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {complaints.map((complaint) => (
        <li key={complaint.id}>
          <ComplaintCard complaint={complaint} />
        </li>
      ))}
    </ul>
  );
}

function ComplaintCard({ complaint }: { complaint: Complaint }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center justify-between gap-2">
          {complaint.title}
          <StatusBadge value={complaint.status} label={COMPLAINT_STATUS_LABELS[complaint.status]} />
        </CardTitle>
        <CardDescription>
          Sent {formatDateTime(complaint.created_at)} · {carName(complaint.car)}
          {complaint.booking_number !== null && <> · {complaint.booking_number}</>}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        <p className="whitespace-pre-line">{complaint.description}</p>
        {complaint.resolution_note !== null && (
          <div className="rounded-xl border-l-2 border-emerald-400 bg-muted p-3">
            <p className="text-xs text-muted-foreground">
              How we resolved it
              {complaint.resolved_at !== null && <> ({formatDateTime(complaint.resolved_at)})</>}
            </p>
            <p className="whitespace-pre-line">{complaint.resolution_note}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
