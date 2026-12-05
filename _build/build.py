import re, json, os, subprocess, html as H

import os as _os, tempfile as _tf
HERE = _os.path.dirname(_os.path.abspath(__file__))
TMP = _tf.mkdtemp()
SRC = _os.path.join(HERE, 'source') + '/'
OUT = _os.path.dirname(HERE) + '/'
RESUME = 'assets/Shubham-Sayon-Resume.pdf'
# Set this to your domain once it is live, e.g. 'https://shubhamsayon.com' (no trailing slash).
DOMAIN = 'https://shubhamsayon.com'
import hashlib, base64
def sha(js): return "'sha256-" + base64.b64encode(hashlib.sha256(js.encode()).digest()).decode() + "'"
CSP_BASE = ("default-src 'self'; script-src 'self' {hashes}; style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: https://*.goatcounter.com; font-src 'self'; connect-src 'self' https://*.goatcounter.com; "
            "media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests")

PAGES = [
    # dc file, output, sayo page key, title, description
    ('Main', 'index.html', 'home', 'Shubham Sayon · Developer Education & DevRel',
     'Developer educator focused on product enablement. I make complex products easy to learn and adopt, through tutorials, courses, video and docs.'),
    ('Work', 'work.html', 'work', 'Work · Shubham Sayon',
     'Case studies: building a product academy from zero, and a build-vs-buy decision on automated certificates.'),
    ('CaseAcademy', 'case-academy.html', 'academy', 'Case study: Building a product academy from zero · Shubham Sayon',
     'How I architected DNCSolution Academy: 10 modules, 3 role-based learning paths, video lessons and quizzes.'),
    ('CaseCert', 'case-certificates.html', 'cert', 'Case study: Build vs buy for course certificates · Shubham Sayon',
     'I built a no-code certificate pipeline, then learned why the best solution is not always the one you built.'),
    ('Projects', 'projects.html', 'projects', 'Projects · Shubham Sayon',
     '13 Python builds, each taught step by step: automation, web scraping and small apps.'),
    ('Courses', 'courses.html', 'courses', 'Courses · Shubham Sayon',
     'Video courses, playlists and collections: PyCharm, web scraping, coding challenges and about 290 Python tutorials.'),
    ('About', 'about.html', 'about', 'About & contact · Shubham Sayon',
     'Developer educator in Kolkata, India. My path from IT support to developer education, and how to reach me.'),
    ('Journey', 'journey.html', 'journey', 'Know my Journey · Shubham Sayon',
     'My resume, told as an animated story: every role and every chapter from 2016 to today.'),
]
LINKS = {p[0] + '.dc.html': p[1] for p in PAGES}

HIGHLIGHTS = {
    'Main': [('people actually finish', 'highlight')],
    'CaseAcademy': [('from zero', 'underline')],
    'CaseCert': [("the best solution isn't always the one you built", 'highlight')],
    'Courses': [("I've created", 'underline')],
    'Journey': [('told as a story', 'underline')],
    'Work': [('written like a short lesson', 'underline')],
    'Projects': [('step by step', 'underline')],
}


# Accessibility colour fixes (WCAG AA contrast), applied to every template and script
A11Y = [
    ('background:#E5531F', 'background:#C2410C'),
    ('border:1.5px solid #E5531F', 'border:1.5px solid #C2410C'),
    ('border:1px solid #E5531F', 'border:1px solid #C2410C'),
    ("(d ? '#E5531F' : '#334155')", "(d ? '#C2410C' : '#334155')"),
    ("['#FFF1EB', '#B93D12', '#E5531F']", "['#FFF1EB', '#B93D12', '#C2410C']"),
    ("['#E8F1FB', '#1D4E89', '#3B7DD8']", "['#E8F1FB', '#1D4E89', '#2563EB']"),
    ("['#EEF6EC', '#2F6B2F', '#4C9A4C']", "['#EEF6EC', '#2F6B2F', '#2F7D32']"),
    ('--muted2:#64748B', '--muted2:#5B6676'),
    ('--smuted:#64748B', '--smuted:#5B6676'),
    ("(k === s.i ? '#FF8A5C' : '#64748B')", "(k === s.i ? 'var(--skick)' : 'var(--smuted)')"),
    ('font-size:11px;color:#94A3B8">{{ tipLabel }}', 'font-size:11px;color:var(--muted2,#5B6676)">{{ tipLabel }}'),
    ("monospace;font-size:12px;color:#94A3B8\">0{{ it.n }}", "monospace;font-size:12px;color:var(--muted2)\">0{{ it.n }}"),
    ('<aside style="flex:1 1 240px;min-width:0;display:flex;flex-direction:column;gap:16px">', '<aside aria-label="Case study details" style="flex:1 1 240px;min-width:0;display:flex;flex-direction:column;gap:16px">'),
    ('background:#FDECEC;border:1.5px dashed #C24141;', 'background:#FDECEC;color:#7F1D1D;border:1.5px dashed #C24141;'),
    ('<b>✕ Premium licences</b><br><span style="font-size:13px;color:var(--muted2)">', '<b>✕ Premium licences</b><br><span style="font-size:13px;color:#9B2C2C">'),
]
def a11y(t):
    for a, b in A11Y:
        t = t.replace(a, b)
    return t


def between(s, a, b, start=0):
    i = s.index(a, start) + len(a)
    return s[i:s.index(b, i)]


def wrap_phrase(t, phrase, kind):
    # wrap the first occurrence of phrase that sits in text (not inside a tag)
    for m in re.finditer(re.escape(phrase), t):
        before = t[:m.start()]
        if before.rfind('<') > before.rfind('>'):
            continue
        return t[:m.start()] + '<span data-rn="%s">%s</span>' % (kind, phrase) + t[m.end():]
    return t


def transform(name, tpl):
    for k, v in LINKS.items():
        tpl = tpl.replace('href="%s"' % k, 'href="%s"' % v).replace('href="/%s"' % k, 'href="%s"' % v)
    tpl = tpl.replace('<a href="#resume"', '<a href="%s" download' % RESUME)
    tpl = re.sub(r'\n?<dc-import name="Guide"[^>]*></dc-import>', '', tpl)
    tpl = tpl.replace('<a href="https://', '<a target="_blank" rel="noopener" href="https://')
    for dyn in ('{{ url }}', '{{ it.url }}', '{{ pvUrl }}'):
        tpl = tpl.replace('<a href="%s"' % dyn, '<a target="_blank" rel="noopener" href="%s"' % dyn)
    tpl = tpl.replace('<main style=', '<main id="content" style=', 1)
    if name == 'About':
        tpl = tpl.replace('overflow:hidden">[Your photo]</div>',
                          'overflow:hidden"><img src="assets/img/shubham.jpg" alt="Shubham Sayon" width="252" height="252" style="width:100%;height:100%;object-fit:cover"></div>')
    tpl = tpl.replace('</footer>', ' · <a href="privacy.html" style="color:inherit">Privacy</a></footer>')
    for phrase, kind in HIGHLIGHTS.get(name, []):
        tpl = wrap_phrase(tpl, phrase, kind)
    return a11y(tpl).strip('\n')


def page_js(name, code):
    RM = "(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)"
    if name == 'Main':
        code = code.replace('if (!this.state.auto) return;', 'if (!this.state.auto || ' + RM + ') return;')
        code = code.replace('cancelAnimationFrame(this.raf); const start', 'if (' + RM + ') { this.setState({ t: 1 }); return; } cancelAnimationFrame(this.raf); const start')
        assert RM in code
    if name == 'About':
        code = re.sub(r"(this\.full = '[^']*';)", lambda m: m.group(1) + " if (" + RM + ") { this.setState({ n: this.full.length }); return; }", code, count=1)
        assert RM in code, 'about rm'
    if name == 'Journey':
        code = code.replace('}, 80);', '}, 200);')
        code = code.replace("'display:block;height:5px;border-radius:5px;background:#E5531F;width:'",
                            "'display:block;height:5px;border-radius:5px;background:#E5531F;transition:width .2s linear;width:'")
    return a11y(code).strip('\n')


THEME_JS = a11y("document.documentElement.className='js';try{var t=localStorage.getItem('ss-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('style',(t==='dark'?'--bg:#0B1120;--surface:#141D2F;--ink:#E8EDF5;--on-ink:#0B1120;--muted:#A6B3C7;--muted2:#8D9BB1;--body:#CBD5E1;--chip:#1C2740;--chip2:#18223A;--line:#26324A;--line2:#34425C;--tint:#2B1B14;--acc:#FF8A5C':'--bg:#EEF2F6;--surface:#fff;--ink:#0F172A;--on-ink:#fff;--muted:#475569;--muted2:#64748B;--body:#334155;--chip:#F1F5F9;--chip2:#F8FAFC;--line:#E2E8F0;--line2:#CBD5E1;--tint:#FFF1EB;--acc:#B93D12')+';color-scheme:'+t+';background:'+(t==='dark'?'#0B1120':'#EEF2F6'));}catch(e){}")
MOUNT_JS = "DCLite.mount(document.getElementById('app'), document.getElementById('tpl-page').textContent, Component, {});DCLite.mount(document.getElementById('sayo'), document.getElementById('tpl-sayo').textContent, SayoGuide, { page: '%s' });"

HEAD = '''<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="author" content="Shubham Sayon">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{ogimg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Shubham Sayon, Developer Educator: making complex products easy to learn and adopt">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0F172A">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
{canon}<link rel="preload" href="assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/fraunces-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/fonts.css">
<link rel="stylesheet" href="assets/css/site.css">
<style>
{css}
</style>
<script>{themejs}</script>
</head>
<body>
<a class="skip" href="#content">Skip to content</a>
<div id="app">{pre}</div>
<div id="sayo">{sayo}</div>
<script type="text/x-template" id="tpl-page">
{tpl}
</script>
<script type="text/x-template" id="tpl-sayo">
{sayotpl}
</script>
<script src="assets/js/vendor/morphdom-umd.min.js"></script>
<script src="assets/js/vendor/rough-notation.iife.js"></script>
<script src="assets/js/site.js"></script>
<script src="assets/js/dc-lite.js"></script>
<script src="assets/js/sayo.js"></script>
<script src="assets/js/pages/{js}"></script>
<script>{mountjs}</script>
</body>
</html>
'''


def prerender(tpl, code, cls, props):
    js = r'''
const L = require(process.env.DC_LITE);
global.DCLogic = L.DCLogic;
const fs = require('fs');
const code = fs.readFileSync(process.argv[2], 'utf8');
const tpl = fs.readFileSync(process.argv[3], 'utf8');
const C = new Function(code + '\nreturn ' + process.argv[4] + ';')();
const c = new C(JSON.parse(process.argv[5]));
process.stdout.write(L.render(tpl, c.renderVals(), { fns: [] }));
'''
    open(TMP + '/pre.js', 'w').write(js)
    open(TMP + '/pre_code.js', 'w').write(code)
    open(TMP + '/pre_tpl.html', 'w').write(tpl)
    _os.environ['DC_LITE'] = OUT + 'assets/js/dc-lite.js'
    r = subprocess.run(['node', TMP + '/pre.js', TMP + '/pre_code.js', TMP + '/pre_tpl.html', cls, json.dumps(props)],
                       capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr)
    # strip handler/ref markers from the static copy; the client re-binds them
    return re.sub(r' data-dc-(on-\w+|ref)="\d+"', '', r.stdout)


# Sayo, the guide
g = open(SRC + 'Guide.dc.html').read()
sayo_tpl = a11y(between(g, '</helmet>', '</x-dc>')).strip('\n')
sayo_code = between(g, "data-props='", '</script>')
sayo_code = sayo_code[sayo_code.index('>') + 1:].replace('class Component extends DCLogic', 'class SayoGuide extends DCLogic').strip('\n')
sayo_code = sayo_code.replace('this.t1 = setTimeout(() => {', 'if (window.innerWidth > 720) this.t1 = setTimeout(() => {', 1)
assert 'innerWidth > 720' in sayo_code
os.makedirs(OUT + 'assets/js/pages', exist_ok=True)
open(OUT + 'assets/js/sayo.js', 'w').write('/* Sayo, the friendly guide in the corner of every page. */\n' + sayo_code + '\n')

for name, out, key, title, desc in PAGES:
    s = open(SRC + name + '.dc.html').read()
    helmet = between(s, '<helmet>', '</helmet>')
    fonts = '\n'.join(re.findall(r'<link href="https://fonts\.googleapis\.com[^>]*>', helmet))
    css = between(helmet, '<style>', '</style>').strip('\n')
    tpl = transform(name, between(s, '</helmet>', '</x-dc>'))
    code = between(s, "data-props='", '</script>')
    code = page_js(name, code[code.index('>') + 1:])
    open(OUT + 'assets/js/pages/' + out.replace('.html', '.js'), 'w').write(
        '/* Interactive logic for %s. Renders the template in %s. */\n%s\n' % (out, out, code))
    pre = prerender(tpl, code, 'Component', {})
    sayo_pre = prerender(sayo_tpl, sayo_code, 'SayoGuide', {'page': key})
    mountjs = MOUNT_JS % key
    csp = CSP_BASE.format(hashes=sha(THEME_JS) + ' ' + sha(mountjs))
    url = (DOMAIN + '/' + ('' if out == 'index.html' else out)) if DOMAIN else ''
    canon = ('<link rel="canonical" href="%s">\n<meta property="og:url" content="%s">\n' % (url, url)) if DOMAIN else ''
    ogimg = (DOMAIN + '/assets/img/og.png') if DOMAIN else 'assets/img/og.png'
    page = HEAD.format(title=H.escape(title), desc=H.escape(desc), css=css, pre=pre, sayo=sayo_pre, csp=csp, canon=canon, ogimg=ogimg,
                       themejs=THEME_JS, mountjs=mountjs, tpl=tpl, sayotpl=sayo_tpl, js=out.replace('.html', '.js'))
    assert '</script' not in tpl and '</script' not in sayo_tpl
    open(OUT + out, 'w').write(page)
    print('built', out, len(page))
