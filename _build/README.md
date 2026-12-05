# Build folder (for editing the site)

The pages in the folder above are generated from the files here. Edit these, then rebuild, so every copy of the text and every security fingerprint stays in step.

| Path | What it is |
| --- | --- |
| `source/*.dc.html` | One source file per page (Main = Home, Work, CaseAcademy, CaseCert, Projects, Courses, About, Journey) plus `Guide` (Sayo) |
| `journey.py` | Generates `source/Journey.dc.html` (the animated story). Run it only if you change the story. |
| `build.py` | Turns the sources into the finished pages one level up |

## Rebuild

Needs Python 3 and Node.js.

```bash
cd _build
python3 build.py        # rebuilds every page in the folder above
```

Then check the pages locally (`python3 -m http.server` in the site folder, open http://localhost:8000), commit and push.

## Add a page

1. Copy the closest `source/*.dc.html` to a new name and edit it.
2. Add it to the `PAGES` list (and the menu links in `LINKS`) in `build.py`.
3. Add a menu link to the sidebar in every source page.
4. Rebuild.

Easiest of all: ask Claude (connected to this repository) to do it. It can read this folder, make the change, rebuild and test.
