// ---------------------------------------------------------------------
// A car's photo. Cars without a photo (or whose photo doesn't load)
// show a car icon on a soft background instead of a broken image.
// ---------------------------------------------------------------------
import { useState } from "react";
import { CarFrontIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface CarPhotoProps {
  imageUrl: string | null;
  alt: string;
  className?: string;
}

export function CarPhoto({ imageUrl, alt, className }: CarPhotoProps) {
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
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}
