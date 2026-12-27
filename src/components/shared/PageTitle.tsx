// ---------------------------------------------------------------------
// The title at the top of a page, with an optional line under it and
// buttons on the right.
// ---------------------------------------------------------------------
import type { ReactNode } from "react";

interface PageTitleProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}

export function PageTitle({ title, description, actions }: PageTitleProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description !== undefined && <p className="text-muted-foreground">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
