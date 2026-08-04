/* ============================================================
   FORJA · exercise-art.js
   Ilustraciones de cada ejercicio generadas con SVG.
   En lugar de descargar fotos de otras webs (enlaces que se rompen,
   peso alto y licencias ajenas) se dibuja una figura articulada:
   cada patrón de movimiento es una POSE con coordenadas.

   MOVIMIENTO: cada pose tiene una segunda posición (MOV) que es el
   final del gesto. La animación se hace con SVG nativo (<animate>),
   así que se mueve solo, sin bucles de JavaScript, sin gastar batería
   y funcionando igual sin internet.
   ============================================================ */
(function (App) {
  'use strict';

  var W = 200, H = 130, GROUND = 120;
  var KS = '0.42 0 0.58 1';          // curva de aceleración (ease-in-out)

  /* ---------- Animación ---------- */
  /** Devuelve un <animate> de ida y vuelta entre dos valores */
  function A(attr, v0, v1, dur, hold) {
    if (v0 === v1) return '';
    var times = hold ? '0;0.42;0.58;1' : '0;0.5;1';
    var vals = hold ? (v0 + ';' + v1 + ';' + v1 + ';' + v0) : (v0 + ';' + v1 + ';' + v0);
    var spl = hold ? (KS + ';' + KS + ';' + KS) : (KS + ';' + KS);
    return '<animate attributeName="' + attr + '" values="' + vals + '" keyTimes="' + times +
      '" dur="' + dur + 's" calcMode="spline" keySplines="' + spl + '" repeatCount="indefinite"/>';
  }
  function AT(dx, dy, dur) {
    if (!dx && !dy) return '';
    return '<animateTransform attributeName="transform" type="translate" values="0 0;' +
      dx + ' ' + dy + ';0 0" keyTimes="0;0.5;1" dur="' + dur +
      's" calcMode="spline" keySplines="' + KS + ';' + KS + '" repeatCount="indefinite"/>';
  }

  /* ---------- Utilidades de dibujo ---------- */
  function limbD(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
  }
  function limb(pts, w, cls, ptsB, dur) {
    var inner = ptsB ? A('d', limbD(pts), limbD(ptsB), dur) : '';
    return '<path d="' + limbD(pts) + '" class="' + cls + '" stroke-width="' + w +
      '" fill="none" stroke-linecap="round" stroke-linejoin="round">' + inner + '</path>';
  }
  function perp(a, b, k) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
    return [-dy / L * k, dx / L * k];
  }
  function torsoD(neck, hip) {
    var t = perp(neck, hip, 8), s = perp(neck, hip, 6.2);
    return 'M' + r1(neck[0] + t[0]) + ' ' + r1(neck[1] + t[1]) +
      ' L' + r1(hip[0] + s[0]) + ' ' + r1(hip[1] + s[1]) +
      ' L' + r1(hip[0] - s[0]) + ' ' + r1(hip[1] - s[1]) +
      ' L' + r1(neck[0] - t[0]) + ' ' + r1(neck[1] - t[1]) + ' Z';
  }
  function r1(v) { return Math.round(v * 10) / 10; }
  function torso(neck, hip, neckB, hipB, dur) {
    var inner = neckB ? A('d', torsoD(neck, hip), torsoD(neckB, hipB), dur) : '';
    return '<path class="fig-torso" d="' + torsoD(neck, hip) + '">' + inner + '</path>';
  }
  function head(p, pB, dur, r) {
    var inner = pB ? (A('cx', p[0], pB[0], dur) + A('cy', p[1], pB[1], dur)) : '';
    return '<circle class="fig-head" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (r || 9.2) + '">' + inner + '</circle>';
  }

  /* ---------- Props (objetos de apoyo) ---------- */
  var PROPS = {
    ground: function () { return '<line class="prop-ground" x1="6" y1="' + GROUND + '" x2="' + (W - 6) + '" y2="' + GROUND + '"/>'; },
    mat: function () { return '<rect class="prop-soft" x="26" y="' + (GROUND - 4) + '" width="150" height="7" rx="3.5"/>'; },
    air: function (dur) {
      var an = dur ? A('opacity', '0.25', '0.85', dur) : '';
      return '<g class="prop-motion"><path d="M40 96 l-10 10 M46 104 l-8 8"/><path d="M160 96 l10 10 M154 104 l8 8"/>' + an + '</g>';
    },
    sweat: function (dur) {
      var an = dur ? A('opacity', '0.2', '0.9', dur) : '';
      return '<g class="prop-motion"><path d="M84 30 l-6 -8 M92 24 l-2 -9"/>' + an + '</g>';
    },
    bench: function () { return '<g><rect class="prop-hard" x="66" y="86" width="88" height="8" rx="3"/><line class="prop-hard-l" x1="76" y1="94" x2="72" y2="' + GROUND + '"/><line class="prop-hard-l" x1="144" y1="94" x2="148" y2="' + GROUND + '"/></g>'; },
    benchLeft: function () { return '<rect class="prop-hard" x="30" y="96" width="56" height="8" rx="3"/>'; },
    box: function () { return '<rect class="prop-hard" x="118" y="90" width="54" height="30" rx="4"/>'; },
    chair: function () { return '<g><rect class="prop-hard" x="112" y="92" width="52" height="7" rx="3"/><rect class="prop-hard" x="156" y="56" width="8" height="40" rx="3"/><line class="prop-hard-l" x1="118" y1="99" x2="116" y2="' + GROUND + '"/><line class="prop-hard-l" x1="158" y1="99" x2="160" y2="' + GROUND + '"/></g>'; },
    wall: function () { return '<line class="prop-hard-l" x1="64" y1="14" x2="64" y2="' + GROUND + '" stroke-width="4"/>'; },
    pullbar: function () { return '<g><line class="prop-hard-l" x1="52" y1="20" x2="148" y2="20" stroke-width="5"/><line class="prop-hard-l" x1="60" y1="20" x2="60" y2="8"/><line class="prop-hard-l" x1="140" y1="20" x2="140" y2="8"/></g>'; },
    dipbars: function () { return '<g><line class="prop-hard-l" x1="80" y1="76" x2="80" y2="' + GROUND + '" stroke-width="4"/><line class="prop-hard-l" x1="120" y1="76" x2="120" y2="' + GROUND + '" stroke-width="4"/><line class="prop-hard-l" x1="70" y1="76" x2="130" y2="76" stroke-width="4"/></g>'; },
    rope: function (dur) {
      var d0 = 'M84 66 C40 60 34 128 100 128 C166 128 160 60 116 66';
      var d1 = 'M84 66 C60 30 40 8 100 8 C160 8 140 30 116 66';
      return '<path class="prop-line" d="' + d0 + '">' + (dur ? A('d', d0, d1, dur) : '') + '</path>';
    },
    band: function (dur) {
      var d0 = 'M100 118 C120 120 136 106 142 86';
      var d1 = 'M100 118 C112 119 118 116 122 112';
      return '<path class="prop-line" d="' + d0 + '">' + (dur ? A('d', d0, d1, dur) : '') + '</path>';
    }
  };

  function dumbbell(p, delta, dur) {
    var s = 1, w = 4 * s, h = 11 * s;
    var inner = delta ? AT(delta[0], delta[1], dur) : '';
    return '<g class="prop-weight">' + inner +
      '<rect x="' + (p[0] - 1.6) + '" y="' + (p[1] - 3) + '" width="3.2" height="6" rx="1"/>' +
      '<rect x="' + (p[0] - w / 2 - 2) + '" y="' + (p[1] - h / 2) + '" width="' + w + '" height="' + h + '" rx="1.6"/>' +
      '<rect x="' + (p[0] + w / 2) + '" y="' + (p[1] - h / 2) + '" width="' + w + '" height="' + h + '" rx="1.6"/></g>';
  }
  function barbell(p, len, delta, dur) {
    len = len || 76;
    var x1 = p[0] - len / 2, x2 = p[0] + len / 2;
    var inner = delta ? AT(delta[0], delta[1], dur) : '';
    return '<g class="prop-weight">' + inner +
      '<line x1="' + x1 + '" y1="' + p[1] + '" x2="' + x2 + '" y2="' + p[1] + '" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="' + (x1 - 1) + '" y="' + (p[1] - 9) + '" width="5.5" height="18" rx="2"/>' +
      '<rect x="' + (x2 - 4.5) + '" y="' + (p[1] - 9) + '" width="5.5" height="18" rx="2"/></g>';
  }
  function kettle(p, delta, dur) {
    var inner = delta ? AT(delta[0], delta[1], dur) : '';
    return '<g class="prop-weight">' + inner +
      '<path d="M' + (p[0] - 5) + ' ' + (p[1] + 2) + ' q0 -9 5 -9 q5 0 5 9" fill="none" stroke-width="2.4"/>' +
      '<ellipse cx="' + p[0] + '" cy="' + (p[1] + 8) + '" rx="7.5" ry="7"/></g>';
  }
  function arrowsUp(p) {
    return '<g class="prop-motion"><path d="M' + (p[0] - 16) + ' ' + p[1] + ' l0 -10 M' + (p[0] - 20) + ' ' + (p[1] - 6) + ' l4 -5 l4 5"/>' +
      '<path d="M' + (p[0] + 16) + ' ' + p[1] + ' l0 -10 M' + (p[0] + 12) + ' ' + (p[1] - 6) + ' l4 -5 l4 5"/></g>';
  }

  /* ---------- Definición de poses (posición de partida) ----------
     n = cuello, hi = cadera, hd = cabeza
     a  = brazo cercano [codo, mano]    a2 = brazo lejano
     l  = pierna cercana [rodilla, pie] l2 = pierna lejana
     w  = objeto en las manos: 'db' | 'db2' | 'bar' | 'barTop' | 'kb'
     p  = props                                                        */
  var POSES = {
    stand: { hd: [100, 22], n: [100, 36], hi: [100, 70], a: [[89, 54], [87, 72]], a2: [[111, 54], [113, 72]], l: [[96, 94], [95, 118]], l2: [[104, 94], [105, 118]], p: ['ground'] },

    squat: { hd: [95, 32], n: [96, 46], hi: [104, 80], a: [[86, 52], [74, 50]], a2: [[88, 56], [76, 56]], l: [[86, 92], [92, 118]], l2: [[94, 92], [100, 118]], p: ['ground'] },
    squatDeep: { hd: [97, 36], n: [98, 50], hi: [104, 86], a: [[93, 62], [100, 72]], a2: [[105, 62], [100, 74]], l: [[82, 96], [86, 118]], l2: [[122, 96], [124, 118]], p: ['ground'] },
    squatBar: { hd: [95, 32], n: [96, 46], hi: [104, 80], a: [[84, 48], [78, 40]], a2: [[112, 48], [118, 40]], l: [[86, 92], [92, 118]], l2: [[94, 92], [100, 118]], w: 'barTop', p: ['ground'] },
    wallSit: { hd: [78, 34], n: [78, 48], hi: [82, 80], a: [[94, 62], [106, 62]], a2: [[94, 66], [106, 68]], l: [[116, 82], [116, 118]], l2: [[112, 86], [112, 118]], p: ['ground', 'wall'] },
    jump: { hd: [100, 16], n: [100, 30], hi: [102, 60], a: [[112, 44], [118, 28]], a2: [[88, 44], [82, 28]], l: [[90, 80], [84, 96]], l2: [[114, 80], [120, 96]], p: ['ground', 'air'] },
    lunge: { hd: [96, 26], n: [97, 40], hi: [100, 74], a: [[88, 58], [96, 66]], a2: [[110, 58], [104, 66]], l: [[122, 90], [124, 118]], l2: [[80, 100], [66, 116]], p: ['ground'] },
    stepUp: { hd: [92, 26], n: [94, 40], hi: [100, 74], a: [[84, 56], [90, 68]], a2: [[112, 54], [104, 64]], l: [[124, 78], [132, 90]], l2: [[92, 96], [88, 118]], p: ['ground', 'box'] },
    calfRaise: { hd: [100, 20], n: [100, 34], hi: [100, 68], a: [[88, 52], [86, 70]], a2: [[112, 52], [114, 70]], l: [[97, 92], [98, 112]], l2: [[103, 92], [104, 112]], p: ['ground'], extra: 'toes' },
    skater: { hd: [92, 30], n: [94, 44], hi: [104, 74], a: [[80, 54], [68, 60]], a2: [[116, 60], [124, 74]], l: [[112, 92], [118, 118]], l2: [[92, 98], [72, 110]], p: ['ground', 'air'] },

    pushup: { hd: [56, 66], n: [68, 70], hi: [116, 80], a: [[66, 90], [64, 116]], a2: [[72, 90], [70, 116]], l: [[146, 92], [172, 114]], l2: [[144, 96], [170, 117]], p: ['ground', 'mat'] },
    pushupInc: { hd: [58, 54], n: [70, 60], hi: [118, 84], a: [[66, 78], [60, 98]], a2: [[72, 78], [66, 99]], l: [[148, 96], [174, 116]], l2: [[146, 100], [172, 118]], p: ['ground', 'benchLeft'] },
    plank: { hd: [54, 68], n: [66, 72], hi: [112, 80], a: [[62, 94], [80, 113]], a2: [[68, 96], [86, 114]], l: [[144, 92], [172, 113]], l2: [[142, 96], [170, 116]], p: ['ground', 'mat'] },
    sidePlank: { hd: [58, 54], n: [70, 60], hi: [116, 84], a: [[70, 84], [70, 114]], a2: [[76, 44], [78, 24]], l: [[146, 96], [174, 112]], p: ['ground', 'mat'] },
    mountain: { hd: [54, 66], n: [66, 70], hi: [112, 82], a: [[62, 92], [60, 114]], a2: [[70, 92], [68, 115]], l: [[96, 102], [84, 116]], l2: [[144, 92], [172, 112]], p: ['ground', 'mat', 'air'] },
    bearCrawl: { hd: [58, 72], n: [70, 74], hi: [116, 64], a: [[68, 92], [66, 114]], a2: [[76, 90], [74, 114]], l: [[130, 88], [140, 114]], l2: [[124, 92], [132, 116]], p: ['ground'] },
    dip: { hd: [98, 34], n: [98, 48], hi: [100, 84], a: [[86, 64], [82, 80]], a2: [[114, 64], [118, 80]], l: [[122, 92], [140, 104]], l2: [[120, 96], [138, 108]], p: ['ground', 'dipbars'] },
    dipChair: { hd: [88, 36], n: [88, 50], hi: [92, 84], a: [[104, 66], [114, 88]], a2: [[100, 70], [110, 90]], l: [[118, 96], [146, 108]], l2: [[116, 100], [144, 112]], p: ['ground', 'chair'] },

    benchPress: { hd: [66, 80], n: [80, 82], hi: [124, 84], a: [[86, 66], [88, 52]], a2: [[92, 68], [94, 54]], l: [[144, 96], [150, 118]], l2: [[142, 100], [148, 119]], w: 'bar', wp: [90, 52], p: ['ground', 'bench'] },
    fly: { hd: [66, 80], n: [80, 82], hi: [124, 84], a: [[84, 68], [70, 60]], a2: [[92, 68], [104, 58]], l: [[144, 96], [150, 118]], l2: [[142, 100], [148, 119]], w: 'db2', wp: [70, 60], wp2: [104, 58], p: ['ground', 'bench'] },

    pullup: { hd: [100, 44], n: [100, 58], hi: [100, 90], a: [[92, 42], [90, 24]], a2: [[108, 42], [110, 24]], l: [[96, 112], [110, 116]], l2: [[100, 114], [114, 118]], p: ['pullbar'] },
    deadHang: { hd: [100, 46], n: [100, 60], hi: [100, 92], a: [[96, 40], [94, 24]], a2: [[104, 40], [106, 24]], l: [[99, 112], [98, 126]], l2: [[103, 112], [104, 126]], p: ['pullbar'] },
    rowBent: { hd: [72, 46], n: [84, 52], hi: [112, 76], a: [[98, 74], [88, 84]], a2: [[96, 78], [86, 88]], l: [[112, 96], [110, 118]], l2: [[116, 98], [116, 118]], w: 'db2', wp: [88, 84], wp2: [86, 88], p: ['ground'] },
    hinge: { hd: [74, 44], n: [86, 50], hi: [112, 76], a: [[88, 72], [90, 96]], a2: [[94, 72], [96, 96]], l: [[112, 96], [110, 118]], l2: [[116, 98], [116, 118]], w: 'bar', wp: [92, 98], p: ['ground'] },
    goodMorning: { hd: [74, 48], n: [86, 52], hi: [114, 74], a: [[88, 40], [78, 46]], a2: [[92, 42], [82, 50]], l: [[114, 96], [112, 118]], l2: [[118, 98], [118, 118]], p: ['ground'] },
    shrug: { hd: [100, 22], n: [100, 34], hi: [100, 70], a: [[88, 52], [86, 72]], a2: [[112, 52], [114, 72]], l: [[96, 94], [95, 118]], l2: [[104, 94], [105, 118]], w: 'db2', wp: [86, 74], wp2: [114, 74], p: ['ground'], extra: 'up' },
    farmer: { hd: [100, 22], n: [100, 36], hi: [100, 70], a: [[88, 54], [86, 74]], a2: [[112, 54], [114, 74]], l: [[112, 92], [122, 118]], l2: [[90, 94], [80, 116]], w: 'db2', wp: [86, 76], wp2: [114, 76], p: ['ground'] },

    press: { hd: [100, 28], n: [100, 42], hi: [100, 74], a: [[86, 36], [88, 18]], a2: [[114, 36], [112, 18]], l: [[96, 96], [95, 118]], l2: [[104, 96], [105, 118]], w: 'db2', wp: [88, 16], wp2: [112, 16], p: ['ground'] },
    lateralRaise: { hd: [100, 26], n: [100, 40], hi: [100, 72], a: [[80, 42], [62, 40]], a2: [[120, 42], [138, 40]], l: [[96, 96], [95, 118]], l2: [[104, 96], [105, 118]], w: 'db2', wp: [60, 40], wp2: [140, 40], p: ['ground'] },
    frontRaise: { hd: [100, 26], n: [100, 40], hi: [100, 72], a: [[86, 44], [72, 32]], a2: [[88, 52], [76, 46]], l: [[96, 96], [95, 118]], l2: [[104, 96], [105, 118]], w: 'db2', wp: [70, 30], wp2: [74, 46], p: ['ground'] },
    curl: { hd: [100, 26], n: [100, 40], hi: [100, 72], a: [[88, 58], [92, 42]], a2: [[112, 58], [108, 44]], l: [[96, 96], [95, 118]], l2: [[104, 96], [105, 118]], w: 'db2', wp: [93, 40], wp2: [107, 42], p: ['ground'] },
    curlDown: { hd: [100, 26], n: [100, 40], hi: [100, 72], a: [[89, 56], [88, 74]], a2: [[111, 56], [112, 74]], l: [[96, 96], [95, 118]], l2: [[104, 96], [105, 118]], w: 'db2', wp: [88, 76], wp2: [112, 76], p: ['ground'] },
    tricepsOh: { hd: [100, 28], n: [100, 42], hi: [100, 74], a: [[92, 22], [104, 32]], a2: [[108, 22], [98, 34]], l: [[96, 96], [95, 118]], l2: [[104, 96], [105, 118]], w: 'db', wp: [101, 33], p: ['ground'] },
    kickback: { hd: [76, 46], n: [88, 52], hi: [114, 76], a: [[100, 68], [114, 62]], a2: [[98, 72], [112, 66]], l: [[114, 96], [112, 118]], l2: [[118, 98], [118, 118]], w: 'db2', wp: [116, 61], wp2: [114, 66], p: ['ground'] },
    wristCurl: { hd: [102, 50], n: [104, 64], hi: [112, 88], a: [[92, 74], [78, 80]], a2: [[94, 78], [80, 84]], l: [[132, 90], [134, 118]], l2: [[128, 94], [130, 119]], w: 'db2', wp: [76, 80], wp2: [78, 85], p: ['ground', 'chair'] },

    crunch: { hd: [82, 80], n: [92, 88], hi: [120, 104], a: [[80, 88], [76, 78]], a2: [[86, 90], [82, 80]], l: [[140, 80], [164, 110]], l2: [[136, 84], [160, 112]], p: ['ground', 'mat'] },
    situp: { hd: [90, 70], n: [100, 80], hi: [126, 106], a: [[86, 80], [84, 68]], a2: [[92, 82], [90, 70]], l: [[146, 78], [168, 110]], l2: [[142, 82], [164, 112]], p: ['ground', 'mat'] },
    legRaise: { hd: [46, 100], n: [58, 104], hi: [104, 108], a: [[62, 114], [76, 117]], a2: [[64, 112], [78, 115]], l: [[110, 80], [112, 56]], l2: [[114, 82], [118, 58]], p: ['ground', 'mat'] },
    hollow: { hd: [62, 96], n: [74, 94], hi: [118, 98], a: [[62, 86], [46, 80]], a2: [[64, 90], [48, 84]], l: [[140, 88], [164, 78]], l2: [[138, 92], [162, 82]], p: ['ground', 'mat'] },
    twist: { hd: [90, 68], n: [96, 80], hi: [110, 104], a: [[104, 84], [118, 86]], a2: [[102, 88], [116, 90]], l: [[136, 86], [152, 106]], l2: [[132, 90], [148, 110]], p: ['ground', 'mat'] },
    bike: { hd: [52, 98], n: [64, 96], hi: [106, 102], a: [[64, 86], [74, 82]], a2: [[62, 90], [56, 82]], l: [[112, 80], [126, 66]], l2: [[104, 96], [132, 104]], p: ['ground', 'mat'] },
    bridge: { hd: [52, 104], n: [64, 102], hi: [104, 74], a: [[66, 112], [82, 117]], a2: [[68, 110], [84, 115]], l: [[132, 80], [136, 116]], l2: [[128, 84], [132, 117]], p: ['ground', 'mat'] },
    hipThrust: { hd: [56, 96], n: [70, 94], hi: [110, 72], a: [[74, 104], [90, 108]], a2: [[76, 100], [92, 104]], l: [[136, 80], [140, 116]], l2: [[132, 84], [136, 117]], w: 'bar', wp: [110, 68], p: ['ground', 'benchLeft'] },
    superman: { hd: [62, 86], n: [74, 90], hi: [118, 92], a: [[62, 80], [48, 72]], a2: [[64, 84], [50, 78]], l: [[140, 86], [160, 76]], l2: [[138, 90], [158, 82]], p: ['ground', 'mat'] },
    birdDog: { hd: [62, 66], n: [74, 70], hi: [116, 74], a: [[74, 92], [74, 114]], a2: [[60, 62], [44, 56]], l: [[116, 94], [116, 114]], l2: [[136, 68], [158, 62]], p: ['ground', 'mat'] },
    legCurl: { hd: [54, 96], n: [66, 98], hi: [112, 100], a: [[64, 112], [78, 116]], a2: [[66, 108], [80, 112]], l: [[130, 98], [128, 74]], l2: [[126, 102], [124, 78]], p: ['ground', 'mat'] },
    abduction: { hd: [100, 22], n: [100, 36], hi: [100, 70], a: [[88, 54], [86, 72]], a2: [[112, 54], [114, 72]], l: [[99, 94], [98, 118]], l2: [[122, 88], [142, 84]], p: ['ground', 'band'] },
    clamshell: { hd: [48, 96], n: [62, 98], hi: [106, 104], a: [[58, 86], [46, 82]], a2: [[64, 108], [78, 112]], l: [[134, 96], [120, 112]], l2: [[132, 84], [116, 74]], p: ['ground', 'mat'] },

    jack: { hd: [100, 20], n: [100, 34], hi: [100, 70], a: [[80, 26], [66, 16]], a2: [[120, 26], [134, 16]], l: [[86, 94], [76, 118]], l2: [[114, 94], [124, 118]], p: ['ground', 'air'] },
    run: { hd: [100, 22], n: [100, 36], hi: [100, 70], a: [[86, 50], [94, 40]], a2: [[114, 52], [108, 64]], l: [[118, 66], [126, 84]], l2: [[92, 94], [90, 118]], p: ['ground', 'air'] },
    rope: { hd: [100, 22], n: [100, 36], hi: [100, 68], a: [[88, 52], [84, 66]], a2: [[112, 52], [116, 66]], l: [[96, 90], [96, 112]], l2: [[104, 90], [104, 112]], p: ['ground', 'rope', 'air'] },
    burpee: { hd: [58, 64], n: [70, 68], hi: [114, 80], a: [[66, 90], [64, 114]], a2: [[72, 90], [70, 115]], l: [[108, 98], [96, 116]], l2: [[142, 94], [168, 114]], p: ['ground', 'air'] },

    stretchFwd: { hd: [86, 62], n: [92, 70], hi: [104, 74], a: [[92, 90], [92, 110]], a2: [[96, 92], [96, 112]], l: [[104, 96], [102, 118]], l2: [[108, 96], [108, 118]], p: ['ground'] },
    stretchQuad: { hd: [100, 24], n: [100, 38], hi: [100, 70], a: [[110, 58], [118, 74]], a2: [[88, 54], [86, 70]], l: [[96, 94], [94, 118]], l2: [[112, 92], [120, 74]], p: ['ground'] },
    stretchSeated: { hd: [70, 74], n: [80, 82], hi: [104, 104], a: [[100, 92], [124, 96]], a2: [[98, 96], [122, 100]], l: [[132, 106], [158, 104]], l2: [[130, 110], [156, 108]], p: ['ground', 'mat'] },
    neckStretch: { hd: [96, 22], n: [100, 38], hi: [100, 72], a: [[112, 32], [102, 20]], a2: [[112, 58], [114, 74]], l: [[96, 96], [95, 118]], l2: [[104, 96], [105, 118]], p: ['ground'] },
    catCow: { hd: [58, 78], n: [70, 76], hi: [116, 70], a: [[72, 94], [72, 114]], a2: [[78, 94], [78, 114]], l: [[120, 94], [124, 114]], l2: [[126, 94], [130, 114]], p: ['ground', 'mat'] },
    childPose: { hd: [56, 96], n: [70, 98], hi: [116, 96], a: [[54, 100], [40, 106]], a2: [[56, 104], [42, 110]], l: [[130, 104], [126, 114]], l2: [[134, 106], [130, 116]], p: ['ground', 'mat'] },
    hipStretch: { hd: [92, 40], n: [96, 54], hi: [104, 82], a: [[92, 70], [88, 88]], a2: [[112, 70], [116, 88]], l: [[128, 92], [140, 116]], l2: [[86, 104], [66, 114]], p: ['ground', 'mat'] },
    plankUpDown: { hd: [56, 62], n: [68, 66], hi: [116, 78], a: [[64, 86], [62, 112]], a2: [[76, 92], [90, 114]], l: [[146, 90], [172, 112]], l2: [[144, 94], [170, 115]], p: ['ground', 'mat', 'air'] }
  };

  /* ---------- Segunda posición: el final del movimiento ----------
     Solo hace falta indicar las articulaciones que cambian.
     dur = duración de un ciclo completo (ida y vuelta) en segundos.
     hold = true para aguantar un instante en el punto final.        */
  var MOV = {
    stand: { dur: 3.4, hd: [100, 24], n: [100, 38], hi: [100, 72], a: [[89, 56], [87, 74]], a2: [[111, 56], [113, 74]], l: [[96, 95], [95, 118]], l2: [[104, 95], [105, 118]] },

    squat: { dur: 2.6, hold: 1, hd: [100, 22], n: [100, 36], hi: [100, 70], a: [[88, 50], [78, 44]], a2: [[90, 54], [80, 50]], l: [[95, 94], [93, 118]], l2: [[105, 94], [103, 118]] },
    squatDeep: { dur: 2.8, hold: 1, hd: [100, 24], n: [100, 38], hi: [102, 72], a: [[93, 52], [100, 62]], a2: [[107, 52], [100, 64]], l: [[84, 94], [86, 118]], l2: [[120, 94], [124, 118]] },
    squatBar: { dur: 3, hold: 1, hd: [100, 22], n: [100, 36], hi: [100, 70], a: [[88, 38], [82, 30]], a2: [[112, 38], [118, 30]], l: [[95, 94], [93, 118]], l2: [[105, 94], [103, 118]] },
    wallSit: { dur: 3.6, hi: [82, 78], a: [[94, 60], [106, 60]], l: [[116, 80], [116, 118]] },
    jump: { dur: 1.1, hd: [98, 32], n: [98, 46], hi: [102, 76], a: [[110, 58], [114, 70]], a2: [[86, 58], [82, 70]], l: [[88, 94], [90, 118]], l2: [[114, 94], [112, 118]] },
    lunge: { dur: 2.5, hold: 1, hd: [96, 18], n: [97, 32], hi: [100, 66], a: [[88, 50], [96, 58]], a2: [[110, 50], [104, 58]], l: [[120, 84], [124, 118]], l2: [[86, 90], [70, 114]] },
    stepUp: { dur: 2.6, hd: [106, 16], n: [108, 30], hi: [116, 64], a: [[98, 46], [104, 58]], a2: [[126, 44], [118, 54]], l: [[128, 74], [132, 90]], l2: [[110, 86], [104, 106]] },
    calfRaise: { dur: 1.9, hold: 1, hd: [100, 27], n: [100, 41], hi: [100, 75], a: [[88, 59], [86, 77]], a2: [[112, 59], [114, 77]], l: [[97, 97], [98, 119]], l2: [[103, 97], [104, 119]] },
    skater: { dur: 1.3, hd: [108, 30], n: [106, 44], hi: [96, 74], a: [[120, 54], [132, 60]], a2: [[84, 60], [76, 74]], l: [[88, 92], [82, 118]], l2: [[108, 98], [128, 110]] },

    pushup: { dur: 2.3, hold: 1, hd: [54, 56], n: [66, 60], hi: [116, 74], a: [[65, 88], [64, 116]], a2: [[71, 88], [70, 116]], l: [[146, 88], [172, 113]], l2: [[144, 92], [170, 116]] },
    pushupInc: { dur: 2.3, hold: 1, hd: [56, 46], n: [68, 52], hi: [118, 80], a: [[64, 75], [60, 98]], a2: [[70, 76], [66, 99]], l: [[148, 93], [174, 115]], l2: [[146, 97], [172, 117]] },
    plank: { dur: 3.8, hd: [54, 66], n: [66, 70], hi: [112, 77] },
    sidePlank: { dur: 3.6, hd: [58, 57], n: [70, 63], hi: [116, 90], a2: [[78, 46], [82, 28]] },
    mountain: { dur: 0.9, hi: [112, 80], l: [[144, 92], [172, 112]], l2: [[96, 102], [84, 116]] },
    bearCrawl: { dur: 1.4, hi: [114, 66], a: [[74, 90], [80, 112]], a2: [[70, 92], [68, 114]], l: [[126, 90], [132, 114]], l2: [[130, 88], [142, 116]] },
    dip: { dur: 2.3, hold: 1, hd: [98, 24], n: [98, 38], hi: [100, 74], a: [[85, 58], [82, 80]], a2: [[115, 58], [118, 80]], l: [[122, 84], [140, 96]], l2: [[120, 88], [138, 100]] },
    dipChair: { dur: 2.3, hold: 1, hd: [88, 26], n: [88, 40], hi: [92, 76], a: [[106, 62], [114, 88]], a2: [[102, 66], [110, 90]], l: [[118, 90], [146, 102]], l2: [[116, 94], [144, 106]] },

    benchPress: { dur: 2.5, hold: 1, a: [[82, 72], [88, 66]], a2: [[96, 74], [94, 68]], wp: [90, 66] },
    fly: { dur: 2.5, hold: 1, a: [[86, 64], [86, 50]], a2: [[92, 64], [94, 50]], wp: [86, 50], wp2: [94, 50] },

    pullup: { dur: 2.7, hold: 1, hd: [100, 30], n: [100, 44], hi: [100, 78], a: [[86, 34], [90, 24]], a2: [[114, 34], [110, 24]], l: [[96, 100], [110, 104]], l2: [[100, 102], [114, 106]] },
    deadHang: { dur: 3.8, hd: [100, 49], n: [100, 63], hi: [100, 95], l: [[99, 115], [98, 128]], l2: [[103, 115], [104, 128]] },
    rowBent: { dur: 2.3, hold: 1, a: [[92, 80], [90, 96]], a2: [[94, 82], [92, 98]], wp: [90, 98], wp2: [92, 100] },
    hinge: { dur: 2.7, hold: 1, hd: [98, 24], n: [98, 38], hi: [104, 72], a: [[92, 56], [94, 78]], a2: [[98, 56], [100, 78]], wp: [94, 80], l: [[104, 94], [104, 118]], l2: [[108, 96], [110, 118]] },
    goodMorning: { dur: 2.7, hold: 1, hd: [98, 26], n: [98, 40], hi: [104, 72], a: [[90, 30], [100, 24]], a2: [[94, 32], [104, 28]], l: [[104, 94], [104, 118]], l2: [[108, 96], [110, 118]] },
    shrug: { dur: 1.9, hold: 1, hd: [100, 28], n: [100, 40], a: [[88, 58], [86, 78]], a2: [[112, 58], [114, 78]], wp: [86, 80], wp2: [114, 80] },
    farmer: { dur: 1.5, hd: [100, 24], n: [100, 38], hi: [100, 72], a: [[88, 56], [86, 76]], a2: [[112, 56], [114, 76]], wp: [86, 78], wp2: [114, 78], l: [[90, 94], [80, 116]], l2: [[112, 92], [122, 118]] },

    press: { dur: 2.3, hold: 1, a: [[84, 50], [90, 38]], a2: [[116, 50], [110, 38]], wp: [90, 36], wp2: [110, 36] },
    lateralRaise: { dur: 2.5, hold: 1, a: [[88, 54], [86, 72]], a2: [[112, 54], [114, 72]], wp: [86, 74], wp2: [114, 74] },
    frontRaise: { dur: 2.5, hold: 1, a: [[88, 56], [86, 74]], a2: [[90, 58], [88, 76]], wp: [86, 76], wp2: [88, 78] },
    curl: { dur: 2.3, hold: 1, a: [[89, 56], [88, 74]], a2: [[111, 56], [112, 74]], wp: [88, 76], wp2: [112, 76] },
    curlDown: { dur: 2.3, hold: 1, a: [[88, 58], [92, 42]], a2: [[112, 58], [108, 44]], wp: [93, 40], wp2: [107, 42] },
    tricepsOh: { dur: 2.3, hold: 1, a: [[94, 24], [100, 10]], a2: [[106, 24], [100, 12]], wp: [100, 10] },
    kickback: { dur: 1.9, hold: 1, a: [[100, 68], [104, 80]], a2: [[98, 72], [102, 84]], wp: [104, 82], wp2: [102, 86] },
    wristCurl: { dur: 1.6, a: [[92, 74], [78, 72]], a2: [[94, 78], [80, 76]], wp: [76, 71], wp2: [78, 76] },

    crunch: { dur: 2.3, hold: 1, hd: [74, 92], n: [86, 98], a: [[76, 100], [72, 92]], a2: [[82, 102], [78, 94]] },
    situp: { dur: 2.7, hold: 1, hd: [72, 96], n: [86, 100], a: [[76, 108], [72, 100]], a2: [[82, 110], [78, 102]] },
    legRaise: { dur: 2.7, hold: 1, l: [[118, 104], [142, 106]], l2: [[120, 106], [144, 108]] },
    hollow: { dur: 3.4, hd: [62, 94], n: [74, 92], hi: [118, 96], a: [[62, 84], [46, 78]], l: [[140, 86], [164, 76]] },
    twist: { dur: 1.8, hd: [86, 70], n: [94, 80], a: [[92, 84], [80, 86]], a2: [[94, 88], [82, 90]] },
    bike: { dur: 1.2, a: [[64, 90], [58, 84]], a2: [[62, 86], [76, 80]], l: [[106, 96], [134, 102]], l2: [[110, 80], [124, 64]] },
    bridge: { dur: 2.3, hold: 1, hi: [104, 96], l: [[132, 94], [136, 117]], l2: [[128, 98], [132, 118]] },
    hipThrust: { dur: 2.5, hold: 1, hi: [108, 92], wp: [108, 88], l: [[136, 92], [140, 117]], l2: [[132, 96], [136, 118]] },
    superman: { dur: 2.5, hold: 1, hd: [62, 92], n: [74, 94], a: [[62, 88], [48, 88]], a2: [[64, 92], [50, 92]], l: [[140, 94], [160, 94]], l2: [[138, 96], [158, 96]] },
    birdDog: { dur: 2.7, hold: 1, a2: [[66, 78], [62, 96]], l2: [[126, 86], [122, 104]] },
    legCurl: { dur: 2.3, hold: 1, l: [[132, 100], [156, 102]], l2: [[128, 104], [152, 106]] },
    abduction: { dur: 1.9, hold: 1, l2: [[104, 94], [106, 118]] },
    clamshell: { dur: 1.9, hold: 1, l2: [[134, 96], [118, 110]] },

    jack: { dur: 0.9, a: [[92, 50], [90, 70]], a2: [[108, 50], [110, 70]], l: [[98, 94], [97, 118]], l2: [[102, 94], [103, 118]] },
    run: { dur: 0.7, a: [[86, 52], [80, 64]], a2: [[114, 50], [106, 40]], l: [[104, 94], [102, 118]], l2: [[82, 66], [74, 84]] },
    rope: { dur: 0.62, hd: [100, 18], n: [100, 32], hi: [100, 64], a: [[88, 48], [84, 62]], a2: [[112, 48], [116, 62]], l: [[96, 86], [96, 106]], l2: [[104, 86], [104, 106]] },
    burpee: { dur: 1.6, hd: [74, 56], n: [82, 66], hi: [100, 86], a: [[72, 86], [68, 114]], a2: [[78, 86], [74, 115]], l: [[96, 100], [86, 116]], l2: [[104, 98], [110, 116]] },

    stretchFwd: { dur: 3.6, hd: [92, 48], n: [96, 58], hi: [104, 70], a: [[94, 78], [94, 98]], a2: [[98, 80], [98, 100]] },
    stretchQuad: { dur: 3.6, hd: [100, 26], n: [100, 40], hi: [100, 72], a: [[110, 60], [116, 78]], l2: [[112, 94], [122, 78]] },
    stretchSeated: { dur: 3.6, hd: [76, 84], n: [84, 90], a: [[104, 96], [128, 102]], a2: [[102, 100], [126, 106]] },
    neckStretch: { dur: 3.6, hd: [92, 24], a: [[112, 34], [100, 22]] },
    catCow: { dur: 3.4, hd: [56, 68], n: [70, 82], hi: [116, 78] },
    childPose: { dur: 4, hd: [58, 98], n: [72, 100], hi: [116, 98], a: [[56, 102], [42, 108]] },
    hipStretch: { dur: 3.6, hd: [92, 46], n: [96, 60], hi: [104, 88], l: [[128, 96], [140, 116]] },
    plankUpDown: { dur: 1.7, hi: [116, 80], a: [[68, 92], [82, 114]], a2: [[70, 86], [68, 112]] }
  };

  /* Alias: patrón declarado en el ejercicio -> pose a dibujar */
  var ALIAS = {
    pushupWide: 'pushup', pushupClose: 'pushup', pushupDecline: 'pushup', pushupKnee: 'pushupInc',
    pikePushup: 'bearCrawl', archer: 'pushup', clap: 'pushup',
    squatJump: 'jump', splitSquat: 'lunge', bulgarian: 'lunge', pistol: 'squatDeep',
    sumo: 'squatDeep', gobletSquat: 'squatDeep', frontSquat: 'squatBar', backSquat: 'squatBar',
    romanian: 'hinge', deadlift: 'hinge', swing: 'hinge', singleLegDeadlift: 'goodMorning',
    invertedRow: 'rowBent', renegadeRow: 'plank', facePull: 'rowBent', pullover: 'fly',
    chinup: 'pullup', latPulldown: 'pullup', australian: 'invertedRowFallback',
    arnold: 'press', pushPress: 'press', militaryPress: 'press', handstand: 'bearCrawl',
    hammer: 'curl', concentration: 'curlDown', preacher: 'curl', reverseCurl: 'curlDown',
    skullcrusher: 'benchPress', closeGripPress: 'benchPress', diamond: 'pushup',
    russianTwist: 'twist', vup: 'hollow', flutter: 'legRaise', deadbug: 'hollow',
    kneeRaise: 'legRaise', toesToBar: 'deadHang', hangingRaise: 'deadHang',
    donkeyKick: 'birdDog', fireHydrant: 'clamshell', frogPump: 'bridge', gluteKickback: 'birdDog',
    monsterWalk: 'abduction', sideLegRaise: 'abduction', nordic: 'legCurl',
    calfSeated: 'wristCurl', jumpRope: 'rope', highKnees: 'run', jog: 'run', sprint: 'run',
    shadowbox: 'stand', battleRope: 'stand', stairs: 'stepUp', shuttle: 'skater',
    cobra: 'superman', downdog: 'bearCrawl', pigeon: 'hipStretch', butterfly: 'stretchSeated',
    tricepsStretch: 'neckStretch', shoulderStretch: 'neckStretch', wristStretch: 'neckStretch',
    thread: 'catCow', worldGreatest: 'hipStretch', foamRoll: 'stretchSeated',
    invertedRowFallback: 'rowBent'
  };

  function poseKey(pattern) {
    if (POSES[pattern]) return pattern;
    var a = ALIAS[pattern];
    if (a && POSES[a]) return a;
    if (a && ALIAS[a] && POSES[ALIAS[a]]) return ALIAS[a];
    return 'stand';
  }
  function resolve(pattern) { return POSES[poseKey(pattern)]; }

  /** ¿Se puede animar? (ajuste del usuario + preferencia del sistema) */
  function canAnimate() {
    try {
      if (App.Store && App.Store.db && App.Store.setting('animArt') === false) return false;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    } catch (e) { /* no-op */ }
    return true;
  }

  /**
   * Devuelve el markup SVG de un ejercicio.
   * art(pattern, {focus:[x,y], flip:false, animate:true, speed:1})
   * Con animate:true la figura hace el gesto del ejercicio en bucle.
   */
  function art(pattern, opts) {
    opts = opts || {};
    var key = poseKey(pattern);
    var P = POSES[key];
    var anim = !!opts.animate && canAnimate();
    var M = anim ? (MOV[key] || null) : null;
    var dur = M ? (M.dur || 2.4) / (opts.speed || 1) : 0;
    var hold = M && M.hold;
    var out = [];

    // Solo se animan las articulaciones que existen en la pose base
    function end(k) { return (M && M[k]) ? M[k] : null; }
    function endLimb(k) { return (P[k] && M && M[k]) ? M[k] : null; }

    // Fondo y objetos de apoyo
    (P.p || []).forEach(function (k) {
      if (PROPS[k]) out.push(PROPS[k](anim ? dur : 0));
    });

    // Brillo del músculo trabajado (respira con el movimiento)
    if (opts.focus) {
      out.push('<circle class="fig-glow-o" cx="' + opts.focus[0] + '" cy="' + opts.focus[1] + '" r="17">' +
        (anim ? A('opacity', '0.1', '0.24', dur) : '') + '</circle>');
      out.push('<circle class="fig-glow-i" cx="' + opts.focus[0] + '" cy="' + opts.focus[1] + '" r="9">' +
        (anim ? A('opacity', '0.2', '0.42', dur) : '') + '</circle>');
    }

    // Miembros lejanos (más apagados)
    if (P.a2) out.push(limb([P.n, P.a2[0], P.a2[1]], 6.4, 'fig-limb far',
      (endLimb('a2') || end('n')) ? [end('n') || P.n, (end('a2') || P.a2)[0], (end('a2') || P.a2)[1]] : null, dur));
    if (P.l2) out.push(limb([P.hi, P.l2[0], P.l2[1]], 7.6, 'fig-limb far',
      (endLimb('l2') || end('hi')) ? [end('hi') || P.hi, (end('l2') || P.l2)[0], (end('l2') || P.l2)[1]] : null, dur));

    // Tronco y cabeza
    var nB = end('n'), hiB = end('hi'), hdB = end('hd');
    out.push(torso(P.n, P.hi, (nB || hiB) ? (nB || P.n) : null, (nB || hiB) ? (hiB || P.hi) : null, dur));
    out.push(head(P.hd, hdB, dur));

    // Miembros cercanos
    if (P.a) out.push(limb([P.n, P.a[0], P.a[1]], 6.8, 'fig-limb',
      (endLimb('a') || nB) ? [nB || P.n, (end('a') || P.a)[0], (end('a') || P.a)[1]] : null, dur));
    if (P.l) out.push(limb([P.hi, P.l[0], P.l[1]], 8, 'fig-limb',
      (endLimb('l') || hiB) ? [hiB || P.hi, (end('l') || P.l)[0], (end('l') || P.l)[1]] : null, dur));

    // Pesos (siguen a las manos)
    var w = P.w;
    if (w) {
      var p1 = P.wp || (P.a && P.a[1]);
      var p2 = P.wp2 || (P.a2 && P.a2[1]);
      var e1 = end('wp') || (end('a') ? end('a')[1] : null);
      var e2 = end('wp2') || (end('a2') ? end('a2')[1] : null);
      var d1 = (anim && e1 && p1) ? [e1[0] - p1[0], e1[1] - p1[1]] : null;
      var d2 = (anim && e2 && p2) ? [e2[0] - p2[0], e2[1] - p2[1]] : null;
      if (w === 'db') out.push(dumbbell(p1, d1, dur));
      if (w === 'db2') { out.push(dumbbell(p1, d1, dur)); out.push(dumbbell(p2, d2, dur)); }
      if (w === 'bar') out.push(barbell(p1, 76, d1, dur));
      if (w === 'barTop') {
        var bp = [P.n[0], P.n[1] - 4];
        var bd = (anim && nB) ? [nB[0] - P.n[0], nB[1] - P.n[1]] : null;
        out.push(barbell(bp, 84, bd, dur));
      }
      if (w === 'kb') out.push(kettle(p1, d1, dur));
    }

    // Extras
    if (P.extra === 'toes') out.push(arrowsUp([100, 100]));
    if (P.extra === 'up') out.push(arrowsUp([100, 44]));

    var inner = out.join('');
    if (opts.flip) inner = '<g transform="translate(' + W + ',0) scale(-1,1)">' + inner + '</g>';
    return '<svg class="figart' + (anim ? ' is-anim' : '') + '" viewBox="0 0 ' + W + ' ' + H +
      '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Ilustración del ejercicio">' + inner + '</svg>';
  }

  /* Punto de brillo aproximado por grupo muscular sobre la figura de pie.
     Solo es decorativo: marca "la zona que trabaja". */
  var FOCUS = {
    pecho: [96, 50], espalda: [98, 56], hombros: [100, 40], trapecio: [100, 36],
    biceps: [89, 54], triceps: [90, 52], antebrazos: [87, 68], abdomen: [100, 60],
    oblicuos: [92, 62], lumbar: [100, 66], gluteos: [104, 76], cuadriceps: [98, 90],
    isquiotibiales: [104, 90], pantorrillas: [97, 106], cardio: null, movilidad: null,
    cuerpo_completo: null
  };
  function focusOf(group, pattern) {
    var P = resolve(pattern);
    var f = FOCUS[group];
    if (!f) return null;
    // Si la pose está tumbada (cuello muy a la izquierda) el brillo no encaja
    if (P.n[0] < 84) return null;
    return f;
  }

  App.Art = {
    art: art, focusOf: focusOf, canAnimate: canAnimate,
    POSES: POSES, MOV: MOV, ALIAS: ALIAS, poseKey: poseKey
  };
})(window.App);
