// ---------------------------------------------------------------------
// Four short facts about renting with Flux, straight under the hero.
// Each one is how the website really works (see the booking rules in
// the database), not a sales line.
// Motion: the four slide in one after another when they come into view.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { BadgeCheckIcon, CalendarXIcon, ReceiptTextIcon, WalletIcon } from "lucide-react";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";

const PROMISES = [
  {
    icon: WalletIcon,
    title: "Pay at the branch",
    text: "Nothing is charged online. You pay when you collect the keys.",
  },
  {
    icon: CalendarXIcon,
    title: "Cancel before pickup",
    text: "Changed plans? Cancel from your account any time before pickup.",
  },
  {
    icon: ReceiptTextIcon,
    title: "The price you see",
    text: "Daily rates and quotes include GST, with any one-way fee shown up front.",
  },
  {
    icon: BadgeCheckIcon,
    title: "Licence checked once",
    text: "Send a photo of your licence once. After that, booking takes minutes.",
  },
];

export function PromiseStrip() {
  const scope = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        gsap.from("[data-promise]", {
          opacity: 0,
          x: -24,
          duration: 0.7,
          stagger: 0.1,
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: scope.current, start: "top 85%", once: true },
        });
        gsap.from("[data-promise-icon]", {
          scale: 0.4,
          rotate: -30,
          duration: 0.8,
          stagger: 0.1,
          ease: "back.out(2)",
          scrollTrigger: { trigger: scope.current, start: "top 85%", once: true },
        });
      });
    },
    { scope },
  );

  return (
    <ul
      ref={scope}
      aria-label="How renting with Flux works"
      className="grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-4"
    >
      {PROMISES.map((promise) => (
        <li key={promise.title} data-promise className="flex gap-4 bg-card p-6">
          <span
            data-promise-icon
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/25 text-sky-300 ring-1 ring-sky-300/25"
          >
            <promise.icon aria-hidden="true" className="size-5" />
          </span>
          <span className="flex flex-col gap-1">
            <span className="font-semibold">{promise.title}</span>
            <span className="text-sm text-muted-foreground">{promise.text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
