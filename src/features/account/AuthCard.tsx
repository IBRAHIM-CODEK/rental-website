// ---------------------------------------------------------------------
// The frame of the sign-in, sign-up, password and welcome pages: the
// form on the left and, on wide screens, the night-road photo filling
// the right half of the window.
//
// Motion: the photo is uncovered by the site's slanted sweep and the
// form fades in, once, when the page opens. The form can be used
// straight away.
// ---------------------------------------------------------------------
import { useRef } from "react";
import type { ReactNode } from "react";
import { RisingHeading } from "@/components/shared/RisingHeading";
import { SitePhoto } from "@/components/shared/SitePhoto";
import { gsap, SWEEP_CLOSED, SWEEP_OPEN, useGSAP, whenMotionAllowed } from "@/lib/motion";

interface AuthCardProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}

export function AuthCard({ title, description, children }: AuthCardProps) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        gsap.fromTo(
          "[data-auth-photo]",
          { clipPath: SWEEP_CLOSED },
          { clipPath: SWEEP_OPEN, duration: 1.2, ease: "power3.inOut", clearProps: "clipPath" },
        );
        gsap.from("[data-auth-photo] picture", {
          scale: 1.15,
          xPercent: -5,
          duration: 1.6,
          ease: "power3.out",
        });
        gsap.from("[data-auth-form]", {
          opacity: 0,
          y: 16,
          delay: 0.1,
          clearProps: "opacity,transform",
        });
      });
    },
    { scope },
  );

  return (
    <div
      ref={scope}
      className="grid flex-1 gap-12 lg:min-h-[calc(100svh-9rem)] lg:grid-cols-2 lg:gap-16"
    >
      <div className="mx-auto flex w-full max-w-md flex-col justify-center gap-8 py-4">
        <div className="flex flex-col gap-3">
          <RisingHeading
            as="h1"
            text={title}
            className="text-[clamp(2.5rem,5vw,4rem)] leading-[0.95]"
          />
          {description !== undefined && (
            <p className="text-lg text-pretty text-foreground/75">{description}</p>
          )}
        </div>
        <div data-auth-form>{children}</div>
      </div>
      <div
        data-auth-photo
        aria-hidden="true"
        className="relative hidden overflow-hidden rounded-[2.5rem] bg-card lg:block"
      >
        <SitePhoto
          folder="home"
          name="road-stars"
          widths={[1280, 1920, 2560]}
          // The photo fills the panel's height, so it is wider than the panel.
          sizes="(min-width: 1024px) 85vw, 1px"
          alt=""
          className="absolute inset-0"
          imgClassName="object-[70%_50%]"
        />
      </div>
    </div>
  );
}
