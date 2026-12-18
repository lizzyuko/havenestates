/**
 * Typed stores on top of Web Storage, shaped for React's
 * `useSyncExternalStore`: `get` returns a cached, referentially stable
 * snapshot until the underlying JSON actually changes.
 */
import {
  readString,
  removeValue,
  subscribe as subscribeKey,
  writeValue,
  type Area,
  type StorageKey,
} from "./storage";

export interface Store<T> {
  get(): T;
  set(next: T | ((prev: T) => T)): boolean;
  clear(): void;
  subscribe(callback: () => void): () => void;
}

interface StoreOptions<T> {
  key: StorageKey;
  /** Turn parsed JSON into a valid `T`, or `undefined` if it is unusable. */
  parse: (value: unknown) => T | undefined;
  fallback: T;
  area?: Area;
  /**
   * Called when the key has never been written. Return a value to persist
   * it (used to seed demo data once, without overwriting later changes).
   */
  seed?: () => T;
}

export function createStore<T>({ key, parse, fallback, area = "local", seed }: StoreOptions<T>): Store<T> {
  let lastRaw: string | null | undefined;
  let lastValue: T = fallback;

  const get = (): T => {
    let raw = readString(key, area);

    if (raw === null && seed && typeof window !== "undefined") {
      writeValue(key, seed(), area, true);
      raw = readString(key, area);
    }

    if (raw === lastRaw) return lastValue;
    lastRaw = raw;

    if (raw === null) {
      lastValue = fallback;
      return lastValue;
    }
    let parsed: T | undefined;
    try {
      parsed = parse(JSON.parse(raw) as unknown);
    } catch {
      parsed = undefined;
    }

    if (parsed === undefined) {
      // Corrupted data: restore seed data where there is some, otherwise
      // fall back to an empty value. The UI never crashes on bad storage.
      console.warn(`[Haven] Stored "${key}" was unreadable and has been reset.`);
      lastValue = seed ? seed() : fallback;
      if (seed) writeValue(key, lastValue, area, true);
      lastRaw = readString(key, area);
      return lastValue;
    }
    lastValue = parsed;
    return lastValue;
  };

  return {
    get,
    set(next) {
      const value = typeof next === "function" ? (next as (prev: T) => T)(get()) : next;
      return writeValue(key, value, area);
    },
    clear() {
      removeValue(key, area);
    },
    subscribe(callback) {
      return subscribeKey(key, callback);
    },
  };
}
