// ---------------------------------------------------------------------
// The Redux store. Each feature adds its reducer here.
// ---------------------------------------------------------------------
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import carSearchReducer from "./slices/carSearchSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    carSearch: carSearchReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
