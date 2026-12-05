/* Interactive logic for journey.html. Renders the template in journey.html. */
class Component extends DCLogic {
  getTheme() { if (this.state && this.state.theme) return this.state.theme; if (this._t === undefined) { let t = null; try { t = localStorage.getItem('ss-theme'); } catch (e) {} if (!t) { try { t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { t = 'light'; } } this._t = t; } return this._t; }
  themeVals() { const d = this.getTheme() === 'dark'; return { themeVars: d ? '--bg:#0B1120;--surface:#141D2F;--ink:#E8EDF5;--on-ink:#0B1120;--muted:#A6B3C7;--muted2:#8D9BB1;--body:#CBD5E1;--chip:#1C2740;--chip2:#18223A;--line:#26324A;--line2:#34425C;--tint:#2B1B14;--acc:#FF8A5C' : '--bg:#EEF2F6;--surface:#fff;--ink:#0F172A;--on-ink:#fff;--muted:#475569;--muted2:#5B6676;--body:#334155;--chip:#F1F5F9;--chip2:#F8FAFC;--line:#E2E8F0;--line2:#CBD5E1;--tint:#FFF1EB;--acc:#B93D12', themeLabel: d ? 'Light mode' : 'Dark mode', themeIcon: d ? '\u2600' : '\u263E', isDark: d ? 'true' : 'false', knobIcon: d ? '\u263E' : '\u2600', switchStyle: 'flex-shrink:0;position:relative;width:46px;height:26px;border-radius:999px;border:none;padding:0;cursor:pointer;transition:background .25s;background:' + (d ? '#C2410C' : '#334155'), knobStyle: 'position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;color:#0F172A;font-size:11px;line-height:20px;text-align:center;transition:left .25s;left:' + (d ? '23px' : '3px'), toggleTheme: () => { const n = d ? 'light' : 'dark'; try { localStorage.setItem('ss-theme', n); } catch (e) {} this.setState({ theme: n }); } }; }

  constructor(p){ super(p); this.state = { i: 0, p: 0, playing: false }; }
  componentDidMount() {
    this.dur = 9000; this.last = Date.now();
    this.tick = setInterval(() => {
      const now = Date.now(); const dt = now - this.last; this.last = now;
      const s = this.state; if (!s.playing) return;
      const D = [6, 13, 9, 9, 11, 13, 9, 12, 13, 15, 7]; const d = D[s.i] * 1000;
      let p = s.p + dt / d;
      if (p >= 1) { if (s.i < 10) this.setState({ i: s.i + 1, p: 0 }); else this.setState({ p: 1, playing: false }); }
      else this.setState({ p });
    }, 200);
  }
  componentWillUnmount() { clearInterval(this.tick); }
  renderVals() {
    const Y = ["Start", "2016", "2018", "2019", "2019", "2020", "2023", "2023", "2024", "2025", "Thanks"];
    const s = this.state; const n = Y.length;
    const flags = {}; for (let k = 0; k < n; k++) flags['s' + k] = s.i === k;
    const dk = this.getTheme() === 'dark';
    return { ...this.themeVals(), ...flags,
      stageVars: dk ? '--sbg:#0B1220;--sgrid:rgba(255,255,255,.06);--sink:#F8FAFC;--sbody:#CBD5E1;--skick:#FF8A5C;--skey:#FFB497;--schip:#1F2937;--schipline:#475569;--schiptext:#F8FAFC;--sctrl:#111827;--sline:#1E293B;--smuted:#94A3B8;--sseg:#334155;--sbtn:#F8FAFC' : '--sbg:#FFFFFF;--sgrid:rgba(15,23,42,.07);--sink:#0F172A;--sbody:#334155;--skick:#B93D12;--skey:#B93D12;--schip:#F1F5F9;--schipline:#CBD5E1;--schiptext:#0F172A;--sctrl:#F8FAFC;--sline:#E2E8F0;--smuted:#5B6676;--sseg:#E2E8F0;--sbtn:#0F172A',
      counter: String(s.i).padStart(2, '0') + ' / ' + String(n - 1).padStart(2, '0'),
      segs: Y.map((y, k) => ({ year: y, aria: 'Go to chapter ' + k + ', ' + y, pick: () => this.setState({ i: k, p: 0 }),
        fill: 'display:block;height:5px;border-radius:5px;background:#C2410C;transition:width .2s linear;width:' + (k < s.i ? 100 : (k === s.i ? Math.round(s.p * 100) : 0)) + '%',
        lab: 'font:500 11px JetBrains Mono,monospace;text-align:center;white-space:nowrap;overflow:hidden;color:' + (k === s.i ? 'var(--skick)' : 'var(--smuted)') })),
      playing: s.playing, paused: !s.playing, playAria: s.playing ? 'Pause story' : 'Play story',
      status: s.playing ? 'Playing · chapter ' + s.i + ' of ' + (n - 1) : (s.i === n - 1 && s.p >= 1 ? 'The end. Thanks for watching!' : 'Paused · press play'),
      toggle: () => { this.last = Date.now(); if (s.i === n - 1 && s.p >= 1) this.setState({ i: 0, p: 0, playing: true }); else this.setState({ playing: !s.playing }); },
      prev: () => this.setState({ i: Math.max(0, s.i - 1), p: 0 }),
      next: () => this.setState({ i: Math.min(n - 1, s.i + 1), p: 0 }),
      restart: () => { this.last = Date.now(); this.setState({ i: 0, p: 0, playing: true }); }
    };
  }
}
