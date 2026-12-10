# PectinLab poster structures in 3D

Static, self-contained website of the interactive 3D viewer for the 22 structures shown on the PectinLab posters.
No server code, no build step, and no external network requests: every library and all molecular data are in this folder.

## Contents
- `index.html` – the page
- `css/style.css` – styles (unchanged from the original viewer)
- `js/3Dmol-min.js` – 3Dmol.js molecular graphics library, bundled locally (BSD-3, see `LICENSE-3Dmol.txt`)
- `js/app.js` – viewer logic (unchanged)
- `data/structures.js` – all coordinates (XYZ), names, energies, hydrogen bonds, contacts and notes, loaded by the page
- `data/structures.json` – the same data as plain JSON, for reuse (not loaded by the page)
- `.nojekyll` – tells GitHub Pages to serve files as they are

## Publish on GitHub Pages
1. Create a public repository on GitHub (for example `pectinlab-viewer`).
2. Upload everything in this folder (including `.nojekyll`) to the repository root and commit.
3. Settings → Pages → Build and deployment → Source: "Deploy from a branch", Branch: `main`, folder `/ (root)` → Save.
4. After about a minute the site is live at `https://<your-username>.github.io/pectinlab-viewer/`.

## Embed in Google Sites
Insert → Embed → "By URL" → paste the GitHub Pages address → choose "Whole page" → Insert, then resize the box (around 1000 × 800 px works well).

## Run locally
Open `index.html` directly in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.
