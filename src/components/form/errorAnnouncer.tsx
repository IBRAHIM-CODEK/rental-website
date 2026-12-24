// ---------------------------------------------------------------------
// One polite "live region" for the whole site that reads form errors
// out to screen reader users.
//
// Each error message on its own is NOT a live region: when it appears
// it would interrupt, and errors that only appear (rather than change)
// are not read out reliably. Instead, when someone leaves a field that
// turns out to be wrong, the field calls announceFieldError(...) and
// this region says "Email: Enter a valid email address" half a second
// later, after the screen reader has finished reading the next field.
//
// After a failed submit nothing is announced: focus moves to the first
// wrong field instead (see Form.tsx), which reads its error out.
//
// <FormErrorAnnouncer /> is rendered once, in routes/__root.tsx.
// ---------------------------------------------------------------------
import { useSyncExternalStore } from "react";

const ANNOUNCE_DELAY_MS = 500;

let message = "";
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function setMessage(next: string) {
  message = next;
  for (const listener of listeners) {
    listener();
  }
}

export function announceFieldError(label: string, error: string) {
  clearTimeout(timer);
  setMessage("");
  timer = setTimeout(() => setMessage(`${label}: ${error}`), ANNOUNCE_DELAY_MS);
}

// Stops a waiting or finished announcement, e.g. when the field is fixed
// or when focus jumps to the first error after a failed submit.
export function cancelFieldErrorAnnouncement() {
  clearTimeout(timer);
  setMessage("");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getMessage() {
  return message;
}

export function FormErrorAnnouncer() {
  const text = useSyncExternalStore(subscribe, getMessage, getMessage);
  return (
    <div aria-live="polite" className="sr-only">
      {text}
    </div>
  );
}
