// ---------------------------------------------------------------------
// The branches as a list of very large names, every other one set in
// from the left (an off-balance list). Choosing one opens the car list
// for that branch.
//
// Motion:
//   * when the list comes into view, the dividing lines draw across and
//     the names rise from behind them, one after another;
//   * hovering a name rolls it over to a teal copy (plain CSS);
//   * with a mouse, a small card follows the pointer over the list and
//     shows the branch you are on: its address and how many cars are
//     there. The same facts are in the row itself, so nothing is lost
//     on touch screens or with motion turned off.
// ---------------------------------------------------------------------
import { useRef, useState } from "react";
import { ArrowUpRightIcon, MapPinIcon } from "lucide-react";
import { gsap, useGSAP, whenMotionAllowed, whenMouseMotionAllowed } from "@/lib/motion";
import type { Branch } from "@/types/site";

interface BranchPickerProps {
  branches: Branch[];
  onChoose: (branchId: string) => void;
}

export function BranchPicker({ branches, onChoose }: BranchPickerProps) {
  const scope = useRef<HTMLDivElement>(null);
  // The branch under the mouse, shown on the following card.
  const [hovered, setHovered] = useState<Branch | null>(null);

  useGSAP(
    () => {
      if (branches.length === 0) {
        return;
      }
      whenMotionAllowed(() => {
        const trigger = { trigger: scope.current, start: "top 80%", once: true };
        gsap.from("[data-branch-rule]", {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 1.2,
          stagger: 0.08,
          ease: "expo.inOut",
          scrollTrigger: trigger,
        });
        gsap.from("[data-branch-name]", {
          yPercent: 110,
          duration: 1.1,
          stagger: 0.08,
          delay: 0.2,
          ease: "expo.out",
          scrollTrigger: trigger,
        });
        gsap.from("[data-branch-meta]", {
          opacity: 0,
          duration: 0.8,
          stagger: 0.08,
          delay: 0.5,
          scrollTrigger: trigger,
        });
      });

      whenMouseMotionAllowed(() => {
        const list = scope.current;
        const card = list?.querySelector<HTMLElement>("[data-branch-preview]");
        if (!list || !card) {
          return;
        }
        // The card trails the pointer a little (the duration), which is
        // what makes it feel like it is being pulled along.
        const moveX = gsap.quickTo(card, "x", { duration: 0.55, ease: "power3.out" });
        const moveY = gsap.quickTo(card, "y", { duration: 0.55, ease: "power3.out" });
        const tilt = gsap.quickTo(card, "rotate", { duration: 0.8, ease: "power3.out" });
        let lastX = 0;

        function follow(event: PointerEvent) {
          const box = list!.getBoundingClientRect();
          moveX(event.clientX - box.left + 28);
          moveY(event.clientY - box.top - 60);
          // Lean in the direction of travel.
          tilt(gsap.utils.clamp(-10, 10, (event.clientX - lastX) * 0.6));
          lastX = event.clientX;
        }
        function show() {
          gsap.to(card!, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" });
        }
        function hide() {
          gsap.to(card!, { opacity: 0, scale: 0.6, duration: 0.3, ease: "power2.in" });
        }
        gsap.set(card, { opacity: 0, scale: 0.6, display: "block" });
        list.addEventListener("pointermove", follow);
        list.addEventListener("pointerenter", show);
        list.addEventListener("pointerleave", hide);
        return () => {
          list.removeEventListener("pointermove", follow);
          list.removeEventListener("pointerenter", show);
          list.removeEventListener("pointerleave", hide);
        };
      });
    },
    { scope, dependencies: [branches.length] },
  );

  return (
    <div ref={scope} className="relative" onPointerLeave={() => setHovered(null)}>
      <ul className="flex flex-col">
        {branches.map((branch, index) => {
          // Every other row is set in from the left on wide screens.
          let indent = "";
          if (index % 2 === 1) {
            indent = "lg:pl-[14%]";
          }
          return (
            <li key={branch.id} className="relative">
              <span data-branch-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-border" />
              <button
                type="button"
                onClick={() => onChoose(branch.id)}
                onPointerEnter={() => setHovered(branch)}
                onFocus={() => setHovered(branch)}
                className={`group flex w-full flex-wrap items-end justify-between gap-x-8 gap-y-2 py-6 text-left outline-none focus-visible:bg-muted/40 ${indent}`}
              >
                {/* The name, with a teal copy underneath that rolls up on hover. */}
                <span className="relative block overflow-hidden text-[clamp(2.25rem,6vw,6rem)] leading-[1.05] font-semibold tracking-[-0.045em]">
                  <span data-branch-name className="block">
                    <span className="block transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none">
                      {branch.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-full block text-sky-300 transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none"
                    >
                      {branch.name}
                    </span>
                  </span>
                </span>
                <span data-branch-meta className="flex items-center gap-4 pb-3 text-sm text-muted-foreground">
                  <span>
                    {branch.city}, {carCountText(branch.car_count)}
                  </span>
                  <span className="flex size-10 items-center justify-center rounded-full border transition-colors group-hover:border-sky-300 group-hover:bg-sky-300 group-hover:text-background">
                    <ArrowUpRightIcon aria-hidden="true" className="size-4" />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* The card that follows the mouse (hidden until GSAP shows it). */}
      <div
        data-branch-preview
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-10 hidden w-64 origin-top-left rounded-2xl border bg-card/90 p-4 shadow-2xl backdrop-blur-md"
      >
        {hovered !== null && (
          <div className="flex flex-col gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-sky-300/15 text-sky-300">
              <MapPinIcon className="size-4" />
            </span>
            <span className="text-sm text-foreground/90">{hovered.address}</span>
            <span className="text-2xl font-semibold tracking-tight">{carCountText(hovered.car_count)} waiting</span>
          </div>
        )}
      </div>
    </div>
  );
}

function carCountText(count: number): string {
  if (count === 1) {
    return "1 car";
  }
  return `${count} cars`;
}
