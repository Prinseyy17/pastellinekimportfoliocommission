/* =========================================================
   KLEO — Portfolio
   One data source for every category and image slot.
   To use a real image: set `src` on the asset, e.g.
     { id: "DT-01", ratio: "16/10", src: "assets/design-thinking/dt-01.jpg" }
   Every slot on the page with the same data-slot id updates.
   ========================================================= */

const EMAIL = "hello@kleoxd.com"; // TODO: KLEO's real address (also in index.html)

const CATEGORIES = [
  {
    slug: "design-thinking",
    title: "Design Thinking",
    subtitle: "UI & Brand Making",
    short: "Research-led interfaces and brand systems, from problem framing to polished screens.",
    overview: "A look at how ideas become products: user research, journey mapping, wireframes and the brand systems that tie a product together. Each piece starts with the question it answers.",
    tags: [["UI Design", "design-thinking"], ["Brand Systems", "logo-designs"], ["Research", "design-thinking"]],
    deliverables: ["User research & personas", "Wireframes & UI screens", "Brand guidelines", "Design system components"],
    assets: [
      { id: "DT-01", ratio: "16/10", title: "Flagship case study" },
      { id: "DT-02", ratio: "4/3", title: "Wireframes" },
      { id: "DT-03", ratio: "4/3", title: "Brand system" },
    ],
  },
  {
    slug: "logo-designs",
    title: "Logo Designs",
    subtitle: "Marks & Identity",
    short: "Wordmarks, symbols and identity marks, led by the Stellaviva brand.",
    overview: "Logos built to work at every size, from app icon to storefront. Stellaviva leads the set; each mark comes with its construction, colour and usage thinking.",
    tags: [["Identity", "logo-designs"], ["Typography", "poster-designs"], ["Brand Systems", "design-thinking"]],
    deliverables: ["Primary & secondary marks", "Colour and type pairing", "Usage rules", "Export-ready files"],
    assets: [
      { id: "STELLAVIVA", file: "STELLAVIVA.png", slug: "stellaviva", ratio: "1/1", title: "Stellaviva — primary mark", lead: true },
      { id: "LG-02", ratio: "1/1", title: "Logo 02" },
      { id: "LG-03", ratio: "1/1", title: "Logo 03" },
      { id: "LG-04", ratio: "1/1", title: "Logo 04" },
    ],
  },
  {
    slug: "creative-photography",
    title: "Creative Photography",
    subtitle: "Portrait, Product & Mood",
    short: "Portraits, product and mood photography with a strong sense of light and frame.",
    overview: "Photographs shot and edited with an editorial eye: deliberate light, quiet colour and compositions that leave room for type and story.",
    tags: [["Photography", "creative-photography"], ["Art Direction", "poster-designs"], ["Editing", "creative-photography"]],
    deliverables: ["Concept & shot list", "Styling and art direction", "Shoot", "Colour grading & retouch"],
    assets: [
      { id: "PH-01", ratio: "4/5", title: "Photo 01" },
      { id: "PH-02", ratio: "3/2", title: "Photo 02" },
      { id: "PH-03", ratio: "4/5", title: "Photo 03" },
      { id: "PH-04", ratio: "3/2", title: "Photo 04" },
      { id: "PH-05", ratio: "4/5", title: "Photo 05" },
      { id: "PH-06", ratio: "3/2", title: "Photo 06" },
    ],
  },
  {
    slug: "social-media-management",
    title: "Social Media Management",
    subtitle: "Content & Campaigns",
    short: "Feed planning, post design and campaign content for consistent brand presence.",
    overview: "Content calendars, post templates and campaign sets that keep a brand recognisable on every feed, planned around what the audience actually responds to.",
    tags: [["Content Planning", "social-media-management"], ["Post Design", "poster-designs"], ["Photography", "creative-photography"]],
    deliverables: ["Content calendar", "Post & story templates", "Campaign sets", "Caption and hashtag plan"],
    assets: [
      { id: "SM-01", ratio: "4/5", title: "Post 01" },
      { id: "SM-02", ratio: "4/5", title: "Post 02" },
      { id: "SM-03", ratio: "4/5", title: "Post 03" },
    ],
  },
  {
    slug: "poster-designs",
    title: "Poster Designs",
    subtitle: "Print & Event",
    short: "Event and campaign posters built on bold type and clear hierarchy.",
    overview: "Posters that read from across a room: a single strong idea, confident type and colour that holds up in print and on screen.",
    tags: [["Print", "poster-designs"], ["Typography", "logo-designs"], ["Layout", "photobooth-layout"]],
    deliverables: ["Concept sketches", "Print-ready poster (4:5)", "Social crops"],
    assets: [
      { id: "PS-01", ratio: "4/5", title: "Poster 01" },
      { id: "PS-02", ratio: "4/5", title: "Poster 02" },
    ],
  },
  {
    slug: "shirt-designing",
    title: "Shirt Designing",
    subtitle: "Apparel Graphics",
    short: "Apparel graphics and merch prepared for screen and DTF printing.",
    overview: "Shirt graphics for teams, events and small brands, drawn with print limits in mind so the design survives the press.",
    tags: [["Apparel", "shirt-designing"], ["Illustration", "poster-designs"], ["Identity", "logo-designs"]],
    deliverables: ["Front & back artwork", "Mockups", "Print-ready separations"],
    assets: [
      { id: "SH-01", ratio: "1/1", title: "Shirt 01" },
      { id: "SH-02", ratio: "1/1", title: "Shirt 02" },
    ],
  },
  {
    slug: "photobooth-layout",
    title: "Photobooth Business Layout",
    subtitle: "Event Templates",
    short: "Branded photobooth print templates for weddings, birthdays and events.",
    overview: "Print layouts for a photobooth business: themed frames and strips that carry the event's branding without crowding the photos.",
    tags: [["Event Layouts", "photobooth-layout"], ["Print", "poster-designs"], ["Photography", "creative-photography"]],
    deliverables: ["Themed frame templates", "Strip & 4R layouts", "Client customisation kit"],
    assets: [
      { id: "PB-01", ratio: "16/9", title: "Photobooth layout" },
    ],
  },
];

/* Slots that are not part of a category */
const EXTRA_SLOTS = {
  PORTRAIT: { id: "PORTRAIT", ratio: "4/5", title: "Portrait of KLEO", src: null },
};

/* ---------- Helpers ---------- */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const catBySlug = (slug) => CATEGORIES.find((c) => c.slug === slug);
const catIndex = (slug) => CATEGORIES.findIndex((c) => c.slug === slug);
const assetCount = (cat) => `${pad(cat.assets.length)} ${cat.assets.length === 1 ? "Asset" : "Assets"}`;

const SLOTS = { ...EXTRA_SLOTS };
CATEGORIES.forEach((cat) => cat.assets.forEach((a) => { SLOTS[a.id] = { ...a, cat }; }));

/* ---------- Image slots ---------- */
function fillSlot(el) {
  const a = SLOTS[el.dataset.slot];
  if (!a) return;
  const [w, h] = a.ratio.split("/").map(Number);
  el.style.setProperty("--ar", `${w} / ${h}`);
  el.style.setProperty("--arn", (w / h).toFixed(4));
  if (a.lead) el.classList.add("slot--lead");
  const label = a.file || a.id;
  if (a.src) {
    el.innerHTML = `<img src="${esc(a.src)}" alt="${esc(a.title || label)}" loading="lazy">`;
  } else {
    el.classList.add("is-empty");
    el.innerHTML = `<span class="slot__ph"><span class="slot__id">${esc(label)}</span>
      <span class="slot__meta"><span>${esc(a.cat ? a.cat.title : "About")}</span><span>${w}:${h}</span></span></span>`;
  }
}
const fillSlots = (root = document) => $$("[data-slot]", root).forEach(fillSlot);

/* ---------- Rendered lists (strip + disciplines) ---------- */
function renderLists() {
  $('[data-render="strip"]').innerHTML = CATEGORIES.map((c, i) =>
    `<a href="#work" data-filter="${c.slug}"><span class="mono">${pad(i + 1)}</span>${esc(c.title)}</a>`).join("");

  $('[data-render="disciplines"]').innerHTML = CATEGORIES.map((c, i) => `
    <li class="disc-row"><a href="#/work/${c.slug}">
      <span class="mono disc-no">${pad(i + 1)} /</span>
      <span class="disc-title">${esc(c.title)}${c.slug === "design-thinking" ? " <span class='card__sub'>UI &amp; Brand Making</span>" : ""}</span>
      <span class="disc-desc">${esc(c.short)}</span>
      <span class="mono disc-count">${assetCount(c)}</span>
      <span class="arrow" aria-hidden="true">→</span>
    </a></li>`).join("");
}

/* ---------- Work filter + layout ---------- */
function setFilter(slug) {
  $$("[data-filter]").forEach((b) => b.tagName === "BUTTON" && b.setAttribute("aria-pressed", String(b.dataset.filter === slug)));
  $$("#work-grid .card").forEach((card) => { card.hidden = slug !== "all" && card.dataset.cat !== slug; });
  $("#work-grid").classList.toggle("is-filtered", slug !== "all");
}
function setLayout(mode) {
  $$("[data-layout]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.layout === mode)));
  $("#work-grid").classList.toggle("is-list", mode === "list");
}

/* ---------- Category / case study view ---------- */
function renderDetail(cat) {
  const i = catIndex(cat.slug);
  const prev = CATEGORIES[(i - 1 + CATEGORIES.length) % CATEGORIES.length];
  const next = CATEGORIES[(i + 1) % CATEGORIES.length];
  const related = CATEGORIES.filter((c) => c !== cat).slice(0, 3);
  const n = cat.assets.length;

  const items = cat.assets.map((a, idx) => {
    const full = idx === 0 || n === 1 || (n % 2 === 0 && idx === n - 1 && n > 2);
    return `<button type="button" class="gallery__item${full ? " gallery__item--full" : ""}" data-open="${idx}" aria-label="Open ${esc(a.file || a.id)} in viewer">
      <span class="slot" data-slot="${a.id}"></span>
      <span class="gallery__cap mono"><span>${pad(idx + 1)} — ${esc(a.title)}</span><span>View ↗</span></span>
    </button>`;
  }).join("");

  $("#detail-view").innerHTML = `
  <article class="detail"><div class="container">
    <nav class="crumbs mono" aria-label="Breadcrumb">
      <a href="#top">Home</a><span class="sep">/</span>
      <a href="#work">Work</a><span class="sep">/</span>
      <span aria-current="page">${esc(cat.title)}</span>
    </nav>
    <div class="grid detail__grid">
      <aside class="rail">
        <h1 class="rail__title"><small>${pad(i + 1)} / ${esc(cat.subtitle)}</small>${esc(cat.title)}</h1>
        <ul class="tags">${cat.tags.map(([t, s]) => `<li><a class="tag" href="#/work/${s}">${esc(t)}</a></li>`).join("")}</ul>
        <p class="rail__overview">${esc(cat.overview)}</p>
        <div class="rail__block"><span class="mono rail__label">Assets</span><span class="rail__count">${assetCount(cat)}</span></div>
        <div class="rail__block"><span class="mono rail__label">Deliverables</span>
          <ul class="deliverables">${cat.deliverables.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div>
        <div class="rail__block"><span class="mono rail__label">Related</span>
          <div class="related">${related.map((c) => `<a class="link-int" href="#/work/${c.slug}">${esc(c.title)} →</a>`).join("")}</div></div>
        <div><button type="button" class="btn btn--ghost btn--sm" data-copy-link="${cat.slug}">Copy Link</button></div>
      </aside>
      <div class="gallery">${items}</div>
    </div>
    <nav class="pager" aria-label="Category navigation">
      <a href="#/work/${prev.slug}"><span class="mono">← Previous Category</span><strong>${esc(prev.title)}</strong></a>
      <a href="#/work/${next.slug}"><span class="mono">Next Category →</span><strong>${esc(next.title)}</strong></a>
    </nav>
  </div></article>`;

  fillSlots($("#detail-view"));
  document.title = `${cat.title} — KLEO`;
}

/* ---------- Lightbox ---------- */
const lb = { el: $("#lightbox"), cat: null, index: 0, returnFocus: null, fromDeepLink: false };

function renderLightbox() {
  const a = lb.cat.assets[lb.index];
  $("[data-lb-stage]").innerHTML = `<div class="slot" data-slot="${a.id}"></div>`;
  fillSlot($("[data-lb-stage] .slot"));
  $("[data-lb-title]").textContent = `${lb.cat.title} — ${a.file || a.id}`;
  $("[data-lb-counter]").textContent = `${pad(lb.index + 1)} / ${pad(lb.cat.assets.length)}`;
  const single = lb.cat.assets.length < 2;
  $("[data-lb-prev]").disabled = single;
  $("[data-lb-next]").disabled = single;
}
function openLightbox(cat, index, fromDeepLink = false) {
  lb.cat = cat; lb.index = index; lb.fromDeepLink = fromDeepLink;
  if (lb.el.hidden) lb.returnFocus = document.activeElement;
  renderLightbox();
  lb.el.hidden = false;
  document.body.classList.add("is-locked");
  $("[data-lb-close]").focus();
}
function closeLightbox() {
  if (lb.el.hidden) return;
  lb.el.hidden = true;
  document.body.classList.remove("is-locked");
  if (lb.fromDeepLink && lb.cat) history.replaceState(null, "", `#/work/${lb.cat.slug}`);
  if (lb.returnFocus && document.contains(lb.returnFocus)) lb.returnFocus.focus();
}
function stepLightbox(d) {
  const n = lb.cat.assets.length;
  lb.index = (lb.index + d + n) % n;
  renderLightbox();
}

/* ---------- Router ---------- */
let view = "home";

function route() {
  const hash = location.hash;
  const m = hash.match(/^#\/work\/([\w-]+)(?:\/([\w-]+))?\/?$/);
  const cat = m && catBySlug(m[1]);

  if (cat) {
    const changed = view !== cat.slug;
    $("#home-view").hidden = true;
    $("#detail-view").hidden = false;
    if (changed) { renderDetail(cat); window.scrollTo({ top: 0, behavior: "auto" }); }
    view = cat.slug;

    const idx = m[2] ? cat.assets.findIndex((a) => a.slug === m[2]) : -1;
    if (idx > -1) {
      $$(".gallery__item").forEach((b, i) => b.classList.toggle("is-target", i === idx));
      openLightbox(cat, idx, true);
    } else {
      closeLightbox();
    }
    return;
  }

  // Home view (section anchors like #work, #about, #top)
  closeLightbox();
  const wasDetail = view !== "home";
  $("#detail-view").hidden = true;
  $("#home-view").hidden = false;
  view = "home";
  document.title = "KLEO — Designer & Photographer";

  const id = hash.slice(1);
  const target = id && !id.startsWith("/") ? document.getElementById(id) : null;
  if (target) {
    if (wasDetail) requestAnimationFrame(() => target.scrollIntoView({ behavior: "auto" }));
  } else if (wasDetail) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

/* ---------- Utilities: copy + toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-on"), 2000);
}
async function copyText(text, msg) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
  }
  toast(msg);
}

/* ---------- Mobile menu ---------- */
const menuBtn = $(".menu-toggle");
const menu = $("#menu-overlay");
function setMenu(open) {
  menu.hidden = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.querySelector(".mono").textContent = open ? "Close" : "Menu";
  menuBtn.querySelector(".menu-toggle__icon").textContent = open ? "✕" : "≡";
  document.body.classList.toggle("is-locked", open);
}

/* ---------- Contact form (opens the visitor's email app) ---------- */
function handleForm(e) {
  e.preventDefault();
  const form = e.currentTarget;
  let ok = true;
  $$(".field", form).forEach((f) => {
    const input = $("input, textarea", f);
    const valid = input.checkValidity() && input.value.trim() !== "";
    f.classList.toggle("is-invalid", !valid);
    if (!valid && ok) { input.focus(); ok = false; }
  });
  const status = $(".form-status", form);
  if (!ok) { status.textContent = "Please fill in all three fields."; return; }
  const { name, email, message } = Object.fromEntries(new FormData(form));
  const subject = encodeURIComponent(`Project inquiry from ${name}`);
  const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
  status.textContent = "Opening your email app…";
  window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
}

/* ---------- Events ---------- */
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-filter], [data-layout], [data-open], [data-copy-link], [data-copy-email], [data-lb-close], [data-lb-prev], [data-lb-next]");
  if (t) {
    if (t.dataset.filter) setFilter(t.dataset.filter);          // strip links keep their #work jump
    else if (t.dataset.layout) setLayout(t.dataset.layout);
    else if (t.dataset.open) openLightbox(catBySlug(view), Number(t.dataset.open));
    else if (t.dataset.copyLink) copyText(`${location.href.split("#")[0]}#/work/${t.dataset.copyLink}`, "Link copied");
    else if (t.hasAttribute("data-copy-email")) copyText(EMAIL, "Email copied");
    else if (t.hasAttribute("data-lb-close")) closeLightbox();
    else if (t.hasAttribute("data-lb-prev")) stepLightbox(-1);
    else if (t.hasAttribute("data-lb-next")) stepLightbox(1);
  }
  if (e.target.closest("#menu-overlay a")) setMenu(false);
});

menuBtn.addEventListener("click", () => setMenu(menu.hidden));

document.addEventListener("keydown", (e) => {
  if (!lb.el.hidden) {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  } else if (e.key === "Escape" && !menu.hidden) {
    setMenu(false); menuBtn.focus();
  }
});

window.matchMedia("(min-width: 861px)").addEventListener("change", (mq) => { if (mq.matches) setMenu(false); });
$("#contact-form").addEventListener("submit", handleForm);
window.addEventListener("hashchange", route);

/* ---------- Init ---------- */
renderLists();
fillSlots();
route();
