// ---------------------------------------------------------------------
// Booking a car: the customer checks the car, times and price, reads
// the rental agreement and signs it by typing their full name. The
// booking goes to Flux as a request ("waiting for Flux to confirm"):
// staff see it straight away in the admin panel and confirm it there.
// ---------------------------------------------------------------------
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { Formik } from "formik";
import { Form } from "@/components/form/Form";
import * as Yup from "yup";
import { toast } from "sonner";
import { ArrowLeftIcon, BadgeCheckIcon, CircleAlertIcon, CircleCheckIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { CheckboxField, TextareaField, TextField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { PageTitle } from "@/components/shared/PageTitle";
import { useAccountActions } from "@/features/account/useAccountActions";
import { hasLicenceDetails } from "@/features/account/verificationText";
import { QuoteSummary } from "@/features/booking/QuoteSummary";
import { useQuote } from "@/features/booking/useQuote";
import { CarPhoto } from "@/features/cars/CarPhoto";
import { carName } from "@/features/cars/carOptions";
import { useBranches, useRentalTerms } from "@/features/cars/useCatalog";
import { formatMoney } from "@/lib/format";
import { requireCustomer } from "@/lib/routeGuards";
import { getErrorCode } from "@/lib/siteErrors";
import { formatBusinessTime } from "@/lib/businessTime";
import { bookCar } from "@/services/bookingsService";
import { fetchCar } from "@/services/catalogService";
import { useAppSelector } from "@/store/hooks";
import type { CarDetails, Profile, RentalTerms } from "@/types/site";
import { formatDistance, localTimeName } from "@/lib/region";

export interface BookSearch {
  pickup?: string;
  return?: string;
  returnBranch?: string;
}

export const Route = createFileRoute("/book/$carId")({
  validateSearch: (search: Record<string, unknown>): BookSearch => {
    const result: BookSearch = {};
    if (typeof search.pickup === "string") {
      result.pickup = search.pickup;
    }
    if (typeof search.return === "string") {
      result.return = search.return;
    }
    if (typeof search.returnBranch === "string") {
      result.returnBranch = search.returnBranch;
    }
    return result;
  },
  beforeLoad: async ({ location, params, search }) => {
    // Without times there is nothing to book: back to the car.
    if (search.pickup === undefined || search.return === undefined) {
      throw redirect({ to: "/cars/$carId", params: { carId: params.carId } });
    }
    await requireCustomer(location.href);
  },
  loader: async ({ params }) => {
    const car = await fetchCar(params.carId);
    if (car === null) {
      throw redirect({ to: "/cars" });
    }
    return car;
  },
  head: ({ loaderData }) =>
    pageTitle(loaderData ? `Book the ${carName(loaderData)}` : "Book a car"),
  component: BookPage,
  pendingComponent: () => <Skeleton className="h-[32rem] rounded-2xl" />,
});

function BookPage() {
  const car = Route.useLoaderData();
  const search = Route.useSearch();
  const profile = useAppSelector((state) => state.auth.profile);
  const { terms, status: termsStatus, reload } = useRentalTerms();
  const { branches } = useBranches();

  const pickupAt = search.pickup ?? "";
  const returnAt = search.return ?? "";
  const returnBranchId = search.returnBranch ?? car.branch.id;
  const { quote, loading, error } = useQuote({
    carId: car.id,
    pickupBranchId: car.branch.id,
    returnBranchId: returnBranchId,
    pickupAt: pickupAt,
    returnAt: returnAt,
  });

  if (profile === null) {
    return null;
  }

  let returnBranchName = car.branch.name;
  const returnBranch = branches.find((branch) => branch.id === returnBranchId);
  if (returnBranch !== undefined) {
    returnBranchName = returnBranch.name;
  }

  const blockers = bookingBlockers(profile);
  const quoteIsBookable = quote !== null && quote.can_book && !loading;

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="self-start"
        render={<Link to="/cars/$carId" params={{ carId: car.id }} />}
        nativeButton={false}
      >
        <ArrowLeftIcon data-icon="inline-start" />
        Change the times
      </Button>
      <PageTitle
        title="Book your car"
        description="Check everything, read the agreement and sign it."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[24rem_1fr] lg:gap-10">
        <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="pt-0">
            <CarPhoto
              imageUrl={car.image_url}
              alt={carName(car)}
              category={car.category}
              priority="main"
              sizes="(min-width: 1024px) 380px, 100vw"
              className="aspect-[16/9] w-full"
            />
            <CardHeader>
              <CardTitle className="text-2xl">{carName(car)}</CardTitle>
              <CardDescription>{formatMoney(car.daily_rate)} a day</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <p>
                <span className="block text-xs text-muted-foreground">Pickup</span>
                {formatBusinessTime(pickupAt)} at {car.branch.name}
              </p>
              <p>
                <span className="block text-xs text-muted-foreground">Return</span>
                {formatBusinessTime(returnAt)} at {returnBranchName}
              </p>
              <p className="text-xs text-muted-foreground">Times are {localTimeName()}.</p>
              <div className="border-t pt-3">
                {loading && <Skeleton className="h-24 rounded-xl" />}
                {error !== "" && <p className="text-destructive">{error}</p>}
                {quote !== null && <QuoteSummary quote={quote} />}
              </div>
            </CardContent>
          </Card>
          <ReadinessCard profile={profile} />
        </div>

        <AgreementCard
          car={car}
          profile={profile}
          terms={terms}
          termsFailed={termsStatus === "failed"}
          onTermsChanged={reload}
          canBook={blockers.length === 0 && quoteIsBookable}
          booking={{ pickupAt, returnAt, returnBranchId }}
        />
      </div>
    </>
  );
}

// What still stops this customer from booking (empty when nothing).
function bookingBlockers(profile: Profile): string[] {
  const blockers: string[] = [];
  if (profile.status === "suspended") {
    blockers.push("Your account is on hold.");
  }
  if (profile.verification_status !== "verified") {
    blockers.push("Your licence hasn't been checked yet.");
  }
  if (!hasLicenceDetails(profile)) {
    blockers.push("Add your licence number, expiry and date of birth.");
  }
  return blockers;
}

function ReadinessCard({ profile }: { profile: Profile }) {
  const blockers = bookingBlockers(profile);

  if (blockers.length === 0) {
    return (
      <p className="flex items-center gap-2 rounded-2xl border bg-card p-4 text-sm">
        <BadgeCheckIcon aria-hidden="true" className="size-5 text-emerald-300" />
        Your licence is checked. You're ready to book.
      </p>
    );
  }

  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>Before you can book</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3">
        <ul className="list-disc pl-4">
          {blockers.map((blocker) => (
            <li key={blocker}>{blocker}</li>
          ))}
        </ul>
        <Button
          size="sm"
          variant="secondary"
          render={<Link to="/account/profile" />}
          nativeButton={false}
        >
          Go to details and licence
        </Button>
      </AlertDescription>
    </Alert>
  );
}

interface AgreementValues {
  signedName: string;
  agreed: boolean;
  notes: string;
}

interface AgreementCardProps {
  car: CarDetails;
  profile: Profile;
  terms: RentalTerms | null;
  // The agreement couldn't be loaded (show Try again, not a skeleton).
  termsFailed: boolean;
  onTermsChanged: () => void;
  canBook: boolean;
  booking: { pickupAt: string; returnAt: string; returnBranchId: string };
}

function AgreementCard({
  car,
  profile,
  terms,
  termsFailed,
  onTermsChanged,
  canBook,
  booking,
}: AgreementCardProps) {
  const navigate = useNavigate();
  const { handleError, refreshProfile } = useAccountActions();

  if (terms === null && termsFailed) {
    return (
      <ErrorPanel
        message="The rental agreement didn't load, so you can't sign it yet."
        onRetry={onTermsChanged}
      />
    );
  }
  if (terms === null) {
    return <Skeleton className="h-[32rem] rounded-2xl" />;
  }

  const agreementSchema = Yup.object({
    signedName: Yup.string()
      .trim()
      .required("Type your full name to sign")
      .test(
        "matches",
        `Type your name exactly as on your account: ${profile.full_name}`,
        (value) => {
          return (value ?? "").trim().toLowerCase() === profile.full_name.trim().toLowerCase();
        },
      ),
    agreed: Yup.boolean().oneOf([true], "Tick the box to agree to the rental agreement"),
    notes: Yup.string().max(500, "Keep the note under 500 characters"),
  });

  async function handleSubmit(values: AgreementValues) {
    if (terms === null) {
      return;
    }
    try {
      const created = await bookCar({
        carId: car.id,
        pickupBranchId: car.branch.id,
        returnBranchId: booking.returnBranchId,
        pickupAt: booking.pickupAt,
        returnAt: booking.returnAt,
        signedName: values.signedName.trim(),
        agreementVersion: terms.agreement_version,
        notes: values.notes,
      });
      toast.success(`Booking ${created.booking_number} sent. We'll confirm it soon.`);
      await navigate({ to: "/account/bookings/$bookingId", params: { bookingId: created.id } });
    } catch (error) {
      const code = getErrorCode(error);
      if (code === "agreement_changed") {
        onTermsChanged();
      }
      if (code === "not_verified" || code === "missing_licence") {
        void refreshProfile();
      }
      handleError(error);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rental agreement</CardTitle>
        <CardDescription>
          Version {terms.agreement_version}. Includes{" "}
          {terms.daily_km_allowance > 0
            ? formatDistance(terms.daily_km_allowance)
            : "unlimited driving"}{" "}
          a day; drivers must be at least {terms.minimum_driver_age}.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {/* A scrollable box: keyboard users can focus it to scroll, and
            role="region" gives screen readers its name. */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Rental agreement text"
          className="max-h-72 overflow-y-auto rounded-xl border bg-background/60 p-4 text-sm leading-relaxed whitespace-pre-line text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {terms.agreement_text}
        </div>
        <p className="text-xs text-muted-foreground">
          Also see the fees on the{" "}
          <Link to="/terms" target="_blank" className="underline underline-offset-4">
            rental terms page
          </Link>
          .
        </p>

        <Formik
          initialValues={{ signedName: "", agreed: false, notes: "" }}
          validationSchema={agreementSchema}
          onSubmit={handleSubmit}
        >
          {(formik) => (
            <Form className="flex flex-col gap-5">
              <CheckboxField
                name="agreed"
                label="I have read the rental agreement and I agree to it."
              />
              <TextField
                name="signedName"
                label="Sign with your full name"
                autoComplete="name"
                required
                placeholder={profile.full_name}
                description="Typing your name is your signature on this agreement."
              />
              <TextareaField
                name="notes"
                label="Note for the branch (optional)"
                rows={3}
                placeholder="For example: a child seat, or arriving on a late flight."
              />
              <SubmitButton
                busy={formik.isSubmitting}
                busyLabel="Sending..."
                disabled={!canBook}
                size="lg"
              >
                <CircleCheckIcon data-icon="inline-start" />
                Send booking request
              </SubmitButton>
              <p className="text-xs text-muted-foreground">
                Nothing is charged now. Flux confirms your request, then you pay at the branch when
                you pick the car up.
              </p>
            </Form>
          )}
        </Formik>
      </CardContent>
    </Card>
  );
}
