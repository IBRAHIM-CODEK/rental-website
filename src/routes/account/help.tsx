// ---------------------------------------------------------------------
// Help: ask Flux a question (about a car, or anything), or report a
// problem with a booking. Both go to the admin panel: questions to
// Cars → Queries, problems to Complaints, where staff answer and
// resolve them. Their answers show here.
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { Formik } from "formik";
import { Form } from "@/components/form/Form";
import * as Yup from "yup";
import { toast } from "sonner";
import { MessageCircleQuestionIcon, MessageSquareWarningIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SelectField, TextareaField, TextField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { PageTitle } from "@/components/shared/PageTitle";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useAccountActions } from "@/features/account/useAccountActions";
import { carName } from "@/features/cars/carOptions";
import { formatDateTime } from "@/lib/format";
import { formatSydney } from "@/lib/sydneyTime";
import { useLoad } from "@/lib/useLoad";
import { fetchMyBookings } from "@/services/bookingsService";
import { fetchCars } from "@/services/catalogService";
import { askQuestion, fetchMyComplaints, fetchMyQuestions, raiseComplaint } from "@/services/helpService";
import { EMPTY_CAR_SEARCH } from "@/store/slices/carSearchSlice";
import { useAppSelector } from "@/store/hooks";
import type { SelectOption } from "@/types/options";
import type { Complaint, Question } from "@/types/site";

export type HelpTab = "questions" | "complaints";

export interface HelpSearch {
  tab?: HelpTab;
  // Ask about this car / report a problem with this booking.
  car?: string;
  booking?: string;
}

export const Route = createFileRoute("/account/help")({
  head: () => pageTitle("Help"),
  validateSearch: (search: Record<string, unknown>): HelpSearch => {
    const result: HelpSearch = {};
    if (search.tab === "questions" || search.tab === "complaints") {
      result.tab = search.tab;
    }
    if (typeof search.car === "string") {
      result.car = search.car;
    }
    if (typeof search.booking === "string") {
      result.booking = search.booking;
    }
    return result;
  },
  component: HelpPage,
});

// Status words for customers.
const QUESTION_STATUS_LABELS: Record<Question["status"], string> = {
  open: "Waiting for an answer",
  answered: "Answered",
  closed: "Closed",
};

const COMPLAINT_STATUS_LABELS: Record<Complaint["status"], string> = {
  open: "Received",
  in_progress: "Being looked at",
  resolved: "Resolved",
  closed: "Closed",
};

function HelpPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const tab = search.tab ?? "questions";

  function changeTab(value: unknown) {
    if (value === "questions" || value === "complaints") {
      void navigate({ to: "/account/help", search: { tab: value } });
    }
  }

  return (
    <>
      <PageTitle title="Help" description="Ask us anything, or tell us about a problem with a booking." />
      <Tabs value={tab} onValueChange={changeTab}>
        <TabsList>
          <TabsTrigger value="questions">
            <MessageCircleQuestionIcon />
            Questions
          </TabsTrigger>
          <TabsTrigger value="complaints">
            <MessageSquareWarningIcon />
            Problems with a booking
          </TabsTrigger>
        </TabsList>
        <TabsContent value="questions" className="pt-4">
          <QuestionsTab carId={search.car ?? ""} />
        </TabsContent>
        <TabsContent value="complaints" className="pt-4">
          <ComplaintsTab bookingId={search.booking ?? ""} />
        </TabsContent>
      </Tabs>
    </>
  );
}

// ---------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------

const questionSchema = Yup.object({
  subject: Yup.string().trim().min(3, "At least 3 characters").max(150, "Keep it under 150 characters").required("Give your question a subject"),
  message: Yup.string().trim().min(5, "Write your question").max(3000, "Keep it under 3000 characters").required("Write your question"),
});

function QuestionsTab({ carId }: { carId: string }) {
  const { handleError } = useAccountActions();
  const profile = useAppSelector((state) => state.auth.profile);
  const { data: questions, error: questionsError, reload: loadQuestions } = useLoad(fetchMyQuestions);
  const [carChoices, setCarChoices] = useState<SelectOption[]>([{ value: "", label: "Not about one car" }]);

  useEffect(() => {
    fetchCars(EMPTY_CAR_SEARCH)
      .then((cars) => {
        const choices = cars.map((car) => ({ value: car.id, label: `${carName(car)} (${car.branch_name})` }));
        setCarChoices([{ value: "", label: "Not about one car" }, ...choices]);
      })
      .catch(() => {
        // Without the list, customers can still ask a general question.
      });
  }, []);

  async function handleSubmit(values: { carId: string; subject: string; message: string }, reset: () => void) {
    let targetCar: string | null = null;
    if (values.carId !== "") {
      targetCar = values.carId;
    }
    try {
      await askQuestion(targetCar, values.subject.trim(), values.message.trim());
      toast.success("Question sent. We'll answer here and let you know.");
      reset();
      loadQuestions();
    } catch (error) {
      handleError(error);
    }
  }

  const isOnHold = profile !== null && profile.status === "suspended";

  return (
    <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
      <Card className="self-start">
        <CardHeader>
          <CardTitle>Ask a question</CardTitle>
          <CardDescription>Usually answered within a day.</CardDescription>
        </CardHeader>
        <CardContent>
          <Formik
            initialValues={{ carId: carId, subject: "", message: "" }}
            validationSchema={questionSchema}
            onSubmit={(values, helpers) => handleSubmit(values, () => helpers.resetForm())}
          >
            {(formik) => (
              <Form className="flex flex-col gap-5">
                <SelectField name="carId" label="About" options={carChoices} disabled={isOnHold} />
                <TextField name="subject" label="Subject" required disabled={isOnHold} />
                <TextareaField name="message" label="Your question" rows={5} required disabled={isOnHold} />
                <SubmitButton busy={formik.isSubmitting} busyLabel="Sending..." disabled={isOnHold} className="self-start">
                  Send question
                </SubmitButton>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Your questions</h2>
        {questionsError !== "" && <ErrorPanel message={questionsError} onRetry={loadQuestions} />}
        {questions === null && questionsError === "" && <Skeleton className="h-32 rounded-2xl" />}
        {questions !== null && questions.length === 0 && (
          <p className="text-sm text-muted-foreground">You haven't asked anything yet.</p>
        )}
        {questions !== null &&
          questions.map((question) => (
            <Card key={question.id}>
              <CardHeader>
                <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                  {question.subject}
                  <StatusBadge value={question.status} label={QUESTION_STATUS_LABELS[question.status]} />
                </CardTitle>
                <CardDescription>
                  {formatDateTime(question.created_at)}
                  {question.car !== null && <> · {carName(question.car)}</>}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-sm">
                <p className="whitespace-pre-line">{question.message}</p>
                {question.answer !== null && (
                  <div className="rounded-xl border-l-2 border-sky-400 bg-muted p-3">
                    <p className="text-xs text-muted-foreground">
                      Flux answered{question.answered_at !== null && <> on {formatDateTime(question.answered_at)}</>}
                    </p>
                    <p className="whitespace-pre-line">{question.answer}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------
// Problems with a booking (complaints)
// ---------------------------------------------------------------------

const complaintSchema = Yup.object({
  bookingId: Yup.string().required("Pick the booking"),
  title: Yup.string().trim().min(3, "At least 3 characters").max(150, "Keep it under 150 characters").required("Sum it up in a few words"),
  description: Yup.string().trim().min(10, "Tell us a bit more (at least 10 characters)").max(3000, "Keep it under 3000 characters").required("Tell us what happened"),
});

function ComplaintsTab({ bookingId }: { bookingId: string }) {
  const { handleError } = useAccountActions();
  const { data: complaints, error: complaintsError, reload: loadComplaints } = useLoad(fetchMyComplaints);
  const [bookingChoices, setBookingChoices] = useState<SelectOption[] | null>(null);

  useEffect(() => {
    fetchMyBookings()
      .then((bookings) => {
        setBookingChoices(
          bookings.map((booking) => ({
            value: booking.id,
            label: `${booking.booking_number} · ${carName(booking.car)} · ${formatSydney(booking.pickup_at)}`,
          })),
        );
      })
      .catch(() => setBookingChoices([]));
  }, []);

  async function handleSubmit(values: { bookingId: string; title: string; description: string }, reset: () => void) {
    try {
      await raiseComplaint(values.bookingId, values.title.trim(), values.description.trim());
      toast.success("Thanks for telling us. We'll look into it and reply here.");
      reset();
      loadComplaints();
    } catch (error) {
      handleError(error);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
      <Card className="self-start">
        <CardHeader>
          <CardTitle>Report a problem</CardTitle>
          <CardDescription>Something wrong with a car, a charge or the service? Tell us.</CardDescription>
        </CardHeader>
        <CardContent>
          {bookingChoices === null && <Skeleton className="h-64 rounded-xl" />}
          {bookingChoices !== null && bookingChoices.length === 0 && (
            <p className="text-sm text-muted-foreground">
              You can report a problem once you have a booking. For anything else, ask a question.
            </p>
          )}
          {bookingChoices !== null && bookingChoices.length > 0 && (
            <Formik
              initialValues={{ bookingId: bookingId, title: "", description: "" }}
              validationSchema={complaintSchema}
              onSubmit={(values, helpers) => handleSubmit(values, () => helpers.resetForm())}
            >
              {(formik) => (
                <Form className="flex flex-col gap-5">
                  <SelectField name="bookingId" label="Booking" options={bookingChoices} />
                  <TextField name="title" label="In a few words" required />
                  <TextareaField name="description" label="What happened?" rows={5} required />
                  <SubmitButton busy={formik.isSubmitting} busyLabel="Sending..." className="self-start">
                    Send
                  </SubmitButton>
                </Form>
              )}
            </Formik>
          )}
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Problems you reported</h2>
        {complaintsError !== "" && <ErrorPanel message={complaintsError} onRetry={loadComplaints} />}
        {complaints === null && complaintsError === "" && <Skeleton className="h-32 rounded-2xl" />}
        {complaints !== null && complaints.length === 0 && (
          <p className="text-sm text-muted-foreground">Nothing reported. We hope it stays that way.</p>
        )}
        {complaints !== null &&
          complaints.map((complaint) => (
            <Card key={complaint.id}>
              <CardHeader>
                <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                  {complaint.title}
                  <StatusBadge value={complaint.status} label={COMPLAINT_STATUS_LABELS[complaint.status]} />
                </CardTitle>
                <CardDescription>
                  {formatDateTime(complaint.created_at)} · {carName(complaint.car)}
                  {complaint.booking_number !== null && <> · {complaint.booking_number}</>}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-sm">
                <p className="whitespace-pre-line">{complaint.description}</p>
                {complaint.resolution_note !== null && (
                  <div className="rounded-xl border-l-2 border-emerald-400 bg-muted p-3">
                    <p className="text-xs text-muted-foreground">
                      How we resolved it
                      {complaint.resolved_at !== null && <> ({formatDateTime(complaint.resolved_at)})</>}
                    </p>
                    <p className="whitespace-pre-line">{complaint.resolution_note}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
      </section>
    </div>
  );
}
