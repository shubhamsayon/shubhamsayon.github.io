# Editing the site

The pages in the folder above are the source: edit them directly. (Before the December 2026 redesign they were generated from `_build/source`; that version is in the git history.)

| To change | Edit |
| --- | --- |
| Words on a page | The template inside that page (`<script type="text/x-template" id="tpl-page">`), not the first-paint copy above it |
| The journey story | The `<article>` list in `journey.html`. Story and Read views both take their words from it |
| Case studies, projects, courses | The lists at the top of `assets/js/universe.js`, and the plain list in `work.html` |
| The 3D character | `_build/3d/avatar3d.js`, then rebuild the 3D file (below) |
| The 3D journey scenes | `_build/3d/scenes3d.js`, then rebuild the 3D file (below) (stills for the Read view: `assets/img/journey/`) |
| Menu and panel colours | The `--side` and `--panel` values at the top of `assets/css/site.css` |
| Other colours | The `--ink`, `--acc` and other values in each page's theme strings, and `assets/js/site.js` |

After any edit to a page, refresh its first paint and security fingerprints (needs Node.js):

```bash
node _build/prerender.mjs
```

After an edit in `_build/3d`, rebuild the file that the pages load:

```bash
npx esbuild@0.25.0 _build/3d/index.js --bundle --minify --loader:.webp=dataurl --format=iife --outfile=assets/js/3d.bundle.js
```

The pages use plain scripts, not modules, so they also open straight from a folder. For a copy whose pages each work as a single file:

```bash
node _build/offline.mjs ../portfolio-offline
```

Then check locally with `python3 -m http.server`, commit and push.
