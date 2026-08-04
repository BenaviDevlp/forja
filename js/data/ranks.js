/* ============================================================
   FORJA · ranks.js
   Niveles (XP) y rangos competitivos (LP) con subrangos y coronas.
   - XP: sube de nivel, nunca baja. Mide cuánto has entrenado en total.
   - LP: puntos de liga. Definen tu rango y subrango (división).
   - Coronas: 1 por cada tier completado + coronas extra por retos.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U;

  var TIERS = [
    { key: 'hierro', name: 'Hierro', c1: '#98a2ad', c2: '#5f6a76', per: 100, title: 'Empiezas a forjarte' },
    { key: 'bronce', name: 'Bronce', c1: '#d59155', c2: '#8c5628', per: 130, title: 'Ya hay costumbre' },
    { key: 'plata', name: 'Plata', c1: '#dfe8f2', c2: '#8fa0b3', per: 170, title: 'Constancia real' },
    { key: 'oro', name: 'Oro', c1: '#ffd94a', c2: '#c9931a', per: 220, title: 'Referencia del grupo' },
    { key: 'platino', name: 'Platino', c1: '#7ff0d5', c2: '#1d9e86', per: 280, title: 'Nivel serio' },
    { key: 'diamante', name: 'Diamante', c1: '#a5dcff', c2: '#2f86d6', per: 350, title: 'Pocos llegan aquí' },
    { key: 'maestro', name: 'Maestro', c1: '#d8b4fe', c2: '#7e22ce', per: 450, title: 'Dominas el juego' },
    { key: 'granmaestro', name: 'Gran Maestro', c1: '#fda4af', c2: '#be123c', per: 600, title: 'Élite del grupo' },
    { key: 'leyenda', name: 'Leyenda', c1: '#ffd166', c2: '#ff7a18', per: 800, title: 'Fuera de la tabla' }
  ];
  var DIVS = ['IV', 'III', 'II', 'I'];
  var DIV_COUNT = 4;

  /** LP totales necesarios para entrar en un tier */
  var TIER_START = (function () {
    var acc = 0;
    return TIERS.map(function (t) {
      var start = acc;
      acc += t.per * DIV_COUNT;
      return start;
    });
  })();
  var LEYENDA_START = TIER_START[TIERS.length - 1];

  /**
   * rankFromLp(lp) -> objeto con todo lo necesario para pintar el rango
   */
  function rankFromLp(lp) {
    lp = Math.max(0, Math.round(lp || 0));
    var ti = 0;
    for (var i = 0; i < TIERS.length; i++) { if (lp >= TIER_START[i]) ti = i; }
    var tier = TIERS[ti];
    var isLegend = ti === TIERS.length - 1;
    var into = lp - TIER_START[ti];
    var div, lpInDiv, need;

    if (isLegend) {
      div = 1;                                   // Leyenda no tiene divisiones
      lpInDiv = into % tier.per;
      need = tier.per;
    } else {
      var d = Math.min(DIV_COUNT - 1, Math.floor(into / tier.per));
      div = DIV_COUNT - d;                       // 4 => IV (la más baja)
      lpInDiv = into - d * tier.per;
      need = tier.per;
    }
    var label = tier.name + (isLegend ? '' : ' ' + DIVS[DIV_COUNT - div]);
    var next = nextLabel(lp);
    return {
      tierIndex: ti, tierKey: tier.key, tierName: tier.name, title: tier.title,
      c1: tier.c1, c2: tier.c2,
      division: div, divisionRoman: isLegend ? '' : DIVS[DIV_COUNT - div],
      isLegend: isLegend, legendStars: isLegend ? Math.floor(into / tier.per) : 0,
      label: label, lp: lp, lpInDiv: lpInDiv, lpForDiv: need,
      progress: U.clamp(lpInDiv / need, 0, 1),
      lpToNext: Math.max(0, need - lpInDiv),
      nextLabel: next,
      crownsFromRank: ti   // cada tier superado = 1 corona
    };
  }

  function nextLabel(lp) {
    var r = rawAt(lp);
    var probe = lp + 1;
    for (var guard = 0; guard < 20000; guard++) {
      var n = rawAt(probe);
      if (n.label !== r.label) return n.label;
      probe += 10;
    }
    return 'Leyenda';
  }
  function rawAt(lp) {
    var ti = 0;
    for (var i = 0; i < TIERS.length; i++) { if (lp >= TIER_START[i]) ti = i; }
    var tier = TIERS[ti];
    var into = lp - TIER_START[ti];
    var isLegend = ti === TIERS.length - 1;
    if (isLegend) return { label: 'Leyenda ' + (Math.floor(into / tier.per) + 1) };
    var d = Math.min(DIV_COUNT - 1, Math.floor(into / tier.per));
    return { label: tier.name + ' ' + DIVS[d] };
  }

  /* ---------- Niveles por XP ---------- */
  function xpForLevel(level) { return 100 + (level - 1) * 45; }
  function levelFromXp(xp) {
    xp = Math.max(0, Math.round(xp || 0));
    var lvl = 1, acc = 0, need = xpForLevel(1);
    while (xp >= acc + need && lvl < 999) { acc += need; lvl++; need = xpForLevel(lvl); }
    return {
      level: lvl, xpTotal: xp, xpInLevel: xp - acc, xpForLevel: need,
      progress: U.clamp((xp - acc) / need, 0, 1), xpToNext: need - (xp - acc),
      accStart: acc
    };
  }
  function totalXpForLevel(level) {
    var acc = 0;
    for (var l = 1; l < level; l++) acc += xpForLevel(l);
    return acc;
  }

  /* ---------- Insignia SVG del rango ---------- */
  function badge(lp, opts) {
    opts = opts || {};
    var r = typeof lp === 'object' ? lp : rankFromLp(lp);
    var gid = 'rk' + U.hashCode(r.tierKey + r.division + (opts.k || '')) % 100000;
    var star = r.isLegend
      ? '<path fill="#fff" opacity=".92" d="M32 20 l3.4 7.6 8.2.9 -6.1 5.6 1.6 8.1 -7.1-4 -7.1 4 1.6-8.1 -6.1-5.6 8.2-.9z"/>'
      : '<text x="32" y="40" text-anchor="middle" font-size="17" font-weight="900" fill="#fff" opacity=".95" font-family="system-ui,sans-serif">' + r.divisionRoman + '</text>';
    return '<svg viewBox="0 0 64 72" role="img" aria-label="Rango ' + r.label + '">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + r.c1 + '"/><stop offset="1" stop-color="' + r.c2 + '"/></linearGradient></defs>' +
      '<path d="M32 2 L60 12 v26 c0 16-12 26-28 32 C16 64 4 54 4 38 V12 Z" fill="url(#' + gid + ')" stroke="rgba(0,0,0,.25)"/>' +
      '<path d="M32 8 L54 16 v22 c0 12-9 21-22 26 C19 59 10 50 10 38 V16 Z" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/>' +
      star +
      (r.isLegend ? '' : '<path d="M20 50 h24" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/>') +
      '</svg>';
  }

  /** Cadena de coronas para pintar (👑 x n) */
  function crownsOf(profile) {
    var r = rankFromLp(profile.lp || 0);
    return r.crownsFromRank + (profile.crowns || 0);
  }

  App.Ranks = {
    TIERS: TIERS, DIVS: DIVS, TIER_START: TIER_START, LEYENDA_START: LEYENDA_START,
    rankFromLp: rankFromLp, levelFromXp: levelFromXp, xpForLevel: xpForLevel,
    totalXpForLevel: totalXpForLevel, badge: badge, crownsOf: crownsOf
  };
})(window.App);
