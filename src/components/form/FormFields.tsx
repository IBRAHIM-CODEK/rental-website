// ---------------------------------------------------------------------
// Form inputs that plug straight into Formik.
//
// Use them inside <Formik> ... <Form> like this:
//   <TextField name="full_name" label="Full name" />
//   <SelectField name="status" label="Status" options={STATUS_OPTIONS} />
//   <TextareaField name="message" label="Message" />
//   <CheckboxField name="tyres_ok" label="Tyres look fine" />
//
// Each one reads its value and error from Formik with useField(name),
// and shows the error under the input once the field has been touched
// (left, or the form was submitted), never while it is still untouched.
//
// For screen readers each field:
//   - is aria-invalid="false" until it is shown as wrong, then "true";
//   - lists its hint in aria-describedby, and its error only while the
//     error is showing (a hidden error would still be read out);
//   - reads its error out once when you leave the field wrong, through
//     the site's single announcer (errorAnnouncer.tsx).
// ---------------------------------------------------------------------
import { useEffect, useRef, useState, type HTMLAttributes } from "react";
import { useField } from "formik";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { announceFieldError, cancelFieldErrorAnnouncement } from "./errorAnnouncer";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { SelectOption } from "@/types/options";
import { HelpTip } from "@/components/shared/HelpTip";

// The label above a field, with a (?) after it when there is help text.
// The (?) sits outside the <label> so clicking it doesn't jump to the box.
function LabelWithHelp({
  name,
  label,
  help,
  className,
}: {
  name: string;
  label: string;
  help?: string;
  className?: string;
}) {
  if (help === undefined) {
    return (
      <FieldLabel htmlFor={name} className={className}>
        {label}
      </FieldLabel>
    );
  }
  return (
    <div className="flex items-center gap-1">
      <FieldLabel htmlFor={name} className={className}>
        {label}
      </FieldLabel>
      <HelpTip topic={label} text={help} />
    </div>
  );
}

// The ids of the hint and the error under a field.
function hintId(name: string) {
  return `${name}-hint`;
}
function errorId(name: string) {
  return `${name}-error`;
}

// aria-describedby for a field: its hint (if any), plus its error while
// the error is showing.
function describedBy(name: string, hasHint: boolean, showError: boolean): string | undefined {
  const ids: string[] = [];
  if (hasHint) {
    ids.push(hintId(name));
  }
  if (showError) {
    ids.push(errorId(name));
  }
  if (ids.length === 0) {
    return undefined;
  }
  return ids.join(" ");
}

// Reads the field's error out once when the customer leaves it wrong.
// Returns a function to call from the field's onBlur.
function useAnnounceOnLeave(label: string, error: string | undefined) {
  const latestError = useRef(error);
  const announced = useRef("");

  useEffect(() => {
    latestError.current = error;
    // Fixed: forget the old announcement so a new mistake is read out.
    if (error === undefined && announced.current !== "") {
      announced.current = "";
      cancelFieldErrorAnnouncement();
    }
  }, [error]);

  return function afterLeave() {
    // Formik checks the field just after blur, so look a moment later.
    setTimeout(() => {
      const current = latestError.current;
      if (current !== undefined && current !== announced.current) {
        announced.current = current;
        announceFieldError(label, current);
      }
    }, 50);
  };
}

// The error under a field. Not a live region of its own (see above).
function ErrorText({ name, text }: { name: string; text: string }) {
  return (
    <FieldError id={errorId(name)} role={undefined}>
      {text}
    </FieldError>
  );
}

// Typing hints for phones and the browser's autofill, passed straight
// to the <input>. See https://developer.mozilla.org for each one.
type InputHints = Pick<
  HTMLAttributes<HTMLInputElement>,
  "inputMode" | "enterKeyHint" | "spellCheck" | "autoCapitalize" | "autoCorrect"
>;

interface TextFieldProps extends InputHints {
  name: string;
  label: string;
  type?:
    | "text"
    | "email"
    | "password"
    | "tel"
    | "number"
    | "date"
    | "datetime-local"
    | "time"
    | "url";
  placeholder?: string;
  description?: string;
  // Longer explanation behind a (?) next to the label.
  help?: string;
  disabled?: boolean;
  // Browser autofill hint, e.g. "email", "name" or "new-password".
  // Every field that asks for the customer's own details should have one.
  autoComplete?: string;
  // The customer must fill it in (also tells screen readers).
  required?: boolean;
  // Extra classes for the label, e.g. "sm:sr-only" to hide it on wide
  // screens where a column heading already says what the box is.
  labelClassName?: string;
}

export function TextField({
  name,
  label,
  type = "text",
  placeholder,
  description,
  help,
  disabled = false,
  autoComplete,
  required = false,
  labelClassName,
  ...hints
}: TextFieldProps) {
  const [field, meta] = useField<string>(name);
  const showError = meta.touched === true && meta.error !== undefined;
  const afterLeave = useAnnounceOnLeave(label, meta.error);
  const hasHint = description !== undefined;

  return (
    <Field data-invalid={showError}>
      <LabelWithHelp name={name} label={label} help={help} className={labelClassName} />
      {/* The hint sits above the box, so autofill pop-ups and the phone
          keyboard don't cover it while typing. */}
      {hasHint && <FieldDescription id={hintId(name)}>{description}</FieldDescription>}
      <Input
        id={name}
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={showError}
        aria-describedby={describedBy(name, hasHint, showError)}
        {...hints}
        {...field}
        onBlur={(event) => {
          field.onBlur(event);
          afterLeave();
        }}
      />
      {showError && <ErrorText name={name} text={meta.error ?? ""} />}
    </Field>
  );
}

interface PasswordFieldProps {
  name: string;
  label: string;
  // "current-password" when signing in, "new-password" when choosing one.
  autoComplete: "current-password" | "new-password";
  description?: string;
}

// A password box with a "Show password" button, so people can check
// what they typed instead of typing it twice. Pasting is allowed, and
// password managers can fill it in or suggest a strong password.
export function PasswordField({ name, label, autoComplete, description }: PasswordFieldProps) {
  const [field, meta] = useField<string>(name);
  const [visible, setVisible] = useState(false);
  const showError = meta.touched === true && meta.error !== undefined;
  const afterLeave = useAnnounceOnLeave(label, meta.error);
  const hasHint = description !== undefined;

  let inputType = "password";
  let ToggleIcon = EyeIcon;
  if (visible) {
    inputType = "text";
    ToggleIcon = EyeOffIcon;
  }

  return (
    <Field data-invalid={showError}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      {hasHint && <FieldDescription id={hintId(name)}>{description}</FieldDescription>}
      <div className="relative">
        <Input
          id={name}
          type={inputType}
          autoComplete={autoComplete}
          required
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          className="pr-11"
          aria-invalid={showError}
          aria-describedby={describedBy(name, hasHint, showError)}
          {...field}
          onBlur={(event) => {
            field.onBlur(event);
            afterLeave();
          }}
        />
        <button
          type="button"
          aria-pressed={visible}
          aria-label="Show password"
          aria-controls={name}
          onClick={() => setVisible(!visible)}
          className="absolute inset-y-0 right-0 flex min-w-11 items-center justify-center rounded-r-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ToggleIcon aria-hidden="true" className="size-4" />
        </button>
      </div>
      {showError && <ErrorText name={name} text={meta.error ?? ""} />}
    </Field>
  );
}

interface SelectFieldProps {
  name: string;
  label: string;
  options: SelectOption[];
  disabled?: boolean;
  // Longer explanation behind a (?) next to the label.
  help?: string;
}

// Radix does not allow <SelectItem value="">, so empty values are mapped to this.
const EMPTY_VALUE = "__empty__";
const SELECT_PLACEHOLDER = "Select an option";

export function SelectField({ name, label, options, disabled = false, help }: SelectFieldProps) {
  const [field, meta, helpers] = useField<string>(name);
  const [open, setOpen] = useState(false);
  const showError = meta.touched === true && meta.error !== undefined;
  const selected = options.find((option) => option.value === field.value);
  const afterLeave = useAnnounceOnLeave(label, meta.error);

  return (
    <Field data-invalid={showError}>
      <LabelWithHelp name={name} label={label} help={help} />
      <Select
        name={name}
        disabled={disabled}
        open={open}
        onOpenChange={setOpen}
        value={selected ? selected.value || EMPTY_VALUE : ""}
        onValueChange={(value: string | null) => {
          if (value === null) return;
          void helpers.setValue(value === EMPTY_VALUE ? "" : value);
        }}
      >
        <SelectTrigger
          id={name}
          className="w-full cursor-pointer gap-1 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-invalid={showError}
          aria-describedby={describedBy(name, false, showError)}
          onBlur={() => {
            // Focus moving into the open list is not a real blur.
            if (!open) {
              void helpers.setTouched(true);
              afterLeave();
            }
          }}
        >
          <SelectValue placeholder={SELECT_PLACEHOLDER}>
            {selected?.label ?? SELECT_PLACEHOLDER}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value || EMPTY_VALUE}
              className="cursor-pointer gap-1 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {showError && <ErrorText name={name} text={meta.error ?? ""} />}
    </Field>
  );
}

interface TextareaFieldProps {
  name: string;
  label: string;
  placeholder?: string;
  rows?: number;
  required?: boolean;
  disabled?: boolean;
  // Longer explanation behind a (?) next to the label.
  help?: string;
}

export function TextareaField({
  name,
  label,
  placeholder,
  rows = 4,
  required = false,
  disabled = false,
  help,
}: TextareaFieldProps) {
  const [field, meta] = useField<string>(name);
  const showError = meta.touched === true && meta.error !== undefined;
  const afterLeave = useAnnounceOnLeave(label, meta.error);

  return (
    <Field data-invalid={showError}>
      <LabelWithHelp name={name} label={label} help={help} />
      <Textarea
        id={name}
        rows={rows}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        aria-invalid={showError}
        aria-describedby={describedBy(name, false, showError)}
        {...field}
        onBlur={(event) => {
          field.onBlur(event);
          afterLeave();
        }}
      />
      {showError && <ErrorText name={name} text={meta.error ?? ""} />}
    </Field>
  );
}

interface CheckboxFieldProps {
  name: string;
  label: string;
  description?: string;
}

// A yes/no tick box. The Formik value is true or false.
export function CheckboxField({ name, label, description }: CheckboxFieldProps) {
  const [field, meta, helpers] = useField<boolean>(name);
  const showError = meta.touched === true && meta.error !== undefined;
  const hasHint = description !== undefined;

  return (
    <Field orientation="horizontal" data-invalid={showError}>
      <Checkbox
        id={name}
        name={name}
        // The label names the visible box for screen readers too.
        aria-labelledby={`${name}-label`}
        aria-invalid={showError}
        aria-describedby={describedBy(name, hasHint, showError)}
        checked={field.value}
        onCheckedChange={(checked) => {
          void helpers.setValue(checked === true);
          void helpers.setTouched(true, false);
        }}
      />
      <div className="flex flex-col gap-0.5">
        <FieldLabel id={`${name}-label`} htmlFor={name} className="font-normal">
          {label}
        </FieldLabel>
        {hasHint && <FieldDescription id={hintId(name)}>{description}</FieldDescription>}
        {showError && <ErrorText name={name} text={meta.error ?? ""} />}
      </div>
    </Field>
  );
}
