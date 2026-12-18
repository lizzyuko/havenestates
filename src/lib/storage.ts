/**
 * Low-level, SSR-safe wrapper around Web Storage.
 *
 * - Never throws: private mode, full quotas and corrupted JSON are handled.
 * - Every write notifies subscribers in the same tab (custom event) and the
 *   browser notifies other tabs (native `storage` event), so all open views
 *   stay in sync with one source of truth.
 */

const PREFIX = "haven:v1:";
const CHANGE_EVENT = "haven:storage-change";

export const STORAGE_KEYS = {
  properties: "properties",
  favourites: "favourites",
  enquiries: "enquiries",
  inspections: "inspections",
  activity: "activity",
  seeded: "seeded",
  /** Admin demo session lives in sessionStorage: it ends when the tab closes. */
  adminSession: "admin-session",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
export type Area = "local" | "session";

export const isBrowser = (): boolean => typeof window !== "undefined";

function getArea(area: Area): Storage | null {
  if (!isBrowser()) return null;
  try {
    return area === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    // Access can throw when storage is disabled by browser settings.
    return null;
  }
}

/** The stored JSON string, or `null` when missing or unavailable. */
export function readString(key: StorageKey, area: Area = "local"): string | null {
  const store = getArea(area);
  if (!store) return null;
  try {
    return store.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

/** Read and parse a value. Returns `undefined` when the key is missing. */
export function readRaw(key: StorageKey, area: Area = "local"): unknown {
  const store = getArea(area);
  if (!store) return undefined;
  const raw = readString(key, area);
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    console.warn(`[Haven] Ignoring corrupted storage value for "${key}".`);
    return null;
  }
}

/**
 * Read a value and check it with a type guard. Invalid or missing data
 * resolves to `fallback`, so callers always get a well-typed value.
 */
export function readValue<T>(
  key: StorageKey,
  guard: (value: unknown) => value is T,
  fallback: T,
  area: Area = "local",
): T {
  const value = readRaw(key, area);
  return guard(value) ? value : fallback;
}

/**
 * Persist a value. `silent` skips change notifications; it is used when
 * seeding inside a snapshot read, where notifying would re-enter React.
 */
export function writeValue(
  key: StorageKey,
  value: unknown,
  area: Area = "local",
  silent = false,
): boolean {
  const store = getArea(area);
  if (!store) return false;
  try {
    store.setItem(PREFIX + key, JSON.stringify(value));
    if (!silent) notify(key);
    return true;
  } catch (error) {
    console.error(`[Haven] Could not save "${key}".`, error);
    return false;
  }
}

export function removeValue(key: StorageKey, area: Area = "local"): void {
  const store = getArea(area);
  if (!store) return;
  try {
    store.removeItem(PREFIX + key);
  } finally {
    notify(key);
  }
}

function notify(key: StorageKey): void {
  window.dispatchEvent(new CustomEvent<StorageKey>(CHANGE_EVENT, { detail: key }));
}

/** Subscribe to changes of one key, in this tab and in others. */
export function subscribe(key: StorageKey, callback: () => void): () => void {
  if (!isBrowser()) return () => {};
  const onLocal = (event: Event) => {
    if ((event as CustomEvent<StorageKey>).detail === key) callback();
  };
  const onOtherTab = (event: StorageEvent) => {
    if (event.key === null || event.key === PREFIX + key) callback();
  };
  window.addEventListener(CHANGE_EVENT, onLocal);
  window.addEventListener("storage", onOtherTab);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onLocal);
    window.removeEventListener("storage", onOtherTab);
  };
}
