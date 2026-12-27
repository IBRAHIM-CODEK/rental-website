// ---------------------------------------------------------------------
// Sign in with email and password, or with Google. Afterwards the
// customer goes back to the page they came from (?redirect=...).
// ---------------------------------------------------------------------
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { Formik } from "formik";
import { Form } from "@/components/form/Form";
import * as Yup from "yup";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PasswordField, TextField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { GoogleIcon } from "@/components/shared/GoogleIcon";
import { AuthCard } from "@/features/account/AuthCard";
import { continueWithGoogle } from "@/features/account/googleSignIn";
import { loadProfile, safeRedirect } from "@/lib/routeGuards";
import { getAuthErrorMessage, getErrorMessage } from "@/lib/siteErrors";
import { supabase } from "@/lib/supabaseClient";

interface SignInSearch {
  redirect?: string;
  // Set when the Google sign-in came back with an error.
  failed?: "google";
}

export const Route = createFileRoute("/sign-in")({
  head: () => pageTitle("Sign in"),
  component: SignInPage,
  validateSearch: (search: Record<string, unknown>): SignInSearch => {
    const result: SignInSearch = {};
    if (typeof search.redirect === "string") {
      result.redirect = search.redirect;
    }
    if (search.failed === "google") {
      result.failed = "google";
    }
    return result;
  },
});

interface SignInValues {
  email: string;
  password: string;
}

const signInSchema = Yup.object({
  email: Yup.string().trim().email("Enter a valid email").required("Enter your email"),
  password: Yup.string().required("Enter your password"),
});

function SignInPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const goTo = safeRedirect(search.redirect);

  let firstError = "";
  if (search.failed === "google") {
    firstError = "Google sign-in didn't work. Please try again.";
  }
  const [signInError, setSignInError] = useState(firstError);

  async function handleSubmit(values: SignInValues) {
    setSignInError("");
    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email.trim(),
      password: values.password,
    });
    if (error) {
      // Supabase says "Invalid login credentials": say it plainly.
      if (error.message.toLowerCase().includes("invalid login")) {
        setSignInError("That email and password don't match. Check them and try again.");
      } else if (error.message.toLowerCase().includes("email not confirmed")) {
        setSignInError("Confirm your email first: open the link we emailed you.");
      } else {
        setSignInError(getAuthErrorMessage(error.message));
      }
      return;
    }

    // Where to next: finish signing up, the closed-account page, or back.
    try {
      const profile = await loadProfile(data.session, true);
      if (profile === null) {
        await navigate({ to: "/welcome", search: { redirect: goTo } });
        return;
      }
      if (profile.status === "banned") {
        await navigate({ to: "/account-closed" });
        return;
      }
      // href: goTo is a whole address that can include ?pickup=... .
      await navigate({ href: goTo });
    } catch (loadError) {
      setSignInError(getErrorMessage(loadError));
    }
  }

  async function handleGoogle() {
    setSignInError(await continueWithGoogle(goTo));
  }

  return (
    <AuthCard title="Sign in" description="Welcome back. Sign in to book and manage your rentals.">
      <Formik initialValues={{ email: "", password: "" }} validationSchema={signInSchema} onSubmit={handleSubmit}>
        {(formik) => (
          <Form className="flex flex-col gap-5">
            <TextField
              name="email"
              label="Email"
              type="email"
              autoComplete="username"
              required
              spellCheck={false}
              enterKeyHint="next"
            />
            <PasswordField name="password" label="Password" autoComplete="current-password" />

            {signInError !== "" && (
              <p role="alert" className="text-sm text-destructive">
                {signInError}
              </p>
            )}

            <SubmitButton busy={formik.isSubmitting} busyLabel="Signing in...">
              Sign in
            </SubmitButton>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <Separator className="flex-1" /> or <Separator className="flex-1" />
            </div>
            <Button type="button" variant="secondary" onClick={() => void handleGoogle()}>
              <GoogleIcon /> Continue with Google
            </Button>

            <div className="flex flex-col gap-1 text-sm text-muted-foreground">
              <p>
                New to Flux?{" "}
                <Link to="/sign-up" search={{ redirect: goTo }} className="text-foreground underline-offset-4 hover:underline">
                  Create an account
                </Link>
              </p>
              <p>
                <Link to="/forgot-password" className="text-foreground underline-offset-4 hover:underline">
                  Forgot your password?
                </Link>
              </p>
            </div>
          </Form>
        )}
      </Formik>
    </AuthCard>
  );
}
