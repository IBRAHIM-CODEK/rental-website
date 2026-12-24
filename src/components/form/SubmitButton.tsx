// ---------------------------------------------------------------------
// A form's submit button. While the form is being sent it is disabled
// and shows busyLabel ("Saving...") with a spinner, so it can't be
// clicked twice.
// ---------------------------------------------------------------------
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface SubmitButtonProps {
  busy: boolean;
  busyLabel: string;
  children: ReactNode;
  disabled?: boolean;
  size?: "default" | "lg";
  className?: string;
}

export function SubmitButton({ busy, busyLabel, children, disabled = false, size, className }: SubmitButtonProps) {
  if (busy) {
    return (
      <Button type="submit" disabled size={size} className={className}>
        {/* The words say it's busy, so screen readers skip the spinner. */}
        <Spinner data-icon="inline-start" aria-hidden="true" />
        {busyLabel}
      </Button>
    );
  }
  return (
    <Button type="submit" disabled={disabled} size={size} className={className}>
      {children}
    </Button>
  );
}
