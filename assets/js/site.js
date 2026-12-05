/*
  Site-wide behaviour:
  - sections fade up as they scroll into view; one-off animations start then
  - animations pause while off screen (saves battery and keeps phones smooth)
  - "reduce motion" settles every animation, including SVG ones
  - hand-drawn highlights (Rough Notation) on elements with data-rn="underline|highlight|circle|box"
  - keeps the page colours in step with the light/dark theme
  - privacy-friendly page-view counting (GoatCounter): no cookies, nothing stored on the
    visitor's device, skipped for visitors who send Do Not Track or Global Privacy Control
*/
(function () {
  'use strict';

  /* ---------- Settings: edit these two lines ---------- */
  var GOATCOUNTER_CODE = 'shubhamsayon';          // e.g. 'shubhamsayon' for shubhamsayon.goatcounter.com. Empty = analytics off.
  var LIVE_HOSTS = ['shubhamsayon.com', 'www.shubhamsayon.com', 'shubhamsayon.github.io']; // add your domain here, e.g. 'shubhamsayon.com', 'www.shubhamsayon.com'
  /* ---------------------------------------------------- */

  var isLive = LIVE_HOSTS.indexOf(location.hostname) !== -1;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Clickjacking protection: on the live site, refuse to be shown inside another site's frame.
  if (isLive && window.top !== window.self) {
    document.documentElement.style.display = 'none';
    try { window.top.location = window.self.location.href; } catch (e) {}
  }

  // Privacy-friendly page-view counting.
  function countPageView() {
    if (!GOATCOUNTER_CODE || !isLive) return;
    var dnt = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
    if (dnt) return;
    var ref = '';
    try { if (document.referrer && new URL(document.referrer).hostname !== location.hostname) ref = document.referrer; } catch (e) {}
    var q = 'p=' + encodeURIComponent(location.pathname) +
      '&t=' + encodeURIComponent(document.title) +
      '&r=' + encodeURIComponent(ref) +
      '&s=' + encodeURIComponent(screen.width) +
      '&rnd=' + Math.random().toString(36).slice(2);
    var img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = 'https://' + GOATCOUNTER_CODE + '.goatcounter.com/count?' + q;
  }

  function restartAnimations(section) {
    if (reduce) return;
    if (section.getAnimations) {
      section.getAnimations({ subtree: true }).forEach(function (a) {
        if (a.effect && a.effect.getTiming && a.effect.getTiming().iterations !== Infinity) { a.cancel(); a.play(); }
      });
    }
    section.querySelectorAll('svg').forEach(function (svg) {
      if (svg.setCurrentTime && svg.querySelector('animate,animateTransform,animateMotion')) svg.setCurrentTime(0);
    });
  }

  function setPaused(section, paused) {
    section.classList.toggle('is-off', paused);
    section.querySelectorAll('svg').forEach(function (svg) {
      if (!svg.pauseAnimations || reduce) return;
      if (paused) svg.pauseAnimations(); else svg.unpauseAnimations();
    });
  }

  function settleSvg(rootEl) {
    // Reduce motion: jump every SVG animation to its finished state and stop it.
    rootEl.querySelectorAll('svg').forEach(function (svg) {
      if (!svg.setCurrentTime || !svg.querySelector('animate,animateTransform,animateMotion')) return;
      if (svg.getAttribute('data-settled')) return;
      svg.setAttribute('data-settled', '1');
      svg.setCurrentTime(60);
      svg.pauseAnimations();
    });
  }

  var revealIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('rv-in');
      revealIO.unobserve(e.target);
      restartAnimations(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;

  var pauseIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { setPaused(e.target, !e.isIntersecting); });
  }, { rootMargin: '120px 0px 120px 0px' }) : null;

  var rnIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      rnIO.unobserve(e.target);
      annotate(e.target);
    });
  }, { threshold: 0.6 }) : null;

  function annotate(el) {
    if (!window.RoughNotation || el.hasAttribute('data-rn-done')) return;
    el.setAttribute('data-rn-done', '');
    var type = el.getAttribute('data-rn') || 'underline';
    window.RoughNotation.annotate(el, {
      type: type,
      color: type === 'highlight' ? 'rgba(229,83,31,.22)' : '#E5531F',
      strokeWidth: type === 'highlight' ? 1 : 2.5,
      padding: type === 'circle' ? 8 : 3,
      iterations: 2,
      animate: !reduce,
      animationDuration: 900,
      multiline: true
    }).show();
  }

  var THEMES = {
    light: '--bg:#EEF2F6;--surface:#fff;--ink:#0F172A;--on-ink:#fff;--muted:#475569;--muted2:#5B6676;--body:#334155;--chip:#F1F5F9;--chip2:#F8FAFC;--line:#E2E8F0;--line2:#CBD5E1;--tint:#FFF1EB;--acc:#B93D12',
    dark: '--bg:#0B1120;--surface:#141D2F;--ink:#E8EDF5;--on-ink:#0B1120;--muted:#A6B3C7;--muted2:#8D9BB1;--body:#CBD5E1;--chip:#1C2740;--chip2:#18223A;--line:#26324A;--line2:#34425C;--tint:#2B1B14;--acc:#FF8A5C'
  };
  function syncTheme() {
    var t = 'light';
    try { t = localStorage.getItem('ss-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) {}
    document.documentElement.setAttribute('style', THEMES[t] + ';color-scheme:' + t + ';background:' + (t === 'dark' ? '#0B1120' : '#EEF2F6'));
    document.documentElement.setAttribute('data-theme', t);
  }

  window.SiteFX = {
    afterRender: function (rootEl) {
      syncTheme();
      if (reduce) settleSvg(rootEl);
      rootEl.querySelectorAll('main > section:not([data-fx])').forEach(function (s) {
        s.setAttribute('data-fx', '1');
        if (revealIO && !reduce) revealIO.observe(s); else s.classList.add('rv-in');
        if (pauseIO) pauseIO.observe(s);
      });
      rootEl.querySelectorAll('[data-rn]:not([data-rn-done])').forEach(function (el) {
        if (rnIO) rnIO.observe(el); else annotate(el);
      });
    }
  };

  if (document.readyState === 'complete') countPageView();
  else window.addEventListener('load', countPageView);
})();
