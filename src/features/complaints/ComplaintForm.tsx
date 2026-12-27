// ---------------------------------------------------------------------
// The form for making a complaint about one of the customer's bookings.
// It goes to the admin panel's Complaints page, where staff assign it,
// work on it and reply; the customer follows it on the Complaints page.
// ---------------------------------------------------------------------
import { Formik } from "formik";
import * as Yup from "yup";
import { toast } from "sonner";
import { Form } from "@/components/form/Form";
import { SelectField, TextareaField, TextField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { useAccountActions } from "@/features/account/useAccountActions";
import { raiseComplaint } from "@/services/helpService";
import type { BookingSummary } from "@/types/site";
import { complaintBookingLabel, startingBookingId } from "./complaintText";

// The same limits as the database (site_raise_complaint).
const complaintSchema = Yup.object({
  bookingId: Yup.string().required("Pick the booking"),
  title: Yup.string()
    .trim()
    .min(3, "At least 3 characters")
    .max(150, "Keep it under 150 characters")
    .required("Sum it up in a few words"),
  description: Yup.string()
    .trim()
    .min(10, "Tell us a bit more (at least 10 characters)")
    .max(3000, "Keep it under 3000 characters")
    .required("Tell us what happened"),
});

interface ComplaintFormProps {
  bookings: BookingSummary[];
  // Start on this booking (e.g. coming from a booking page).
  bookingId: string;
  onSent: () => void;
}

export function ComplaintForm({ bookings, bookingId, onSent }: ComplaintFormProps) {
  const { handleError } = useAccountActions();
  const choices = bookings.map((booking) => ({ value: booking.id, label: complaintBookingLabel(booking) }));

  async function handleSubmit(values: { bookingId: string; title: string; description: string }, reset: () => void) {
    try {
      await raiseComplaint(values.bookingId, values.title.trim(), values.description.trim());
      toast.success("Complaint sent. We'll let you know when we've looked at it.");
      reset();
      onSent();
    } catch (error) {
      handleError(error);
    }
  }

  return (
    <Formik
      initialValues={{ bookingId: startingBookingId(bookings, bookingId), title: "", description: "" }}
      validationSchema={complaintSchema}
      onSubmit={(values, helpers) => handleSubmit(values, () => helpers.resetForm())}
    >
      {(formik) => (
        <Form className="flex flex-col gap-5">
          <SelectField name="bookingId" label="Which booking is it about?" options={choices} />
          <TextField name="title" label="What went wrong, in a few words" required />
          <TextareaField
            name="description"
            label="Tell us what happened"
            help="When and where it happened, and what you'd like us to do about it."
            rows={6}
            required
          />
          <SubmitButton busy={formik.isSubmitting} busyLabel="Sending..." className="self-start">
            Send complaint
          </SubmitButton>
        </Form>
      )}
    </Formik>
  );
}
