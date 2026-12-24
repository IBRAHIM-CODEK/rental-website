// ---------------------------------------------------------------------
// A car's photo. Cars without a photo (or whose photo doesn't load)
// show a car icon on a soft background instead of a broken image.
// ---------------------------------------------------------------------
import { useState } from "react";
import { CarFrontIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// How soon the browser should fetch the photo:
//   "main"   the big photo at the top of a page (likely the largest thing
//            on screen): fetched first, never lazily;
//   "eager"  on screen when the page opens (the first row of cards);
//   "lazy"   further down: fetched when the customer scrolls near it.
export type PhotoPriority = "main" | "eager" | "lazy";

interface CarPhotoProps {
  imageUrl: string | null;
  alt: string;
  className?: string;
  priority?: PhotoPriority;
}

export function CarPhoto({ imageUrl, alt, className, priority = "lazy" }: CarPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl === null || imageUrl === "" || failed) {
    return (
      <div
        // No photo yet: a soft teal glow (the admin panel's chart colour)
        // behind a car outline, so the card still looks finished.
        className={cn(
          "flex items-center justify-center bg-muted/60 bg-[radial-gradient(ellipse_at_50%_45%,color-mix(in_oklch,var(--chart-3)_28%,transparent),transparent_65%)] text-sky-200/70",
          className,
        )}
      >
        <CarFrontIcon aria-hidden="true" strokeWidth={1.25} className="size-16" />
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      loading={loadingFor(priority)}
      fetchPriority={fetchPriorityFor(priority)}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}

function loadingFor(priority: PhotoPriority): "eager" | "lazy" {
  if (priority === "lazy") {
    return "lazy";
  }
  return "eager";
}

// Only the main photo asks for high priority; the rest use the
// browser's normal order (no attribute).
function fetchPriorityFor(priority: PhotoPriority): "high" | undefined {
  if (priority === "main") {
    return "high";
  }
  return undefined;
}
