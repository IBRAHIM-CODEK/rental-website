// ---------------------------------------------------------------------
// The last step of signing up: the customer confirms their name and
// phone, and the database creates their customer account. If Flux staff
// already made a customer record with this (confirmed) email, the login
// is linked to it instead, so earlier bookings show up.
//
// People who already have an account just pass through to where they
// were going.
// ---------------------------------------------------------------------
import { useState } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { Formik } from "formik";
import { Form } from "@/components/form/Form";
import * as Yup from "yup";
import { ShieldAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { AuthCard } from "@/features/account/AuthCard";
import { getSession, loadProfile, safeRedirect } from "@/lib/routeGuards";
import { getErrorCode, getErrorMessage } from "@/lib/siteErrors";
import { supabase } from "@/lib/supabaseClient";
import { startCustomerAccount } from "@/services/accountService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearSession, setProfile } from "@/store/slices/authSlice";

interface WelcomeSearch {
  redirect?: string;
}

export const Route = createFileRoute("/welcome")({
  head: () => pageTitle("Finish setting up your account"),
  validateSearch: (search: Record<string, unknown>): WelcomeSearch => {
    if (typeof search.redirect === "string") {
      return { redirect: search.redirect };
    }
    return {};
  },
  beforeLoad: async ({ search }) => {
    const goTo = safeRedirect(search.redirect);
    const session = await getSession();
    if (session === null) {
      // Back from Google with an error in the address?
      const address = window.location.search + window.location.hash;
      if (address.includes("error")) {
        throw redirect({ to: "/sign-in", search: { redirect: goTo, failed: "google" } });
      }
      throw redirect({ to: "/sign-in", search: { redirect: goTo } });
    }
    const profile = await loadProfile(session, true);
    if (profile !== null && profile.status === "banned") {
      throw redirect({ to: "/account-closed" });
    }
    if (profile !== null) {
      throw redirect({ to: goTo });
    }
  },
  component: WelcomePage,
});

const welcomeSchema = Yup.object({
  fullName: Yup.string().trim().min(2, "Enter your full name").max(120, "That name is too long").required("Enter your full name"),
  phone: Yup.string()
    .trim()
    .matches(/^[0-9 +()-]{6,20}$/, "Enter a phone number, like 0400 000 000")
    .required("Enter a phone number so the branch can reach you"),
});

function WelcomePage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const search = Route.useSearch();
  const session = useAppSelector((state) => state.auth.session);
  const [startError, setStartError] = useState("");
  const [isStaffLogin, setIsStaffLogin] = useState(false);

  // Google (and our sign-up form) give us the name to start with.
  let suggestedName = "";
  const metadataName = session?.user.user_metadata?.full_name;
  if (typeof metadataName === "string") {
    suggestedName = metadataName;
  }

  async function handleSubmit(values: { fullName: string; phone: string }) {
    setStartError("");
    try {
      const profile = await startCustomerAccount(values.fullName.trim(), values.phone.trim());
      if (session !== null) {
        dispatch(setProfile({ loginId: session.user.id, profile: profile }));
      }
      // href: the address can include ?pickup=... .
      await navigate({ href: safeRedirect(search.redirect) });
    } catch (error) {
      const code = getErrorCode(error);
      if (code === "admin_login") {
        setIsStaffLogin(true);
        return;
      }
      if (code === "account_closed") {
        await navigate({ to: "/account-closed" });
        return;
      }
      setStartError(getErrorMessage(error));
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut({ scope: "local" });
    dispatch(clearSession());
    await navigate({ to: "/" });
  }

  if (isStaffLogin) {
    return (
      <AuthCard title="This is a staff login">
        <div className="flex flex-col items-start gap-4 text-sm">
          <ShieldAlertIcon aria-hidden="true" className="size-10 text-amber-300" />
          <p>
            This email belongs to a Flux admin. Staff use the admin panel, and can't book on the
            website with the same login. Sign out and use a personal email to book a car.
          </p>
          <Button variant="secondary" onClick={() => void handleSignOut()}>
            Sign out
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Welcome to Flux"
      description={`Signed in as ${session?.user.email ?? ""}. Check your details to finish.`}
    >
      <Formik
        initialValues={{ fullName: suggestedName, phone: "" }}
        validationSchema={welcomeSchema}
        onSubmit={handleSubmit}
      >
        {(formik) => (
          <Form className="flex flex-col gap-5">
            <TextField
              name="fullName"
              label="Full name"
              autoComplete="name"
              required
              enterKeyHint="next"
              description="As it is on your driving licence. You sign rental agreements with it."
            />
            <TextField name="phone" label="Mobile number" type="tel" autoComplete="tel" enterKeyHint="done" />

            {startError !== "" && (
              <p role="alert" className="text-sm text-destructive">
                {startError}
              </p>
            )}

            <SubmitButton busy={formik.isSubmitting} busyLabel="Setting up your account...">
              Finish
            </SubmitButton>
            <Button type="button" variant="ghost" onClick={() => void handleSignOut()}>
              Not you? Sign out
            </Button>
          </Form>
        )}
      </Formik>
    </AuthCard>
  );
}
