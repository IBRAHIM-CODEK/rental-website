// ---------------------------------------------------------------------
// Things many pages need and that rarely change: the branches and the
// rental terms. Each is loaded once per visit, by the first page that
// needs it.
// ---------------------------------------------------------------------
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchBranches, fetchRentalTerms } from "@/services/catalogService";
import type { Branch, RentalTerms } from "@/types/site";

type LoadStatus = "idle" | "loading" | "succeeded" | "failed";

interface CatalogState {
  branches: Branch[];
  branchesStatus: LoadStatus;
  terms: RentalTerms | null;
  termsStatus: LoadStatus;
}

const initialState: CatalogState = {
  branches: [],
  branchesStatus: "idle",
  terms: null,
  termsStatus: "idle",
};

// "condition" skips the call when the branches are already loaded or loading.
export const loadBranches = createAsyncThunk("catalog/loadBranches", () => fetchBranches(), {
  condition: (_arg, { getState }) => {
    const state = getState() as { catalog: CatalogState };
    return state.catalog.branchesStatus === "idle" || state.catalog.branchesStatus === "failed";
  },
});

// force: true loads them again (e.g. after the agreement changed).
export const loadRentalTerms = createAsyncThunk(
  "catalog/loadRentalTerms",
  (_options: { force: boolean }) => fetchRentalTerms(),
  {
    condition: (options, { getState }) => {
      const state = getState() as { catalog: CatalogState };
      if (options.force) {
        return true;
      }
      return state.catalog.termsStatus === "idle" || state.catalog.termsStatus === "failed";
    },
  },
);

const catalogSlice = createSlice({
  name: "catalog",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(loadBranches.pending, (state) => {
      state.branchesStatus = "loading";
    });
    builder.addCase(loadBranches.fulfilled, (state, action) => {
      state.branchesStatus = "succeeded";
      state.branches = action.payload;
    });
    builder.addCase(loadBranches.rejected, (state) => {
      state.branchesStatus = "failed";
    });
    builder.addCase(loadRentalTerms.pending, (state) => {
      state.termsStatus = "loading";
    });
    builder.addCase(loadRentalTerms.fulfilled, (state, action) => {
      state.termsStatus = "succeeded";
      state.terms = action.payload;
    });
    builder.addCase(loadRentalTerms.rejected, (state) => {
      state.termsStatus = "failed";
    });
  },
});

export default catalogSlice.reducer;
