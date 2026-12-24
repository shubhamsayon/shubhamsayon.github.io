/* Interactive logic for case-academy.html. Renders the template in case-academy.html. */
class Component extends DCLogic {
  getTheme() { if (this.state && this.state.theme) return this.state.theme; if (this._t === undefined) { let t = null; try { t = localStorage.getItem('ss-theme'); } catch (e) {} if (!t) { try { t = 'light'; } catch (e) { t = 'light'; } } this._t = t; } return this._t; }
  themeVals() { const d = this.getTheme() === 'dark'; return { themeVars: d ? '--bg:#14262D;--surface:#1D343D;--ink:#EAF5F8;--on-ink:#14262D;--muted:#A9C3CC;--muted2:#97B4BF;--body:#BFD3DA;--chip:#28424C;--chip2:#223A44;--line:#2F4A55;--line2:#426270;--tint:#2B4651;--acc:#A9CFDB' : '--bg:#fff;--surface:#FFF6F0;--ink:#243C46;--on-ink:#fff;--muted:#43606B;--muted2:#526C77;--body:#2C4A55;--chip:#E4EFF3;--chip2:#F5FAFB;--line:#D8E6EB;--line2:#BFD3DA;--tint:#FFE7DA;--acc:#3F6E7F', themeLabel: d ? 'Light mode' : 'Dark mode', themeIcon: d ? '\u2600' : '\u263E', isDark: d ? 'true' : 'false', knobIcon: d ? '\u263E' : '\u2600', switchStyle: 'flex-shrink:0;position:relative;width:46px;height:26px;border-radius:999px;border:none;padding:0;cursor:pointer;transition:background .25s;background:' + (d ? '#4A7C8E' : '#2C4A55'), knobStyle: 'position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;color:#243C46;font-size:11px;line-height:20px;text-align:center;transition:left .25s;left:' + (d ? '23px' : '3px'), toggleTheme: () => { const n = d ? 'light' : 'dark'; try { localStorage.setItem('ss-theme', n); } catch (e) {} this.setState({ theme: n }); } }; }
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
        wrap: 'flex:1 1 200px;min-width:0;background:' + (sel === i ? '#E3F1F5' : '#E4EFF3') + ';border-radius:16px;padding:12px;transition:opacity .2s;opacity:' + (on ? 1 : .4),
        head: 'width:100%;display:flex;justify-content:space-between;align-items:center;border:none;border-radius:10px;padding:12px;cursor:pointer;font:600 14px Open Sans,sans-serif;' + (sel === i ? 'background:#4A7C8E;color:#fff' : 'background:var(--ink);color:var(--on-ink)'),
        mods: p[2].map((k) => ({ n: M[k][0], t: M[k][1] })) }; })
    };
  }
}
