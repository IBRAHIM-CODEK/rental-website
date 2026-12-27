// ---------------------------------------------------------------------
// Typed versions of useDispatch / useSelector. Use these in components
// instead of the plain react-redux hooks.
// ---------------------------------------------------------------------
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
