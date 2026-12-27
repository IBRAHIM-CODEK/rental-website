// ---------------------------------------------------------------------
// Create an account with email and password (or Google). Supabase
// emails a link to confirm the address; the link opens the welcome
// page, which finishes setting up the account.
// ---------------------------------------------------------------------
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { Formik } from "formik";
import { Form } from "@/components/form/Form";
import * as Yup from "yup";
import { MailCheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PasswordField, TextField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { GoogleIcon } from "@/components/shared/GoogleIcon";
import { AuthCard } from "@/features/account/AuthCard";
import { continueWithGoogle } from "@/features/account/googleSignIn";
import { safeRedirect } from "@/lib/routeGuards";
import { getAuthErrorMessage } from "@/lib/siteErrors";
import { supabase } from "@/lib/supabaseClient";

export const Route = createFileRoute("/sign-up")({
  head: () => pageTitle("Create your account"),
  component: SignUpPage,
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    if (typeof search.redirect === "string") {
      return { redirect: search.redirect };
    }
    return {};
  },
});

interface SignUpValues {
  fullName: string;
  email: string;
  password: string;
}

// The same minimum the Supabase project asks for.
const MINIMUM_PASSWORD_LENGTH = 8;

const signUpSchema = Yup.object({
  fullName: Yup.string().trim().min(2, "Enter your full name").max(120, "That name is too long").required("Enter your full name"),
  email: Yup.string().trim().email("Enter a valid email").required("Enter your email"),
  password: Yup.string()
    .min(MINIMUM_PASSWORD_LENGTH, `Use at least ${MINIMUM_PASSWORD_LENGTH} characters`)
    .required("Choose a password"),
});

function SignUpPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const goTo = safeRedirect(search.redirect);
  const [signUpError, setSignUpError] = useState("");
  // The address we sent the confirmation link to ("" = not sent yet).
  const [sentTo, setSentTo] = useState("");

  async function handleSubmit(values: SignUpValues) {
    setSignUpError("");
    const welcomeUrl = new URL("/welcome", window.location.origin);
    welcomeUrl.searchParams.set("redirect", goTo);

    const { data, error } = await supabase.auth.signUp({
      email: values.email.trim(),
      password: values.password,
      options: {
        emailRedirectTo: welcomeUrl.toString(),
        data: { full_name: values.fullName.trim() },
      },
    });
    if (error) {
      if (error.message.toLowerCase().includes("already registered")) {
        setSignUpError("There is already an account with this email. Sign in instead.");
      } else {
        setSignUpError(getAuthErrorMessage(error.message));
      }
      return;
    }

    // With "Confirm email" on, there is no session until the link is opened.
    if (data.session === null) {
      setSentTo(values.email.trim());
      return;
    }
    await navigate({ to: "/welcome", search: { redirect: goTo } });
  }

  async function handleGoogle() {
    setSignUpError(await continueWithGoogle(goTo));
  }

  if (sentTo !== "") {
    return (
      <AuthCard title="Check your email">
        <div className="flex flex-col items-start gap-4 text-sm">
          <MailCheckIcon aria-hidden="true" className="size-10 text-sky-300" />
          <p>
            We sent a link to <strong>{sentTo}</strong>. Open it to confirm your email and finish
            setting up your account.
          </p>
          <p className="text-muted-foreground">
            No email after a few minutes? Check your spam folder, or sign up again.
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Create your account" description="It takes a minute. You can book once your licence is checked.">
      <Formik
        initialValues={{ fullName: "", email: "", password: "" }}
        validationSchema={signUpSchema}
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
              description="As it is on your driving licence."
            />
            <TextField
              name="email"
              label="Email"
              type="email"
              autoComplete="username"
              required
              spellCheck={false}
              enterKeyHint="next"
            />
            {/* One password box with a "show" button instead of typing it
                twice. new-password lets the browser suggest a strong one. */}
            <PasswordField
              name="password"
              label="Password"
              autoComplete="new-password"
              description={`At least ${MINIMUM_PASSWORD_LENGTH} characters.`}
            />

            {signUpError !== "" && (
              <p role="alert" className="text-sm text-destructive">
                {signUpError}
              </p>
            )}

            <SubmitButton busy={formik.isSubmitting} busyLabel="Creating your account...">
              Create account
            </SubmitButton>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <Separator className="flex-1" /> or <Separator className="flex-1" />
            </div>
            <Button type="button" variant="secondary" onClick={() => void handleGoogle()}>
              <GoogleIcon /> Continue with Google
            </Button>

            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link to="/sign-in" search={{ redirect: goTo }} className="text-foreground underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>
            <p className="text-xs text-muted-foreground">
              By creating an account you agree to our{" "}
              <Link to="/legal/website-terms" className="underline underline-offset-4">
                website terms
              </Link>{" "}
              and{" "}
              <Link to="/terms" className="underline underline-offset-4">
                rental terms
              </Link>
              , and that we handle your details as our{" "}
              <Link to="/legal/privacy" className="underline underline-offset-4">
                privacy policy
              </Link>{" "}
              says.
            </p>
          </Form>
        )}
      </Formik>
    </AuthCard>
  );
}
