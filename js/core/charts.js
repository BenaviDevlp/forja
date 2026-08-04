/* ============================================================
   FORJA · charts.js
   Gráficos en <canvas> escritos a mano: nada de librerías externas
   para que todo funcione sin internet.
   Tipos: line (área), bars, radar, donut.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U;

  function css(name, fallback) {
    var v = getComputedStyle(document.body).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  }
  function palette() {
    return {
      txt: css('--txt', '#e9eef5'),
      txt2: css('--txt-2', '#a7b3c2'),
      txt3: css('--txt-3', '#6f7d8d'),
      line: css('--line', '#2a3746'),
      brand: css('--brand', '#ff7a18'),
      brand2: css('--brand-2', '#ffcc00'),
      surface: css('--surface', '#161e29'),
      ok: css('--ok', '#22c55e'),
      info: css('--info', '#38bdf8'),
      purple: css('--purple', '#a855f7')
    };
  }

  /** Prepara el canvas para pantallas retina. Devuelve {ctx,w,h,P} */
  function setup(canvas, cssHeight) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var w = canvas.clientWidth || canvas.parentNode.clientWidth || 320;
    var h = cssHeight || canvas.clientHeight || 160;
    canvas.style.height = h + 'px';
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h, P: palette() };
  }

  function niceMax(v) {
    if (v <= 0) return 10;
    var mag = Math.pow(10, Math.floor(Math.log10(v)));
    var n = v / mag;
    var step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return step * mag;
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ---------- LÍNEA / ÁREA ----------
     data: [{label, value}]  */
  function line(canvas, data, opts) {
    opts = opts || {};
    var s = setup(canvas, opts.height || 170), ctx = s.ctx, P = s.P;
    var padL = opts.padL === undefined ? 34 : opts.padL, padR = 10, padT = 12, padB = 22;
    var w = s.w, h = s.h;
    var iw = Math.max(10, w - padL - padR), ih = Math.max(10, h - padT - padB);

    if (!data || !data.length) { emptyText(ctx, w, h, P, opts.empty || 'Sin datos todavía'); return; }

    var vals = data.map(function (d) { return d.value || 0; });
    var maxV = niceMax(opts.max || Math.max.apply(null, vals));
    var minV = opts.min !== undefined ? opts.min : 0;
    var color = opts.color || P.brand;

    // rejilla + etiquetas del eje Y
    ctx.font = '10px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = P.line; ctx.lineWidth = 1;
    for (var g = 0; g <= 3; g++) {
      var yy = padT + ih - (ih * g / 3);
      ctx.globalAlpha = g === 0 ? 1 : .55;
      ctx.beginPath(); ctx.moveTo(padL, yy); ctx.lineTo(padL + iw, yy); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = P.txt3; ctx.textAlign = 'right';
      ctx.fillText(U.nfShort(minV + (maxV - minV) * g / 3), padL - 6, yy);
    }

    var n = data.length;
    var xAt = function (i) { return n === 1 ? padL + iw / 2 : padL + (iw * i / (n - 1)); };
    var yAt = function (v) { return padT + ih - ih * ((v - minV) / (maxV - minV || 1)); };

    // área
    var grad = ctx.createLinearGradient(0, padT, 0, padT + ih);
    grad.addColorStop(0, hexA(color, .35));
    grad.addColorStop(1, hexA(color, 0));
    ctx.beginPath();
    ctx.moveTo(xAt(0), yAt(vals[0]));
    for (var i = 1; i < n; i++) ctx.lineTo(xAt(i), yAt(vals[i]));
    ctx.lineTo(xAt(n - 1), padT + ih); ctx.lineTo(xAt(0), padT + ih); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();

    // línea
    ctx.beginPath();
    ctx.moveTo(xAt(0), yAt(vals[0]));
    for (var j = 1; j < n; j++) ctx.lineTo(xAt(j), yAt(vals[j]));
    ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke();

    // puntos (solo si caben)
    if (n <= 32) {
      for (var k = 0; k < n; k++) {
        ctx.beginPath(); ctx.arc(xAt(k), yAt(vals[k]), n <= 14 ? 3.4 : 2.2, 0, Math.PI * 2);
        ctx.fillStyle = P.surface; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    // último punto destacado
    ctx.beginPath(); ctx.arc(xAt(n - 1), yAt(vals[n - 1]), 4.5, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();

    // etiquetas X
    ctx.fillStyle = P.txt3; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    var step = Math.ceil(n / (w < 380 ? 5 : 8));
    for (var m = 0; m < n; m += step) ctx.fillText(data[m].label, xAt(m), padT + ih + 6);
    if ((n - 1) % step !== 0) ctx.fillText(data[n - 1].label, xAt(n - 1), padT + ih + 6);
  }

  /* ---------- BARRAS (verticales u horizontales) ----------
     data: [{label, value, color}] */
  function bars(canvas, data, opts) {
    opts = opts || {};
    var horizontal = !!opts.horizontal;
    var s = setup(canvas, opts.height || (horizontal ? Math.max(90, data.length * 26 + 16) : 180));
    var ctx = s.ctx, P = s.P, w = s.w, h = s.h;
    if (!data || !data.length) { emptyText(ctx, w, h, P, opts.empty || 'Sin datos todavía'); return; }
    var maxV = Math.max.apply(null, data.map(function (d) { return d.value || 0; })) || 1;
    ctx.font = '10px system-ui, sans-serif';

    if (horizontal) {
      var lw = opts.labelWidth || 88;
      var rowH = (h - 8) / data.length;
      data.forEach(function (d, i) {
        var y = 4 + i * rowH, bh = Math.min(16, rowH - 8);
        ctx.fillStyle = P.txt2; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(cut(d.label, 14), 0, y + rowH / 2);
        var bw = Math.max(2, (w - lw - 42) * (d.value / maxV));
        ctx.fillStyle = P.line;
        roundRect(ctx, lw, y + (rowH - bh) / 2, w - lw - 42, bh, bh / 2); ctx.fill();
        var gr = ctx.createLinearGradient(lw, 0, lw + bw, 0);
        gr.addColorStop(0, d.color || P.brand); gr.addColorStop(1, d.color2 || P.brand2);
        ctx.fillStyle = gr;
        roundRect(ctx, lw, y + (rowH - bh) / 2, bw, bh, bh / 2); ctx.fill();
        ctx.fillStyle = P.txt; ctx.textAlign = 'right';
        ctx.fillText(U.nfShort(d.value), w, y + rowH / 2);
      });
      return;
    }

    var padB = 20, padT = 14;
    var ih = h - padB - padT;
    var slot = w / data.length;
    var bw2 = Math.min(opts.barWidth || 26, slot * .62);
    data.forEach(function (d, i) {
      var cx = slot * i + slot / 2;
      var bh = Math.max(2, ih * (d.value / maxV));
      var x = cx - bw2 / 2, y = padT + ih - bh;
      ctx.fillStyle = P.line; roundRect(ctx, x, padT, bw2, ih, 6); ctx.fill();
      var gr2 = ctx.createLinearGradient(0, y, 0, y + bh);
      gr2.addColorStop(0, d.color2 || P.brand2); gr2.addColorStop(1, d.color || P.brand);
      ctx.fillStyle = d.value > 0 ? gr2 : P.line;
      roundRect(ctx, x, y, bw2, bh, 6); ctx.fill();
      ctx.fillStyle = P.txt3; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(cut(d.label, 6), cx, padT + ih + 5);
      if (opts.showValues !== false && d.value > 0) {
        ctx.fillStyle = P.txt2; ctx.textBaseline = 'bottom';
        ctx.fillText(U.nfShort(d.value), cx, y - 3);
      }
    });
  }

  /* ---------- RADAR (equilibrio muscular) ----------
     axes: [{label, value}] 0..1 */
  function radar(canvas, axes, opts) {
    opts = opts || {};
    var s = setup(canvas, opts.height || 250), ctx = s.ctx, P = s.P, w = s.w, h = s.h;
    if (!axes || axes.length < 3) { emptyText(ctx, w, h, P, 'Entrena para ver tu equilibrio'); return; }
    var cx = w / 2, cy = h / 2 + 4, R = Math.min(w, h) / 2 - 30;
    var n = axes.length, ang = function (i) { return -Math.PI / 2 + i * 2 * Math.PI / n; };

    // telaraña
    ctx.strokeStyle = P.line; ctx.lineWidth = 1;
    [0.25, 0.5, 0.75, 1].forEach(function (r) {
      ctx.beginPath();
      for (var i = 0; i <= n; i++) {
        var a = ang(i % n), x = cx + Math.cos(a) * R * r, y = cy + Math.sin(a) * R * r;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.globalAlpha = r === 1 ? 1 : .5; ctx.stroke(); ctx.globalAlpha = 1;
    });
    for (var i2 = 0; i2 < n; i2++) {
      var a2 = ang(i2);
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a2) * R, cy + Math.sin(a2) * R);
      ctx.globalAlpha = .45; ctx.stroke(); ctx.globalAlpha = 1;
    }

    // polígono de datos
    ctx.beginPath();
    axes.forEach(function (ax, i) {
      var r = U.clamp(ax.value, 0.04, 1) * R, a = ang(i);
      var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = hexA(opts.color || P.brand, .3); ctx.fill();
    ctx.strokeStyle = opts.color || P.brand; ctx.lineWidth = 2; ctx.stroke();
    axes.forEach(function (ax, i) {
      var r = U.clamp(ax.value, 0.04, 1) * R, a = ang(i);
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3, 0, Math.PI * 2);
      ctx.fillStyle = opts.color || P.brand; ctx.fill();
    });

    // etiquetas
    ctx.font = '10px system-ui, sans-serif'; ctx.fillStyle = P.txt2;
    axes.forEach(function (ax, i) {
      var a = ang(i), x = cx + Math.cos(a) * (R + 15), y = cy + Math.sin(a) * (R + 13);
      ctx.textAlign = Math.abs(Math.cos(a)) < .3 ? 'center' : (Math.cos(a) > 0 ? 'left' : 'right');
      ctx.textBaseline = Math.sin(a) > .5 ? 'top' : (Math.sin(a) < -.5 ? 'bottom' : 'middle');
      ctx.fillText(cut(ax.label, 12), x, y);
    });
  }

  /* ---------- DONUT ---------- */
  function donut(canvas, value, max, opts) {
    opts = opts || {};
    var s = setup(canvas, opts.height || 140), ctx = s.ctx, P = s.P, w = s.w, h = s.h;
    var cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 8, lw = opts.thickness || 12;
    var p = U.clamp(max > 0 ? value / max : 0, 0, 1);
    ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.strokeStyle = P.line;
    ctx.beginPath(); ctx.arc(cx, cy, R - lw / 2, 0, Math.PI * 2); ctx.stroke();
    if (p > 0) {
      var gr = ctx.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, opts.color || P.brand); gr.addColorStop(1, opts.color2 || P.brand2);
      ctx.strokeStyle = gr;
      ctx.beginPath();
      ctx.arc(cx, cy, R - lw / 2, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = P.txt; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 ' + Math.round(R * .48) + 'px system-ui, sans-serif';
    ctx.fillText(opts.text !== undefined ? opts.text : Math.round(p * 100) + '%', cx, cy - 4);
    if (opts.sub) {
      ctx.font = '10px system-ui, sans-serif'; ctx.fillStyle = P.txt3;
      ctx.fillText(opts.sub, cx, cy + Math.round(R * .34));
    }
  }

  function emptyText(ctx, w, h, P, msg) {
    ctx.fillStyle = P.txt3; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(msg, w / 2, h / 2);
  }
  function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function hexA(hex, a) {
    hex = String(hex).trim();
    if (hex[0] !== '#') return hex;
    if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  /* ---------- Redibujado en resize ---------- */
  var registry = [];
  function register(canvas, drawFn) {
    registry.push({ c: canvas, f: drawFn });
    // Se dibuja en el siguiente frame: así el canvas ya está en el DOM
    // y tiene ancho real (si no, saldría con el tamaño por defecto).
    if (window.requestAnimationFrame) requestAnimationFrame(function () { try { drawFn(); } catch (e) { /* no-op */ } });
    else drawFn();
  }
  window.addEventListener('resize', U.debounce(function () {
    registry = registry.filter(function (r) { return document.body.contains(r.c); });
    registry.forEach(function (r) { try { r.f(); } catch (e) { /* no-op */ } });
  }, 220));

  App.Chart = { line: line, bars: bars, radar: radar, donut: donut, register: register, palette: palette, hexA: hexA };
})(window.App);
