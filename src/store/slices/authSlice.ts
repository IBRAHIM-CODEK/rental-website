// ---------------------------------------------------------------------
// Who is signed in: the Supabase session and the customer's profile.
//
// profile is null when nobody is signed in, or when the login has no
// customer account yet (they still have to finish signing up).
// ---------------------------------------------------------------------
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Session } from "@supabase/supabase-js";
import type { Profile } from "@/types/site";

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  // The login the profile was loaded for ("" = not loaded yet), so a
  // different login loads its own profile.
  profileLoadedFor: string;
  // How many inbox messages are new (shown on the header's bell).
  newMessages: number;
}

const initialState: AuthState = {
  session: null,
  profile: null,
  profileLoadedFor: "",
  newMessages: 0,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<Session>) {
      state.session = action.payload;
      // A different login: forget the old profile.
      if (state.profileLoadedFor !== action.payload.user.id) {
        state.profile = null;
        state.profileLoadedFor = "";
        state.newMessages = 0;
      }
    },
    setProfile(state, action: PayloadAction<{ loginId: string; profile: Profile | null }>) {
      state.profile = action.payload.profile;
      state.profileLoadedFor = action.payload.loginId;
    },
    setNewMessages(state, action: PayloadAction<number>) {
      state.newMessages = action.payload;
    },
    clearSession() {
      return initialState;
    },
  },
});

export const { setSession, setProfile, setNewMessages, clearSession } = authSlice.actions;
export default authSlice.reducer;
