// ---------------------------------------------------------------------
// Hooks that give a page the branches or the rental terms, loading them
// the first time any page asks.
// ---------------------------------------------------------------------
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loadBranches, loadRentalTerms } from "@/store/slices/catalogSlice";

export function useBranches() {
  const dispatch = useAppDispatch();
  const branches = useAppSelector((state) => state.catalog.branches);
  const status = useAppSelector((state) => state.catalog.branchesStatus);

  useEffect(() => {
    void dispatch(loadBranches());
  }, [dispatch]);

  return { branches, status, retry: () => void dispatch(loadBranches()) };
}

export function useRentalTerms() {
  const dispatch = useAppDispatch();
  const terms = useAppSelector((state) => state.catalog.terms);
  const status = useAppSelector((state) => state.catalog.termsStatus);

  useEffect(() => {
    void dispatch(loadRentalTerms({ force: false }));
  }, [dispatch]);

  return { terms, status, reload: () => void dispatch(loadRentalTerms({ force: true })) };
}
