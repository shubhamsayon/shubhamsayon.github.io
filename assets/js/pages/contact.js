/* Interactive logic for contact.html. The meeting scheduler is in assets/js/booking.js. */
class Component extends DCLogic {
  getTheme() { if (this.state && this.state.theme) return this.state.theme; if (this._t === undefined) { let t = null; try { t = localStorage.getItem('ss-theme'); } catch (e) {} if (!t) { try { t = 'light'; } catch (e) { t = 'light'; } } this._t = t; } return this._t; }
  themeVals() { const d = this.getTheme() === 'dark'; return { themeVars: d ? '--bg:#0D1F33;--surface:#12293E;--ink:#FAFAF9;--on-ink:#0D1F33;--muted:#A9BFD2;--muted2:#8FA9C0;--body:#BDD3DD;--chip:#1B3A54;--chip2:#16324A;--line:#24435E;--line2:#3B5D7C;--tint:#1B3F5E;--acc:#F79B33' : '--bg:#FAFAF9;--surface:#FFFFFF;--ink:#12293E;--on-ink:#fff;--muted:#42607C;--muted2:#4A657F;--body:#2C4459;--chip:#DEE9EF;--chip2:#F5F8FA;--line:#E3EAEF;--line2:#BDD3DD;--tint:#FEF6EE;--acc:#AD540B', themeLabel: d ? 'Light mode' : 'Dark mode', themeIcon: d ? '\u2600' : '\u263E', isDark: d ? 'true' : 'false', knobIcon: d ? '\u263E' : '\u2600', switchStyle: 'flex-shrink:0;position:relative;width:46px;height:26px;border-radius:999px;border:none;padding:0;cursor:pointer;transition:background .25s;background:' + (d ? '#4DABC4' : '#2C4459'), knobStyle: 'position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;color:#12293E;font-size:11px;line-height:20px;text-align:center;transition:left .25s;left:' + (d ? '23px' : '3px'), toggleTheme: () => { const n = d ? 'light' : 'dark'; try { localStorage.setItem('ss-theme', n); } catch (e) {} this.setState({ theme: n }); } }; }
  constructor(p){ super(p); this.state = { copied: false }; }
  componentWillUnmount() { clearTimeout(this.ct); }
  renderVals() {
    return { ...this.themeVals(),
      copyLabel: this.state.copied ? 'Copied ✓' : 'Copy',
      copy: () => { try { navigator.clipboard.writeText('shubhamsayon@gmail.com'); } catch (e) {} this.setState({ copied: true }); clearTimeout(this.ct); this.ct = setTimeout(() => this.setState({ copied: false }), 2000); }
    };
  }
}
