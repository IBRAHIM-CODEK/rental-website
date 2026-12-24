// ---------------------------------------------------------------------
// The link in the "reset your password" email opens this page, already
// signed in. The customer chooses a new password here.
// ---------------------------------------------------------------------
import { useState } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { toast } from "sonner";
import { TextField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { AuthCard } from "@/features/account/AuthCard";
import { getSession } from "@/lib/routeGuards";
import { supabase } from "@/lib/supabaseClient";

export const Route = createFileRoute("/new-password")({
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
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "The passwords don't match")
    .required("Type the password again"),
});

function NewPasswordPage() {
  const navigate = useNavigate();
  const [saveError, setSaveError] = useState("");

  async function handleSubmit(values: { password: string; confirmPassword: string }) {
    setSaveError("");
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setSaveError(error.message);
      return;
    }
    toast.success("Your new password is saved.");
    await navigate({ to: "/account" });
  }

  return (
    <AuthCard title="Choose a new password">
      <Formik initialValues={{ password: "", confirmPassword: "" }} validationSchema={passwordSchema} onSubmit={handleSubmit}>
        {(formik) => (
          <Form noValidate className="flex flex-col gap-5">
            <TextField name="password" label="New password" type="password" autoComplete="new-password" />
            <TextField name="confirmPassword" label="New password again" type="password" autoComplete="new-password" />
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
