// ---------------------------------------------------------------------
// One booking: its status, times and branches, the money (what was
// paid and what is still owed), extra charges, payments with receipt
// numbers, invoices, and traffic fines. Bookings that haven't started
// can be cancelled here.
// ---------------------------------------------------------------------
import { useState } from "react";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { Formik } from "formik";
import { Form } from "@/components/form/Form";
import * as Yup from "yup";
import { toast } from "sonner";
import {
  ArrowLeftIcon,
  FileTextIcon,
  MapPinIcon,
  MessageSquareWarningIcon,
  PhoneIcon,
  XCircleIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TextareaField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { RisingHeading } from "@/components/shared/RisingHeading";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useAccountActions } from "@/features/account/useAccountActions";
import {
  PAYMENT_KIND_LABELS,
  PAYMENT_METHOD_LABELS,
  bookingStatusExplanation,
  bookingStatusLabel,
} from "@/features/bookings/bookingText";
import { TripRoad } from "@/features/bookings/TripRoad";
import { CarPhoto } from "@/features/cars/CarPhoto";
import { carName } from "@/features/cars/carOptions";
import { formatDate, formatDateTime, formatLabel, formatMoney } from "@/lib/format";
import { formatBusinessTime } from "@/lib/businessTime";
import { cancelMyBooking, fetchMyBooking } from "@/services/bookingsService";
import { ONE_WAY_FEE_NOTE, oneWayFeeStillToCome } from "@/features/bookings/oneWayFee";
import { BookingComplaints } from "@/features/complaints/BookingComplaints";
import type { BookingBranch, BookingDetails } from "@/types/site";
import { localTimeName } from "@/lib/region";

export const Route = createFileRoute("/account/bookings/$bookingId")({
  loader: async ({ params }) => {
    const booking = await fetchMyBooking(params.bookingId);
    if (booking === null) {
      throw notFound();
    }
    return booking;
  },
  head: ({ loaderData }) =>
    pageTitle(loaderData ? `Booking ${loaderData.booking_number}` : "Booking"),
  component: BookingPage,
  pendingComponent: () => <Skeleton className="h-96 rounded-2xl" />,
  notFoundComponent: () => (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">Booking not found</h1>
      <Button render={<Link to="/account/bookings" />} nativeButton={false}>
        My bookings
      </Button>
    </div>
  ),
});

function BookingPage() {
  const booking = Route.useLoaderData();
  const [cancelOpen, setCancelOpen] = useState(false);

  let complaintButtonVariant: "default" | "secondary" = "secondary";
  if (booking.status === "active") {
    complaintButtonVariant = "default";
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="self-start"
        render={<Link to="/account/bookings" />}
        nativeButton={false}
      >
        <ArrowLeftIcon data-icon="inline-start" />
        My bookings
      </Button>

      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-3">
          <p className="text-lg text-foreground/75">Booking {booking.booking_number}</p>
          <RisingHeading
            as="h1"
            text={carName(booking.car)}
            className="text-[clamp(2.5rem,5.6vw,4.75rem)] leading-[0.95]"
          />
          <div>
            <StatusBadge value={booking.status} label={bookingStatusLabel(booking.status)} />
          </div>
          <p className="max-w-xl text-lg text-foreground/75">
            {bookingStatusExplanation(booking.status)}
          </p>
          {booking.cancel_reason !== null && (
            <p className="max-w-xl text-sm text-muted-foreground">
              Reason: {booking.cancel_reason}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {/* Always here: a complaint can be about any booking. While the
              customer has the car it is the main button on the page. */}
          <Button
            variant={complaintButtonVariant}
            render={<Link to="/account/complaints" search={{ booking: booking.id }} />}
            nativeButton={false}
          >
            <MessageSquareWarningIcon data-icon="inline-start" />
            Make a complaint
          </Button>
          {booking.can_cancel && (
            <Button variant="destructive" onClick={() => setCancelOpen(true)}>
              <XCircleIcon data-icon="inline-start" />
              Cancel booking
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <TripCard booking={booking} />
          <PaymentsCard booking={booking} />
          {booking.charges.length > 0 && <ChargesCard booking={booking} />}
          {booking.fines.length > 0 && <FinesCard booking={booking} />}
        </div>
        <div className="flex flex-col gap-6">
          <BookingComplaints bookingNumber={booking.booking_number} />
          <MoneyCard booking={booking} />
          <InvoicesCard booking={booking} />
          <AgreementCard booking={booking} />
        </div>
      </div>

      <CancelDialog booking={booking} open={cancelOpen} onOpenChange={setCancelOpen} />
    </>
  );
}

function BranchLine({
  label,
  when,
  branch,
}: {
  label: string;
  when: string;
  branch: BookingBranch;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-medium">{formatBusinessTime(when)}</p>
      <p className="flex gap-2 text-sm">
        <MapPinIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        {branch.name}, {branch.address}
      </p>
      {branch.phone !== null && (
        <p className="flex gap-2 text-sm">
          <PhoneIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <a href={`tel:${branch.phone}`} className="hover:underline">
            {branch.phone}
          </a>
        </p>
      )}
    </div>
  );
}

function TripCard({ booking }: { booking: BookingDetails }) {
  let dayWord = "days";
  if (booking.rental_days === 1) {
    dayWord = "day";
  }
  return (
    <Card className="pt-0">
      <CarPhoto
        imageUrl={booking.car.image_url}
        alt={carName(booking.car)}
        category={booking.car.category}
        priority="main"
        sizes="(min-width: 1024px) 52rem, 100vw"
        className="aspect-[2/1] w-full"
      />
      <CardContent className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <TripRoad booking={booking} />
        </div>
        <BranchLine label="Pickup" when={booking.pickup_at} branch={booking.pickup_branch} />
        <BranchLine label="Return" when={booking.return_at} branch={booking.return_branch} />
        <p className="text-sm text-muted-foreground sm:col-span-2">
          {booking.rental_days} {dayWord}, {booking.car.seats} seats,{" "}
          {formatLabel(booking.car.transmission).toLowerCase()}, registration{" "}
          {booking.car.plate_number}. Times are {localTimeName()}.
        </p>
      </CardContent>
    </Card>
  );
}

function MoneyRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: number;
  strong?: boolean;
}) {
  let className = "flex justify-between gap-4";
  if (strong) {
    className = "flex justify-between gap-4 font-semibold";
  }
  return (
    <div className={className}>
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{formatMoney(value)}</dd>
    </div>
  );
}

function MoneyCard({ booking }: { booking: BookingDetails }) {
  const money = booking.money;
  // Nothing is left to pay for a cancelled booking.
  let owed = 0;
  if (booking.status !== "cancelled") {
    owed = money.rental_owed + money.charges_owed;
  }

  let owedText = "Nothing to pay right now.";
  if (owed > 0) {
    owedText = `${formatMoney(owed)} to pay at the branch.`;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Money</CardTitle>
        <CardDescription>{owedText}</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-2 text-sm">
          <MoneyRow
            label={`Rental (${formatMoney(booking.daily_rate)} a day)`}
            value={money.rental_price}
          />
          {booking.discount_amount > 0 && (
            <MoneyRow label="Discount" value={-booking.discount_amount} />
          )}
          <MoneyRow label="Paid for the rental" value={money.rental_paid} />
          {money.charges_due > 0 && <MoneyRow label="Extra charges" value={money.charges_due} />}
          {money.charges_paid > 0 && (
            <MoneyRow label="Paid for extra charges" value={money.charges_paid} />
          )}
          <div className="border-t pt-2">
            <MoneyRow label="Still to pay" value={Math.max(owed, 0)} strong />
          </div>
          {money.deposit_taken > 0 && <MoneyRow label="Deposit held" value={money.deposit_taken} />}
          {money.refunded > 0 && <MoneyRow label="Refunded to you" value={money.refunded} />}
        </dl>
        {oneWayFeeStillToCome(booking) && (
          <p className="mt-3 text-xs text-muted-foreground">{ONE_WAY_FEE_NOTE}</p>
        )}
        {booking.pricing_note !== null && (
          <p className="mt-3 text-xs text-muted-foreground">Pricing: {booking.pricing_note}</p>
        )}
      </CardContent>
    </Card>
  );
}

function PaymentsCard({ booking }: { booking: BookingDetails }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payments</CardTitle>
        <CardDescription>Payments taken at the branch. Keep the receipt numbers.</CardDescription>
      </CardHeader>
      <CardContent>
        {booking.payments.length === 0 && (
          <p className="text-sm text-muted-foreground">No payments yet.</p>
        )}
        {booking.payments.length > 0 && (
          <Table label="Payments" stackOnNarrow>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>For</TableHead>
                <TableHead>How</TableHead>
                <TableHead>Receipt</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {booking.payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell data-label="Date">
                    {formatDate(payment.paid_at ?? payment.created_at)}
                  </TableCell>
                  <TableCell data-label="For">{PAYMENT_KIND_LABELS[payment.kind]}</TableCell>
                  <TableCell data-label="How">{PAYMENT_METHOD_LABELS[payment.method]}</TableCell>
                  <TableCell data-label="Receipt">{payment.receipt_number ?? "—"}</TableCell>
                  <TableCell data-label="Status">
                    <StatusBadge value={payment.status} />
                  </TableCell>
                  <TableCell data-label="Amount" className="text-right">
                    {formatMoney(payment.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function ChargesCard({ booking }: { booking: BookingDetails }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Extra charges</CardTitle>
        <CardDescription>
          Added by the branch when the car came back (fuel, distance, cleaning...).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table label="Extra charges" stackOnNarrow>
          <TableHeader>
            <TableRow>
              <TableHead>Charge</TableHead>
              <TableHead>Added</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {booking.charges.map((charge) => (
              <TableRow key={charge.id}>
                <TableCell data-label="Charge">
                  {charge.description}
                  {charge.waived && <span className="ml-2 text-xs text-emerald-300">Waived</span>}
                </TableCell>
                <TableCell data-label="Added">{formatDate(charge.created_at)}</TableCell>
                <TableCell data-label="Amount" className="text-right">
                  {formatMoney(charge.amount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function FinesCard({ booking }: { booking: BookingDetails }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Traffic fines</CardTitle>
        <CardDescription>Fines received for this car during your rental.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table label="Traffic fines" stackOnNarrow>
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead>
              <TableHead>Offence</TableHead>
              <TableHead>Notice</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {booking.fines.map((fine) => (
              <TableRow key={fine.id}>
                <TableCell data-label="When">{formatDateTime(fine.offence_at)}</TableCell>
                <TableCell data-label="Offence">{fine.offence_type}</TableCell>
                <TableCell data-label="Notice">
                  {fine.issuer} {fine.notice_number}
                </TableCell>
                <TableCell data-label="Status">
                  <StatusBadge value={fine.status} />
                </TableCell>
                <TableCell data-label="Amount" className="text-right">
                  {formatMoney(fine.amount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function InvoicesCard({ booking }: { booking: BookingDetails }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tax invoices</CardTitle>
        <CardDescription>Issued by the branch. Open one to print or save it.</CardDescription>
      </CardHeader>
      <CardContent>
        {booking.invoices.length === 0 && (
          <p className="text-sm text-muted-foreground">No invoices yet.</p>
        )}
        {booking.invoices.length > 0 && (
          <ul className="flex flex-col gap-2">
            {booking.invoices.map((invoice) => (
              <li key={invoice.id}>
                <Link
                  to="/account/invoices/$invoiceId"
                  params={{ invoiceId: invoice.id }}
                  className="flex items-center gap-3 rounded-xl border p-3 text-sm transition-colors hover:border-primary/60"
                >
                  <FileTextIcon aria-hidden="true" className="size-5 shrink-0 text-sky-300" />
                  <span className="flex flex-1 flex-col">
                    <span className="font-medium">{invoice.invoice_number}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(invoice.issued_at)}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    {formatMoney(invoice.total)}
                    {invoice.status === "void" && <StatusBadge value="rejected" label="Void" />}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function AgreementCard({ booking }: { booking: BookingDetails }) {
  if (booking.agreement_signed_at === null) {
    return null;
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Rental agreement</CardTitle>
        <CardDescription>
          Signed by {booking.agreement_signed_name} on {formatDateTime(booking.agreement_signed_at)}{" "}
          (version {booking.agreement_version}).
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

const cancelSchema = Yup.object({
  reason: Yup.string()
    .trim()
    .min(3, "Tell us briefly why (at least 3 characters)")
    .max(300, "Keep it under 300 characters")
    .required("Tell us briefly why"),
});

interface CancelDialogProps {
  booking: BookingDetails;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function CancelDialog({ booking, open, onOpenChange }: CancelDialogProps) {
  const router = useRouter();
  const { handleError } = useAccountActions();

  async function handleSubmit(values: { reason: string }) {
    try {
      await cancelMyBooking(booking.id, values.reason.trim());
      toast.success(`Booking ${booking.booking_number} is cancelled.`);
      onOpenChange(false);
      await router.invalidate();
    } catch (error) {
      handleError(error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel booking {booking.booking_number}?</DialogTitle>
          <DialogDescription>
            The car is released for other customers. This can't be undone: to rent it again you
            would make a new booking. If you paid anything, the branch arranges the refund.
          </DialogDescription>
        </DialogHeader>
        <Formik
          initialValues={{ reason: "" }}
          validationSchema={cancelSchema}
          onSubmit={handleSubmit}
        >
          {(formik) => (
            <Form className="flex flex-col gap-5">
              <TextareaField name="reason" label="Why are you cancelling?" rows={3} required />
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                  Keep booking
                </Button>
                <SubmitButton busy={formik.isSubmitting} busyLabel="Cancelling...">
                  Cancel booking
                </SubmitButton>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
