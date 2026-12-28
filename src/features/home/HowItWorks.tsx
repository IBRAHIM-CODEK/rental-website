// ---------------------------------------------------------------------
// The four steps from finding a car to driving it away, told as a drive:
// a winding road runs down the section with a step beside each bend.
//
// Motion: a small car (seen from above, headlights on) drives down the
// road as the visitor scrolls, the lane behind it lights up, and each
// step lights up when the car reaches it. Scrolling stays normal: nothing
// is pinned, and scrolling back drives it back.
// With motion off, the whole road and every step are simply there.
//
// The road is drawn to fit: its curves are worked out from the real size
// of the list, so every bend sits opposite its step on any screen.
// ---------------------------------------------------------------------
import { useEffect, useRef, useState } from "react";
import { RisingHeading } from "@/components/shared/RisingHeading";
import { gsap, useGSAP, whenMotionAllowed } from "@/lib/motion";
import "./home.css";

const STEPS = [
  {
    title: "Find a car",
    text: "Search by branch and dates. Every car shows its full price, any tax included, and when it's free.",
  },
  {
    title: "Get your licence checked",
    text: "Create an account and send a photo of your licence. We check it once, usually within a day.",
  },
  {
    title: "Send the request",
    text: "Pick your times, sign the rental agreement online and send it. We confirm it by message.",
  },
  {
    title: "Pick up and pay",
    text: "Come to the branch at pickup time, pay there and drive away.",
  },
];

// From this width the steps sit left and right of the road; below it the
// road runs down the left edge.
const TWO_SIDES_FROM = 768;

interface Road {
  width: number;
  height: number;
  // Half the road's thickness is kept clear of the edges.
  thickness: number;
  path: string;
}

// A road through one bend per step. Bends lie on the side away from the
// step's words: left, right, left, right... of the middle.
function drawRoad(width: number, height: number): Road {
  let thickness = 76;
  let middle = width / 2;
  let swing = width * 0.13;
  if (width < TWO_SIDES_FROM) {
    thickness = 40;
    middle = 34;
    swing = 13;
  }
  const rowHeight = height / STEPS.length;
  let path = `M ${middle} 0`;
  let fromX = middle;
  let fromY = 0;
  function curveTo(x: number, y: number) {
    const pull = (y - fromY) * 0.5;
    path += ` C ${fromX} ${fromY + pull}, ${x} ${y - pull}, ${x} ${y}`;
    fromX = x;
    fromY = y;
  }
  STEPS.forEach((_, index) => {
    // Words on the left (even steps): the road bends right.
    const side = index % 2 === 0 ? 1 : -1;
    curveTo(middle + side * swing, (index + 0.5) * rowHeight);
  });
  curveTo(middle, height);
  return { width, height, thickness, path };
}

// The road always runs downhill, so a height gives one place on it.
// Measured once per road: the length along it at evenly spaced points.
const SAMPLES = 240;

function lengthAtHeight(table: { y: number; length: number }[], y: number): number {
  let low = 0;
  let high = table.length - 1;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (table[middle].y <= y) {
      low = middle;
    } else {
      high = middle;
    }
  }
  const from = table[low];
  const to = table[high];
  const share = to.y === from.y ? 0 : (y - from.y) / (to.y - from.y);
  return from.length + (to.length - from.length) * gsap.utils.clamp(0, 1, share);
}

export function HowItWorks() {
  const scope = useRef<HTMLDivElement>(null);
  const [road, setRoad] = useState<Road | null>(null);

  // Draw the road again whenever the list changes size.
  useEffect(() => {
    const box = scope.current;
    if (box === null) {
      return;
    }
    const observer = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = box;
      setRoad((current) => {
        if (current !== null && current.width === clientWidth && current.height === clientHeight) {
          return current;
        }
        return drawRoad(clientWidth, clientHeight);
      });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useGSAP(
    () => {
      const box = scope.current;
      const lane = box?.querySelector<SVGPathElement>("[data-road-lane]");
      const car = box?.querySelector<SVGGElement>("[data-road-car]");
      if (road === null || !box || !lane || !car) {
        return;
      }
      whenMotionAllowed(() => {
        const total = lane.getTotalLength();
        const table = Array.from({ length: SAMPLES + 1 }, (_, index) => {
          const length = (index / SAMPLES) * total;
          return { y: lane.getPointAtLength(length).y, length };
        });
        const steps = gsap.utils.toArray<HTMLElement>("[data-road-step]");
        const size = road.thickness / 76;

        function driveTo(progress: number) {
          const y = progress * road!.height;
          const length = lengthAtHeight(table, y);
          const here = lane!.getPointAtLength(length);
          const behind = lane!.getPointAtLength(Math.max(0, length - 1));
          const ahead = lane!.getPointAtLength(Math.min(total, length + 1));
          const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
          car!.setAttribute(
            "transform",
            `translate(${here.x} ${here.y}) rotate(${angle}) scale(${size})`,
          );
          lane!.style.strokeDashoffset = String(total - length);
          // Fades in as it sets off and out as it leaves the section.
          car!.style.opacity = String(
            gsap.utils.clamp(0, 1, Math.min(y, road!.height - y - 60) / 90),
          );
          // The headlights reach a step a little before the car does.
          steps.forEach((step, index) => {
            const stepY = ((index + 0.5) / STEPS.length) * road!.height;
            step.toggleAttribute("data-reached", y > stepY - 110);
          });
        }

        box.dataset.road = "on";
        lane.style.strokeDasharray = `${total} ${total}`;
        car.style.display = "inline";
        driveTo(0);
        const trip = { progress: 0 };
        gsap.to(trip, {
          progress: 1,
          ease: "none",
          onUpdate: () => driveTo(trip.progress),
          scrollTrigger: { trigger: box, start: "top 62%", end: "bottom 62%", scrub: 0.5 },
        });

        return () => {
          delete box.dataset.road;
          lane.style.strokeDasharray = "";
          lane.style.strokeDashoffset = "";
          car.style.display = "none";
        };
      });
    },
    { scope, dependencies: [road] },
  );

  return (
    <section aria-labelledby="steps-title" className="flex flex-col gap-10">
      <div className="flex flex-col items-center gap-5 md:text-center">
        <RisingHeading
          id="steps-title"
          text="From search to keys in four steps"
          onScroll
          className="max-w-[13ch] self-start text-[clamp(2.75rem,6.4vw,6rem)] leading-[0.92] md:self-center"
        />
        <p className="max-w-md self-start text-lg text-foreground/75 md:self-center">
          You only do step two once. After that, booking takes a few minutes.
        </p>
      </div>

      <div ref={scope} className="relative">
        {road !== null && <RoadPicture road={road} />}
        <ol className="relative grid auto-rows-fr">
          {STEPS.map((step, index) => {
            let side = "md:mr-auto md:pr-6 md:text-right";
            if (index % 2 === 1) {
              side = "md:ml-auto md:pl-6";
            }
            return (
              <li
                key={step.title}
                className={`flex min-h-64 w-full flex-col justify-center pl-24 md:min-h-[24rem] md:w-[38%] md:pl-0 ${side}`}
              >
                <div data-road-step className="flex flex-col gap-3">
                  <h3 className="text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
                    <span className="sr-only">Step {index + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="text-lg text-pretty text-foreground/75">{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// The road, its lane markings, and the car. Decoration: the list says it.
function RoadPicture({ road }: { road: Road }) {
  return (
    <svg
      aria-hidden="true"
      width={road.width}
      height={road.height}
      viewBox={`0 0 ${road.width} ${road.height}`}
      fill="none"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      <defs>
        <linearGradient id="road-beam" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--color-sky-100)" stopOpacity="0.6" />
          <stop offset="1" stopColor="var(--color-sky-300)" stopOpacity="0" />
        </linearGradient>
        {/* The road fades out at both ends instead of stopping dead. */}
        <linearGradient id="road-ends" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.07" stopColor="#fff" />
          <stop offset="0.93" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask
          id="road-mask"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={road.width}
          height={road.height}
        >
          <rect width={road.width} height={road.height} fill="url(#road-ends)" />
        </mask>
      </defs>
      <g mask="url(#road-mask)">
        {/* Asphalt with a pale edge line on both sides */}
        <path
          d={road.path}
          stroke="color-mix(in oklab, var(--foreground) 34%, var(--background))"
          strokeWidth={road.thickness}
        />
        <path d={road.path} stroke="var(--card)" strokeWidth={road.thickness - 3} />
        <path
          d={road.path}
          stroke="color-mix(in oklab, var(--foreground) 40%, transparent)"
          strokeWidth={2}
          strokeDasharray="18 22"
        />
        {/* The part already driven */}
        <path data-road-lane d={road.path} stroke="var(--color-sky-300)" strokeWidth={3} />
      </g>
      {/* The car points right (0 degrees); GSAP turns it along the road. */}
      <g data-road-car style={{ display: "none" }}>
        <path d="M 26 -11 L 190 -62 L 190 34 L 26 -5 Z" fill="url(#road-beam)" />
        <path d="M 26 11 L 190 62 L 190 -34 L 26 5 Z" fill="url(#road-beam)" />
        <rect x="-30" y="-15" width="60" height="30" rx="10" fill="var(--foreground)" />
        <path d="M 6 -12 Q 17 0 6 12 L -2 10 L -2 -10 Z" fill="var(--background)" />
        <path d="M -22 -10 Q -26 0 -22 10 L -16 8 L -16 -8 Z" fill="var(--background)" />
        <path d="M 24 -12 h 4 v 5 h -4 z M 24 7 h 4 v 5 h -4 z" fill="var(--color-sky-200)" />
        <path d="M -30 -11 h 3 v 6 h -3 z M -30 5 h 3 v 6 h -3 z" fill="var(--color-red-500)" />
      </g>
    </svg>
  );
}
