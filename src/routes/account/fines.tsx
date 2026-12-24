// ---------------------------------------------------------------------
// Traffic fines: speeding, parking and toll notices received for a car
// while this customer had it. Flux records them in the admin panel and
// either nominates the customer as the driver or charges the fine.
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ReceiptTextIcon } from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { LoadingCards } from "@/components/shared/LoadingCards";
import { PageTitle } from "@/components/shared/PageTitle";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { carName } from "@/features/cars/carOptions";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { getErrorMessage } from "@/lib/siteErrors";
import { fetchMyFines } from "@/services/helpService";
import type { MyFine } from "@/types/site";

export const Route = createFileRoute("/account/fines")({
  component: FinesPage,
});

function FinesPage() {
  const [fines, setFines] = useState<MyFine[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchMyFines()
      .then((found) => {
        if (!cancelled) {
          setFines(found);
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
        title="Traffic fines"
        description="Fines for cars you rented. Questions about one? Ask us from the Help page."
      />
      <FineTable fines={fines} loadError={loadError} onRetry={() => setAttempt(attempt + 1)} />
    </>
  );
}

interface FineTableProps {
  fines: MyFine[] | null;
  loadError: string;
  onRetry: () => void;
}

function FineTable({ fines, loadError, onRetry }: FineTableProps) {
  if (loadError !== "") {
    return <ErrorPanel message={loadError} onRetry={onRetry} />;
  }
  if (fines === null) {
    return <LoadingCards count={2} className="h-24" />;
  }
  if (fines.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ReceiptTextIcon />
          </EmptyMedia>
          <EmptyTitle>No fines</EmptyTitle>
          <EmptyDescription>Drive safe: nothing here.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <div className="rounded-2xl border bg-card p-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>When</TableHead>
            <TableHead>Car</TableHead>
            <TableHead>Offence</TableHead>
            <TableHead>Notice</TableHead>
            <TableHead>Due</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {fines.map((fine) => (
            <TableRow key={fine.id}>
              <TableCell>{formatDateTime(fine.offence_at)}</TableCell>
              <TableCell>
                {carName(fine.car)} ({fine.car.plate_number})
                {fine.booking_id !== null && fine.booking_number !== null && (
                  <Link
                    to="/account/bookings/$bookingId"
                    params={{ bookingId: fine.booking_id }}
                    className="block text-xs text-muted-foreground hover:underline"
                  >
                    {fine.booking_number}
                  </Link>
                )}
              </TableCell>
              <TableCell>{fine.offence_type}</TableCell>
              <TableCell>
                {fine.issuer} {fine.notice_number}
              </TableCell>
              <TableCell>{formatDate(fine.due_date)}</TableCell>
              <TableCell>
                <StatusBadge value={fine.status} />
              </TableCell>
              <TableCell className="text-right">{formatMoney(fine.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
