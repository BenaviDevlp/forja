/* ============================================================
   FORJA · exercises.js
   Registro central de grupos musculares + API de consulta.
   Los ejercicios se cargan desde ex-upper / ex-core / ex-lower / ex-cardio.
   ------------------------------------------------------------
   Esquema de un ejercicio:
   {
     id, name, group, sec:[grupos secundarios], pattern (dibujo),
     eq:[equipo], lvl:1..3, type:'reps'|'time',
     met: gasto aproximado (MET) para estimar calorías,
     load: 0 sin carga | 1 opcional | 2 siempre con peso,
     def:{sets, reps, sec, rest},
     unil: es unilateral (cuenta por lado),
     steps:[], tips:[], err:'', prog:'', reg:''
   }
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U;

  var GROUPS = [
    { key: 'pecho', name: 'Pecho', emoji: '💥', color: '#ff7a18', blurb: 'Empujes horizontales: pectoral mayor y menor.' },
    { key: 'espalda', name: 'Espalda', emoji: '🦅', color: '#38bdf8', blurb: 'Dorsales y remos: la mitad de tu fuerza real.' },
    { key: 'hombros', name: 'Hombros', emoji: '🪨', color: '#a855f7', blurb: 'Deltoides. Dan la forma de V al torso.' },
    { key: 'trapecio', name: 'Trapecio y cuello', emoji: '⛰️', color: '#94a3b8', blurb: 'Sostienen la postura todo el día.' },
    { key: 'biceps', name: 'Bíceps', emoji: '💪', color: '#f59e0b', blurb: 'Flexión de codo. El clásico.' },
    { key: 'triceps', name: 'Tríceps', emoji: '🔺', color: '#fb7185', blurb: 'Dos tercios del brazo son tríceps.' },
    { key: 'antebrazos', name: 'Antebrazos y agarre', emoji: '🤝', color: '#22d3ee', blurb: 'Agarre fuerte = más peso en todo.' },
    { key: 'abdomen', name: 'Abdomen', emoji: '🧱', color: '#facc15', blurb: 'Recto abdominal y core profundo.' },
    { key: 'oblicuos', name: 'Oblicuos', emoji: '🌀', color: '#fbbf24', blurb: 'Rotación y antirrotación de la cintura.' },
    { key: 'lumbar', name: 'Lumbares', emoji: '🛡️', color: '#84cc16', blurb: 'Espalda baja: protege tu columna.' },
    { key: 'gluteos', name: 'Glúteos', emoji: '🍑', color: '#ec4899', blurb: 'El músculo más potente del cuerpo.' },
    { key: 'cuadriceps', name: 'Cuádriceps', emoji: '🦵', color: '#22c55e', blurb: 'Frente del muslo: sentadillas y zancadas.' },
    { key: 'isquiotibiales', name: 'Isquiotibiales', emoji: '🪢', color: '#14b8a6', blurb: 'Parte posterior del muslo. Evita lesiones.' },
    { key: 'pantorrillas', name: 'Pantorrillas', emoji: '🐎', color: '#0ea5e9', blurb: 'Gemelos y sóleo: salto y carrera.' },
    { key: 'cardio', name: 'Cardio y HIIT', emoji: '🔥', color: '#ef4444', blurb: 'Corazón, pulmones y quema de grasa.' },
    { key: 'movilidad', name: 'Movilidad y estiramientos', emoji: '🧘', color: '#60a5fa', blurb: 'Recuperación, rango de movimiento y menos dolor.' }
  ];

  var EQUIPMENT = [
    { key: 'ninguno', name: 'Sin equipo', emoji: '🙌' },
    { key: 'mancuernas', name: 'Mancuernas', emoji: '🏋️' },
    { key: 'barra', name: 'Barra y discos', emoji: '🏋️‍♂️' },
    { key: 'banda', name: 'Banda elástica', emoji: '🎗️' },
    { key: 'kettlebell', name: 'Kettlebell', emoji: '🔔' },
    { key: 'dominadas', name: 'Barra de dominadas', emoji: '🚪' },
    { key: 'banco', name: 'Banco o silla', emoji: '🪑' },
    { key: 'colchoneta', name: 'Colchoneta', emoji: '🟦' },
    { key: 'comba', name: 'Comba', emoji: '🪢' },
    { key: 'pared', name: 'Pared', emoji: '🧱' }
  ];

  var LEVELS = { 1: 'Principiante', 2: 'Intermedio', 3: 'Avanzado' };

  var list = [];
  var index = {};

  /** Añade ejercicios normalizando valores por defecto */
  function add(arr) {
    arr.forEach(function (e) {
      e.sec = e.sec || [];
      e.eq = e.eq || ['ninguno'];
      e.lvl = e.lvl || 1;
      e.type = e.type || 'reps';
      e.met = e.met || 4;
      e.load = e.load === undefined ? 0 : e.load;
      e.def = e.def || {};
      if (e.type === 'reps') { e.def.sets = e.def.sets || 3; e.def.reps = e.def.reps || 10; }
      else { e.def.sets = e.def.sets || 3; e.def.sec = e.def.sec || 30; }
      e.def.rest = e.def.rest || (e.lvl === 3 ? 90 : 60);
      e.steps = e.steps || [];
      e.tips = e.tips || [];
      if (index[e.id]) console.warn('[FORJA] id de ejercicio duplicado:', e.id);
      index[e.id] = e;
      list.push(e);
    });
    return list.length;
  }

  function all() { return list; }
  function byId(id) { return index[id] || null; }
  function byIds(ids) { return (ids || []).map(byId).filter(Boolean); }
  function byGroup(g) { return list.filter(function (e) { return e.group === g; }); }
  function group(key) { return GROUPS.filter(function (g) { return g.key === key; })[0] || null; }
  function groupName(key) { var g = group(key); return g ? g.name : key; }
  function groupEmoji(key) { var g = group(key); return g ? g.emoji : '•'; }
  function groupColor(key) { var g = group(key); return g ? g.color : '#ff7a18'; }
  function equipName(key) {
    var e = EQUIPMENT.filter(function (x) { return x.key === key; })[0];
    return e ? e.name : key;
  }

  /** Filtro combinado usado por el explorador */
  function filter(f) {
    f = f || {};
    var q = f.q ? U.norm(f.q) : null;
    return list.filter(function (e) {
      if (f.group && e.group !== f.group) return false;
      if (f.lvl && e.lvl > f.lvl) return false;
      if (f.type && e.type !== f.type) return false;
      if (f.equipment && f.equipment.length) {
        var ok = e.eq.some(function (k) { return k === 'ninguno' || f.equipment.indexOf(k) >= 0; });
        if (!ok) return false;
      }
      if (q) {
        var hay = U.norm(e.name + ' ' + groupName(e.group) + ' ' + (e.sec || []).join(' ') + ' ' + (e.alt || ''));
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  /** Ejercicios que puede hacer un perfil según su equipo y nivel */
  function available(profile, opts) {
    opts = opts || {};
    var eq = (profile && profile.bio && profile.bio.equipment) || ['ninguno'];
    var lvlMap = { beginner: 1, intermediate: 2, advanced: 3 };
    var lvl = opts.lvl || lvlMap[(profile && profile.bio && profile.bio.experience) || 'beginner'] || 1;
    return filter({ equipment: eq, lvl: Math.min(3, lvl + (opts.stretch ? 1 : 0)), group: opts.group, type: opts.type });
  }

  /** Series/reps sugeridas según objetivo del usuario */
  function prescribe(ex, profile) {
    var d = { sets: ex.def.sets, reps: ex.def.reps, sec: ex.def.sec, rest: ex.def.rest };
    var goal = (profile && profile.bio && profile.bio.goal) || 'muscle';
    var exp = (profile && profile.bio && profile.bio.experience) || 'beginner';
    if (ex.type === 'reps') {
      if (goal === 'strength') { d.reps = Math.max(4, Math.round(d.reps * 0.6)); d.rest = Math.max(90, d.rest + 45); }
      else if (goal === 'endurance') { d.reps = Math.round(d.reps * 1.4); d.rest = Math.max(30, d.rest - 20); }
      else if (goal === 'fat') { d.rest = Math.max(30, d.rest - 15); }
    } else {
      if (goal === 'endurance') d.sec = Math.round(d.sec * 1.3);
      if (goal === 'strength') d.sec = Math.round(d.sec * 0.85);
    }
    if (exp === 'beginner') { d.sets = Math.max(2, d.sets - 1); }
    if (exp === 'advanced') { d.sets = d.sets + 1; }
    return d;
  }

  App.Ex = {
    GROUPS: GROUPS, EQUIPMENT: EQUIPMENT, LEVELS: LEVELS,
    add: add, all: all, byId: byId, byIds: byIds, byGroup: byGroup,
    group: group, groupName: groupName, groupEmoji: groupEmoji, groupColor: groupColor,
    equipName: equipName, filter: filter, available: available, prescribe: prescribe
  };
})(window.App);
