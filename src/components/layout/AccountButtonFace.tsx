// What the account menu button looks like. Shared by the real menu
// button (AccountMenu) and the stand-in the header shows for the moment
// while AccountMenu downloads, so nothing jumps.
export const ACCOUNT_BUTTON_CLASS =
  "hidden items-center gap-2 rounded-full py-1 pr-3.5 pl-1 text-sm outline-none hover:bg-white/[0.06] focus-visible:ring-3 focus-visible:ring-ring/50 md:flex";

export function AccountButtonFace({ firstName }: { firstName: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="flex size-7 items-center justify-center rounded-full bg-sky-300 text-xs font-semibold text-background"
      >
        {firstName.charAt(0).toUpperCase()}
      </span>
      {firstName}
    </>
  );
}
