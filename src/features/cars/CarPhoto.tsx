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
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-muted to-card text-muted-foreground",
          className,
        )}
      >
        <CarFrontIcon aria-hidden="true" className="size-12 opacity-60" />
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
