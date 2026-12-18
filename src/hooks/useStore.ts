"use client";

import { useSyncExternalStore } from "react";
import type { Store } from "@/lib/store";

/**
 * Read a local store from a component.
 *
 * During prerendering and the first hydration pass `ready` is false and
 * `value` is the store's server fallback, so server and client markup match
 * (no hydration errors). Right after hydration React re-renders with the
 * real browser data.
 */
export function useStore<T>(store: Store<T>, serverValue: T): { value: T; ready: boolean } {
  const value = useSyncExternalStore(store.subscribe, store.get, () => serverValue);
  const ready = useSyncExternalStore(subscribeNoop, () => true, () => false);
  return { value, ready };
}

const subscribeNoop = () => () => {};
