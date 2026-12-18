import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { getCategory } from "../data/portfolio";

export type Route =
  | { name: "home"; anchor: string | null }
  | { name: "detail"; slug: string; asset: string | null }
  | { name: "gallery" };

export function parseHash(hash: string): Route {
  if (/^#\/gallery\/?$/.test(hash)) return { name: "gallery" };
  const m = hash.match(/^#\/work\/([\w-]+)(?:\/([\w-]+))?\/?$/);
  if (m && getCategory(m[1])) return { name: "detail", slug: m[1], asset: m[2] ?? null };
  const anchor = hash.replace(/^#/, "");
  return { name: "home", anchor: anchor && !anchor.startsWith("/") ? anchor : null };
}

const viewKey = (r: Route) => (r.name === "detail" ? r.slug : r.name);

interface VT { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> }
type DocWithVT = Document & { startViewTransition?: (cb: () => void) => VT };

/** Hash router. Switching views uses the View Transitions API (when available and
 *  motion is allowed) so elements sharing a view-transition-name morph between views. */
export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const current = useRef(route);

  useEffect(() => {
    const onChange = () => {
      const next = parseHash(window.location.hash);
      const changesView = viewKey(next) !== viewKey(current.current);
      current.current = next;
      const doc = document as DocWithVT;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (changesView && doc.startViewTransition && !reduced) {
        const vt = doc.startViewTransition(() => flushSync(() => setRoute(next)));
        // A quick second click skips the running transition; that is expected, not an error.
        const quiet = () => {};
        vt.ready.catch(quiet); vt.finished.catch(quiet); vt.updateCallbackDone.catch(quiet);
      } else {
        setRoute(next);
      }
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}
