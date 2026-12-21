import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getCategory, type FilterId } from "./data/portfolio";
import { useHashRoute } from "./hooks/useHashRoute";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Catalogue } from "./components/Disciplines";
import { PlateWall } from "./components/Work";
import { CaseStudy } from "./components/CaseStudy";
import { Lightbox } from "./components/Lightbox";
import { Biography, Inquiry, Footer } from "./components/Closing";
import { Atmosphere } from "./components/Atmosphere";
import { Intro, shouldPlayIntro } from "./components/Intro";
import { Gallery } from "./components/Gallery";
import { CursorHint } from "./components/CursorHint";
import { Sidebar } from "./components/Sidebar";
import { Backdrop } from "./components/Backdrop";

/** Old section addresses still land in the right place. */
const ANCHOR_ALIAS: Record<string, string> = { work: "plates", disciplines: "catalogue", about: "biography", contact: "inquiry" };

interface LightboxState { slug: string; index: number; deep: boolean }

export default function App() {
  const route = useHashRoute();
  const [filter, setFilter] = useState<FilterId>("all");
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const lastView = useRef<string | null>(null);
  const [intro, setIntro] = useState(shouldPlayIntro);

  const category = route.name === "detail" ? getCategory(route.slug)! : null;

  // Deep links such as #/work/logo-designs/stellaviva open the Lightbox on that slot
  useEffect(() => {
    if (route.name === "detail" && route.asset) {
      const index = category!.assets.findIndex((a) => a.slug === route.asset);
      setLightbox(index > -1 ? { slug: route.slug, index, deep: true } : null);
    } else {
      setLightbox(null);
    }
  }, [route, category]);

  // Scroll handling when the view changes
  useLayoutEffect(() => {
    const view = route.name === "detail" ? route.slug : route.name;
    const changed = lastView.current !== view;
    const first = lastView.current === null;
    lastView.current = view;
    if (route.name === "detail") {
      if (changed) window.scrollTo({ top: 0, behavior: "instant" });
      document.title = `${category!.title} — KLEO`;
      return;
    }
    if (route.name === "gallery") {
      if (changed) window.scrollTo({ top: 0, behavior: "instant" });
      document.title = "Gallery — KLEO";
      return;
    }
    document.title = "KLEO — Designer & Photographer";
    // Old addresses (#work, #contact …) have no element of their own, so the browser can't jump to them.
    const aliased = route.anchor ? route.anchor in ANCHOR_ALIAS : false;
    if (!changed && !first && !aliased) return;
    const id = route.anchor ? ANCHOR_ALIAS[route.anchor] ?? route.anchor : null;
    const target = id && id !== "top" ? document.getElementById(id) : null;
    if (target) target.scrollIntoView({ behavior: "instant" });
    else if (!first) window.scrollTo({ top: 0, behavior: "instant" });
  }, [route, category]);

  // The Lightbox opens over a case study, or over the plate wall on the home page.
  const lightboxCategory = !lightbox ? null
    : category ? (lightbox.slug === category.slug ? category : null)
    : route.name === "home" ? getCategory(lightbox.slug) ?? null : null;

  const closeLightbox = () => {
    if (lightbox?.deep) history.replaceState(null, "", `#/work/${lightbox.slug}`);
    setLightbox(null);
  };

  return (
    <>
      <span id="top" />
      <Backdrop />
      <Atmosphere />
      <CursorHint />
      {intro && <Intro onDone={() => setIntro(false)} />}
      <a className="skip-link" href="#main">Skip to content</a>
      <Header onHome={route.name === "home"} />

      <main id="main">
        <div className="monograph" hidden={route.name !== "home"}>
          <Sidebar active={route.name === "home"} />
          <div className="monograph__body">
            <Hero onFilter={setFilter} />
            <Catalogue />
            <PlateWall
              filter={filter}
              onFilter={setFilter}
              onOpen={(slug, index) => setLightbox({ slug, index, deep: false })}
            />
            <Biography />
            <Inquiry />
          </div>
        </div>
        {route.name === "gallery" && <Gallery />}
        {category && (
          <CaseStudy
            key={category.slug}
            category={category}
            onOpen={(index) => setLightbox({ slug: category.slug, index, deep: false })}
          />
        )}
      </main>

      {route.name !== "gallery" && <Footer />}

      {lightbox && lightboxCategory && (
        <Lightbox
          category={lightboxCategory}
          index={lightbox.index}
          onIndex={(index) => setLightbox((l) => (l ? { ...l, index } : l))}
          onClose={closeLightbox}
        />
      )}
    </>
  );
}
