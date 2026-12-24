// ---------------------------------------------------------------------
// Use this <Form> instead of Formik's own inside <Formik>. It is the
// same form, plus one thing: when the customer presses the submit
// button and something is wrong, focus moves to the first wrong field,
// so keyboard and screen reader users land right on the problem (and
// hear its error).
//
// noValidate is on because Formik and Yup check the fields, with our
// own messages; the browser's bubbles would show different words.
// ---------------------------------------------------------------------
import { useEffect, useRef, type ComponentProps } from "react";
import { Form as FormikForm, useFormikContext } from "formik";
import { cancelFieldErrorAnnouncement } from "./errorAnnouncer";

export function Form({ children, ...props }: ComponentProps<typeof FormikForm>) {
  return (
    <FormikForm noValidate {...props}>
      <FocusFirstError />
      {children}
    </FormikForm>
  );
}

function FocusFirstError() {
  const { submitCount, isSubmitting, isValid } = useFormikContext();
  const marker = useRef<HTMLSpanElement>(null);
  const handledSubmit = useRef(0);

  useEffect(() => {
    // Wait until Formik has finished checking this submit attempt.
    if (isSubmitting || submitCount === handledSubmit.current) {
      return;
    }
    handledSubmit.current = submitCount;
    if (isValid) {
      return;
    }
    const form = marker.current?.closest("form");
    const firstWrong = form?.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (firstWrong) {
      cancelFieldErrorAnnouncement();
      firstWrong.focus();
    }
  }, [submitCount, isSubmitting, isValid]);

  return <span ref={marker} hidden />;
}
