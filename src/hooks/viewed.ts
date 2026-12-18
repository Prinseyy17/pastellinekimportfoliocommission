import { useSyncExternalStore } from "react";

/* Remembers which pieces a visitor has opened or stood in front of, across visits,
   so progress ("12 of 21 seen") and "seen" marks can invite them to finish the set. */

const KEY = "kleo-viewed";
const EVENT = "kleo-viewed";
let cache: ReadonlySet<string> | null = null;

function read(): ReadonlySet<string> {
  if (cache) return cache;
  try { cache = new Set(JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]); }
  catch { cache = new Set(); }
  return cache;
}

export function markViewed(code: string) {
  const now = read();
  if (now.has(code)) return;
  cache = new Set([...now, code]);
  try { localStorage.setItem(KEY, JSON.stringify([...cache])); } catch { /* private mode: keep it in memory */ }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; cb(); } };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", onStorage); };
}

export function useViewed(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, read, read);
}
