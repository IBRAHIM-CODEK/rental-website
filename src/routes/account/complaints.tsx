// ---------------------------------------------------------------------
// Complaints: tell Flux about a problem with a booking (the car, a
// charge, the branch, the service), and follow what happens to it.
// Complaints go to the admin panel's Complaints page; staff work on
// them there and their resolution shows here.
//
// ?booking=<id> starts the form on that booking (the booking page links
// here with it).
// ---------------------------------------------------------------------
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClockIcon, MessageSquareWarningIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { PageTitle } from "@/components/shared/PageTitle";
import { ComplaintForm } from "@/features/complaints/ComplaintForm";
import { ComplaintList } from "@/features/complaints/ComplaintList";
import {
  COMPLAINT_ACKNOWLEDGE_BUSINESS_DAYS,
  COMPLAINT_RESOLVE_DAYS,
} from "@/features/legal/policySettings";
import { pageTitle } from "@/lib/pageTitle";
import { useLoad } from "@/lib/useLoad";
import { fetchMyBookings } from "@/services/bookingsService";
import { fetchMyComplaints } from "@/services/helpService";

interface ComplaintsSearch {
  booking?: string;
}

export const Route = createFileRoute("/account/complaints")({
  head: () => pageTitle("Complaints"),
  validateSearch: (search: Record<string, unknown>): ComplaintsSearch => {
    const result: ComplaintsSearch = {};
    if (typeof search.booking === "string") {
      result.booking = search.booking;
    }
    return result;
  },
  component: ComplaintsPage,
});

function ComplaintsPage() {
  const search = Route.useSearch();
  const { data: bookings, error: bookingsError, reload: reloadBookings } = useLoad(fetchMyBookings);
  const {
    data: complaints,
    error: complaintsError,
    reload: reloadComplaints,
  } = useLoad(fetchMyComplaints);

  return (
    <>
      <PageTitle
        title="Complaints"
        description="Something wrong with a car, a charge, a branch or our service? Tell us and we'll put it right."
      />

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <Card className="self-start">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquareWarningIcon aria-hidden="true" className="size-5 text-sky-300" />
              Make a complaint
            </CardTitle>
            <CardDescription className="flex items-start gap-2">
              <ClockIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>
                We confirm we have it within {COMPLAINT_ACKNOWLEDGE_BUSINESS_DAYS} business days and
                aim to sort it out within {COMPLAINT_RESOLVE_DAYS} days.
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {bookingsError !== "" && (
              <ErrorPanel message={bookingsError} onRetry={reloadBookings} />
            )}
            {bookings === null && bookingsError === "" && <Skeleton className="h-72 rounded-xl" />}
            {bookings !== null && bookings.length === 0 && (
              <div className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
                <p>
                  Complaints are about a booking, and you don't have one yet. For anything else, ask
                  us a question.
                </p>
                <Button
                  variant="secondary"
                  render={<Link to="/account/help" />}
                  nativeButton={false}
                >
                  Ask a question
                </Button>
              </div>
            )}
            {bookings !== null && bookings.length > 0 && (
              <ComplaintForm
                bookings={bookings}
                bookingId={search.booking ?? ""}
                onSent={reloadComplaints}
              />
            )}
            <p className="text-xs text-muted-foreground">
              Making a complaint is free and never affects your bookings. Read how we handle them in
              our{" "}
              <Link to="/legal/complaints" className="underline underline-offset-4">
                complaints policy
              </Link>
              .
            </p>
          </CardContent>
        </Card>

        <section aria-labelledby="your-complaints" className="flex flex-col gap-3">
          <h2 id="your-complaints" className="text-2xl font-semibold tracking-tight">
            Your complaints
          </h2>
          {complaintsError !== "" && (
            <ErrorPanel message={complaintsError} onRetry={reloadComplaints} />
          )}
          {complaints === null && complaintsError === "" && (
            <Skeleton className="h-32 rounded-2xl" />
          )}
          {complaints !== null && complaints.length === 0 && (
            <p className="text-sm text-muted-foreground">
              You haven't made any complaints. When you do, you can follow them here.
            </p>
          )}
          {complaints !== null && complaints.length > 0 && (
            <ComplaintList complaints={complaints} />
          )}
        </section>
      </div>
    </>
  );
}
