/*
  dc-lite: a tiny runtime for this site's interactive pages.

  Each page has an HTML template (in a <script type="text/x-template">) and a
  small Component class with renderVals(). The template supports:
    {{ path }}                        insert a value (escaped)
    attr="{{ fn }}" on onClick etc.   attach an event handler
    <sc-if value="{{ cond }}">        show a block when cond is truthy
    <sc-for list="{{ items }}" as="x"> repeat a block for each item
  On every setState() the page is re-rendered and patched in place with
  morphdom, so only what changed is touched and running animations keep going.
*/
(function (root) {
  'use strict';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function look(scope, path) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  function holePath(v) {
    var m = /^\{\{\s*([^}]+?)\s*\}\}$/.exec(v || '');
    return m ? m[1] : null;
  }

  function attrsOf(openTag) {
    var o = {};
    openTag.replace(/([\w-]+)="([^"]*)"/g, function (_, k, v) { o[k] = v; });
    return o;
  }

  function findClose(t, tag, from) {
    var depth = 1, re = new RegExp('<(/?)' + tag + '\\b', 'g'), m;
    re.lastIndex = from;
    while ((m = re.exec(t))) {
      depth += m[1] ? -1 : 1;
      if (depth === 0) return m.index;
    }
    throw new Error('dc-lite: unclosed <' + tag + '>');
  }

  var EVENT = { onclick: 'click', onmouseenter: 'mouseenter', onfocus: 'focus', onchange: 'change', oninput: 'input' };

  function holes(t, scope, ctx) {
    t = t.replace(/(\s)([A-Za-z][\w:-]*)="\{\{\s*([^}]+?)\s*\}\}"/g, function (all, sp, name, path) {
      var v = look(scope, path);
      if (typeof v === 'function') {
        var id = ctx.fns.push(v) - 1;
        if (name === 'ref') return sp + 'data-dc-ref="' + id + '"';
        var ev = EVENT[name.toLowerCase()];
        return ev ? sp + 'data-dc-on-' + ev + '="' + id + '"' : '';
      }
      if (v === false || v == null) return '';
      return sp + name + '="' + esc(v) + '"';
    });
    return t.replace(/\{\{\s*([^}]+?)\s*\}\}/g, function (a, p) {
      var v = look(scope, p);
      return v == null ? '' : esc(v);
    });
  }

  function render(t, scope, ctx) {
    var out = '', i = 0, re = /<(sc-for|sc-if)\b[^>]*>/g, m;
    while ((m = re.exec(t))) {
      out += holes(t.slice(i, m.index), scope, ctx);
      var tag = m[1], openEnd = m.index + m[0].length, close = findClose(t, tag, openEnd);
      var inner = t.slice(openEnd, close), a = attrsOf(m[0]);
      if (tag === 'sc-if') {
        if (look(scope, holePath(a.value))) out += render(inner, scope, ctx);
      } else {
        var list = look(scope, holePath(a.list)) || [], as = a.as || 'item';
        for (var k = 0; k < list.length; k++) {
          var s = Object.create(scope);
          s[as] = list[k];
          s.$index = k;
          out += render(inner, s, ctx);
        }
      }
      i = close + tag.length + 3;
      re.lastIndex = i;
    }
    return out + holes(t.slice(i), scope, ctx);
  }

  function DCLogic(props) { this.props = props || {}; }
  DCLogic.prototype.setState = function (p) {
    var next = typeof p === 'function' ? p(this.state, this.props) : p;
    this.state = Object.assign({}, this.state || {}, next);
    if (this.__schedule) this.__schedule();
  };
  DCLogic.prototype.forceUpdate = function () { if (this.__schedule) this.__schedule(); };

  function bind(el, ctx) {
    var evs = ['click', 'mouseenter', 'focus', 'change', 'input'];
    el.querySelectorAll('[data-dc-on-click],[data-dc-on-mouseenter],[data-dc-on-focus],[data-dc-on-change],[data-dc-on-input]').forEach(function (n) {
      evs.forEach(function (ev) {
        var id = n.getAttribute('data-dc-on-' + ev);
        n['on' + ev] = id == null ? null : ctx.fns[+id];
      });
    });
    el.querySelectorAll('[data-dc-ref]').forEach(function (n) { ctx.fns[+n.getAttribute('data-dc-ref')](n); });
  }

  function mount(el, template, Comp, props) {
    var c = new Comp(props || {});
    var pending = false;
    function paint() {
      var ctx = { fns: [] };
      var html = render(template, c.renderVals(), ctx);
      root.morphdom(el, '<div>' + html + '</div>', {
        childrenOnly: true,
        onBeforeElUpdated: function (from, to) {
          if (from.hasAttribute && from.hasAttribute('data-island')) return false; // drawn by its own module
          if (from.classList && from.classList.contains('rv-in')) to.classList.add('rv-in');
          if (from.hasAttribute && from.hasAttribute('data-rn-done')) to.setAttribute('data-rn-done', '');
          if (from.hasAttribute && from.hasAttribute('data-fx')) to.setAttribute('data-fx', '1');
          if (from.classList && from.classList.contains('is-off')) to.classList.add('is-off');
          if (from.hasAttribute && from.hasAttribute('data-settled')) to.setAttribute('data-settled', '1');
          return !from.isEqualNode(to);
        },
        onBeforeNodeDiscarded: function (n) {
          return !(n.classList && n.classList.contains('rough-annotation'));
        }
      });
      bind(el, ctx);
      if (root.SiteFX) root.SiteFX.afterRender(el);
    }
    c.__schedule = function () {
      if (pending) return;
      pending = true;
      Promise.resolve().then(function () { pending = false; paint(); });
    };
    paint();
    if (c.componentDidMount) c.componentDidMount();
    return c;
  }

  var api = { render: render, DCLogic: DCLogic, mount: mount };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DCLite = api;
  root.DCLogic = DCLogic;
})(typeof window !== 'undefined' ? window : globalThis);
