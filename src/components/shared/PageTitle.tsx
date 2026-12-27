// ---------------------------------------------------------------------
// The title at the top of a page, set large, with an optional line under
// it and buttons on the right. The title's lines rise in when the page
// opens (see RisingHeading).
// ---------------------------------------------------------------------
import type { ReactNode } from "react";
import { RisingHeading } from "./RisingHeading";

interface PageTitleProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}

export function PageTitle({ title, description, actions }: PageTitleProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div className="flex min-w-0 flex-col gap-3">
        <RisingHeading
          as="h1"
          text={title}
          className="text-[clamp(2.5rem,5.6vw,4.75rem)] leading-[0.95]"
        />
        {description !== undefined && (
          <p className="max-w-2xl text-lg text-pretty text-foreground/75">{description}</p>
        )}
      </div>
      {actions}
    </div>
  );
}
