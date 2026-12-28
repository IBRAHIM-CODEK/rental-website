import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { RegionGate } from "@/components/layout/RegionGate";
import { PageError } from "@/components/layout/PageError";
import "./index.css";
import "./styles/scrollbar.css";
import "./styles/spinner.css";
import "./styles/responsive-table.css";
import { store } from "@/store/store";
import { clearSession, setSession } from "@/store/slices/authSlice";
import { supabase } from "@/lib/supabaseClient";
import { loadProfile } from "@/lib/routeGuards";

// The pop-up messages ("Booking sent") load right after the page
// starts instead of with it: nothing can show one before then.
const Toaster = lazy(() => import("sonner").then((module) => ({ default: module.Toaster })));

// defaultPreload "intent": when the mouse rests on a link (or it gets
// keyboard focus), the router loads that page in the background, so it
// opens straight away when clicked.
// defaultErrorComponent: a page that fails to load shows a friendly
// message inside the normal layout instead of a blank screen.
const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  scrollRestoration: true,
  defaultErrorComponent: PageError,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// Keep the Redux session in step with Supabase (sign in, sign out,
// token refresh, or a sign out in another browser tab).
// A signed-in visitor's profile is also loaded on public pages (the
// header shows their name and the message bell). setTimeout: Supabase
// asks that no other Supabase call is made inside this callback.
supabase.auth.onAuthStateChange((_event, session) => {
  if (session === null) {
    store.dispatch(clearSession());
    return;
  }
  store.dispatch(setSession(session));
  if (store.getState().auth.profileLoadedFor !== session.user.id) {
    window.setTimeout(() => {
      loadProfile(session).catch(() => {
        // Only the header's name and bell need it here; the account
        // pages load it again themselves and show any problem.
      });
    }, 0);
  }
});

const rootElement = document.getElementById("root");
if (rootElement === null) {
  throw new Error("The #root element is missing from index.html");
}

createRoot(rootElement).render(
  <StrictMode>
    <Provider store={store}>
      <Suspense fallback={null}>
        <Toaster position="top-right" theme="dark" />
      </Suspense>
      <RegionGate>
        <RouterProvider router={router} />
      </RegionGate>
    </Provider>
  </StrictMode>,
);
