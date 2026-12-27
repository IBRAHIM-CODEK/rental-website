// ---------------------------------------------------------------------
// A heading whose lines rise from behind their own edge, one after
// another: straight away for the title of a page, or when it scrolls
// into view for a section (`onScroll`). With motion off it is simply
// the heading.
//
//   <RisingHeading as="h2" id="cars-title" text="Good value right now" onScroll />
//
// The words come in as `text` (not children) because GSAP splits them
// into lines: new words get a fresh heading (the key below) instead of
// React trying to change the split one.
// ---------------------------------------------------------------------
import { useRef } from "react";
import { gsap, SplitText, useGSAP, whenMotionAllowed } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface RisingHeadingProps {
  as?: "h1" | "h2";
  id?: string;
  text: string;
  className?: string;
  // Wait until the heading scrolls into view (default: play at once).
  onScroll?: boolean;
}

export function RisingHeading(props: RisingHeadingProps) {
  return <SplitHeading key={props.text} {...props} />;
}

function SplitHeading({
  as: Tag = "h2",
  id,
  text,
  className,
  onScroll = false,
}: RisingHeadingProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    whenMotionAllowed(() => {
      let scrollTrigger: ScrollTrigger.Vars | undefined;
      if (onScroll) {
        scrollTrigger = { trigger: heading.current, start: "top 88%", once: true };
      }
      const split = SplitText.create(heading.current, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 108,
            duration: 0.9,
            stagger: 0.09,
            scrollTrigger,
          });
        },
      });
      return () => split.revert();
    });
  });

  return (
    <Tag
      ref={heading}
      id={id}
      data-split-room
      className={cn("font-semibold tracking-[-0.045em] text-balance", className)}
    >
      {text}
    </Tag>
  );
}
