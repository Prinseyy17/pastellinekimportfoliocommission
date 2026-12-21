# Portfolio Website

A single-page portfolio for a designer and photographer, laid out like a museum
monograph: a catalogue index, a wall of plates, a biography and an inquiry form,
with a 3D walk-through gallery.

Built with React, TypeScript and Vite. It is a static site with no backend, so it
can be hosted anywhere that serves files.

## Features
- **Catalogue:** an index of disciplines with a live preview of each.
- **Plate wall:** every piece on one page, with filters, search, a grid or list view,
  and a full-screen viewer.
- **Case studies:** one page per discipline, including a rotating photo cylinder.
- **3D Hall:** a walk-through gallery of the work.
- **Details:**
  - an intro screen and a "seen" count for viewed pieces
  - flip cards and cursor hints
  - an animated red-swirl background
- **Accessible:** responsive from phone to desktop, keyboard friendly, and calmer for
  visitors who turn off animations.

## Getting started
```
npm install
npm run dev      # http://localhost:4185
npm run build    # static site in dist/
```

## Opening it
- **VS Code:** open this folder and press **F5** to start the dev server and open the site.
- **No server:** run `npm run build`, then open `dist/index.html` straight from disk.
  Keep `dist/assets/` next to it.

## Deploying (GitHub Pages)
```
npm run deploy                # build, publish the site, push the source branch
npm run deploy:site           # build and publish the site only
npm run deploy -- --dry-run   # build and check, push nothing
```
Commit your changes first. The script stops before publishing if the build fails.

## Editing content
- **Work and images:** listed in `src/data/portfolio.ts`. Each picture lives in
  `src/assets/work/<category>/`. A missing file shows a labelled placeholder.
- **Contact details:** set `EMAIL`, `SOCIALS` and `RESUME_URL` in the same file.
- **Background video:** `src/assets/backdrop/`.

## Project layout
```
src/
  components/   page sections, gallery, lightbox, shared UI
  data/         portfolio content
  hooks/        motion, routing, seen-tracking
  styles/       design tokens and base styles
scripts/        deploy script
v1-static/      earlier static version
```

## Credits
Background footage from a [Pinterest pin](https://ph.pinterest.com/pin/781304235388711475/); original creator unknown.
