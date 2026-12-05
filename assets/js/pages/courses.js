/* Interactive logic for courses.html. Renders the template in courses.html. */
class Component extends DCLogic {
  getTheme() { if (this.state && this.state.theme) return this.state.theme; if (this._t === undefined) { let t = null; try { t = localStorage.getItem('ss-theme'); } catch (e) {} if (!t) { try { t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { t = 'light'; } } this._t = t; } return this._t; }
  themeVals() { const d = this.getTheme() === 'dark'; return { themeVars: d ? '--bg:#0B1120;--surface:#141D2F;--ink:#E8EDF5;--on-ink:#0B1120;--muted:#A6B3C7;--muted2:#8D9BB1;--body:#CBD5E1;--chip:#1C2740;--chip2:#18223A;--line:#26324A;--line2:#34425C;--tint:#2B1B14;--acc:#FF8A5C' : '--bg:#EEF2F6;--surface:#fff;--ink:#0F172A;--on-ink:#fff;--muted:#475569;--muted2:#5B6676;--body:#334155;--chip:#F1F5F9;--chip2:#F8FAFC;--line:#E2E8F0;--line2:#CBD5E1;--tint:#FFF1EB;--acc:#B93D12', themeLabel: d ? 'Light mode' : 'Dark mode', themeIcon: d ? '\u2600' : '\u263E', isDark: d ? 'true' : 'false', knobIcon: d ? '\u263E' : '\u2600', switchStyle: 'flex-shrink:0;position:relative;width:46px;height:26px;border-radius:999px;border:none;padding:0;cursor:pointer;transition:background .25s;background:' + (d ? '#C2410C' : '#334155'), knobStyle: 'position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;color:#0F172A;font-size:11px;line-height:20px;text-align:center;transition:left .25s;left:' + (d ? '23px' : '3px'), toggleTheme: () => { const n = d ? 'light' : 'dark'; try { localStorage.setItem('ss-theme', n); } catch (e) {} this.setState({ theme: n }); } }; }
  constructor(p){ super(p); this.state = { sel: 0 }; }
  renderVals() {
    const Y = 'https://youtube.com/playlist?list=';
    const C = [
      ['The Complete Guide to PyCharm', 'Leanpub', 'Video course · ~90 min', 'A beginner-to-expert video course on the PyCharm IDE, from setup to the features that make you faster every day.', 'https://leanpub.com/c/thecompleteguidetopycharm', 'View on Leanpub', '#E5531F'],
      ['Mastering PyCharm', 'YouTube', '9 videos', 'A 9-video series on working faster in PyCharm, the Python IDE: short, focused walkthroughs you can follow along with in your own editor.', Y + 'PLwea-2t2y09HENcF-YZovvLo8SrmF12kr', 'Watch on YouTube', '#0F172A'],
      ['Web Scraping with Beautiful Soup', 'YouTube', '19 videos', 'A 19-video course on pulling data from web pages with Python and Beautiful Soup, built up one step at a time so beginners can follow.', Y + 'PLwea-2t2y09Hn3hMZWhVdNU280byKyAmI', 'Watch on YouTube', '#1D4E89'],
      ['Coding Interview', 'YouTube', '11 videos', 'Eleven coding-interview problems solved in Python, with the thinking explained out loud so you learn the approach, not just the answer.', Y + 'PLwea-2t2y09E31vJipTY7q2w3PwXbMIce', 'Watch on YouTube', '#2F6B2F'],
      ['Frequently Asked Questions', 'YouTube', '61 videos', '61 short answers to the Python questions people search for most. Each video takes one question and gets straight to a working answer.', Y + 'PLwea-2t2y09Fw9kjzbRojHqpn4g7vgDvd', 'Watch on YouTube', '#6B3FA0'],
      ['DNCSolution Academy', 'PossibleNOW', 'Product academy · 10 modules', 'The customer training hub I architected and own: three role-based learning paths, video lessons and a quiz at the end of every module.', 'https://developer.possiblenow.com/hub/dncacademy', 'See the academy', '#B93D12'],
      ['~290 Python tutorials', 'Finxter', 'Written tutorials', 'Three years of Python tutorials on Finxter, from language fundamentals to build-along automation and scraping projects.', 'https://blog.finxter.com/author/shubham/', 'Read on Finxter', '#334155']
    ];
    const c = C[this.state.sel];
    return { ...this.themeVals(),
      kicker: c[1].toUpperCase() + ' · ' + c[2].toUpperCase(),
      title: c[0], desc: c[3], url: c[4], cta: c[5],
      chips: [{ t: c[1] }, { t: c[2] }],
      cover: 'min-height:300px;padding:32px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;gap:20px;color:#fff;background:' + c[6] + ';background-image:radial-gradient(rgba(255,255,255,.12) 1.2px,transparent 1.2px);background-size:22px 22px;text-decoration:none',
      list: C.map((x, i) => ({ n: i + 1, name: x[0], plat: x[1], url: x[4], pick: () => this.setState({ sel: i }),
        style: 'display:flex;gap:12px;align-items:center;box-sizing:border-box;width:100%;padding:13px 12px;border-radius:12px;text-decoration:none;font:500 15px Inter,sans-serif;color:var(--ink);border:1.5px solid ' + (i === this.state.sel ? '#E5531F;background:var(--tint)' : 'transparent;background:var(--chip2)') }))
    };
  }
}
