/* Interactive logic for about.html. Renders the template in about.html. */
class Component extends DCLogic {
  getTheme() { if (this.state && this.state.theme) return this.state.theme; if (this._t === undefined) { let t = null; try { t = localStorage.getItem('ss-theme'); } catch (e) {} if (!t) { try { t = 'light'; } catch (e) { t = 'light'; } } this._t = t; } return this._t; }
  themeVals() { const d = this.getTheme() === 'dark'; return { themeVars: d ? '--bg:#14262D;--surface:#1D343D;--ink:#EAF5F8;--on-ink:#14262D;--muted:#A9C3CC;--muted2:#97B4BF;--body:#BFD3DA;--chip:#28424C;--chip2:#223A44;--line:#2F4A55;--line2:#426270;--tint:#2B4651;--acc:#A9CFDB' : '--bg:#fff;--surface:#FFF6F0;--ink:#243C46;--on-ink:#fff;--muted:#43606B;--muted2:#526C77;--body:#2C4A55;--chip:#E4EFF3;--chip2:#F5FAFB;--line:#D8E6EB;--line2:#BFD3DA;--tint:#FFE7DA;--acc:#3F6E7F', themeLabel: d ? 'Light mode' : 'Dark mode', themeIcon: d ? '\u2600' : '\u263E', isDark: d ? 'true' : 'false', knobIcon: d ? '\u263E' : '\u2600', switchStyle: 'flex-shrink:0;position:relative;width:46px;height:26px;border-radius:999px;border:none;padding:0;cursor:pointer;transition:background .25s;background:' + (d ? '#4A7C8E' : '#2C4A55'), knobStyle: 'position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;color:#243C46;font-size:11px;line-height:20px;text-align:center;transition:left .25s;left:' + (d ? '23px' : '3px'), toggleTheme: () => { const n = d ? 'light' : 'dark'; try { localStorage.setItem('ss-theme', n); } catch (e) {} this.setState({ theme: n }); } }; }
  constructor(p){ super(p); this.state = { n: 0, copied: false }; }
  componentDidMount() {
    this.full = 'Hi, I’m Shubham.'; if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { this.setState({ n: this.full.length }); return; }
    this.typer = setInterval(() => { if (this.state.n >= this.full.length) { clearInterval(this.typer); return; } this.setState({ n: this.state.n + 1 }); }, 85);
  }
  componentWillUnmount() { clearInterval(this.typer); clearTimeout(this.ct); }
  renderVals() {
    const full = 'Hi, I’m Shubham.';
    return { ...this.themeVals(),
      typed: full.slice(0, this.state.n),
      copyLabel: this.state.copied ? 'Copied ✓' : 'Copy email',
      copy: () => { try { navigator.clipboard.writeText('shubhamsayon@gmail.com'); } catch (e) {} this.setState({ copied: true }); clearTimeout(this.ct); this.ct = setTimeout(() => this.setState({ copied: false }), 2000); }
    };
  }
}
