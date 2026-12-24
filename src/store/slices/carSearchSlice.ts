// ---------------------------------------------------------------------
// The car search: the filters the visitor picked and the cars found.
// Kept in Redux so going to a car and back keeps the search.
// ---------------------------------------------------------------------
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { fetchCars } from "@/services/catalogService";
import type { CarSearch } from "@/services/catalogService";
import type { CarSummary } from "@/types/site";

type LoadStatus = "idle" | "loading" | "succeeded" | "failed";

interface CarSearchState {
  filters: CarSearch;
  cars: CarSummary[];
  loadStatus: LoadStatus;
  errorMessage: string;
  // Id of the newest request, so an older, slower answer can't overwrite it.
  latestRequestId: string;
}

export const EMPTY_CAR_SEARCH: CarSearch = {
  branchId: "",
  category: "",
  transmission: "",
  minSeats: null,
  maxDailyRate: null,
  pickupAt: "",
  returnAt: "",
  text: "",
};

const initialState: CarSearchState = {
  filters: EMPTY_CAR_SEARCH,
  cars: [],
  loadStatus: "idle",
  errorMessage: "",
  latestRequestId: "",
};

export const searchCars = createAsyncThunk("carSearch/search", async (filters: CarSearch) => {
  return fetchCars(filters);
});

const carSearchSlice = createSlice({
  name: "carSearch",
  initialState,
  reducers: {
    // Changes some of the filters and keeps the rest.
    changeCarSearch(state, action: PayloadAction<Partial<CarSearch>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCarSearch(state) {
      state.filters = EMPTY_CAR_SEARCH;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(searchCars.pending, (state, action) => {
      state.loadStatus = "loading";
      state.errorMessage = "";
      state.latestRequestId = action.meta.requestId;
    });
    builder.addCase(searchCars.fulfilled, (state, action) => {
      if (action.meta.requestId !== state.latestRequestId) {
        return;
      }
      state.loadStatus = "succeeded";
      state.cars = action.payload;
    });
    builder.addCase(searchCars.rejected, (state, action) => {
      if (action.meta.requestId !== state.latestRequestId) {
        return;
      }
      state.loadStatus = "failed";
      state.errorMessage = action.error.message || "Could not load the cars.";
    });
  },
});

export const { changeCarSearch, clearCarSearch } = carSearchSlice.actions;
export default carSearchSlice.reducer;
