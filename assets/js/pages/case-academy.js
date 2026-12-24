/* Interactive logic for case-academy.html. Renders the template in case-academy.html. */
class Component extends DCLogic {
  getTheme() { if (this.state && this.state.theme) return this.state.theme; if (this._t === undefined) { let t = null; try { t = localStorage.getItem('ss-theme'); } catch (e) {} if (!t) { try { t = 'light'; } catch (e) { t = 'light'; } } this._t = t; } return this._t; }
  themeVals() { const d = this.getTheme() === 'dark'; return { themeVars: d ? '--bg:#0D1F33;--surface:#12293E;--ink:#FAFAF9;--on-ink:#0D1F33;--muted:#A9BFD2;--muted2:#8FA9C0;--body:#BDD3DD;--chip:#1B3A54;--chip2:#16324A;--line:#24435E;--line2:#3B5D7C;--tint:#1B3F5E;--acc:#F79B33' : '--bg:#FAFAF9;--surface:#FFFFFF;--ink:#12293E;--on-ink:#fff;--muted:#42607C;--muted2:#4A657F;--body:#2C4459;--chip:#DEE9EF;--chip2:#F5F8FA;--line:#E3EAEF;--line2:#BDD3DD;--tint:#FEF6EE;--acc:#AD540B', themeLabel: d ? 'Light mode' : 'Dark mode', themeIcon: d ? '\u2600' : '\u263E', isDark: d ? 'true' : 'false', knobIcon: d ? '\u263E' : '\u2600', switchStyle: 'flex-shrink:0;position:relative;width:46px;height:26px;border-radius:999px;border:none;padding:0;cursor:pointer;transition:background .25s;background:' + (d ? '#4DABC4' : '#2C4459'), knobStyle: 'position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;color:#12293E;font-size:11px;line-height:20px;text-align:center;transition:left .25s;left:' + (d ? '23px' : '3px'), toggleTheme: () => { const n = d ? 'light' : 'dark'; try { localStorage.setItem('ss-theme', n); } catch (e) {} this.setState({ theme: n }); } }; }
  constructor(p){ super(p); this.state = { path: -1 }; }
  renderVals() {
    const M = {
      a: ['Agent Training', '10 min', 'Intermediate'], d: ['‘Do Not Call’ Policy Training', '14 min', 'Beginner'],
      l: ['Login and User Management', '14 min', 'Advanced'], an: ['Analytics and Reporting', '12 min', 'Beginner'],
      b: ['Branding', '8 min', 'Intermediate'], bs: ['Bulk Scrub', '1 hr', 'Advanced'],
      e: ['Established Business Relationships', '30 min', 'Advanced'], r: ['Reassigned Numbers Database', '30 min', 'Advanced'],
      m: ['DNC Master List Management', '15 min', 'Intermediate'], i: ['International Compliance', '30 min', 'Advanced']
    };
    const P = [
      ['Agents', 'Quick checks and calling rules, so every call starts compliant.', ['a', 'd']],
      ['Admins', 'Access, lists and configuration for the people who run the platform.', ['l', 'an', 'b', 'bs', 'e', 'r', 'm', 'i']],
      ['Managers', 'Scrubs, reports and dashboards to keep a team compliant.', ['an', 'b', 'bs', 'r', 'm', 'i']]
    ];
    const sel = this.state.path;
    return { ...this.themeVals(),
      lanes: P.map((p, i) => { const on = sel === -1 || sel === i; return {
        name: p[0], count: p[2].length, pick: () => this.setState({ path: sel === i ? -1 : i }),
        wrap: 'flex:1 1 200px;min-width:0;background:' + (sel === i ? '#EAF2F6' : '#DEE9EF') + ';border-radius:16px;padding:12px;transition:opacity .2s;opacity:' + (on ? 1 : .4),
        head: 'width:100%;display:flex;justify-content:space-between;align-items:center;border:none;border-radius:10px;padding:12px;cursor:pointer;font:600 14px Open Sans,sans-serif;' + (sel === i ? 'background:var(--grad-s);color:#fff' : 'background:var(--ink);color:var(--on-ink)'),
        mods: p[2].map((k) => ({ n: M[k][0], t: M[k][1] })) }; })
    };
  }
}
