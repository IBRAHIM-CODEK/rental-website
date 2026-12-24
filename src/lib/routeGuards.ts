// ---------------------------------------------------------------------
// Checks that run in a route's beforeLoad, before its page opens.
// Each one either returns normally (go ahead) or throws a redirect.
//
// They only decide which pages show. The database checks every call
// again (signed in, a customer, account not closed or on hold).
// ---------------------------------------------------------------------
import { redirect } from "@tanstack/react-router";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";
import { fetchMyProfile } from "@/services/accountService";
import { store } from "@/store/store";
import { setProfile, setSession } from "@/store/slices/authSlice";
import type { Profile } from "@/types/site";

// The current session, or null when nobody is signed in.
export async function getSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  if (data.session !== null) {
    store.dispatch(setSession(data.session));
  }
  return data.session;
}

// How long a loaded profile counts as fresh. Pages for customers load it
// again after this, so changes made by Flux staff in the admin panel
// (licence approved, account put on hold or closed) show up quickly.
const PROFILE_FRESH_FOR_MS = 15 * 1000;
let profileLoadedAt = 0;

// The signed-in customer's profile. Loaded again when it is older than
// PROFILE_FRESH_FOR_MS, or when forced (e.g. after they change something).
export async function loadProfile(session: Session, force = false): Promise<Profile | null> {
  const state = store.getState().auth;
  const isFresh = Date.now() - profileLoadedAt < PROFILE_FRESH_FOR_MS;
  if (!force && isFresh && state.profileLoadedFor === session.user.id) {
    return state.profile;
  }
  const profile = await fetchMyProfile();
  profileLoadedAt = Date.now();
  store.dispatch(setProfile({ loginId: session.user.id, profile: profile }));
  return profile;
}

// For pages that need a customer:
//   not signed in          -> Sign in (and back here afterwards)
//   no customer account    -> Finish signing up
//   account closed         -> Account closed page
export async function requireCustomer(returnTo: string): Promise<Profile> {
  const session = await getSession();
  if (session === null) {
    throw redirect({ to: "/sign-in", search: { redirect: returnTo } });
  }
  const profile = await loadProfile(session);
  if (profile === null) {
    throw redirect({ to: "/welcome", search: { redirect: returnTo } });
  }
  if (profile.status === "banned") {
    throw redirect({ to: "/account-closed" });
  }
  return profile;
}

// Only lets a redirect go to a page on this website ("/cars/123"), never
// to another site ("//evil.example", "/\\evil.example" or "https://...").
// Browsers read a backslash like a slash, so any backslash is refused.
export function safeRedirect(target: string | undefined): string {
  if (target === undefined || !target.startsWith("/") || target.startsWith("//") || target.includes("\\")) {
    return "/account";
  }
  return target;
}
