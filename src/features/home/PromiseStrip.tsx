// ---------------------------------------------------------------------
// Four short facts about renting with Flux, straight under the hero.
// Each one is how the website really works (see the booking rules in
// the database), not a sales line.
// Motion: the four fade in one after another when they come into view
// (the site's quiet reveal).
// ---------------------------------------------------------------------
import { useRef } from "react";
import { CalendarX2Icon, IdCardIcon, KeyRoundIcon, ReceiptTextIcon } from "lucide-react";
import { reveal, useGSAP, whenMotionAllowed } from "@/lib/motion";

const PROMISES = [
  {
    icon: KeyRoundIcon,
    title: "Pay at the branch",
    text: "Nothing is charged online. You pay when you collect the keys.",
  },
  {
    icon: CalendarX2Icon,
    title: "Cancel before pickup",
    text: "Changed plans? Cancel from your account any time before pickup.",
  },
  {
    icon: ReceiptTextIcon,
    title: "The price you see",
    text: "Rates and quotes include any tax, with any one-way fee shown up front.",
  },
  {
    icon: IdCardIcon,
    title: "Licence checked once",
    text: "Send a photo of your licence once. After that, booking takes minutes.",
  },
];

export function PromiseStrip() {
  const scope = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        reveal("[data-promise]", { trigger: scope.current });
      });
    },
    { scope },
  );

  return (
    <ul
      ref={scope}
      aria-label="How renting with Flux works"
      className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4"
    >
      {PROMISES.map((promise) => (
        <li key={promise.title} data-promise className="flex flex-col gap-2">
          <promise.icon
            aria-hidden="true"
            strokeWidth={1.25}
            className="mb-2 size-8 text-sky-300"
          />
          <h3 className="text-xl font-semibold tracking-tight">{promise.title}</h3>
          <p className="text-pretty text-foreground/70">{promise.text}</p>
        </li>
      ))}
    </ul>
  );
}
