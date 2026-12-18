# KLEO — Portfolio

React + TypeScript + Vite. Hash routes (`#/work/<category>`), no backend.

```
npm install
npm run dev      # http://localhost:4185
npm run build    # static site in dist/ — upload that folder anywhere
```

## Images
Each picture lives in `src/assets/work/<category>/<exact file name>`.
Replace a file with one of the same name, or edit `file`, `w` and `h` in
`src/data/portfolio.ts`. A slot with no file shows a labelled placeholder.
The About portrait goes in `src/assets/work/about/portrait.jpg`.

## Still to fill in (`src/data/portfolio.ts`)
- `EMAIL`, `SOCIALS` (profile URLs), `RESUME_URL` (put the PDF in `public/`)
- Titles for LG-02..04, PH-01..06, SM-01..03, PS-02, SH-01 and each category's brief

The previous static version is kept in `v1-static/`.
