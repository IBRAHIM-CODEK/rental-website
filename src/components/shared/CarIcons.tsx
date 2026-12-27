// ---------------------------------------------------------------------
// The site's own icons for what matters when choosing a car: its shape,
// seats, gearbox and fuel. They are drawn like the Lucide icons used
// everywhere else (one colour, round ends, the same line width), so the
// two sets sit together.
//
//   <CarTypeIcon category="suv" className="h-6 w-12" />
//   <SeatIcon className="size-5" />
// ---------------------------------------------------------------------
import type { SVGProps } from "react";
import { FuelIcon, LeafIcon, PlugZapIcon } from "lucide-react";
import type { CarCategory, FuelType, Transmission } from "@/types/site";

type IconProps = SVGProps<SVGSVGElement>;

const LINE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

interface CarShape {
  // The outline without the wheel gaps, then the windows.
  body: string;
  windows: string;
  // Where the two wheels are, and how big.
  wheels: [number, number];
  wheelSize: number;
}

// Each type seen from the side, all to the same scale and driving right.
const CAR_SHAPES: Record<CarCategory, CarShape> = {
  economy: {
    body: "M10.5 18H9a1.7 1.7 0 0 1-1.7-1.7v-4l2.4-5.6a2.2 2.2 0 0 1 2-1.4h10.6a3.4 3.4 0 0 1 2.4 1l4.9 4.9 7.6 1.2a2.8 2.8 0 0 1 2.4 2.8v1.4a1.4 1.4 0 0 1-1.4 1.4h-1.7M17.5 18h12",
    windows: "M8 11.2h21.6M18.5 5.3v5.9",
    wheels: [14, 33],
    wheelSize: 3.3,
  },
  compact: {
    body: "M9.5 18H7a1.5 1.5 0 0 1-1.5-1.5V13a2 2 0 0 1 .9-1.7l1.2-.8 5.2-4a5 5 0 0 1 3-1h7.6a4.6 4.6 0 0 1 3 1.1l5.2 4.5 7.8 1.3a3 3 0 0 1 2.5 3v1.1a1.5 1.5 0 0 1-1.5 1.5h-1.6M16.5 18h15.8",
    windows: "M8.2 11.1h23.4M20 5.5v5.6",
    wheels: [13, 35.8],
    wheelSize: 3.4,
  },
  midsize: {
    body: "M9 18H5.6a1.6 1.6 0 0 1-1.6-1.6v-3.6a2 2 0 0 1 1.7-2l5-.6 5.1-3.6a5.6 5.6 0 0 1 3.3-1h5.6a5.6 5.6 0 0 1 3.6 1.3l4.6 3.6 8.3 1.6a3.2 3.2 0 0 1 2.6 3.1v1.2a1.6 1.6 0 0 1-1.6 1.6h-1.6M16 18h17.5",
    windows: "M10.7 10.3h22M22 5.6v4.7",
    wheels: [12.5, 37],
    wheelSize: 3.5,
  },
  suv: {
    body: "M8.6 18H6.3a1.6 1.6 0 0 1-1.6-1.6V7a3 3 0 0 1 3-3h15.9a4.4 4.4 0 0 1 3.3 1.5l4.2 4.6 9 1.3a3 3 0 0 1 2.6 3v2a1.6 1.6 0 0 1-1.6 1.6h-.6M16.6 18h15.8",
    windows: "M4.7 10.1h26.4M13 4v6.1M21.6 4v6.1M9 1.6h12",
    wheels: [12.6, 36.4],
    wheelSize: 4,
  },
  van: {
    body: "M8.4 18H6.2a1.6 1.6 0 0 1-1.6-1.6V5.4a3 3 0 0 1 3-3h21.8a5.4 5.4 0 0 1 4.4 2.2l4.3 5.8 3.3 1.7a3 3 0 0 1 1.6 2.6v1.7a1.6 1.6 0 0 1-1.6 1.6h-1.2M15.4 18h17.8",
    windows: "M4.6 10.2h33.2M15 2.4v7.8M26.4 2.4v7.8",
    wheels: [11.9, 36.7],
    wheelSize: 3.5,
  },
  luxury: {
    body: "M8 18H4.6A1.6 1.6 0 0 1 3 16.4v-3.2a2 2 0 0 1 1.7-2l6.1-.8 5.6-3a7.4 7.4 0 0 1 3.4-.9h4.5a7.4 7.4 0 0 1 4 1.2l4.3 2.7 9.5 1.6a3.4 3.4 0 0 1 2.9 3.3v1.1a1.6 1.6 0 0 1-1.6 1.6h-1.2M16 18h17.2",
    windows: "M10.8 10.4h21.8M22 6.5v3.9M20 13.4h3",
    wheels: [12, 37.2],
    wheelSize: 4,
  },
};

export function CarTypeIcon({ category, ...props }: IconProps & { category: CarCategory }) {
  const shape = CAR_SHAPES[category];
  return (
    <svg viewBox="0 0 48 24" {...LINE} {...props}>
      <path d={shape.body} />
      <path d={shape.windows} strokeOpacity={0.6} />
      {shape.wheels.map((x) => (
        <circle key={x} cx={x} cy={18} r={shape.wheelSize} />
      ))}
    </svg>
  );
}

// A car seat from the side.
export function SeatIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" {...LINE} {...props}>
      <path d="M6.6 3h1.1a1.8 1.8 0 0 1 1.8 1.5L11 12.8h5.2a2.6 2.6 0 0 1 2.6 2.6v1.8H9.6a2.4 2.4 0 0 1-2.4-2L4.9 5.1A1.8 1.8 0 0 1 6.6 3Z" />
      <path d="M9.6 17.2V21M16.6 17.2V21M13 9.6h3.4" />
    </svg>
  );
}

// Manual: the gate of a gear stick. Automatic: a selector in its slot.
export function GearboxIcon({ gearbox, ...props }: IconProps & { gearbox: Transmission }) {
  if (gearbox === "manual") {
    return (
      <svg viewBox="0 0 24 24" {...LINE} {...props}>
        <path d="M5 5v14M12 5v14M19 5v7H5" />
        <circle cx={19} cy={5} r={1.6} fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" {...LINE} {...props}>
      <rect x={5} y={3} width={8} height={18} rx={4} />
      <circle cx={9} cy={14.5} r={1.9} fill="currentColor" stroke="none" />
      <path d="M17 7h2.5M17 12h2.5M17 17h2.5" />
    </svg>
  );
}

export function FuelTypeIcon({ fuel, className }: { fuel: FuelType; className?: string }) {
  const shared = { "aria-hidden": true, strokeWidth: 1.5, className } as const;
  if (fuel === "electric") {
    return <PlugZapIcon {...shared} />;
  }
  if (fuel === "hybrid") {
    return <LeafIcon {...shared} />;
  }
  return <FuelIcon {...shared} />;
}
