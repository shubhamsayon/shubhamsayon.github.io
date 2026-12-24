# Editing the site

The pages in the folder above are the source: edit them directly. (Before the December 2026 redesign they were generated from `_build/source`; that version is in the git history.)

| To change | Edit |
| --- | --- |
| Words on a page | The template inside that page (`<script type="text/x-template" id="tpl-page">`), not the first-paint copy above it |
| The journey story | The `<article>` list in `journey.html`. Story and Read views both take their words from it |
| Case studies, projects, courses | The lists at the top of `assets/js/universe.js`, and the plain list in `work.html` |
| The 3D character | `assets/js/avatar3d.js` |
| The 3D journey scenes | `assets/js/scenes3d.js` (stills for the Read view: `assets/img/journey/`) |
| Colours | The `--ink`, `--acc` and other values in each page's theme strings, and `assets/js/site.js` |

After any edit to a page, refresh its first paint and security fingerprints (needs Node.js):

```bash
node _build/prerender.mjs
```

Then check locally with `python3 -m http.server`, commit and push.
