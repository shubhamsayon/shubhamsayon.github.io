/* The dotted waves behind the Home introduction: two ribbons of dotted lines that twist and drift slowly. */
(function () {
  var c = document.getElementById('waves'); if (!c || !c.getContext) return;
  var g = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, w = 0, h = 0, seen = true, last = 0, t = 0;
  // lines, dot gap, height in the picture, drift speed, how far the lines fan out
  var RIBBONS = [{ n: 26, gap: 9, y: .60, a: .20, f: 1.15, v: .10, fan: .46, p: 0 }, { n: 22, gap: 10, y: .52, a: .24, f: .85, v: -.07, fan: .60, p: 2.4 }];
  function size() {
    var r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
    w = r.width; h = r.height; c.width = Math.round(w * d); c.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0); draw();
  }
  function draw() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark'; g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.strokeStyle = dark ? '#7FC4D8' : '#80A4C4';
    RIBBONS.forEach(function (R) {
      for (var i = 0; i < R.n; i++) {
        var k = i / (R.n - 1) - .5; g.beginPath();
        for (var x = -10; x <= w + 12; x += 12) {
          var u = x / Math.max(w, 700) * 6.283 * R.f, twist = Math.sin(u * .8 + R.p + t * R.v * 1.4 + 1.1);   // the fan narrows to a knot and opens again
          var y = h * (R.y + R.a * Math.sin(u + R.p + t * R.v) + k * R.fan * twist + .05 * Math.sin(u * 2.1 + k * 3 + t * R.v));
          x < 0 ? g.moveTo(x, y) : g.lineTo(x, y);
        }
        g.globalAlpha = (dark ? .30 : .42) * (.45 + .55 * (1 - Math.abs(k) * 1.6)); g.lineWidth = 1.3 + 1.1 * (i / R.n); g.setLineDash([0.01, R.gap]); g.stroke();
      }
    });
    g.globalAlpha = 1;
  }
  new ResizeObserver(size).observe(c); size(); new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  if (still) return;
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(c);
  requestAnimationFrame(function f(n) { requestAnimationFrame(f); if (!seen || document.hidden || n - last < 40) return; t += Math.min(.1, (n - last) / 1000); last = n; draw(); });
})();
