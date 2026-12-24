// A loading spinner. It is a native <progress> with no value, so screen
// readers announce it as busy; styles/spinner.css draws it as a turning
// ring in the text colour and slows it down for people who ask their
// system for less motion.
import { cn } from "cn";

function Spinner({ className, "aria-label": ariaLabel = "Loading", ...props }: React.ComponentProps<"progress">) {
  return (
    <progress
      data-slot="spinner"
      aria-label={ariaLabel}
      className={cn("loading-spinner size-4", className)}
      {...props}
    />
  );
}

export { Spinner };
