import { useEffect, useState } from "react";
import { SECTIONS, type SectionId } from "../components/sections";

/** Which chapter is in the middle of the screen (the hero counts as the Catalogue). */
export function useActiveSection(enabled: boolean): SectionId | null {
  const [active, setActive] = useState<SectionId | null>(enabled ? "catalogue" : null);
  useEffect(() => {
    if (!enabled) { setActive(null); return; }
    setActive("catalogue");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id as SectionId)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [enabled]);
  return active;
}
