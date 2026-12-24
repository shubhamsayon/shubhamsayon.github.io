/* Interactive logic for case-certificates.html. Renders the template in case-certificates.html. */
class Component extends DCLogic {
  getTheme() { if (this.state && this.state.theme) return this.state.theme; if (this._t === undefined) { let t = null; try { t = localStorage.getItem('ss-theme'); } catch (e) {} if (!t) { try { t = 'light'; } catch (e) { t = 'light'; } } this._t = t; } return this._t; }
  themeVals() { const d = this.getTheme() === 'dark'; return { themeVars: d ? '--bg:#0D1F33;--surface:#12293E;--ink:#FAFAF9;--on-ink:#0D1F33;--muted:#A9BFD2;--muted2:#8FA9C0;--body:#BDD3DD;--chip:#1B3A54;--chip2:#16324A;--line:#24435E;--line2:#3B5D7C;--tint:#1B3F5E;--acc:#F79B33' : '--bg:#FAFAF9;--surface:#FFFFFF;--ink:#12293E;--on-ink:#fff;--muted:#42607C;--muted2:#4A657F;--body:#2C4459;--chip:#DEE9EF;--chip2:#F5F8FA;--line:#E3EAEF;--line2:#BDD3DD;--tint:#FEF6EE;--acc:#AD540B', themeLabel: d ? 'Light mode' : 'Dark mode', themeIcon: d ? '\u2600' : '\u263E', isDark: d ? 'true' : 'false', knobIcon: d ? '\u263E' : '\u2600', switchStyle: 'flex-shrink:0;position:relative;width:46px;height:26px;border-radius:999px;border:none;padding:0;cursor:pointer;transition:background .25s;background:' + (d ? '#4DABC4' : '#2C4459'), knobStyle: 'position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;color:#12293E;font-size:11px;line-height:20px;text-align:center;transition:left .25s;left:' + (d ? '23px' : '3px'), toggleTheme: () => { const n = d ? 'light' : 'dark'; try { localStorage.setItem('ss-theme', n); } catch (e) {} this.setState({ theme: n }); } }; }
  constructor(p){ super(p); this.state = { st: 0, step: 0 }; }
  renderVals() {
    const S = [
      ['Problem', 'Learners who passed an academy quiz should get a certificate automatically. Doing it by hand wouldn’t scale.', 'Name the manual step that won’t scale before you automate it.'],
      ['Build', 'I built a no-code pipeline that worked end to end, from quiz result to emailed certificate.', 'A prototype is the fastest way to learn the real requirements.'],
      ['Constraint', 'The company standardises on Microsoft 365. The reliable Power Automate version needed premium licences, and the workarounds weren’t dependable.', 'Fit beats cleverness.'],
      ['Buy', 'I compared dedicated certification providers, sent each the same detailed questions, and brought the best fit to the team.', 'Ask security questions early. They decide more than features do.']
    ];
    const P = [
      ['Quiz passed', 'Tally', '1', 'A learner passes the end-of-module quiz in Tally.'],
      ['Catch result', 'Make', '2', 'Make picks up the learner’s name, course and score.'],
      ['Fill template', 'Google Slides', '3', 'A certificate template is copied and filled in.'],
      ['Save PDF', 'Google Slides', '4', 'The certificate is exported as a PDF.'],
      ['Email it', 'Gmail', '5', 'The learner gets the certificate by email, automatically.']
    ];
    const s = this.state;
    return { ...this.themeVals(),
      steps: P.map((x, i) => ({ label: x[0], tool: x[1], icon: x[2], pick: () => this.setState({ step: i }),
        wrap: 'background:none;border:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0;flex:1 1 0;min-width:0',
        dot: 'width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:600 16px Open Sans,sans-serif;animation-delay:' + (i * 1) + 's;' + (i === s.step ? 'background:#E07820;color:#fff;border:2px solid #4DABC4' : 'background:var(--panel-box);color:var(--panel-ink);border:2px solid var(--panel-line)') })),
      stepNum: s.step + 1, stepText: P[s.step][3],
      fill: 'height:4px;border-radius:4px;background:#E07820;transition:width .5s ease;width:' + Math.round(s.st / (S.length - 1) * 100) + '%',
      stages: S.map((x, i) => ({ label: x[0], pick: () => this.setState({ st: i }),
        dot: 'width:26px;height:26px;border-radius:50%;box-sizing:border-box;transition:all .3s;' + (i <= s.st ? 'background:#E07820;border:3px solid #4DABC4' : 'background:var(--surface);border:3px solid var(--line2)') + (i === s.st ? ';box-shadow:0 0 0 6px rgba(77,171,196,.2)' : '') })),
      stBody: S[s.st][1], stLesson: S[s.st][2]
    };
  }
}
