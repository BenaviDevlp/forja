/* ============================================================
   FORJA · bodymap.js
   Mapa muscular dibujado con SVG generado en el navegador.
   Motivo: nada de imágenes descargadas de terceros -> pesa poco,
   nunca se rompe un enlace y funciona 100% sin internet.
   Vista frontal y posterior con resaltado por grupo muscular.
   ============================================================ */
(function (App) {
  'use strict';

  /* Silueta base (coordenadas locales 0..100 de ancho, 0..212 de alto) */
  var SILH = [
    '<ellipse class="silh" cx="50" cy="16" rx="9.6" ry="11.6"/>',                 // cabeza
    '<rect class="silh" x="45" y="24" width="10" height="10" rx="3.5"/>',         // cuello
    '<path class="silh" d="M34 33 Q50 28 66 33 L68.5 56 Q66 74 62 89 L38 89 Q34 74 31.5 56 Z"/>', // torso
    '<path class="silh" d="M38 88 L62 88 L61 104 Q50 111 39 104 Z"/>'            // pelvis
  ].join('');

  /* Miembros de un lado (se refleja para el otro) */
  var LIMBS = [
    '<path class="silh" d="M31 41 Q25 54 25.5 68 L30 68 Q31 54 35.5 44 Z"/>',    // brazo sup.
    '<path class="silh" d="M25.5 68 Q22 80 21.5 93 L26.5 93 Q28 80 30 68 Z"/>',  // antebrazo
    '<circle class="silh" cx="23" cy="97" r="4.2"/>',                            // mano
    '<path class="silh" d="M40 103 L49 103 L48.5 143 L41 143 Z"/>',              // muslo
    '<path class="silh" d="M41.5 144 L48.5 144 L47.5 190 L42.5 190 Z"/>',        // pierna
    '<path class="silh" d="M42.5 189 L47.5 189 L48 197 L36 197 Q35.5 192 42.5 192 Z"/>' // pie
  ].join('');

  /* Músculos por vista. Cada entrada: [grupo, markup]. `side:true` = se refleja. */
  var FRONT_SIDE = [
    ['hombros', '<ellipse class="mg" data-g="hombros" cx="32" cy="40" rx="8" ry="8.6"/>'],
    ['pecho', '<path class="mg" data-g="pecho" d="M36 37 Q48 33.5 49 38.5 L49 52 Q40.5 54.5 36 48.5 Z"/>'],
    ['biceps', '<ellipse class="mg" data-g="biceps" cx="28" cy="55" rx="5" ry="9.6" transform="rotate(9 28 55)"/>'],
    ['antebrazos', '<ellipse class="mg" data-g="antebrazos" cx="24" cy="79" rx="4.4" ry="11.4" transform="rotate(5 24 79)"/>'],
    ['oblicuos', '<path class="mg" data-g="oblicuos" d="M36.5 57 L42 57 L42 85 L38.5 80 Q36 70 36.5 57 Z"/>'],
    ['cuadriceps', '<path class="mg" data-g="cuadriceps" d="M40.6 105 L48.6 105 L48 141 L41.2 141 Z"/>'],
    ['pantorrillas', '<ellipse class="mg" data-g="pantorrillas" cx="44.8" cy="158" rx="4.4" ry="13"/>']
  ];
  var FRONT_CENTER = [
    ['trapecio', '<path class="mg" data-g="trapecio" d="M41 32 L59 32 L57 40 L50 44 L43 40 Z"/>'],
    ['abdomen', '<rect class="mg" data-g="abdomen" x="43" y="56" width="14" height="30" rx="5"/>'],
    ['abdomen', '<path class="deco" d="M43.5 64 H56.5 M43.5 71 H56.5 M43.5 78 H56.5 M50 57 V85"/>']
  ];

  var BACK_SIDE = [
    ['hombros', '<ellipse class="mg" data-g="hombros" cx="32" cy="40" rx="8" ry="8.6"/>'],
    ['triceps', '<ellipse class="mg" data-g="triceps" cx="28" cy="55" rx="5" ry="9.6" transform="rotate(9 28 55)"/>'],
    ['antebrazos', '<ellipse class="mg" data-g="antebrazos" cx="24" cy="79" rx="4.4" ry="11.4" transform="rotate(5 24 79)"/>'],
    ['espalda', '<path class="mg" data-g="espalda" d="M35.5 41 L46.5 46 L45.5 64 Q40 62 37.5 57 Q35 50 35.5 41 Z"/>'],
    ['gluteos', '<path class="mg" data-g="gluteos" d="M39.5 87 Q50 86 50 88 L50 103 Q42 107 38.5 100 Q37.5 92 39.5 87 Z"/>'],
    ['isquiotibiales', '<path class="mg" data-g="isquiotibiales" d="M40.8 107 L48.6 107 L48 140 L41.4 140 Z"/>'],
    ['pantorrillas', '<ellipse class="mg" data-g="pantorrillas" cx="44.8" cy="158" rx="4.4" ry="13"/>']
  ];
  var BACK_CENTER = [
    ['trapecio', '<path class="mg" data-g="trapecio" d="M40 31 L60 31 L57.5 48 L50 57 L42.5 48 Z"/>'],
    ['espalda', '<path class="mg" data-g="espalda" d="M46.8 46 L53.2 46 L53.2 62 L46.8 62 Z"/>'],
    ['lumbar', '<path class="mg" data-g="lumbar" d="M43 63 L57 63 L58 78 Q50 82 42 78 Z"/>']
  ];

  function mirror(markup) {
    return '<g transform="translate(100,0) scale(-1,1)">' + markup + '</g>';
  }

  function body(view) {
    var side = view === 'back' ? BACK_SIDE : FRONT_SIDE;
    var center = view === 'back' ? BACK_CENTER : FRONT_CENTER;
    var sideM = side.map(function (x) { return x[1]; }).join('');
    var centerM = center.map(function (x) { return x[1]; }).join('');
    return SILH + LIMBS + mirror(LIMBS) + sideM + mirror(sideM) + centerM;
  }

  /** ¿En qué vista se ve mejor este grupo? */
  var VIEW_OF = {
    pecho: 'front', hombros: 'front', biceps: 'front', antebrazos: 'front',
    abdomen: 'front', oblicuos: 'front', cuadriceps: 'front', trapecio: 'back',
    espalda: 'back', lumbar: 'back', gluteos: 'back', isquiotibiales: 'back',
    triceps: 'back', pantorrillas: 'front', cardio: 'front', movilidad: 'front',
    cuerpo_completo: 'front'
  };
  function viewOf(g) { return VIEW_OF[g] || 'front'; }

  /* Grupos que se resaltan cuando el "grupo" es global */
  var GLOBAL = {
    cardio: ['cuadriceps', 'pantorrillas', 'gluteos', 'abdomen', 'hombros'],
    cuerpo_completo: ['pecho', 'espalda', 'hombros', 'cuadriceps', 'gluteos', 'abdomen'],
    movilidad: ['espalda', 'lumbar', 'isquiotibiales', 'hombros', 'trapecio']
  };
  function expand(list) {
    var out = [];
    (list || []).forEach(function (g) {
      if (GLOBAL[g]) out = out.concat(GLOBAL[g]); else out.push(g);
    });
    return out;
  }

  /**
   * svg({main:['pecho'], soft:['triceps'], view:'both'|'front'|'back', labels:true})
   * Devuelve markup listo para innerHTML.
   */
  function svg(opts) {
    opts = opts || {};
    var main = expand(opts.main || []);
    var soft = expand(opts.soft || []);
    var view = opts.view || 'both';
    var labels = opts.labels !== false;
    var parts = view === 'both' ? ['front', 'back'] : [view];
    var w = parts.length === 2 ? 214 : 100;
    var inner = parts.map(function (v, i) {
      var lbl = labels
        ? '<text class="view-lbl" x="50" y="210" text-anchor="middle">' + (v === 'front' ? 'Frente' : 'Espalda') + '</text>'
        : '';
      return '<g transform="translate(' + (i * 114) + ',0)">' + body(v) + lbl + '</g>';
    }).join('');

    var html = '<svg class="bodymap" viewBox="0 0 ' + w + ' ' + (labels ? 214 : 204) +
      '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa muscular">' + inner + '</svg>';

    // Aplicar resaltados sobre el markup (más simple que tocar el DOM después)
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    main.forEach(function (g) {
      Array.prototype.forEach.call(tmp.querySelectorAll('[data-g="' + g + '"]'), function (n) {
        if (n.classList.contains('mg')) n.classList.add('is-on');
      });
    });
    soft.forEach(function (g) {
      Array.prototype.forEach.call(tmp.querySelectorAll('[data-g="' + g + '"]'), function (n) {
        if (n.classList.contains('mg') && !n.classList.contains('is-on')) n.classList.add('is-soft');
      });
    });
    return tmp.innerHTML;
  }

  /** Icono compacto para la tarjeta de un grupo muscular */
  function icon(group) {
    return svg({ main: [group], view: viewOf(group), labels: false });
  }

  App.BodyMap = { svg: svg, icon: icon, viewOf: viewOf, expand: expand };
})(window.App);
