// ---------------------------------------------------------------------
// A photo that ships with the website (public/images/...), in the
// smallest size and newest format the visitor's browser can use.
//
// Every photo is saved as <name>-<width>.avif and <name>-<width>.webp
// (see src/features/home/PHOTOS.md). The browser picks AVIF if it can
// (smallest), otherwise WebP, and the width that fits the screen.
//
//   <SitePhoto name="hero" folder="home" widths={[1280, 1920, 2560]}
//     sizes="100vw" alt="" priority="main" />
//
// priority works like CarPhoto's: "main" for the big photo at the top
// of a page (fetched first), "lazy" for photos further down.
// ---------------------------------------------------------------------
import { cn } from "@/lib/utils";

interface SitePhotoProps {
  folder: string;
  name: string;
  // The widths the photo was saved in, smallest first.
  widths: number[];
  // How wide the photo shows on screen, e.g. "100vw" or
  // "(min-width: 1024px) 33vw, 100vw". The browser uses it to pick a size.
  sizes: string;
  // Describe the photo, or "" when it is only decoration.
  alt: string;
  priority?: "main" | "lazy";
  className?: string;
  imgClassName?: string;
}

export function SitePhoto({ folder, name, widths, sizes, alt, priority = "lazy", className, imgClassName }: SitePhotoProps) {
  const base = `/images/${folder}/${name}`;
  const srcSet = (format: string) => widths.map((width) => `${base}-${width}.${format} ${width}w`).join(", ");
  // The middle size is the fallback for very old browsers.
  const fallbackWidth = widths[Math.floor(widths.length / 2)];

  let loading: "eager" | "lazy" = "lazy";
  let fetchPriority: "high" | undefined;
  if (priority === "main") {
    loading = "eager";
    fetchPriority = "high";
  }

  return (
    <picture className={cn("block", className)}>
      <source type="image/avif" srcSet={srcSet("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet("webp")} sizes={sizes} />
      <img
        src={`${base}-${fallbackWidth}.webp`}
        alt={alt}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        className={cn("size-full object-cover", imgClassName)}
      />
    </picture>
  );
}
