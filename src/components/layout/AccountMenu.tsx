// ---------------------------------------------------------------------
// The signed-in customer's menu on bigger screens: their initial and
// first name, opening a list of account pages and Sign out. SiteHeader
// downloads this file only for signed-in customers.
// The items are real links, so they can be opened in a new tab too.
// ---------------------------------------------------------------------
import { Link } from "@tanstack/react-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AccountButtonFace, ACCOUNT_BUTTON_CLASS } from "./AccountButtonFace";

interface AccountMenuProps {
  firstName: string;
  email: string;
  onSignOut: () => void;
}

export default function AccountMenu({ firstName, email, onSignOut }: AccountMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={ACCOUNT_BUTTON_CLASS}>
        <AccountButtonFace firstName={firstName} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{email}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link to="/account" />}>My account</DropdownMenuItem>
        <DropdownMenuItem render={<Link to="/account/bookings" />}>My bookings</DropdownMenuItem>
        <DropdownMenuItem render={<Link to="/account/profile" />}>Details and licence</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onSignOut}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
