import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getCategory, type FilterId } from "./data/portfolio";
import { useHashRoute } from "./hooks/useHashRoute";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Disciplines } from "./components/Disciplines";
import { Work } from "./components/Work";
import { CaseStudy } from "./components/CaseStudy";
import { Lightbox } from "./components/Lightbox";
import { About, Contact, Footer } from "./components/Closing";
import { Atmosphere } from "./components/Atmosphere";
import { Intro, shouldPlayIntro } from "./components/Intro";
import { Gallery } from "./components/Gallery";
import { CursorHint } from "./components/CursorHint";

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
    if (!changed && !first) return;
    const target = route.anchor && route.anchor !== "top" ? document.getElementById(route.anchor) : null;
    if (target) target.scrollIntoView({ behavior: "instant" });
    else if (!first) window.scrollTo({ top: 0, behavior: "instant" });
  }, [route, category]);

  const closeLightbox = () => {
    if (lightbox?.deep) history.replaceState(null, "", `#/work/${lightbox.slug}`);
    setLightbox(null);
  };

  return (
    <>
      <span id="top" />
      <Atmosphere />
      <CursorHint />
      {intro && <Intro onDone={() => setIntro(false)} />}
      <a className="skip-link" href="#main">Skip to content</a>
      <Header onHome={route.name === "home"} />

      <main id="main">
        <div hidden={route.name !== "home"}>
          <Hero onFilter={setFilter} />
          <Disciplines />
          <Work filter={filter} onFilter={setFilter} />
          <About />
          <Contact />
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

      {lightbox && category && lightbox.slug === category.slug && (
        <Lightbox
          category={category}
          index={lightbox.index}
          onIndex={(index) => setLightbox((l) => (l ? { ...l, index } : l))}
          onClose={closeLightbox}
        />
      )}
    </>
  );
}
