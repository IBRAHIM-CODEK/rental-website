// ---------------------------------------------------------------------
// Details and licence: the customer's details (name, phone, licence,
// date of birth), and the licence check: send a photo of the licence,
// which Flux staff check in the admin panel (Users → Verification).
// ---------------------------------------------------------------------
import { createFileRoute } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { Formik } from "formik";
import { Form } from "@/components/form/Form";
import * as Yup from "yup";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TextField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { PageTitle } from "@/components/shared/PageTitle";
import { useAccountActions } from "@/features/account/useAccountActions";
import { VerificationCard } from "@/features/account/VerificationCard";
import { businessToday } from "@/lib/businessTime";
import { updateMyProfile } from "@/services/accountService";
import type { ProfileChanges } from "@/services/accountService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setProfile } from "@/store/slices/authSlice";
import type { Profile } from "@/types/site";

export const Route = createFileRoute("/account/profile")({
  head: () => pageTitle("Details and licence"),
  component: ProfilePage,
});

function ProfilePage() {
  const profile = useAppSelector((state) => state.auth.profile);
  if (profile === null) {
    return null;
  }

  return (
    <>
      <PageTitle
        title="Details and licence"
        description="Keep these up to date: the branch checks them when you pick up a car."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <DetailsCard profile={profile} />
        <VerificationCard profile={profile} />
      </div>
    </>
  );
}

// "" for empty values, so Formik's boxes are never undefined.
function toFormValues(profile: Profile): ProfileChanges {
  return {
    fullName: profile.full_name,
    phone: profile.phone ?? "",
    city: profile.city ?? "",
    dateOfBirth: profile.date_of_birth ?? "",
    licenceNumber: profile.licence_number ?? "",
    licenceState: profile.licence_state ?? "",
    licenceExpiry: profile.licence_expiry ?? "",
  };
}

const MIN_AGE_YEARS = 16;
const MAX_AGE_YEARS = 120;

// Today's date at the business, that many years back: "2010-12-25".
function yearsAgo(years: number): string {
  const today = businessToday();
  const year = Number(today.slice(0, 4)) - years;
  return `${year}${today.slice(4)}`;
}

const detailsSchema = Yup.object({
  fullName: Yup.string()
    .trim()
    .min(2, "Enter your full name")
    .max(120, "That name is too long")
    .required("Enter your full name"),
  phone: Yup.string()
    .trim()
    .matches(/^[0-9 +()-]{6,20}$/, "Enter a phone number, like +44 20 7946 0123"),
  city: Yup.string().trim().max(80, "That is too long"),
  // The same rules as the database: at least 16 years old, and not a
  // date more than 120 years ago (a typo in the year).
  dateOfBirth: Yup.string()
    .test("past", "Enter a date in the past", (value) => {
      return value === undefined || value === "" || value < businessToday();
    })
    .test(
      "old-enough",
      `You need to be at least ${MIN_AGE_YEARS} to have a Flux account`,
      (value) => {
        return value === undefined || value === "" || value <= yearsAgo(MIN_AGE_YEARS);
      },
    )
    .test("real-year", "Check the year you were born", (value) => {
      return value === undefined || value === "" || value >= yearsAgo(MAX_AGE_YEARS);
    }),
  licenceNumber: Yup.string()
    .trim()
    .matches(/^[A-Za-z0-9 ./-]{3,30}$/, "3 to 30 letters or digits, as on the card"),
  licenceState: Yup.string().trim().min(2, "Write the name in full").max(60, "That is too long"),
  licenceExpiry: Yup.string().test("future", "This licence has expired", (value) => {
    return value === undefined || value === "" || value >= businessToday();
  }),
});

function DetailsCard({ profile }: { profile: Profile }) {
  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.auth.session);
  const { handleError } = useAccountActions();
  const isOnHold = profile.status === "suspended";
  const isVerified = profile.verification_status === "verified";

  async function handleSubmit(values: ProfileChanges) {
    try {
      const updated = await updateMyProfile(values);
      if (session !== null) {
        dispatch(setProfile({ loginId: session.user.id, profile: updated }));
      }
      if (isVerified && updated.verification_status !== "verified") {
        toast.warning(
          "Saved. Your licence details changed, so please send your licence to be checked again.",
        );
        return;
      }
      toast.success("Your details are saved.");
    } catch (error) {
      handleError(error);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your details</CardTitle>
        <CardDescription>Signed in as {profile.email}.</CardDescription>
      </CardHeader>
      <CardContent>
        <Formik
          initialValues={toFormValues(profile)}
          validationSchema={detailsSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {(formik) => (
            <Form className="flex flex-col gap-5">
              <fieldset disabled={isOnHold} className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <TextField
                    name="fullName"
                    label="Full name"
                    autoComplete="name"
                    required
                    description="As it is on your licence. You sign rental agreements with it."
                  />
                </div>
                <TextField name="phone" label="Mobile number" type="tel" autoComplete="tel" />
                <TextField name="city" label="City" autoComplete="address-level2" />
                <TextField
                  name="dateOfBirth"
                  label="Date of birth"
                  type="date"
                  autoComplete="bday"
                  help="Drivers must be old enough on the pickup day (see the rental terms)."
                />
                {/* A code, not words: no spell check or auto-correct. There is no
                    autofill name for a licence number, so autofill is off. */}
                <TextField
                  name="licenceNumber"
                  label="Licence number"
                  autoComplete="off"
                  spellCheck={false}
                  autoCapitalize="characters"
                  autoCorrect="off"
                />
                <TextField
                  name="licenceState"
                  label="Licence issued in"
                  autoComplete="off"
                  help="The state, province or country that issued your licence."
                />
                <TextField
                  name="licenceExpiry"
                  label="Licence expiry"
                  type="date"
                  help="Your licence must be valid until the end of each rental."
                />
              </fieldset>

              {isVerified && (
                <Alert>
                  <AlertTitle>Changing your licence or date of birth</AlertTitle>
                  <AlertDescription>
                    Your licence is checked. If you change the licence number, where it was issued,
                    expiry or your date of birth, it has to be checked again before you can book.
                  </AlertDescription>
                </Alert>
              )}

              <SubmitButton
                busy={formik.isSubmitting}
                busyLabel="Saving..."
                disabled={isOnHold || !formik.dirty}
                className="self-start"
              >
                Save details
              </SubmitButton>
            </Form>
          )}
        </Formik>
      </CardContent>
    </Card>
  );
}
