// ---------------------------------------------------------------------
// How many new messages the signed-in customer has, for the bell in the
// header. Checked when they sign in and then every 2 minutes.
// ---------------------------------------------------------------------
import { useEffect } from "react";
import { fetchMyInbox } from "@/services/helpService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setNewMessages } from "@/store/slices/authSlice";

const CHECK_EVERY_MS = 2 * 60 * 1000;

export function useNewMessageCount(): number {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.auth.profile);
  const newMessages = useAppSelector((state) => state.auth.newMessages);

  // Only customers whose account isn't closed have an inbox.
  let customerId = "";
  if (profile !== null && profile.status !== "banned") {
    customerId = profile.id;
  }

  useEffect(() => {
    if (customerId === "") {
      return;
    }
    let cancelled = false;
    async function check() {
      try {
        const messages = await fetchMyInbox();
        if (!cancelled) {
          dispatch(setNewMessages(messages.filter((message) => message.is_new).length));
        }
      } catch {
        // The bell is a nice-to-have: if it fails, the inbox page still works.
      }
    }
    void check();
    const timer = window.setInterval(() => void check(), CHECK_EVERY_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [customerId, dispatch]);

  return newMessages;
}
