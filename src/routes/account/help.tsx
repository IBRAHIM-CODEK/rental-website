// ---------------------------------------------------------------------
// Help: ask Flux a question (about a car, or anything). Questions go to
// the admin panel's Cars → Queries, where staff answer them; the answers
// show here. Complaints have their own page (account/complaints.tsx).
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { Formik } from "formik";
import { Form } from "@/components/form/Form";
import * as Yup from "yup";
import { toast } from "sonner";
import { MessageSquareWarningIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SelectField, TextareaField, TextField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { PageTitle } from "@/components/shared/PageTitle";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useAccountActions } from "@/features/account/useAccountActions";
import { carName } from "@/features/cars/carOptions";
import { formatDateTime } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";
import { fetchCars } from "@/services/catalogService";
import { askQuestion, fetchMyQuestions } from "@/services/helpService";
import { EMPTY_CAR_SEARCH } from "@/store/slices/carSearchSlice";
import { useAppSelector } from "@/store/hooks";
import type { SelectOption } from "@/types/options";
import type { Question } from "@/types/site";

export interface HelpSearch {
  // Ask about this car.
  car?: string;
}

export const Route = createFileRoute("/account/help")({
  head: () => pageTitle("Help"),
  // Old links (emails, bookmarks) to the complaints tab that used to be
  // here go to the Complaints page.
  beforeLoad: ({ search }) => {
    const old = search as { tab?: unknown; booking?: unknown };
    if (old.tab === "complaints") {
      let booking: string | undefined;
      if (typeof old.booking === "string") {
        booking = old.booking;
      }
      throw redirect({ to: "/account/complaints", search: { booking } });
    }
  },
  validateSearch: (search: Record<string, unknown>): HelpSearch => {
    const result: HelpSearch = {};
    if (typeof search.car === "string") {
      result.car = search.car;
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

function HelpPage() {
  const search = Route.useSearch();

  return (
    <>
      <PageTitle title="Help" description="Ask us anything about cars, bookings or your account." />
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
        <MessageSquareWarningIcon aria-hidden="true" className="size-4 text-sky-300" />
        Something went wrong with a rental?
        <Link
          to="/account/complaints"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Make a complaint
        </Link>
      </p>
      <QuestionsTab carId={search.car ?? ""} />
    </>
  );
}

// ---------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------

const questionSchema = Yup.object({
  subject: Yup.string()
    .trim()
    .min(3, "At least 3 characters")
    .max(150, "Keep it under 150 characters")
    .required("Give your question a subject"),
  message: Yup.string()
    .trim()
    .min(5, "Write your question")
    .max(3000, "Keep it under 3000 characters")
    .required("Write your question"),
});

function QuestionsTab({ carId }: { carId: string }) {
  const { handleError } = useAccountActions();
  const profile = useAppSelector((state) => state.auth.profile);
  const {
    data: questions,
    error: questionsError,
    reload: loadQuestions,
  } = useLoad(fetchMyQuestions);
  const [carChoices, setCarChoices] = useState<SelectOption[]>([
    { value: "", label: "Not about one car" },
  ]);

  useEffect(() => {
    fetchCars(EMPTY_CAR_SEARCH)
      .then((cars) => {
        const choices = cars.map((car) => ({
          value: car.id,
          label: `${carName(car)} (${car.branch_name})`,
        }));
        setCarChoices([{ value: "", label: "Not about one car" }, ...choices]);
      })
      .catch(() => {
        // Without the list, customers can still ask a general question.
      });
  }, []);

  async function handleSubmit(
    values: { carId: string; subject: string; message: string },
    reset: () => void,
  ) {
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
                <TextareaField
                  name="message"
                  label="Your question"
                  rows={5}
                  required
                  disabled={isOnHold}
                />
                <SubmitButton
                  busy={formik.isSubmitting}
                  busyLabel="Sending..."
                  disabled={isOnHold}
                  className="self-start"
                >
                  Send question
                </SubmitButton>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">Your questions</h2>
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
                  <StatusBadge
                    value={question.status}
                    label={QUESTION_STATUS_LABELS[question.status]}
                  />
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
                      Flux answered
                      {question.answered_at !== null && (
                        <> on {formatDateTime(question.answered_at)}</>
                      )}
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
