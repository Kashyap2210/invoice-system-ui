import { useSyncExternalStore } from "react";
import {
  getRequestLoading,
  subscribeRequestLoading,
} from "../services/api";

/** True while any request made through services/api.ts is in flight. */
export function useRequestLoading(): boolean {
  return useSyncExternalStore(subscribeRequestLoading, getRequestLoading);
}
