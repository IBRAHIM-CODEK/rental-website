// ---------------------------------------------------------------------
// The grid of car tickets on the car list.
//
// Motion (only when the browser allows it):
//   * First time: the tickets are dealt onto the page as they scroll
//     into view, a few at a time, each settling from a slight tilt.
//   * When the filters change the list: tickets that stay slide from
//     where they were to where they are now, and new ones pop in. So you
//     can see what changed instead of the grid just flashing. Nothing
//     waits for the animation: the new list is there straight away.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, whenMotionAllowed } from "@/lib/motion";
import type { CarSummary } from "@/types/site";
import { CarCard, photoPriorityForCard } from "./CarCard";

interface Place {
  left: number;
  top: number;
}

export function CarGrid({ cars }: { cars: CarSummary[] }) {
  const scope = useRef<HTMLDivElement>(null);
  // Where each ticket was after the last change, by car id.
  const places = useRef(new Map<string, Place>());
  const dealt = useRef(false);
  const ids = cars.map((car) => car.id).join(",");

  useGSAP(
    () => {
      const grid = scope.current;
      if (grid === null) {
        return;
      }
      const tickets = Array.from(grid.querySelectorAll<HTMLElement>(":scope > [data-car-id]"));
      const before = places.current;

      // offsetLeft/offsetTop ignore transforms, so a ticket still moving
      // from the last change is measured where it will end up.
      const now = new Map<string, Place>();
      tickets.forEach((ticket) => {
        now.set(ticket.dataset.carId ?? "", { left: ticket.offsetLeft, top: ticket.offsetTop });
      });
      places.current = now;

      whenMotionAllowed(() => {
        if (!dealt.current) {
          dealt.current = true;
          gsap.set(tickets, { opacity: 0, y: 60, rotation: (index: number) => (index % 2 === 0 ? -2 : 2) });
          ScrollTrigger.batch(tickets, {
            start: "top 95%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                rotation: 0,
                duration: 0.9,
                stagger: 0.09,
                ease: "expo.out",
                clearProps: "opacity,transform",
              }),
          });
          return;
        }

        let newOnes = 0;
        tickets.forEach((ticket) => {
          const id = ticket.dataset.carId ?? "";
          const was = before.get(id);
          const is = now.get(id);
          if (was === undefined || is === undefined) {
            gsap.from(ticket, {
              opacity: 0,
              scale: 0.9,
              y: 30,
              duration: 0.6,
              delay: Math.min(newOnes * 0.05, 0.3),
              ease: "back.out(1.4)",
              clearProps: "opacity,transform",
            });
            newOnes += 1;
            return;
          }
          const x = was.left - is.left;
          const y = was.top - is.top;
          if (x !== 0 || y !== 0) {
            gsap.fromTo(ticket, { x, y }, { x: 0, y: 0, duration: 0.65, ease: "power3.inOut", clearProps: "transform" });
          }
        });
      });
    },
    { scope, dependencies: [ids] },
  );

  return (
    // Off balance on purpose: the middle column (two columns: every second
    // card) sits lower, so the rows don't line up like a spreadsheet. It
    // uses `translate`, which the motion above (transform) leaves alone.
    <div ref={scope} className="relative grid gap-x-6 gap-y-12 sm:grid-cols-2 sm:pb-16 lg:grid-cols-3">
      {cars.map((car, index) => (
        <div
          key={car.id}
          data-car-id={car.id}
          className="flex sm:max-lg:even:translate-y-16 lg:[&:nth-child(3n+2)]:translate-y-16"
        >
          <CarCard car={car} photoPriority={photoPriorityForCard(index)} />
        </div>
      ))}
    </div>
  );
}
