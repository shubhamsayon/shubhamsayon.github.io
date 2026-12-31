/* Interactive logic for about.html. Renders the template in about.html. */
class Component extends DCLogic {
  getTheme() { if (this.state && this.state.theme) return this.state.theme; if (this._t === undefined) { let t = null; try { t = localStorage.getItem('ss-theme'); } catch (e) {} if (!t) { try { t = 'light'; } catch (e) { t = 'light'; } } this._t = t; } return this._t; }
  themeVals() { const d = this.getTheme() === 'dark'; return { themeVars: d ? '--bg:#0D1F33;--surface:#12293E;--ink:#FAFAF9;--on-ink:#0D1F33;--muted:#A9BFD2;--muted2:#8FA9C0;--body:#BDD3DD;--chip:#1B3A54;--chip2:#16324A;--line:#24435E;--line2:#3B5D7C;--tint:#1B3F5E;--acc:#F79B33' : '--bg:#FAFAF9;--surface:#FFFFFF;--ink:#12293E;--on-ink:#fff;--muted:#42607C;--muted2:#4A657F;--body:#2C4459;--chip:#DEE9EF;--chip2:#F5F8FA;--line:#E3EAEF;--line2:#BDD3DD;--tint:#FEF6EE;--acc:#AD540B', themeLabel: d ? 'Light mode' : 'Dark mode', themeIcon: d ? '\u2600' : '\u263E', isDark: d ? 'true' : 'false', knobIcon: d ? '\u263E' : '\u2600', switchStyle: 'flex-shrink:0;position:relative;width:46px;height:26px;border-radius:999px;border:none;padding:0;cursor:pointer;transition:background .25s;background:' + (d ? '#4DABC4' : '#2C4459'), knobStyle: 'position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;color:#12293E;font-size:11px;line-height:20px;text-align:center;transition:left .25s;left:' + (d ? '23px' : '3px'), toggleTheme: () => { const n = d ? 'light' : 'dark'; try { localStorage.setItem('ss-theme', n); } catch (e) {} this.setState({ theme: n }); } }; }
  constructor(p){ super(p); this.state = { n: 0 }; }
  componentDidMount() {
    this.full = 'Hi, I’m Shubham.'; if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { this.setState({ n: this.full.length }); return; }
    this.typer = setInterval(() => { if (this.state.n >= this.full.length) { clearInterval(this.typer); return; } this.setState({ n: this.state.n + 1 }); }, 85);
  }
  componentWillUnmount() { clearInterval(this.typer); }
  renderVals() {
    const full = 'Hi, I’m Shubham.';
    return { ...this.themeVals(),
      typed: full.slice(0, this.state.n),
      poster: !this.state.play, playing: !!this.state.play,
      // YouTube loads only after a click. Copies opened from a folder use the plain link, as YouTube refuses to play there.
      playIntro: (e) => { if (location.protocol === 'file:' || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); this.setState({ play: true }); const f = document.getElementById('intro-frame'); if (f) f.focus(); }
    };
  }
}
