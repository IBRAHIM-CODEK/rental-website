// ---------------------------------------------------------------------
// A car's photo (the link staff paste into the admin panel's car form).
//
//   * Photos on Unsplash's image server are asked for in the size that
//     fits the screen (srcset), not always the biggest one.
//   * A car without a photo (or whose photo doesn't load) shows a photo
//     of its car type instead, when the type is given; otherwise a car
//     icon on a soft background. Never a broken image.
// ---------------------------------------------------------------------
import { useState } from "react";
import { CarFrontIcon } from "lucide-react";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { cn } from "@/lib/utils";
import type { CarCategory } from "@/types/site";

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
  // The car's type: its photo stands in when the car has none.
  category?: CarCategory;
  // How wide the photo shows on screen (see SitePhoto). Default: full width.
  sizes?: string;
}

// The widths asked for from Unsplash's image server.
const UNSPLASH_WIDTHS = [480, 800, 1200, 1600];

export function CarPhoto({ imageUrl, alt, className, priority = "lazy", category, sizes = "100vw" }: CarPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl === null || imageUrl === "" || failed) {
    if (category !== undefined) {
      return (
        <SitePhoto
          folder="home"
          name={category}
          widths={[640, 1080]}
          sizes={sizes}
          alt={alt}
          priority={sitePriority(priority)}
          className={cn("overflow-hidden", className)}
        />
      );
    }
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
      srcSet={unsplashSrcSet(imageUrl)}
      sizes={sizes}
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

function sitePriority(priority: PhotoPriority): "main" | "lazy" {
  if (priority === "main") {
    return "main";
  }
  return "lazy";
}

// For a photo on images.unsplash.com: the same photo in several widths
// (the server resizes it), so the browser can pick the one that fits.
// Other links get no srcset: the browser loads them as they are.
function unsplashSrcSet(imageUrl: string): string | undefined {
  let url: URL;
  try {
    url = new URL(imageUrl);
  } catch {
    return undefined;
  }
  if (url.hostname !== "images.unsplash.com") {
    return undefined;
  }
  return UNSPLASH_WIDTHS.map((width) => {
    url.searchParams.set("w", String(width));
    return `${url.toString()} ${width}w`;
  }).join(", ");
}
