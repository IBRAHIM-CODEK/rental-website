// ---------------------------------------------------------------------
// "Forgot your password?": Supabase emails a link that opens the
// new-password page.
// ---------------------------------------------------------------------
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { Formik } from "formik";
import { Form } from "@/components/form/Form";
import * as Yup from "yup";
import { TextField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { AuthCard } from "@/features/account/AuthCard";
import { getAuthErrorMessage } from "@/lib/siteErrors";
import { supabase } from "@/lib/supabaseClient";

export const Route = createFileRoute("/forgot-password")({
  head: () => pageTitle("Reset your password"),
  component: ForgotPasswordPage,
});

const emailSchema = Yup.object({
  email: Yup.string().trim().email("Enter a valid email").required("Enter your email"),
});

function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState("");

  async function handleSubmit(values: { email: string }) {
    setSendError("");
    const { error } = await supabase.auth.resetPasswordForEmail(values.email.trim(), {
      redirectTo: new URL("/new-password", window.location.origin).toString(),
    });
    if (error) {
      setSendError(getAuthErrorMessage(error.message));
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <AuthCard title="Check your email">
        <p className="text-sm">
          If there is an account with that email, we sent it a link to choose a new password.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Forgot your password?" description="We'll email you a link to choose a new one.">
      <Formik initialValues={{ email: "" }} validationSchema={emailSchema} onSubmit={handleSubmit}>
        {(formik) => (
          <Form className="flex flex-col gap-5">
            <TextField
              name="email"
              label="Email"
              type="email"
              autoComplete="username"
              required
              spellCheck={false}
              enterKeyHint="send"
            />
            {sendError !== "" && (
              <p role="alert" className="text-sm text-destructive">
                {sendError}
              </p>
            )}
            <SubmitButton busy={formik.isSubmitting} busyLabel="Sending...">
              Send the link
            </SubmitButton>
            <Link to="/sign-in" className="text-sm text-muted-foreground hover:text-foreground">
              Back to sign in
            </Link>
          </Form>
        )}
      </Formik>
    </AuthCard>
  );
}
