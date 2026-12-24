// ---------------------------------------------------------------------
// The branches, as a list you can choose from: choosing one opens the
// car list for that branch.
// Motion: the rows slide in once when the list comes into view.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { ArrowRightIcon, MapPinIcon } from "lucide-react";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";
import type { Branch } from "@/types/site";

interface BranchPickerProps {
  branches: Branch[];
  onChoose: (branchId: string) => void;
}

export function BranchPicker({ branches, onChoose }: BranchPickerProps) {
  const scope = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      if (branches.length === 0) {
        return;
      }
      whenMotionAllowed(() => {
        gsap.from("[data-branch]", {
          opacity: 0,
          y: 20,
          duration: 0.6,
          stagger: 0.06,
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: scope.current, start: "top 85%", once: true },
        });
      });
    },
    { scope, dependencies: [branches.length] },
  );

  return (
    // As many 16rem columns as fit, so any number of branches lines up.
    <ul ref={scope} className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-3">
      {branches.map((branch) => (
        <li key={branch.id} data-branch>
          <button
            type="button"
            onClick={() => onChoose(branch.id)}
            className="group flex w-full items-center gap-4 rounded-2xl border bg-card p-4 text-left transition-colors outline-none hover:border-sky-300/50 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sky-300">
              <MapPinIcon aria-hidden="true" className="size-5" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">{branch.name}</span>
              <span className="text-sm text-muted-foreground">
                {branch.city}, {carCountText(branch.car_count)}
              </span>
            </span>
            <ArrowRightIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}

function carCountText(count: number): string {
  if (count === 1) {
    return "1 car";
  }
  return `${count} cars`;
}
