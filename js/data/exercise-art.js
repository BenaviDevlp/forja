/* ============================================================
   FORJA · exercise-art.js
   Ilustraciones de cada ejercicio generadas con SVG.
   En lugar de descargar fotos de otras webs (enlaces que se rompen,
   peso alto y licencias ajenas) se dibuja una figura articulada:
   cada patrón de movimiento es una POSE con coordenadas.
   Resultado: ~50 ilustraciones distintas, offline y ligeras.
   ============================================================ */
(function (App) {
  'use strict';

  var W = 200, H = 130, GROUND = 120;

  /* ---------- Utilidades de dibujo ---------- */
  function path(d, cls, extra) { return '<path d="' + d + '" class="' + cls + '"' + (extra || '') + '/>'; }
  function limb(pts, w, cls) {
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
    return '<path d="' + d + '" class="' + cls + '" stroke-width="' + w + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function perp(a, b, k) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
    return [-dy / L * k, dx / L * k];
  }
  function torso(neck, hip) {
    var t = perp(neck, hip, 8), s = perp(neck, hip, 6.2);
    return '<path class="fig-torso" d="M' + (neck[0] + t[0]) + ' ' + (neck[1] + t[1]) +
      ' L' + (hip[0] + s[0]) + ' ' + (hip[1] + s[1]) +
      ' L' + (hip[0] - s[0]) + ' ' + (hip[1] - s[1]) +
      ' L' + (neck[0] - t[0]) + ' ' + (neck[1] - t[1]) + ' Z"/>';
  }
  function head(p, r) { return '<circle class="fig-head" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (r || 9.2) + '"/>'; }

  /* ---------- Props (objetos de apoyo) ---------- */
  var PROPS = {
    ground: function () { return '<line class="prop-ground" x1="6" y1="' + GROUND + '" x2="' + (W - 6) + '" y2="' + GROUND + '"/>'; },
    mat: function () { return '<rect class="prop-soft" x="26" y="' + (GROUND - 4) + '" width="150" height="7" rx="3.5"/>'; },
    air: function () {
      return '<g class="prop-motion"><path d="M40 96 l-10 10 M46 104 l-8 8"/><path d="M160 96 l10 10 M154 104 l8 8"/></g>';
    },
    sweat: function () { return '<g class="prop-motion"><path d="M84 30 l-6 -8 M92 24 l-2 -9"/></g>'; },
    bench: function () { return '<g><rect class="prop-hard" x="66" y="86" width="88" height="8" rx="3"/><line class="prop-hard-l" x1="76" y1="94" x2="72" y2="' + GROUND + '"/><line class="prop-hard-l" x1="144" y1="94" x2="148" y2="' + GROUND + '"/></g>'; },
    benchLeft: function () { return '<rect class="prop-hard" x="30" y="96" width="56" height="8" rx="3"/>'; },
    box: function () { return '<rect class="prop-hard" x="118" y="90" width="54" height="30" rx="4"/>'; },
    chair: function () { return '<g><rect class="prop-hard" x="112" y="92" width="52" height="7" rx="3"/><rect class="prop-hard" x="156" y="56" width="8" height="40" rx="3"/><line class="prop-hard-l" x1="118" y1="99" x2="116" y2="' + GROUND + '"/><line class="prop-hard-l" x1="158" y1="99" x2="160" y2="' + GROUND + '"/></g>'; },
    wall: function () { return '<line class="prop-hard-l" x1="64" y1="14" x2="64" y2="' + GROUND + '" stroke-width="4"/>'; },
    pullbar: function () { return '<g><line class="prop-hard-l" x1="52" y1="20" x2="148" y2="20" stroke-width="5"/><line class="prop-hard-l" x1="60" y1="20" x2="60" y2="8"/><line class="prop-hard-l" x1="140" y1="20" x2="140" y2="8"/></g>'; },
    dipbars: function () { return '<g><line class="prop-hard-l" x1="80" y1="76" x2="80" y2="' + GROUND + '" stroke-width="4"/><line class="prop-hard-l" x1="120" y1="76" x2="120" y2="' + GROUND + '" stroke-width="4"/><line class="prop-hard-l" x1="70" y1="76" x2="130" y2="76" stroke-width="4"/></g>'; },
    rope: function () { return '<path class="prop-line" d="M84 66 C40 60 34 128 100 128 C166 128 160 60 116 66"/>'; },
    band: function () { return '<path class="prop-line" d="M100 118 C120 120 136 106 142 86"/>'; }
  };
  function dumbbell(p, s) {
    s = s || 1;
    var w = 4 * s, h = 11 * s;
    return '<g class="prop-weight"><rect x="' + (p[0] - 1.6 * s) + '" y="' + (p[1] - 3 * s) + '" width="' + (3.2 * s) + '" height="' + (6 * s) + '" rx="1"/>' +
      '<rect x="' + (p[0] - w / 2 - 2 * s) + '" y="' + (p[1] - h / 2) + '" width="' + w + '" height="' + h + '" rx="1.6"/>' +
      '<rect x="' + (p[0] + w / 2 - 2 * s + 2 * s) + '" y="' + (p[1] - h / 2) + '" width="' + w + '" height="' + h + '" rx="1.6"/></g>';
  }
  function barbell(p, len) {
    len = len || 76;
    var x1 = p[0] - len / 2, x2 = p[0] + len / 2;
    return '<g class="prop-weight"><line x1="' + x1 + '" y1="' + p[1] + '" x2="' + x2 + '" y2="' + p[1] + '" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="' + (x1 - 1) + '" y="' + (p[1] - 9) + '" width="5.5" height="18" rx="2"/>' +
      '<rect x="' + (x2 - 4.5) + '" y="' + (p[1] - 9) + '" width="5.5" height="18" rx="2"/></g>';
  }
  function kettle(p) {
    return '<g class="prop-weight"><path d="M' + (p[0] - 5) + ' ' + (p[1] + 2) + ' q0 -9 5 -9 q5 0 5 9" fill="none" stroke-width="2.4"/>' +
      '<ellipse cx="' + p[0] + '" cy="' + (p[1] + 8) + '" rx="7.5" ry="7"/></g>';
  }
  function arrowsUp(p) {
    return '<g class="prop-motion"><path d="M' + (p[0] - 16) + ' ' + p[1] + ' l0 -10 M' + (p[0] - 20) + ' ' + (p[1] - 6) + ' l4 -5 l4 5"/>' +
      '<path d="M' + (p[0] + 16) + ' ' + p[1] + ' l0 -10 M' + (p[0] + 12) + ' ' + (p[1] - 6) + ' l4 -5 l4 5"/></g>';
  }

  /* ---------- Definición de poses ----------
     n = neck, hi = hip, hd = head
     a  = brazo cercano [codo, mano]   a2 = brazo lejano
     l  = pierna cercana [rodilla, pie] l2 = pierna lejana
     w  = objeto en las manos: 'db' | 'bar' | 'kb' | null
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

  function resolve(pattern) {
    if (POSES[pattern]) return POSES[pattern];
    var a = ALIAS[pattern];
    if (a && POSES[a]) return POSES[a];
    if (a && ALIAS[a] && POSES[ALIAS[a]]) return POSES[ALIAS[a]];
    return POSES.stand;
  }

  /**
   * Devuelve el markup SVG de un ejercicio.
   * art(pattern, {focus:[x,y], flip:false, glow:true})
   */
  function art(pattern, opts) {
    opts = opts || {};
    var P = resolve(pattern);
    var out = [];

    // fondo + props
    (P.p || []).forEach(function (k) { if (PROPS[k]) out.push(PROPS[k]()); });

    // brillo del músculo trabajado
    if (opts.focus) {
      out.push('<circle class="fig-glow-o" cx="' + opts.focus[0] + '" cy="' + opts.focus[1] + '" r="17"/>');
      out.push('<circle class="fig-glow-i" cx="' + opts.focus[0] + '" cy="' + opts.focus[1] + '" r="9"/>');
    }

    // miembros lejanos (más apagados)
    if (P.a2) out.push(limb([P.n, P.a2[0], P.a2[1]], 6.4, 'fig-limb far'));
    if (P.l2) out.push(limb([P.hi, P.l2[0], P.l2[1]], 7.6, 'fig-limb far'));

    // tronco + cabeza
    out.push(torso(P.n, P.hi));
    out.push(head(P.hd));

    // miembros cercanos
    if (P.a) out.push(limb([P.n, P.a[0], P.a[1]], 6.8, 'fig-limb'));
    if (P.l) out.push(limb([P.hi, P.l[0], P.l[1]], 8, 'fig-limb'));

    // pesos
    var w = P.w;
    if (w === 'db') out.push(dumbbell(P.wp || P.a[1]));
    if (w === 'db2') { out.push(dumbbell(P.wp || P.a[1])); out.push(dumbbell(P.wp2 || P.a2[1])); }
    if (w === 'bar') out.push(barbell(P.wp || P.a[1]));
    if (w === 'barTop') out.push(barbell([100, 42], 84));
    if (w === 'kb') out.push(kettle(P.wp || P.a[1]));

    // extras
    if (P.extra === 'toes') out.push(arrowsUp([100, 100]));
    if (P.extra === 'up') out.push(arrowsUp([100, 44]));

    var inner = out.join('');
    if (opts.flip) inner = '<g transform="translate(' + W + ',0) scale(-1,1)">' + inner + '</g>';
    return '<svg class="figart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Ilustración del ejercicio">' + inner + '</svg>';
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
    // Adaptación tosca: si la pose está tumbada (cadera baja y cuello a la izquierda) no se dibuja el brillo
    if (P.n[0] < 84) return null;
    return f;
  }

  App.Art = { art: art, focusOf: focusOf, POSES: POSES, ALIAS: ALIAS };
})(window.App);
