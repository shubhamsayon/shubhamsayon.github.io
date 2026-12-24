/* Interactive logic for index.html. Renders the template in index.html. */
class Component extends DCLogic {
  getTheme() { if (this.state && this.state.theme) return this.state.theme; if (this._t === undefined) { let t = null; try { t = localStorage.getItem('ss-theme'); } catch (e) {} if (!t) { try { t = 'light'; } catch (e) { t = 'light'; } } this._t = t; } return this._t; }
  themeVals() { const d = this.getTheme() === 'dark'; return { themeVars: d ? '--bg:#0D1F33;--surface:#12293E;--ink:#FAFAF9;--on-ink:#0D1F33;--muted:#A9BFD2;--muted2:#8FA9C0;--body:#BDD3DD;--chip:#1B3A54;--chip2:#16324A;--line:#24435E;--line2:#3B5D7C;--tint:#1B3F5E;--acc:#F79B33' : '--bg:#FAFAF9;--surface:#FFFFFF;--ink:#12293E;--on-ink:#fff;--muted:#42607C;--muted2:#4A657F;--body:#2C4459;--chip:#DEE9EF;--chip2:#F5F8FA;--line:#E3EAEF;--line2:#BDD3DD;--tint:#FEF6EE;--acc:#AD540B', themeLabel: d ? 'Light mode' : 'Dark mode', themeIcon: d ? '\u2600' : '\u263E', isDark: d ? 'true' : 'false', knobIcon: d ? '\u263E' : '\u2600', switchStyle: 'flex-shrink:0;position:relative;width:46px;height:26px;border-radius:999px;border:none;padding:0;cursor:pointer;transition:background .25s;background:' + (d ? '#4DABC4' : '#2C4459'), knobStyle: 'position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;color:#12293E;font-size:11px;line-height:20px;text-align:center;transition:left .25s;left:' + (d ? '23px' : '3px'), toggleTheme: () => { const n = d ? 'light' : 'dark'; try { localStorage.setItem('ss-theme', n); } catch (e) {} this.setState({ theme: n }); } }; }
  constructor(p){ super(p); this.state = { t: 0, plain: false, pair: 0, auto: true, q: 0, picked: null }; }
  componentDidMount() {
    this.runCount = () => {
      if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { this.setState({ t: 1 }); return; } cancelAnimationFrame(this.raf); const start = performance.now(); const dur = 2200;
      const step = (now) => { const t = Math.max(0, Math.min(1, (now - start) / dur)); this.setState({ t }); if (t < 1) this.raf = requestAnimationFrame(step); };
      this.setState({ t: 0 }); this.raf = requestAnimationFrame(step);
    };
    try {
      this.io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting && !this.seen) { this.seen = true; this.runCount(); } if (!e.isIntersecting && this.seen && this.state.t >= 1) { this.seen = false; } }); }, { threshold: 0.15 });
      if (this.statsEl) this.io.observe(this.statsEl); else this.runCount();
    } catch (e) { this.runCount(); }
    this.cycle = setInterval(() => { if (!this.state.auto || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return; const s = this.state; this.setState(s.plain ? { plain: false, pair: (s.pair + 1) % 3 } : { plain: true }); }, 3200);
  }
  componentWillUnmount() { cancelAnimationFrame(this.raf); clearInterval(this.cycle); if (this.io) this.io.disconnect(); }
  renderVals() {
    const P = [
      ['Configure suppression logic across heterogeneous list-ingestion workflows to enforce multi-jurisdictional calling compliance.', 'Upload your call list. We remove the numbers you’re not allowed to call.'],
      ['Instantiate a comprehension over an iterable to conditionally filter heterogeneous collections.', 'Keep only the items you want, in one line of Python.'],
      ['Ground model outputs via retrieval-augmented generation over vector-embedded corpora.', 'Give the AI your documents, so its answers come from them.']
    ];
    const Q = [
      ['Where do new users get stuck with your product?', [['Getting started','That’s where most learners quit. I design first wins.'],['Beyond the basics','A learning-path problem. I build role-based tracks.'],['Not sure','Then that’s the first thing worth finding out.']]],
      ['How do your users prefer to learn?', [['Docs','Good docs are a product.'],['Video','Short video is my favourite format.'],['Both','Same here. One source, many formats.']]],
      ['Who needs to understand your product?', [['Developers','I’ve taught developers for years.'],['Business users','I turn workflows into plain steps.'],['Both','My favourite kind of challenge.']]]
    ];
    const s = this.state;
    const e = 1 - Math.pow(1 - s.t, 3);
    const done = s.q >= Q.length;
    const cq = done ? Q[0] : Q[s.q];
    const ob = 'border-radius:999px;padding:11px 18px;font:500 14px Open Sans,sans-serif;cursor:pointer;';
    return { ...this.themeVals(), statsRef: (el) => { this.statsEl = el; },
      n1: Math.round(10 * e), n2: Math.round(290 * e), n3: Math.round(50 * e),
      dotsW: Math.round(58 * e) * 10,
      blocks: Array.from({ length: 10 }, (_, i) => ({ style: 'transition:opacity .25s,transform .25s;opacity:' + (i < Math.round(10 * e) ? 1 : .16) + ';transform:' + (i < Math.round(10 * e) ? 'none' : 'scale(.7)') })),
      ba1: 'background:var(--line);width:' + Math.round(100 * Math.min(1, e * 1.6)) + '%', ba2: 'background:#E07820;width:' + Math.round(50 * e) + '%',
      shownText: s.plain ? P[s.pair][1] : P[s.pair][0],
      modeLabel: s.plain ? 'PLAIN ENGLISH' : 'JARGON',
      pairLabel: (s.pair + 1) + ' / 3',
      textStyle: s.plain ? 'margin:18px 0 0;font-family:Montserrat,sans-serif;font-size:25px;line-height:1.3;color:var(--panel-ink);min-height:120px' : 'margin:18px 0 0;font-size:17px;line-height:1.6;color:var(--panel-mute);text-decoration:line-through;text-decoration-color:#4DABC4;min-height:120px',
      toggleLabel: s.plain ? 'Show the jargon' : 'Translate it',
      toggle: () => this.setState({ plain: !s.plain, auto: false }),
      nextPair: () => this.setState({ pair: (s.pair + 1) % 3, plain: false, auto: false }),
      quizOn: !done, quizDone: done, quizLabel: done ? 'COMPLETE' : 'QUESTION ' + (s.q + 1) + ' OF 3',
      qdots: Q.map((x, i) => ({ style: 'width:22px;height:6px;border-radius:6px;background:' + (i < s.q || done ? '#E07820' : (i === s.q ? '#BDD3DD' : '#E3EAEF')) })),
      question: cq[0],
      options: cq[1].map((o, i) => ({ label: o[0], pick: () => this.setState({ picked: i }),
        style: ob + (s.picked === i ? 'background:var(--ink);color:var(--on-ink);border:1.5px solid var(--ink)' : 'background:var(--surface);color:var(--ink);border:1.5px solid var(--line2)') })),
      showReply: s.picked !== null, reply: s.picked !== null ? cq[1][s.picked][1] : '',
      nextQ: () => this.setState({ q: s.q + 1, picked: null })
    };
  }
}
