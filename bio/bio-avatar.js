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
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    var dv = new DataView(buf);
    var n0 = bin.length / 10;
    var pts = new Array(n0);
    for (var i = 0; i < n0; i++) {
      var o = i * 10;
      var x = dv.getInt16(o) / 10000;
      var y = dv.getInt16(o + 2) / 10000;
      var a = Math.atan2(y, x);
      var spin = a * 2.2 + (i % 13) * 0.5;
      var rad = 1.28 + (i % 9) * 0.07;
      var r = dv.getUint8(o + 5), g = dv.getUint8(o + 6), b = dv.getUint8(o + 7);
      pts[i] = {
        x: x, y: y,
        r: r, g: g, b: b,
        color: 'rgb(' + r + ',' + g + ',' + b + ')',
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
    var pts = model.pts, grid = model.grid, nPts = pts.length;
    var ctx = cv.getContext('2d', { alpha: false });
    if (!ctx) return;
    var DUR = 2000;
    var W = 0, dpr = 1, mx = 0, my = 0, tx = 0, ty = 0, px = -9999, py = -9999, t0 = 0, raf = 0, lastTs = 0;
    var settledBmp = null, cell = 1, fs = 6, rect = 1;
    var active = [], isActive = new Uint8Array(nPts);
    var coarse = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;

    function updateMetrics() {
      cell = W / grid;
      fs = Math.max(W < 400 ? 6 : 4.5, cell * (W < 400 ? 2.15 : 1.55));
      rect = cell * 0.90;
    }

    function renderSettledTo(targetCtx, widthCss) {
      targetCtx.fillStyle = '#F4F4EE';
      targetCtx.fillRect(0, 0, widthCss, widthCss);
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      targetCtx.font = 'bold ' + fs.toFixed(1) + 'px ui-monospace,Menlo,Consolas,monospace';
      var cx = widthCss / 2, cy = widthCss / 2, S = widthCss / 2, hw = rect / 2;
      for (var i = 0; i < nPts; i++) {
        var p = pts[i];
        var sx = cx + p.x * S, sy = cy + p.y * S;
        targetCtx.fillStyle = p.color;
        targetCtx.fillRect(sx - hw, sy - hw, rect, rect);
        targetCtx.fillText(p.ch, sx, sy);
      }
    }

    function buildSettled() {
      settledBmp = document.createElement('canvas');
      settledBmp.width = cv.width;
      settledBmp.height = cv.height;
      var sctx = settledBmp.getContext('2d', { alpha: false });
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderSettledTo(sctx, W);
    }

    function resize() {
      var rec = cv.getBoundingClientRect();
      if (rec.width < 2) rec = stage.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = Math.max(1, rec.width);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(W * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateMetrics();
      buildSettled();
    }

    function ease(t) { return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3); }

    function activate(i) {
      if (!isActive[i]) { isActive[i] = 1; active.push(i); }
    }

    function pruneActive() {
      var w = 0;
      for (var i = 0; i < active.length; i++) {
        var idx = active[i], p = pts[idx];
        if (p.ox || p.oy || p.vx || p.vy) active[w++] = idx;
        else isActive[idx] = 0;
      }
      active.length = w;
    }

    function blitSettled(offX, offY) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (offX || offY) {
        ctx.fillStyle = '#F4F4EE';
        ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(settledBmp, offX, offY);
      } else {
        ctx.drawImage(settledBmp, 0, 0);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function integrate(p, sx, sy, R, force, spring, damp) {
      var dx = sx + p.ox - px, dy = sy + p.oy - py, dd = Math.hypot(dx, dy);
      if (dd < R) {
        var k = (1 - dd / R) * force;
        p.vx += dx / (dd + 1) * k;
        p.vy += dy / (dd + 1) * k;
      }
      p.vx += -p.ox * spring;
      p.vy += -p.oy * spring;
      p.vx *= damp;
      p.vy *= damp;
      p.ox += p.vx;
      p.oy += p.vy;
      if (p.ox * p.ox + p.oy * p.oy < 0.002 && p.vx * p.vx + p.vy * p.vy < 0.002) {
        p.ox = p.oy = p.vx = p.vy = 0;
      }
    }

    function draw(ms, dt) {
      var tSec = (seek !== null ? seek : ms) / 1000;
      var assembled = tSec >= DUR / 1000;
      var travel = DUR / 1000 - 0.4;
      var step = dt / 16.67;
      if (step > 2.5) step = 2.5;
      mx += (tx - mx) * Math.min(1, 0.08 * step);
      my += (ty - my) * Math.min(1, 0.08 * step);
      var S = W / 2, cx = W / 2, cy = W / 2;
      var R = (coarse || W < 400) ? 96 : 80;
      var damp = Math.pow(0.86, step);
      var spring = 0.09 * step;
      var force = 4.2 * step;
      var physicsOn = seek === null;
      var pointerIn = px > -9000;
      var panX = mx * 0.04, panY = my * 0.04;
      var busy = !assembled || pointerIn || Math.abs(mx) + Math.abs(my) > 0.003;

      if (!assembled || seek !== null) {
        ctx.fillStyle = '#F4F4EE';
        ctx.fillRect(0, 0, W, W);
        var hw = rect / 2;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold ' + fs.toFixed(1) + 'px ui-monospace,Menlo,Consolas,monospace';
        for (var i = 0; i < nPts; i++) {
          var p = pts[i];
          var u = assembled ? 1 : ease((tSec - p.delay) / travel);
          if (u <= 0) continue;
          var x = p.sx + (p.x - p.sx) * u;
          var y = p.sy + (p.y - p.sy) * u;
          if (u < 1) {
            var swirl = (1 - u) * 1.4, ca = Math.cos(swirl), sa = Math.sin(swirl);
            var rx = x * ca - y * sa; y = x * sa + y * ca; x = rx;
          }
          var sx = cx + x * S, sy = cy + y * S;
          ctx.globalAlpha = Math.min(1, 0.55 + 0.45 * Math.max(u, 0));
          ctx.fillStyle = p.color;
          ctx.fillRect(sx - hw, sy - hw, rect, rect);
          if (u >= 0.9) ctx.fillText(p.ch, sx, sy);
        }
        ctx.globalAlpha = 1;
        return true;
      }

      if (physicsOn) {
        if (pointerIn) {
          var colC = (px / W) * grid;
          var rowC = (py / W) * grid;
          var rad = R / cell + 1.5;
          var c0 = colC - rad, c1 = colC + rad, r0 = rowC - rad, r1 = rowC + rad;
          if (c0 < 0) c0 = 0;
          if (r0 < 0) r0 = 0;
          if (c1 > grid - 1) c1 = grid - 1;
          if (r1 > grid - 1) r1 = grid - 1;
          var ic0 = c0 | 0, ic1 = c1 | 0, ir0 = r0 | 0, ir1 = r1 | 0;
          for (var r = ir0; r <= ir1; r++) {
            var base = r * grid;
            for (var c = ic0; c <= ic1; c++) {
              var idx = base + c;
              var q = pts[idx];
              var hx = cx + (q.x + panX) * S;
              var hy = cy + (q.y + panY) * S;
              if (Math.hypot(hx - px, hy - py) < R) activate(idx);
            }
          }
        }
        for (var a = 0; a < active.length; a++) {
          var p = pts[active[a]];
          var sx = cx + (p.x + panX) * S;
          var sy = cy + (p.y + panY) * S;
          integrate(p, sx, sy, R, force, spring, damp);
        }
        pruneActive();
        if (active.length) busy = true;
      }

      if (!busy && !active.length) {
        blitSettled(0, 0);
        return false;
      }

      blitSettled(panX * S * dpr, panY * S * dpr);
      var erase = rect + 1.1, eh = erase / 2, hw = rect / 2;
      for (var a = 0; a < active.length; a++) {
        var p = pts[active[a]];
        if (!p.ox && !p.oy) continue;
        var hx = cx + (p.x + panX) * S;
        var hy = cy + (p.y + panY) * S;
        ctx.fillStyle = '#F4F4EE';
        ctx.fillRect(hx - eh, hy - eh, erase, erase);
      }
      for (var a = 0; a < active.length; a++) {
        var p = pts[active[a]];
        if (!p.ox && !p.oy) continue;
        var sx = cx + (p.x + panX) * S + p.ox;
        var sy = cy + (p.y + panY) * S + p.oy;
        ctx.fillStyle = p.color;
        ctx.fillRect(sx - hw, sy - hw, rect, rect);
      }
      return busy;
    }

    function frame(now) {
      if (!t0) t0 = now;
      var dt = lastTs ? now - lastTs : 16.67;
      lastTs = now;
      if (dt > 50) dt = 50;
      var busy = draw(now - t0, dt);
      if (seek !== null) return;
      if (!busy) {
        raf = 0;
        lastTs = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    function kick() {
      if (seek !== null || raf) return;
      lastTs = 0;
      raf = requestAnimationFrame(frame);
    }

    function setP(e) {
      var r = cv.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      tx = (px / W - 0.5) * 0.8;
      ty = (py / W - 0.5) * 0.8;
      kick();
    }
    function clearP() {
      px = py = -9999;
      tx = ty = 0;
      kick();
    }

    stage.addEventListener('pointermove', setP, { passive: true });
    stage.addEventListener('pointerdown', function (e) {
      if (e.isPrimary === false) return;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      setP(e);
    }, { passive: true });
    stage.addEventListener('pointerup', function (e) {
      if (e.pointerType !== 'mouse') clearP();
    });
    stage.addEventListener('pointercancel', clearP);
    stage.addEventListener('lostpointercapture', function () {
      if (px > -9000) clearP();
    });
    stage.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse') clearP();
    });

    addEventListener('resize', function () {
      resize();
      if (seek !== null) draw(seek, 16.67);
      else kick();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        lastTs = 0;
      } else if (seek === null) {
        kick();
      }
    });

    resize();
    if (seek !== null) stage.classList.add('no-fade');
    stage.classList.add('is-ready');
    if (seek !== null) draw(seek, 16.67);
    else raf = requestAnimationFrame(frame);
  }
})();
