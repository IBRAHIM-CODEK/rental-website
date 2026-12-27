// ---------------------------------------------------------------------
// Grey placeholder boxes shown while something loads, in the shape of
// what is coming, so the page doesn't jump when it arrives.
// ---------------------------------------------------------------------
import { Skeleton } from "@/components/ui/skeleton";

interface LoadingCardsProps {
  count?: number;
  className?: string;
  gridClassName?: string;
}

export function LoadingCards({
  count = 6,
  className = "h-72",
  gridClassName = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
}: LoadingCardsProps) {
  const boxes = Array.from({ length: count }, (_, index) => index);
  return (
    <div className={gridClassName} aria-busy="true" aria-label="Loading">
      {boxes.map((index) => (
        <Skeleton key={index} className={`rounded-2xl ${className}`} />
      ))}
    </div>
  );
}
