/* ============================================================
   FORJA · utils.js
   Namespace global + utilidades (DOM, fechas, formato, números).
   Se usan scripts clásicos (sin modulos ES) para que la app
   funcione también abriendo index.html directamente (file://).
   ============================================================ */
window.App = window.App || {};

(function (App) {
  'use strict';

  /* ---------- DOM ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /**
   * Crea un elemento.
   * el('div', {class:'card', onclick:fn, dataset:{id:1}}, [hijos|texto])
   */
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class' || k === 'className') n.className = v;
        else if (k === 'html') n.innerHTML = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
        else if (k === 'dataset') Object.keys(v).forEach(function (d) { n.dataset[d] = v[d]; });
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? '' : v);
      });
    }
    appendChildren(n, children);
    return n;
  }

  function appendChildren(n, children) {
    if (children === null || children === undefined) return;
    if (!Array.isArray(children)) children = [children];
    children.forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      n.appendChild(typeof c === 'object' && c.nodeType ? c : document.createTextNode(String(c)));
    });
  }

  function clear(node) { while (node && node.firstChild) node.removeChild(node.firstChild); return node; }

  /** Delegación de eventos: on(root,'click','[data-x]',handler) */
  function on(root, type, sel, handler) {
    root.addEventListener(type, function (ev) {
      var t = ev.target.closest(sel);
      if (t && root.contains(t)) handler(ev, t);
    });
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ---------- Números ---------- */
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function round(v, d) { var p = Math.pow(10, d || 0); return Math.round(v * p) / p; }
  function sum(arr, f) { return arr.reduce(function (a, x) { return a + (f ? f(x) : x); }, 0); }
  function avg(arr, f) { return arr.length ? sum(arr, f) / arr.length : 0; }
  function maxBy(arr, f) { return arr.reduce(function (a, x) { return (a === null || f(x) > f(a)) ? x : a; }, null); }

  function nf(v, d) {
    if (v === null || v === undefined || isNaN(v)) return '0';
    return round(v, d === undefined ? 0 : d).toLocaleString('es-ES',
      { minimumFractionDigits: 0, maximumFractionDigits: d === undefined ? 0 : d });
  }
  /** 1250 -> "1,2k" (para tarjetas compactas) */
  function nfShort(v) {
    v = v || 0;
    if (Math.abs(v) >= 1000000) return round(v / 1000000, 1).toString().replace('.', ',') + 'M';
    if (Math.abs(v) >= 1000) return round(v / 1000, 1).toString().replace('.', ',') + 'k';
    return nf(v);
  }
  function pct(a, b) { return b > 0 ? clamp((a / b) * 100, 0, 100) : 0; }

  /* ---------- Tiempo ---------- */
  /** 95 -> "1:35" ; 3725 -> "1:02:05" */
  function mmss(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    var p = function (x) { return x < 10 ? '0' + x : '' + x; };
    return h > 0 ? h + ':' + p(m) + ':' + p(s) : m + ':' + p(s);
  }
  /** 3725 -> "1h 2m" ; 95 -> "1m 35s" */
  function human(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return h + 'h ' + m + 'm';
    if (m) return m + 'm ' + (s ? s + 's' : '').trim();
    return s + 's';
  }

  /* ---------- Fechas (clave local YYYY-MM-DD, sin UTC) ---------- */
  function dayKey(d) {
    d = d ? new Date(d) : new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }
  function fromKey(k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function today() { return dayKey(); }
  function addDays(k, n) { var d = fromKey(k); d.setDate(d.getDate() + n); return dayKey(d); }
  function daysBetween(a, b) {
    return Math.round((fromKey(b) - fromKey(a)) / 86400000);
  }
  /** Lunes de la semana ISO como clave */
  function weekKey(k) {
    var d = fromKey(k || today());
    var dow = (d.getDay() + 6) % 7; // 0 = lunes
    d.setDate(d.getDate() - dow);
    return dayKey(d);
  }
  function monthKey(k) { return (k || today()).slice(0, 7); }

  var DOW = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  var DOW_LONG = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  var MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  function dowIndex(k) { return (fromKey(k).getDay() + 6) % 7; }
  function dowName(k, long) { return (long ? DOW_LONG : DOW)[dowIndex(k)]; }
  function prettyDate(k) {
    var d = fromKey(k);
    return d.getDate() + ' ' + MONTHS[d.getMonth()];
  }
  function relDate(k) {
    var diff = daysBetween(k, today());
    if (diff === 0) return 'Hoy';
    if (diff === 1) return 'Ayer';
    if (diff < 7) return 'Hace ' + diff + ' días';
    return prettyDate(k);
  }
  function nowTime() {
    var d = new Date(), h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' + h : h) + ':' + (m < 10 ? '0' + m : m);
  }
  function greeting() {
    var h = new Date().getHours();
    if (h < 6) return 'De madrugada';
    if (h < 12) return 'Buenos días';
    if (h < 20) return 'Buenas tardes';
    return 'Buenas noches';
  }

  /* ---------- Varios ---------- */
  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function slug(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function shuffle(arr, seed) {
    var a = arr.slice(), r = mulberry(seed || 1);
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /** PRNG determinista: misma semilla, misma secuencia (para misiones diarias) */
  function mulberry(seed) {
    var t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      var r = t;
      r = Math.imul(r ^ (r >>> 15), r | 1);
      r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashCode(s) {
    var h = 0; s = String(s);
    for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; }
    return Math.abs(h);
  }
  function pick(arr, seedStr) {
    if (!arr || !arr.length) return null;
    if (seedStr === undefined) return arr[Math.floor(Math.random() * arr.length)];
    return arr[hashCode(seedStr) % arr.length];
  }
  function debounce(fn, ms) {
    var t; return function () {
      var a = arguments, c = this;
      clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms || 200);
    };
  }
  function vibrate(pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* no-op */ }
  }
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt);
    return new Promise(function (res, rej) {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy');
        document.body.removeChild(ta); res();
      } catch (e) { rej(e); }
    });
  }
  function download(filename, text) {
    var blob = new Blob([text], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = el('a', { href: url, download: filename });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  App.U = {
    $: $, $$: $$, el: el, clear: clear, on: on, escapeHtml: escapeHtml, appendChildren: appendChildren,
    clamp: clamp, round: round, sum: sum, avg: avg, maxBy: maxBy, nf: nf, nfShort: nfShort, pct: pct,
    mmss: mmss, human: human,
    dayKey: dayKey, fromKey: fromKey, today: today, addDays: addDays, daysBetween: daysBetween,
    weekKey: weekKey, monthKey: monthKey, dowIndex: dowIndex, dowName: dowName, prettyDate: prettyDate,
    relDate: relDate, nowTime: nowTime, greeting: greeting, DOW: DOW, DOW_LONG: DOW_LONG, MONTHS: MONTHS,
    uid: uid, clone: clone, slug: slug, norm: norm, shuffle: shuffle, mulberry: mulberry,
    hashCode: hashCode, pick: pick, debounce: debounce, vibrate: vibrate, copyText: copyText, download: download
  };
})(window.App);
