import * as React from "react";
import { cn } from "cn";

// A data table (see styles/responsive-table.css).
//   label         what the table lists, e.g. "Payments". It becomes the
//                 table's caption (hidden on screen; the card title shows
//                 it) and names the scrolling box, which keyboard users
//                 can focus and scroll with the arrow keys.
//   stackOnNarrow when the table has less than 30rem of room, each row
//                 becomes a small card. Give every <TableCell> a
//                 data-label with its column name for this.
function Table({
  className,
  label,
  stackOnNarrow = false,
  children,
  ...props
}: React.ComponentProps<"table"> & { label?: string; stackOnNarrow?: boolean }) {
  const captionId = React.useId();
  const tableClass = cn("w-full caption-bottom text-sm", stackOnNarrow && "stack-on-narrow", className);

  if (label === undefined) {
    return (
      <div data-slot="table-container" className="relative w-full overflow-x-auto">
        <table data-slot="table" className={tableClass} {...props}>
          {children}
        </table>
      </div>
    );
  }
  return (
    <div
      data-slot="table-container"
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
      className="relative w-full overflow-x-auto rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <table data-slot="table" className={tableClass} {...props}>
        <caption id={captionId} className="sr-only">
          {label}
        </caption>
        {children}
      </table>
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b", className)} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className)}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted",
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, scope = "col", ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      scope={scope}
      className={cn(
        "h-12 px-3 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0",
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn("p-3 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0", className)}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption };
