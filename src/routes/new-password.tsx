// ---------------------------------------------------------------------
// The link in the "reset your password" email opens this page, already
// signed in. The customer chooses a new password here.
// ---------------------------------------------------------------------
import { useState } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { Formik } from "formik";
import { Form } from "@/components/form/Form";
import * as Yup from "yup";
import { toast } from "sonner";
import { PasswordField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { AuthCard } from "@/features/account/AuthCard";
import { getSession } from "@/lib/routeGuards";
import { getAuthErrorMessage } from "@/lib/siteErrors";
import { supabase } from "@/lib/supabaseClient";

export const Route = createFileRoute("/new-password")({
  head: () => pageTitle("Choose a new password"),
  beforeLoad: async () => {
    const session = await getSession();
    if (session === null) {
      throw redirect({ to: "/forgot-password" });
    }
  },
  component: NewPasswordPage,
});

const passwordSchema = Yup.object({
  password: Yup.string().min(8, "Use at least 8 characters").required("Choose a password"),
});

function NewPasswordPage() {
  const navigate = useNavigate();
  const [saveError, setSaveError] = useState("");

  async function handleSubmit(values: { password: string }) {
    setSaveError("");
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setSaveError(getAuthErrorMessage(error.message));
      return;
    }
    toast.success("Your new password is saved.");
    await navigate({ to: "/account" });
  }

  return (
    <AuthCard title="Choose a new password">
      <Formik initialValues={{ password: "" }} validationSchema={passwordSchema} onSubmit={handleSubmit}>
        {(formik) => (
          <Form className="flex flex-col gap-5">
            {/* One box with a "show" button instead of typing it twice. */}
            <PasswordField
              name="password"
              label="New password"
              autoComplete="new-password"
              description="At least 8 characters."
            />
            {saveError !== "" && (
              <p role="alert" className="text-sm text-destructive">
                {saveError}
              </p>
            )}
            <SubmitButton busy={formik.isSubmitting} busyLabel="Saving...">
              Save password
            </SubmitButton>
          </Form>
        )}
      </Formik>
    </AuthCard>
  );
}
