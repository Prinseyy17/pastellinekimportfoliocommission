# KLEO (@kleoxd) — Portfolio

React + TypeScript + Vite. Hash routes (`#/work/<category>`), no backend.

```
npm install
npm run dev      # http://localhost:4185
npm run build    # static site in dist/ — upload that folder anywhere
```

## Deploying (GitHub Pages)
Live site: https://prinseyy17.github.io/pastellinekimportfoliocommission/

```
npm run deploy           # build, publish the site, push committed source to in-development
npm run deploy:site      # build and publish the site only
npm run deploy -- --dry-run   # build and check, push nothing
```
Commit your changes first so the source branch matches the site. The script stops
before publishing anything if the build fails. Pages updates within about a minute.

## Opening it
The `index.html` in this folder is Vite's source page: opening it directly (or with
Live Server) shows a blank page. Use one of these instead:

- **VS Code:** open this folder (`PastellineKim Portfolio`) and press **F5**. It starts the
  dev server and opens the site in Edge (or pick "Open portfolio in Chrome").
  Ctrl+Shift+B starts the dev server alone.
- **No server:** run `npm run build`, then double-click `dist/index.html`.
  The build puts the app's code inside that page so it opens straight from disk.
  Keep `dist/assets/` next to it, since the images live there.

## Images
Each picture lives in `src/assets/work/<category>/<exact file name>`.
Replace a file with one of the same name, or edit `file`, `w` and `h` in
`src/data/portfolio.ts`. A slot with no file shows a labelled placeholder.
The About portrait goes in `src/assets/work/about/portrait.jpg`.

## Still to fill in (`src/data/portfolio.ts`)
- `EMAIL`, `SOCIALS` (profile URLs), `RESUME_URL` (put the PDF in `public/`)
- Titles for LG-02..04, PH-01..06, SM-01..03, PS-02, SH-01 and each category's brief

The previous static version is kept in `v1-static/`.
