/* Sayo, the friendly guide in the corner of every page. */
class SayoGuide extends DCLogic {
  constructor(p){ super(p); this.state = { open: false, shown: false, i: 0, look: 0, hidden: false }; }
  tips() {
    const T = {
      home: ['Hi, I’m Sayo! I’ll show you around Shubham’s portfolio.', 'Those numbers count up. Hover any card to see it lift.', 'Watch the jargon turn into plain English. That’s his job, live.', 'Try the checkpoint quiz. There are no wrong answers!'],
      work: ['Three worlds, one page. Click an orb to fly in.', 'Drag the rings to spin them, or pull a book off the shelf.'],
      academy: ['This academy is live. The link is on the right.', 'Click a role in the learning map to highlight its path.', 'Every module ends the same way: watch, check, read, do.'],
      cert: ['Watch certificates flow through version 1.', 'Click each stage to follow the decision.', 'Here’s how he scored the providers.'],
      journey: ['Sit back. Shubham tells it like a film.', 'Prefer to read? Switch to the storybook and turn the pages.'],
      about: ['Meet Shubham. Scroll to follow his path.', 'Point at a floor and Shubham takes the lift there.', 'Three campuses, three Shubhams. Spot the graduation cap!'],
      contact: ['Suggest a day and a time. Shubham confirms by email.', 'In a hurry? Email is the fastest way.']
    };
    return T[this.props.page] || T.home;
  }
  componentDidMount() {
    if (window.innerWidth > 720 && !/work|journey|contact/.test(this.props.page)) this.t1 = setTimeout(() => { if (!this.state.hidden) this.setState({ open: true }); setTimeout(() => this.setState({ shown: true }), 30); this.t3 = setTimeout(() => { if (!this.touched) this.setState({ open: false, shown: false }); }, 7000); }, 1200);
    this.last = 0;
    this.onScroll = () => {
      const el = document.scrollingElement || document.documentElement;
      const max = el.scrollHeight - window.innerHeight;
      const f = max > 0 ? el.scrollTop / max : 0;
      const n = this.tips().length;
      const i = Math.min(n - 1, Math.floor(f * n));
      const look = el.scrollTop > this.last ? 1 : -1;
      this.last = el.scrollTop;
      clearTimeout(this.t2); this.t2 = setTimeout(() => this.setState({ look: 0 }), 600);
      if (i !== this.state.i || look !== this.state.look) this.setState({ i, look });
    };
    window.addEventListener('scroll', this.onScroll, { passive: true });
  }
  componentWillUnmount() { clearTimeout(this.t1); clearTimeout(this.t2); window.removeEventListener('scroll', this.onScroll); }
  renderVals() {
    const T = this.tips(); const s = this.state;
    const dy = s.look === 1 ? 2.5 : (s.look === -1 ? -2.5 : 0);
    return {
      open: s.open, tip: T[s.i], tipLabel: (s.i + 1) + '/' + T.length,
      p1x: 39, p2x: 59, py: 57 + dy,
      bubbleStyle: 'pointer-events:auto;width:280px;box-sizing:border-box;background:var(--surface,#fff);border:1.5px solid var(--ink,#12293E);border-radius:16px;padding:14px 16px;box-shadow:5px 5px 0 var(--ink,#12293E);transition:opacity .35s ease, transform .35s ease;transform-origin:bottom right;' + (s.shown ? 'opacity:1;transform:none' : 'opacity:0;transform:translateY(8px) scale(.96)'),
      charStyle: 'pointer-events:auto;background:transparent;border:none;padding:0;cursor:pointer;transition:transform .3s ease;transform:' + (s.open ? 'scale(1)' : 'scale(.72)') + ';transform-origin:bottom right',
      btnLabel: s.open ? 'Sayo, your guide' : 'Sayo, your guide: show a tip',
      next: () => { this.touched = true; this.setState({ i: (s.i + 1) % T.length }); },
      hide: () => this.setState({ open: false, shown: false, hidden: true }),
      toggle: () => { if (s.open) { this.setState({ open: false, shown: false, hidden: true }); } else { this.setState({ open: true, hidden: false }); setTimeout(() => this.setState({ shown: true }), 30); } }
    };
  }
}
