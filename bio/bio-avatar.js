(function () {
  var stage = document.getElementById('avatar-stage');
  var cv = document.getElementById('avatar-fx');
  if (!stage || !cv) return;

  var q = new URLSearchParams(location.search);
  var seek = q.has('seek') ? +q.get('seek') : null;
  var forceFx = q.has('fx');

  function allowMotion() {
    if (forceFx || seek !== null) return true;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (c && (c.saveData || c.effectiveType === 'slow-2g' || c.effectiveType === '2g')) return false;
    if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2) return false;
    return true;
  }

  if (!allowMotion()) return;

  var s = document.createElement('script');
  s.src = 'avatar-points-closeup.js';
  s.onload = start;
  s.onerror = function () { /* keep static image */ };
  document.head.appendChild(s);

  function unpack() {
    var raw = window.AVATAR_POINTS && AVATAR_POINTS.closeup;
    if (!raw || !raw.b) return null;
    var bin = atob(raw.b);
    var buf = new ArrayBuffer(bin.length);
    var u8 = new Uint8Array(buf);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    var dv = new DataView(buf);
    var n0 = bin.length / 10;
    var pts = new Array(n0);
    for (let i = 0; i < n0; i++) {
      var o = i * 10;
      var x = dv.getInt16(o) / 10000;
      var y = dv.getInt16(o + 2) / 10000;
      var a = Math.atan2(y, x);
      var spin = a * 2.2 + (i % 13) * 0.5;
      var rad = 1.28 + (i % 9) * 0.07;
      pts[i] = {
        x: x, y: y,
        r: dv.getUint8(o + 5), g: dv.getUint8(o + 6), b: dv.getUint8(o + 7),
        ch: String.fromCharCode(dv.getUint8(o + 9)),
        sx: Math.cos(spin) * rad, sy: Math.sin(spin) * rad * 0.82,
        delay: ((a + Math.PI) / (Math.PI * 2)) * 0.26 + Math.hypot(x, y) * 0.08 + (i % 17) / 17 * 0.05,
        ox: 0, oy: 0, vx: 0, vy: 0
      };
    }
    return { pts: pts, aspect: raw.aspect || 1, grid: raw.grid };
  }

  function start() {
    var model = unpack();
    if (!model) return;
    var pts = model.pts, grid = model.grid;
    var ctx = cv.getContext('2d', { alpha: false });
    if (!ctx) return;
    var DUR = 2000;
    var W = 0, dpr = 1, mx = 0, my = 0, tx = 0, ty = 0, px = -9999, py = -9999, t0 = 0, raf = 0;

    function resize() {
      var rec = stage.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = Math.max(1, rec.width);
      cv.width = W * dpr;
      cv.height = W * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function ease(t) { return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3); }
    function draw(ms) {
      ctx.fillStyle = '#F4F4EE';
      ctx.fillRect(0, 0, W, W);
      var S = W / 2;
      var cell = (2 * S) / grid;
      var fs0 = cell * (W < 400 ? 2.15 : 1.55);
      var tSec = (seek !== null ? seek : ms) / 1000;
      var assembled = tSec >= DUR / 1000;
      var travel = DUR / 1000 - 0.4;
      mx += (tx - mx) * 0.08;
      my += (ty - my) * 0.08;
      var cx = W / 2, cy = W / 2;
      var R = W < 400 ? 56 : 80;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var u = assembled ? 1 : ease((tSec - p.delay) / travel);
        var x = p.sx + (p.x - p.sx) * u;
        var y = p.sy + (p.y - p.sy) * u;
        if (u < 1) {
          var swirl = (1 - u) * 1.4, ca = Math.cos(swirl), sa = Math.sin(swirl);
          var rx = x * ca - y * sa; y = x * sa + y * ca; x = rx;
        }
        if (assembled && seek === null) { x += mx * 0.04; y += my * 0.04; }
        var sx = cx + x * S, sy = cy + y * S;
        if (u > 0.85 && seek === null) {
          var dx = sx + p.ox - px, dy = sy + p.oy - py, dd = Math.hypot(dx, dy);
          if (dd < R) { var k = (1 - dd / R) * 4.2; p.vx += dx / (dd + 1) * k; p.vy += dy / (dd + 1) * k; }
          p.vx += -p.ox * 0.09; p.vy += -p.oy * 0.09; p.vx *= 0.86; p.vy *= 0.86;
          p.ox += p.vx; p.oy += p.vy;
          sx += p.ox; sy += p.oy;
        }
        ctx.globalAlpha = assembled ? 1 : Math.min(1, 0.55 + 0.45 * Math.max(u, 0));
        ctx.fillStyle = 'rgb(' + p.r + ',' + p.g + ',' + p.b + ')';
        if (u >= 0.9) {
          var w = cell * 0.90;
          ctx.fillRect(sx - w / 2, sy - w / 2, w, w);
        }
        ctx.font = 'bold ' + Math.max(W < 400 ? 6 : 4.5, fs0).toFixed(1) + 'px ui-monospace,Menlo,Consolas,monospace';
        ctx.fillText(p.ch, sx, sy);
      }
      ctx.globalAlpha = 1;
    }
    function frame(now) {
      if (!t0) t0 = now;
      draw(now - t0);
      if (seek !== null) return;
      raf = requestAnimationFrame(frame);
    }
    function setP(e) {
      var r = cv.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      tx = (px / W - 0.5) * 0.8; ty = (py / W - 0.5) * 0.8;
    }
    cv.addEventListener('pointermove', setP, { passive: true });
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); setP(e); }, { passive: true });
    cv.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') { px = py = -9999; tx = ty = 0; } });
    cv.addEventListener('pointerleave', function () { px = py = -9999; tx = ty = 0; });
    addEventListener('resize', function () { resize(); if (seek !== null) draw(seek); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (seek === null) { t0 = 0; raf = requestAnimationFrame(frame); }
    });
    resize();
    if (seek !== null) stage.classList.add('no-fade');
    stage.classList.add('is-ready');
    if (seek !== null) draw(seek);
    else raf = requestAnimationFrame(frame);
  }
})();
