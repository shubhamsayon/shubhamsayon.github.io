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
      color: type === 'highlight' ? (document.documentElement.getAttribute('data-theme') === 'dark' ? 'rgba(244,160,122,.3)' : 'rgba(250,176,140,.5)') : '#F29A72',
      strokeWidth: type === 'highlight' ? 1 : 2.5,
      padding: type === 'circle' ? 8 : 3,
      iterations: 2,
      animate: !reduce,
      animationDuration: 900,
      multiline: true
    }).show();
  }

  var THEMES = {
    light: '--bg:#fff;--surface:#FFF6F0;--ink:#18343F;--on-ink:#fff;--muted:#43606B;--muted2:#526C77;--body:#2C4A55;--chip:#E4EFF3;--chip2:#F5FAFB;--line:#D8E6EB;--line2:#BFD3DA;--tint:#FFE7DA;--acc:#1F6B82',
    dark: '--bg:#04202A;--surface:#0A303D;--ink:#EAF5F8;--on-ink:#04202A;--muted:#A9C3CC;--muted2:#8DABB6;--body:#BFD3DA;--chip:#123C4A;--chip2:#0E3542;--line:#174554;--line2:#25596A;--tint:#0F3F4E;--acc:#8FD3E2'
  };
  function syncTheme() {
    var t = 'light';
    try { t = localStorage.getItem('ss-theme') || ('light'); } catch (e) {}
    document.documentElement.setAttribute('style', THEMES[t] + ';color-scheme:' + t + ';background:' + (t === 'dark' ? '#04202A' : '#FFFFFF'));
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
