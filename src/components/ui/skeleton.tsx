import { cn } from "cn";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-2xl border border-white/[0.04] bg-muted/90", className)}
      {...props}
    />
  );
}

export { Skeleton };
