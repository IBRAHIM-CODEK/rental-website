// ---------------------------------------------------------------------
// Flux right now, read live from the database (see useLiveFleet) and
// said as one very large sentence: how many cars are free, from what
// price, at how many branches, and how many of those are open. Checked
// again every minute, with the time of the last check under it.
//
// Motion:
//   * the words light up one after another as the sentence scrolls up
//     the screen;
//   * the counts roll into place like a car's odometer (every digit is a
//     strip of 0-9 behind a one-digit window), the first time and again
//     when a number changes. The price doesn't roll: a price that spins
//     reads like a slot machine.
// Screen readers and people with motion turned off get the finished
// sentence straight away.
// ---------------------------------------------------------------------
import { Fragment, useRef } from "react";
import { formatPrice } from "@/lib/format";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";
import { isoToBusinessTime } from "@/lib/businessTime";
import { formatClock } from "@/features/cars/branchHours";
import type { LiveFleet } from "./useLiveFleet";
import { formatNumber, localTimeName } from "@/lib/region";

interface FleetNumbersProps {
  // null until the first check has come back.
  fleet: LiveFleet | null;
}

// A piece of the sentence: plain words, or a figure drawn in blue.
interface Piece {
  text: string;
  figure?: "count" | "price";
}

// Each strip holds the digits twice (0-9, 0-9) so every digit rolls a
// full turn before it stops on the second round.
const STRIP = Array.from({ length: 20 }, (_, index) => index % 10);

function plural(count: number, one: string, many: string): string {
  if (count === 1) {
    return one;
  }
  return many;
}

function count(value: number): Piece {
  return { text: formatNumber(value), figure: "count" };
}

function sentence(fleet: LiveFleet): Piece[] {
  const pieces: Piece[] = [
    count(fleet.freeNow),
    { text: plural(fleet.freeNow, "car is free right now,", "cars are free right now,") },
  ];
  if (fleet.lowestDailyRate !== null) {
    pieces.push(
      { text: "from" },
      { text: formatPrice(fleet.lowestDailyRate), figure: "price" },
      { text: "a day," },
    );
  }
  pieces.push(
    { text: "at" },
    count(fleet.branchCount),
    { text: `${plural(fleet.branchCount, "branch", "branches")} in` },
    count(fleet.cityCount),
    { text: `${plural(fleet.cityCount, "city", "cities")}.` },
  );
  if (fleet.openNow === 0) {
    pieces.push({ text: "Every branch is closed at this hour." });
  } else {
    pieces.push(count(fleet.openNow), {
      text: plural(fleet.openNow, "branch is open.", "branches are open."),
    });
  }
  return pieces;
}

export function FleetNumbers({ fleet }: FleetNumbersProps) {
  const scope = useRef<HTMLElement>(null);
  const ready = fleet !== null && fleet.branchCount > 0;

  let pieces: Piece[] = [];
  if (fleet !== null) {
    pieces = sentence(fleet);
  }
  const spoken = pieces.map((piece) => piece.text).join(" ");

  useGSAP(
    () => {
      if (!ready) {
        return;
      }
      whenMotionAllowed(() => {
        gsap.fromTo(
          "[data-live-word]",
          { opacity: 0.22 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            duration: 0.4,
            scrollTrigger: {
              trigger: "[data-live-sentence]",
              start: "top 82%",
              end: "center 52%",
              scrub: 0.4,
            },
          },
        );
      });
    },
    { scope, dependencies: [ready, spoken], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (!ready) {
        return;
      }
      whenMotionAllowed(() => {
        const trigger = { trigger: scope.current, start: "top 65%", once: true };
        const strips = gsap.utils.toArray<HTMLElement>("[data-strip]");
        // Park every strip on 0, then roll to its digit; strips further
        // right turn a little later, like a real odometer. GSAP reads the
        // parked place (the CSS translate) into its own y, so clear it
        // first, or the strip would move twice.
        gsap.set(strips, { translate: "none", y: 0, yPercent: 0 });
        strips.forEach((strip, index) => {
          const digit = Number(strip.dataset.strip);
          gsap.to(strip, {
            yPercent: -((10 + digit) * 100) / STRIP.length,
            duration: 1.3,
            ease: "power4.inOut",
            delay: index * 0.06,
            scrollTrigger: trigger,
          });
        });
      });
    },
    { scope, dependencies: [ready, spoken], revertOnUpdate: true },
  );

  if (!ready || fleet === null) {
    return null;
  }

  return (
    <section ref={scope} aria-labelledby="fleet-title" className="flex flex-col gap-10 lg:py-16">
      <h2 id="fleet-title" className="sr-only">
        Free right now
      </h2>
      <p className="sr-only">{spoken}</p>
      <p
        data-live-sentence
        aria-hidden="true"
        className="text-[clamp(2.4rem,6.6vw,6.5rem)] leading-[1.04] font-semibold tracking-[-0.045em]"
      >
        {pieces.map((piece, place) => (
          <Fragment key={place}>
            <PieceWords piece={piece} />{" "}
          </Fragment>
        ))}
      </p>
      <p className="flex items-center gap-3 text-foreground/75">
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-sky-300" />
        Checked at {formatClock(isoToBusinessTime(fleet.checkedAt))} {localTimeName()}, and again
        every minute.
      </p>
    </section>
  );
}

function PieceWords({ piece }: { piece: Piece }) {
  if (piece.figure === "count") {
    return (
      <span data-live-word className="whitespace-nowrap text-sky-300 tabular-nums">
        <Odometer text={piece.text} />
      </span>
    );
  }
  if (piece.figure === "price") {
    return (
      <span data-live-word className="whitespace-nowrap text-sky-300">
        {piece.text}
      </span>
    );
  }
  return piece.text.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 && " "}
      <span data-live-word>{word}</span>
    </Fragment>
  ));
}

// Draws a number as rolling digit strips. Anything that isn't a digit
// (a comma) is drawn as it is.
function Odometer({ text }: { text: string }) {
  return Array.from(text).map((character, index) => {
    const key = `${character}-${index}`;
    if (!/[0-9]/.test(character)) {
      return <span key={key}>{character}</span>;
    }
    const digit = Number(character);
    return (
      // The window is one digit tall. The see-through digit gives it its
      // width and sits on the text's own line; the strip lies over it.
      <span
        key={key}
        className="relative inline-block overflow-clip leading-none [overflow-clip-margin:0]"
      >
        <span className="opacity-0">{character}</span>
        <span
          data-strip={digit}
          className="absolute inset-x-0 top-0 flex flex-col"
          // Parked on the digit (second round) without any script.
          style={{ translate: `0 ${-((10 + digit) * 100) / STRIP.length}%` }}
        >
          {STRIP.map((value, row) => (
            <span key={row} className="block h-[1em] leading-none">
              {value}
            </span>
          ))}
        </span>
      </span>
    );
  });
}
