// The logo and name, linking to the home page (header and phone menu).
import { Link } from "@tanstack/react-router";

export function Brand() {
  return (
    <Link
      to="/"
      className="group flex items-center gap-2 rounded-full py-1 pr-3 pl-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <img
        src="/favicon.png"
        alt=""
        width={32}
        height={32}
        className="size-8 shrink-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[360deg] motion-reduce:transition-none"
      />
      <span className="text-lg font-semibold tracking-[-0.04em]">Flux</span>
    </Link>
  );
}
