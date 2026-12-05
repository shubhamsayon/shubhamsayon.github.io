# Shubham Sayon: learning portfolio

My personal site: a learning-platform-style portfolio with case studies, projects, courses and an animated career story ("Know my Journey").

It's a plain static site (HTML, CSS and JavaScript), so GitHub Pages serves it as it is. The pages are generated from the sources in `_build/` (see "Making changes later").

## What's in here

| Path | What it is |
| --- | --- |
| `index.html` | Home |
| `work.html` | Case study index |
| `case-academy.html` | Case study: building a product academy from zero |
| `case-certificates.html` | Case study: build vs buy for course certificates |
| `projects.html` | Project map of 13 Python builds |
| `courses.html` | Course player |
| `about.html` | About & contact |
| `journey.html` | Know my Journey: the animated career story |
| `404.html` | "Page not found" page |
| `privacy.html` | Privacy notice (what's counted, and what isn't) |
| `assets/css/site.css` | Shared styles (each page also has its own `<style>` block) |
| `assets/js/dc-lite.js` | Tiny runtime that powers the interactive parts |
| `assets/js/pages/*.js` | One script per page, with that page's interactive logic |
| `assets/js/sayo.js` | Sayo, the guide character |
| `assets/js/site.js` | Scroll reveals, hand-drawn highlights, theme sync |
| `assets/js/vendor/` | morphdom and Rough Notation (both MIT-licensed; licences included) |
| `assets/img/` | Photo, link-preview image |
| `_build/` | Page sources and the build script. Edit here, not the finished pages |

## Making changes later

Yes, you can change anything and publish again, as often as you like. Every push to the `main` branch republishes the site within a minute or two.

- **Small text fix:** edit the page on GitHub (pencil icon) in **both** places the text appears (see "How a page works"), then commit. Don't edit text inside `<script>` tags: that breaks the security fingerprints and stops that script running.
- **Anything bigger (new page, new case study, layout change):** edit the sources in `_build/source/` and run `python3 _build/build.py`. Or ask Claude to do it; see below.
- **Swap images, video or the resume:** replace the file in `assets/` with the same name. No rebuild needed.

### Using Claude with this repository

Connect GitHub to Claude, then ask Claude, in a coding session that has this repository attached, to make the change. Claude can read the repo, edit `_build/`, rebuild, test the pages and push a commit (or open a pull request for you to approve). Pushing publishes the site.

Tips:
- Ask it to **open a pull request** rather than push straight to `main`. You can look over the changes before they go live, and merging is one click.
- Every commit is kept, so any change can be undone (Commits → revert).

## How a page works

Each page holds:

1. **Pre-rendered HTML** inside `<div id="app">`, so the page shows instantly and search engines can read it.
2. **The same page as a template** inside `<script type="text/x-template" id="tpl-page">`. Placeholders look like `{{ name }}`.
3. **A script** in `assets/js/pages/` with a `Component` class. Its `renderVals()` returns the values for the template. When something changes (a click, a timer), the page updates in place.

To change text, edit it in **both** places in the HTML file (inside `#app` and inside `#tpl-page`). The template is what shows after the page loads.

## Before going live: replace the placeholders

- [ ] **Resume:** export your resume as a PDF and save it over `assets/Shubham-Sayon-Resume.pdf` (keep the file name).
- [ ] **Photo:** save a square photo (at least 600×600) over `assets/img/shubham.jpg`.
- [ ] **Intro video:** in `about.html`, find `[Your intro video goes here]` (it appears twice). Replace that placeholder block with:
  ```html
  <video src="assets/video/intro.mp4" poster="assets/img/intro-poster.jpg" controls playsinline preload="metadata" style="width:100%;border-radius:16px"></video>
  ```
  Then put your video at `assets/video/intro.mp4`. Keep it under about 25 MB (1080p, 60–90 seconds).
- [x] **Playlist descriptions:** done (in `assets/js/pages/courses.js`). Edit them there if you want different wording.
- [x] **Link previews:** done. Pages use the full address `https://shubhamsayon.com/...` for previews and canonical links. After launch, paste your address into https://www.linkedin.com/post-inspector/ to check the preview.
- [x] **Your domain in the security settings:** done (`LIVE_HOSTS` in `assets/js/site.js`). A `CNAME` file and `sitemap.xml` are included too.

## Publish on GitHub Pages

### 1. Put the files in your repository

Use your existing `shubhamsayon.github.io` repository. It replaces the old site.

**Option A: in the browser (simplest)**
1. Open the repository on GitHub. Delete the old files (or move them into a folder called `old`).
2. Click **Add file → Upload files**, drag in everything from this folder (keep the folder structure), and click **Commit changes**.

**Option B: with Git (good practice)**
```bash
git clone https://github.com/shubhamsayon/shubhamsayon.github.io.git
cd shubhamsayon.github.io
git rm -r --quiet .            # removes the old site from the repo
# copy everything from this folder into here, then:
git add .
git commit -m "Launch new learning-portfolio site"
git push
```

### 2. Turn on Pages

Repository → **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**. After a minute the site is live at `https://shubhamsayon.github.io`.

### 3. Connect your domain

1. **Verify the domain first** (recommended, prevents takeovers): your GitHub profile → **Settings → Pages → Add a domain**, and follow the TXT-record steps.
2. Repository → **Settings → Pages → Custom domain**: type your domain (e.g. `shubhamsayon.com`) and click **Save**. This creates a `CNAME` file in the repo; don't delete it.
3. At your domain registrar's DNS settings, add:

   | Type | Name | Value |
   | --- | --- | --- |
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | AAAA | @ | 2606:50c0:8000::153 |
   | AAAA | @ | 2606:50c0:8001::153 |
   | AAAA | @ | 2606:50c0:8002::153 |
   | AAAA | @ | 2606:50c0:8003::153 |
   | CNAME | www | shubhamsayon.github.io |

   Remove any other A or CNAME records for `@` and `www` that the registrar added by default (often a "parked" page). Don't add wildcard (`*`) records.
4. Wait for DNS to update (minutes to 24 hours). Then tick **Enforce HTTPS** in Settings → Pages (it can take up to 24 hours to become available).

## Free page-view analytics (GoatCounter)

The site counts visits with [GoatCounter](https://www.goatcounter.com), which is free for personal sites, open source, sets **no cookies** and stores no personal data. So no cookie banner is needed. Visitors whose browser sends "Do Not Track" or "Global Privacy Control" are not counted at all. `privacy.html` explains this to visitors in plain words.

1. Sign up at goatcounter.com and pick a code, e.g. `shubhamsayon` (your dashboard becomes `shubhamsayon.goatcounter.com`).
2. In GoatCounter's settings, tick **"Don't track IP addresses"** if offered, and turn on two-factor sign-in.
3. In `assets/js/site.js`, set `GOATCOUNTER_CODE = 'shubhamsayon'` (your code). Counting only happens on the addresses in `LIVE_HOSTS`, so your own testing on your computer isn't counted.

If you later add anything that does use cookies or tracks people across sites (Google Analytics, a chat widget, embedded YouTube players), you'll need a consent banner first and must update `privacy.html`.

## Security: what's built in

- **Content Security Policy** on every page: the browser only runs scripts that come from this site, or the few inline scripts whose exact fingerprints are listed. Injected or tampered scripts are blocked. If you edit an inline `<script>` in a page, its fingerprint changes and it will stop running: ask Claude to rebuild, or move the code into a `.js` file.
- **No third-party code or fonts:** everything, fonts included, is served from your own site, so no outside service can change what runs on it.
- **Anti-framing:** on your live addresses, the site refuses to be shown inside another site's frame (stops "clickjacking" look-alikes).
- **External links** open with `rel="noopener"`, so the sites you link to can't control your tab.
- **Referrer policy:** visitors' full addresses aren't leaked to sites you link to.
- **`.well-known/security.txt`** tells researchers how to report a problem. It expires on 5 Dec 2027: update the date each year.
- **HTTPS:** GitHub provides it free; tick "Enforce HTTPS" (step 4 above).

### Protect the accounts (the real risk)

A static site has no database or login to break into. The realistic way someone "hacks" a site like this is by taking over the GitHub account or the domain. So:

- [ ] Turn on **two-factor authentication** on GitHub (Settings → Password and authentication). Use an authenticator app or passkey, not SMS. Save the recovery codes somewhere safe.
- [ ] Turn on **two-factor authentication** at your domain registrar too.
- [ ] Turn on **registrar lock / transfer lock** and **auto-renew** for the domain. An expired domain can be bought and used to impersonate you.
- [ ] **Verify the domain** on GitHub (step 3.1 above), so no one else can point a GitHub site at it.
- [ ] Turn on **DNSSEC** at the registrar if it's offered (one switch on most registrars).
- [ ] Use a unique password for GitHub, the registrar and the email they recover to.
- [ ] Don't give anyone write access to the repository, and don't install GitHub apps on it that you don't need.

## Accessibility and motion

- Every animation respects the visitor's "reduce motion" setting.
- The theme follows the visitor's device setting on the first visit, then remembers their choice.
- All controls work with a keyboard, and there's a "Skip to content" link.
- Checked with axe (an automated accessibility tester) on every page in light and dark mode: no issues, including colour contrast.
- Layout checked on 14 screen sizes from 320 px (small phones) to 2560 px (large monitors), plus phones held sideways: nothing spills off the screen, the menu becomes a tap-friendly grid on phones and tablets, and wide screens keep a comfortable reading width.
- Animations pause when they're off-screen and were checked at a smooth 60 frames a second with the processor slowed 4× to mimic a mid-range phone.
