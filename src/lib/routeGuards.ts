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

// The signed-in customer's profile, loaded once per login (and again
// when forced, e.g. after they change something).
export async function loadProfile(session: Session, force = false): Promise<Profile | null> {
  const state = store.getState().auth;
  if (!force && state.profileLoadedFor === session.user.id) {
    return state.profile;
  }
  const profile = await fetchMyProfile();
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
// to another site ("//evil.example" or "https://...").
export function safeRedirect(target: string | undefined): string {
  if (target === undefined || !target.startsWith("/") || target.startsWith("//")) {
    return "/account";
  }
  return target;
}
