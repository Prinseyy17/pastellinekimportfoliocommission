/* =========================================================
   Portfolio data — the single source for every category,
   image slot, brief and link on the site.

   Images live in src/assets/work/<category-slug>/<exact file name>.
   A slot shows its picture when that file exists; otherwise it shows a
   labelled placeholder with the slot code and file name. To swap a picture,
   replace the file (same name) or change `file` here. Keep `w` / `h` equal
   to the picture's pixel size so the frame keeps its exact shape.
   ========================================================= */

export type FilterId = "all" | "brand-ui" | "logos-print" | "social" | "photography";
export type Fit = "cover" | "contain";

export interface Asset {
  code: string;
  file: string;
  w: number;
  h: number;
  title: string;
  slug: string;
  folder: string;
  fit: Fit;
  /** KLEO's own description of the piece, shown under the image. */
  caption?: string;
}

export interface Category {
  slug: string;
  no: string;
  title: string;
  subtitle: string;
  line: string;
  group: Exclude<FilterId, "all">;
  keywords: string[];
  brief: { goal: string; role: string; deliverables: string[] };
  tags: { label: string; to: string }[];
  assets: Asset[];
}

export const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All (7)" },
  { id: "brand-ui", label: "Brand & UI" },
  { id: "logos-print", label: "Logos & Print" },
  { id: "social", label: "Social" },
  { id: "photography", label: "Photography" },
];

const asset = (folder: string, fit: Fit) =>
  (code: string, file: string, w: number, h: number, title: string, caption?: string, slug = code.toLowerCase()): Asset =>
    ({ code, file, w, h, title, slug, folder, fit, caption });

const dt = asset("design-thinking", "cover");
const lg = asset("logo-designs", "contain");
const ph = asset("creative-photography", "cover");
const sm = asset("social-media-management", "cover");
const ps = asset("poster-designs", "cover");
const sh = asset("shirt-designing", "contain");
const pb = asset("photobooth-layout", "cover");

export const CATEGORIES: Category[] = [
  {
    slug: "design-thinking",
    no: "01",
    title: "Design Thinking",
    subtitle: "UI & Brand Making",
    line: "Stellaviva — a student job platform taken from research to brand and UI.",
    group: "brand-ui",
    keywords: ["ui", "ux", "app", "brand", "stellaviva", "case study", "process", "mati", "job platform"],
    brief: {
      goal: "Give MATI students one calm place to find part-time work and internships, with a dashboard and search that fit around their schedule and wellbeing.",
      role: "Project lead — research, logo, Figma app screens, design deck and slides",
      deliverables: ["Brand identity — “The Art of Becoming”", "Home dashboard & job browse UI", "Team and pitch deck"],
    },
    tags: [
      { label: "UI Design", to: "design-thinking" },
      { label: "Brand System", to: "logo-designs" },
      { label: "Pitch Deck", to: "poster-designs" },
    ],
    assets: [
      dt("DT-01", "Screenshot (60).png", 1920, 1080, "Stellaviva — first slide",
        "The first slide of my Design Thinking project, STELLAVIVA, a job platform exclusively for students."),
      dt("DT-02", "Screenshot (57).png", 1920, 1080, "Figma prototype preview",
        "A preview of the app’s Figma prototype."),
      dt("DT-03", "Screenshot (58).png", 1920, 1080, "Meet the team",
        "Another design I’m proud of: meet the team, as character cards."),
    ],
  },
  {
    slug: "logo-designs",
    no: "02",
    title: "Logo Designs",
    subtitle: "Marks & Identity",
    line: "Wordmarks and symbols, led by the Stellaviva star-and-V mark.",
    group: "logos-print",
    keywords: ["logo", "mark", "identity", "stellaviva", "wordmark", "brand"],
    brief: {
      goal: "Marks that stay clear from app icon to banner — each built from one simple idea, like Stellaviva’s guiding star.",
      role: "Logo & identity designer",
      deliverables: ["Primary marks", "Colour & type pairing", "Mockups on brand backgrounds"],
    },
    tags: [
      { label: "Identity", to: "logo-designs" },
      { label: "Brand System", to: "design-thinking" },
      { label: "Print", to: "poster-designs" },
    ],
    assets: [
      lg("STELLAVIVA", "STELLAVIVA.png", 1920, 1080, "Stellaviva logo",
        "The Stellaviva logo, rendered by me to match the app’s theme.", "stellaviva"),
      lg("LG-02", "Screenshot 2026-12-17 164811.png", 1137, 637, "Stellaviva — final logo",
        "The Stellaviva logo, rendered by me to match the app’s theme."),
      lg("LG-03", "458688795_122115753674447048_7186029934264508626_n.jpg", 960, 960, "Class logo",
        "Our class logo, also rendered by me."),
      lg("LG-04", "Screenshot 2026-12-17 170527.png", 1152, 793, "TUW logo",
        "A logo I made for our other design project, a makeup printer. TUW stands for Tanging Unica Wangis, Tagalog for roughly “one-of-a-kind likeness.”"),
    ],
  },
  {
    slug: "creative-photography",
    no: "03",
    title: "Creative Photography",
    subtitle: "Light, Frame & Mood",
    line: "Wide, cinematic frames shot and graded with an editorial eye.",
    group: "photography",
    keywords: ["photo", "photography", "camera", "portrait", "image", "shoot"],
    brief: {
      goal: "Photographs with deliberate light and room to breathe — frames that can carry a story or a headline.",
      role: "Photographer & editor",
      deliverables: ["Shoot & direction", "Colour grading", "Final selects"],
    },
    tags: [
      { label: "Photography", to: "creative-photography" },
      { label: "Social Content", to: "social-media-management" },
      { label: "Event", to: "photobooth-layout" },
    ],
    assets: [
      ph("PH-01", "494356483_1740061403387102_8890785087431161433_n.jpg", 2048, 1150, "Faith", "This is Faith. The photo captures her personality: a clown with a bit of chaos."),
      ph("PH-02", "494356254_560929657043106_8023807324012327340_n.jpg", 2048, 1150, "Faith, in motion", "This is Faith. The photo captures her personality: a clown with a bit of chaos."),
      ph("PH-03", "921266987_2063094787663508_5209009948637006403_n.jpg", 2400, 1348, "Matthew & Yuan",
        "A candid of two friends, Matthew and Yuan."),
      ph("PH-04", "932183519_1366656565442116_2654846469448667191_n.png", 1368, 768, "Yuan",
        "Yuan wanted to be a model, so he became my subject. This one captures his vibe."),
      ph("PH-05", "933088046_1486248153607277_3103479524006156035_n.png", 1672, 941, "Yuan on the staircase",
        "Yuan again, on the staircase, listening to music."),
      ph("PH-06", "IMG_6034.JPG", 2400, 1600, "Mushrif Park",
        "The quiet vibe of the trees in Mushrif Park: the way they align, close but not close enough."),
    ],
  },
  {
    slug: "social-media-management",
    no: "04",
    title: "Social Media Management",
    subtitle: "Feeds & Campaigns",
    line: "Post design and content planning that keeps a brand recognisable in the feed.",
    group: "social",
    keywords: ["social", "instagram", "facebook", "post", "feed", "content", "campaign"],
    brief: {
      goal: "Posts that stop the scroll and still look like the same brand from one week to the next.",
      role: "Content designer & page manager",
      deliverables: ["Feed post designs", "Campaign sets", "Content planning"],
    },
    tags: [
      { label: "Content", to: "social-media-management" },
      { label: "Photography", to: "creative-photography" },
      { label: "Poster", to: "poster-designs" },
    ],
    assets: [
      sm("SM-01", "b5659221-6d23-4aaa-930e-218157552187.png", 684, 886, "Social post 01", "A preview of my social media management."),
      sm("SM-02", "957151997_2252274685388443_7947671314924881462_n.png", 607, 841, "Social post 02", "A preview of my social media management."),
      sm("SM-03", "471949914_122134464920447048_7440469158539972574_n.jpg", 940, 788, "Social post 03", "A preview of my social media management."),
    ],
  },
  {
    slug: "poster-designs",
    no: "05",
    title: "Poster Designs",
    subtitle: "Print & Campaign",
    line: "Campaign posters built on one bold line, like TUW’s “The future of makeup is you.”",
    group: "logos-print",
    keywords: ["poster", "print", "campaign", "tuw", "cosmetics", "makeup", "typography"],
    brief: {
      goal: "One headline, one face, one brand — posters that read in a second from across a room.",
      role: "Art direction & layout",
      deliverables: ["Campaign posters", "Type lock-ups", "Print & social crops"],
    },
    tags: [
      { label: "Print", to: "poster-designs" },
      { label: "Typography", to: "logo-designs" },
      { label: "Campaign", to: "social-media-management" },
    ],
    assets: [
      ps("PS-01", "Screenshot 2026-12-17 170114.png", 684, 1044, "TUW poster",
        "A poster I designed for TUW."),
      ps("PS-02", "Screenshot 2026-12-17 170247.png", 754, 1078, "18th birthday invite",
        "The invite I made for my 18th birthday."),
    ],
  },
  {
    slug: "shirt-designing",
    no: "06",
    title: "Shirt Designing",
    subtitle: "Apparel Graphics",
    line: "Class and team shirts — artwork and front/back placement, print-ready.",
    group: "logos-print",
    keywords: ["shirt", "tee", "apparel", "merch", "kleo", "seniors", "rockefeller", "print"],
    brief: {
      goal: "Shirts a whole class wants to wear — bold enough to read from the back of a hall, simple enough to print well.",
      role: "Apparel graphic designer",
      deliverables: ["Front & back artwork", "Shirt mockups", "Print files"],
    },
    tags: [
      { label: "Apparel", to: "shirt-designing" },
      { label: "Lettering", to: "logo-designs" },
      { label: "Print", to: "poster-designs" },
    ],
    assets: [
      sh("SH-01", "Screenshot (59).png", 1920, 1080, "Batch shirt",
        "Our batch shirt for our last day of high school, designed by me."),
      sh("SH-02", "Screenshot 2026-12-17 171316.png", 1918, 1078, "Sweater-to-bag",
        "Another design project: a sweater that transforms into a bag."),
    ],
  },
  {
    slug: "photobooth-layout",
    no: "07",
    title: "Photobooth Business Layout",
    subtitle: "Event Templates",
    line: "Rockify Mini Photobooth — themed strips and branding. Snap, rock, repeat!",
    group: "logos-print",
    keywords: ["photobooth", "rockify", "event", "layout", "strip", "template", "business"],
    brief: {
      goal: "Brand a student photobooth business and give every event its own strip design without hiding the photos.",
      role: "Layout & brand design (group project)",
      deliverables: ["Rockify brand & logo", "Themed photo strips", "Business pitch layout"],
    },
    tags: [
      { label: "Event Layouts", to: "photobooth-layout" },
      { label: "Photography", to: "creative-photography" },
      { label: "Logo", to: "logo-designs" },
    ],
    assets: [
      pb("PB-01", "958280092_1752401566314547_9056198827353488258_n.png", 1024, 768, "Rockify Mini Photobooth",
        "A preview of the photobooth business I managed."),
    ],
  },
];

export const PORTRAIT: Asset = {
  code: "PORTRAIT", file: "portrait.jpg", w: 4, h: 5, title: "Portrait of KLEO",
  slug: "portrait", folder: "about", fit: "cover",
};

/* Contact details — TODO: social profile links */
export const EMAIL = "pastellinekim@gmail.com";
export const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "Behance", href: "https://www.behance.net/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/" },
  { label: "Facebook", href: "https://www.facebook.com/" },
];
export const RESUME_URL = "resume.pdf"; // TODO: put the file in /public or change this link

/* ---------- Image lookup (built at compile time, so missing files never 404) ---------- */
const files = import.meta.glob("../assets/work/**/*.{png,PNG,jpg,JPG,jpeg,JPEG,webp,WEBP,avif}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const byPath = new Map<string, string>();
for (const [key, url] of Object.entries(files)) {
  byPath.set(key.replace("../assets/work/", "").toLowerCase(), url);
}

export function assetUrl(a: Asset): string | null {
  return byPath.get(`${a.folder}/${a.file}`.toLowerCase()) ?? null;
}

/* ---------- Helpers ---------- */
export const pad = (n: number) => String(n).padStart(2, "0");
export const countLabel = (n: number) => `${pad(n)} ${n === 1 ? "Asset" : "Assets"}`;
export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const categoryIndex = (slug: string) => CATEGORIES.findIndex((c) => c.slug === slug);
export const TOTAL_ASSETS = CATEGORIES.reduce((n, c) => n + c.assets.length, 0);

/** Search by category name, keyword, slot code or file name. `hits` lists slots matched directly. */
export function searchCategory(cat: Category, query: string): { match: boolean; hits: Asset[] } {
  const q = query.trim().toLowerCase();
  if (!q) return { match: true, hits: [] };
  const hits = cat.assets.filter((a) =>
    [a.code, a.file, a.title, a.caption ?? ""].some((s) => s.toLowerCase().includes(q)));
  const catLevel = [cat.title, cat.subtitle, cat.slug, ...cat.keywords].some((s) => s.toLowerCase().includes(q));
  return { match: catLevel || hits.length > 0, hits: catLevel ? [] : hits };
}
