// ---------------------------------------------------------------------
// One car in a list, drawn as a rental ticket:
//   * the stage: the car's photo (or a soft teal glow when there is no
//     photo yet) with the model name set huge and faint behind it, and
//     the type and year as small tags;
//   * a perforated tear line with a notch on each side, like a ticket;
//   * the stub: make and model, the pickup branch, three spec columns
//     (seats, gearbox, fuel), the price per day and a round go button.
// The whole card is one link to the car's page.
//
// Motion: hovering (plain CSS) slides the big name and turns the go
// button. With a mouse and motion allowed, the ticket also tilts in 3D
// toward the pointer and a soft light follows it across the surface.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRightIcon, CarFrontIcon, MapPinIcon } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { gsap, useGSAP, whenMouseMotionAllowed } from "@/lib/motion";
import type { CarSummary } from "@/types/site";
import { CATEGORY_LABELS, FUEL_LABELS, TRANSMISSION_LABELS } from "./carOptions";
import { CarPhoto, type PhotoPriority } from "./CarPhoto";

interface CarCardProps {
  // How soon to fetch the photo (see CarPhoto). Default: when scrolled near.
  photoPriority?: PhotoPriority;
  car: CarSummary;
}

export function CarCard({ car, photoPriority = "lazy" }: CarCardProps) {
  const scope = useRef<HTMLAnchorElement>(null);
  const name = `${car.make} ${car.model}`;
  const hasPhoto = car.image_url !== null && car.image_url !== "";
  const specs = [
    { label: "Seats", value: String(car.seats) },
    { label: "Gearbox", value: TRANSMISSION_LABELS[car.transmission] },
    { label: "Fuel", value: FUEL_LABELS[car.fuel_type] },
  ];

  useGSAP(
    () => {
      whenMouseMotionAllowed(() => {
        const link = scope.current;
        if (link === null) {
          return;
        }
        const body = link.querySelector<HTMLElement>("[data-ticket-body]");
        const glare = link.querySelector<HTMLElement>("[data-ticket-glare]");
        if (body === null || glare === null) {
          return;
        }
        gsap.set(body, { transformPerspective: 900 });
        const tiltX = gsap.quickTo(body, "rotationX", { duration: 0.5, ease: "power3.out" });
        const tiltY = gsap.quickTo(body, "rotationY", { duration: 0.5, ease: "power3.out" });
        const lift = gsap.quickTo(body, "y", { duration: 0.5, ease: "power3.out" });

        function follow(event: PointerEvent) {
          const box = link!.getBoundingClientRect();
          // 0 to 1 across the card.
          const x = (event.clientX - box.left) / box.width;
          const y = (event.clientY - box.top) / box.height;
          tiltY((x - 0.5) * 12);
          tiltX((0.5 - y) * 10);
          lift(-6);
          glare!.style.setProperty("--glare-x", `${x * 100}%`);
          glare!.style.setProperty("--glare-y", `${y * 100}%`);
          glare!.style.opacity = "1";
        }
        function rest() {
          tiltX(0);
          tiltY(0);
          lift(0);
          glare!.style.opacity = "0";
        }
        link.addEventListener("pointermove", follow);
        link.addEventListener("pointerleave", rest);
        return () => {
          link.removeEventListener("pointermove", follow);
          link.removeEventListener("pointerleave", rest);
        };
      });
    },
    { scope },
  );

  return (
    <Link
      ref={scope}
      to="/cars/$carId"
      params={{ carId: car.id }}
      className="group block w-full rounded-[1.75rem] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
    >
      <div
        data-ticket-body
        className="relative flex h-full flex-col rounded-[1.75rem] bg-card ring-1 ring-white/[0.07] transition-shadow duration-500 group-hover:shadow-[0_30px_60px_-30px_color-mix(in_oklch,var(--chart-3)_45%,transparent)]"
      >
        {/* The stage */}
        <div className="relative isolate aspect-[16/11] overflow-hidden rounded-t-[1.75rem] bg-[radial-gradient(ellipse_at_50%_70%,color-mix(in_oklch,var(--chart-3)_30%,transparent),transparent_70%)]">
          <span
            aria-hidden="true"
            className="absolute -bottom-[0.14em] left-4 -z-10 text-[5.5rem] leading-none font-semibold tracking-[-0.06em] whitespace-nowrap text-foreground/[0.08] transition-transform duration-700 ease-out group-hover:-translate-x-6"
          >
            {car.model}
          </span>
          {hasPhoto && (
            <>
              <CarPhoto
                imageUrl={car.image_url}
                alt={name}
                priority={photoPriority}
                className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent" />
            </>
          )}
          {!hasPhoto && (
            <span className="absolute inset-0 flex items-center justify-center">
              <CarFrontIcon
                aria-hidden="true"
                strokeWidth={1}
                className="size-24 text-sky-200/70 transition-transform duration-700 ease-out group-hover:scale-110"
              />
            </span>
          )}
          <span className="absolute top-4 left-4 flex gap-2">
            <span className="rounded-full bg-background/70 px-3 py-1 text-xs font-medium backdrop-blur">
              {CATEGORY_LABELS[car.category]}
            </span>
            <span className="rounded-full bg-background/70 px-3 py-1 text-xs text-foreground/75 backdrop-blur">
              {car.year}
            </span>
          </span>
        </div>

        {/* The tear line: dashes between two notches cut from the sides. */}
        <div aria-hidden="true" className="relative h-6">
          <span className="absolute inset-x-6 top-1/2 border-t-2 border-dashed border-white/[0.09]" />
          <span className="absolute top-1/2 -left-3 size-6 -translate-y-1/2 rounded-full bg-background ring-1 ring-white/[0.07] [clip-path:inset(0_0_0_50%)]" />
          <span className="absolute top-1/2 -right-3 size-6 -translate-y-1/2 rounded-full bg-background ring-1 ring-white/[0.07] [clip-path:inset(0_50%_0_0)]" />
        </div>

        {/* The stub */}
        <div className="flex flex-1 flex-col gap-4 px-5 pb-5">
          <div className="flex flex-col gap-1">
            <h3 className="truncate text-lg font-semibold tracking-tight">{name}</h3>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPinIcon aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate">{car.branch_name}</span>
            </p>
          </div>

          <dl className="grid grid-cols-[3fr_5fr_4fr] divide-x divide-white/[0.07] rounded-2xl bg-muted/40 py-2.5">
            {specs.map((spec) => (
              <div key={spec.label} className="flex min-w-0 flex-col gap-0.5 px-2.5">
                <dt className="text-[0.7rem] text-muted-foreground">{spec.label}</dt>
                <dd className="truncate text-sm font-medium">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-auto flex items-center justify-between gap-3">
            <p className="flex items-baseline gap-1">
              <span className="text-3xl font-semibold tracking-tight">{formatPrice(car.daily_rate)}</span>
              <span className="text-sm text-muted-foreground">a day</span>
            </p>
            <span className="flex size-12 items-center justify-center rounded-full bg-sky-300 text-background transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:rotate-45 group-focus-visible:rotate-45">
              <ArrowUpRightIcon aria-hidden="true" className="size-5" />
              <span className="sr-only">View car</span>
            </span>
          </div>
        </div>

        {/* The light that follows a mouse (shown by the tilt code). */}
        <span
          data-ticket-glare
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[1.75rem] bg-[radial-gradient(circle_at_var(--glare-x,50%)_var(--glare-y,0%),rgb(255_255_255/0.09),transparent_45%)] opacity-0 transition-opacity duration-300"
        />
      </div>
    </Link>
  );
}

// The first row of a card grid is on screen when the page opens, so its
// photos load straight away; the rest wait until scrolled near.
const CARDS_IN_FIRST_ROW = 3;

export function photoPriorityForCard(index: number): PhotoPriority {
  if (index < CARDS_IN_FIRST_ROW) {
    return "eager";
  }
  return "lazy";
}
