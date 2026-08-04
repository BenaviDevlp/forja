/* ============================================================
   FORJA · routines.js
   Rutinas listas para usar (por parte del cuerpo y por objetivo),
   generador de entrenos rápidos y plan semanal automático.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, Ex = App.Ex;

  /** it('id', {sets, reps, sec, rest}) */
  function it(id, o) { return Object.assign({ id: id }, o || {}); }

  var ROUTINES = [
    /* ---------- POR PARTE DEL CUERPO ---------- */
    {
      id: 'r-pecho-1', name: 'Pecho sin equipo', emoji: '💥', focus: ['pecho'], lvl: 1, tag: 'grupo',
      desc: 'Empuje puro con tu propio peso. Ideal en casa.',
      items: [it('flex-inclinada'), it('flex-clasica'), it('flex-amplia'), it('flex-rodillas', { reps: 15 })]
    },
    {
      id: 'r-pecho-2', name: 'Pecho con mancuernas', emoji: '💥', focus: ['pecho', 'triceps'], lvl: 2, tag: 'grupo',
      desc: 'Volumen clásico de pectoral con banco y mancuernas.',
      items: [it('press-banca-mancuernas'), it('aperturas-mancuernas'), it('flex-declinada'), it('pullover-mancuerna')]
    },
    {
      id: 'r-espalda-1', name: 'Espalda en casa', emoji: '🦅', focus: ['espalda'], lvl: 1, tag: 'grupo',
      desc: 'Tirones con banda y peso corporal para una espalda fuerte.',
      items: [it('jalon-banda'), it('remo-invertido'), it('face-pull-banda'), it('y-raise-suelo')]
    },
    {
      id: 'r-espalda-2', name: 'Espalda de fuerza', emoji: '🦅', focus: ['espalda', 'biceps'], lvl: 3, tag: 'grupo',
      desc: 'Dominadas y remos pesados. La espalda que se nota.',
      items: [it('dominadas'), it('remo-barra'), it('remo-mancuerna'), it('face-pull-banda')]
    },
    {
      id: 'r-hombros-1', name: 'Hombros 3D', emoji: '🪨', focus: ['hombros'], lvl: 2, tag: 'grupo',
      desc: 'Las tres cabezas del deltoides en una sesión corta.',
      items: [it('press-militar-mancuernas'), it('elev-laterales'), it('elev-posteriores'), it('elev-frontales')]
    },
    {
      id: 'r-hombros-2', name: 'Hombros sin material', emoji: '🪨', focus: ['hombros', 'trapecio'], lvl: 2, tag: 'grupo',
      desc: 'Empuje vertical con peso corporal.',
      items: [it('pike-pushup'), it('shoulder-taps'), it('handstand-pared'), it('rotacion-hombros')]
    },
    {
      id: 'r-brazos-1', name: 'Brazos completos', emoji: '💪', focus: ['biceps', 'triceps'], lvl: 1, tag: 'grupo',
      desc: 'Bíceps y tríceps alternados para máxima congestión.',
      items: [it('curl-mancuernas'), it('fondos-silla'), it('curl-martillo'), it('ext-triceps-oh'), it('curl-concentrado')]
    },
    {
      id: 'r-brazos-2', name: 'Brazos sin equipo', emoji: '💪', focus: ['triceps', 'biceps'], lvl: 2, tag: 'grupo',
      desc: 'Solo con tu peso y una silla.',
      items: [it('flex-diamante'), it('fondos-silla'), it('flex-cerradas'), it('curl-isometrico'), it('dead-hang')]
    },
    {
      id: 'r-trapecio-1', name: 'Trapecio y cuello', emoji: '⛰️', focus: ['trapecio'], lvl: 1, tag: 'grupo',
      desc: 'Postura, cuello y espalda alta. Antipantallas.',
      items: [it('encogimientos-mancuernas'), it('remo-menton'), it('y-raise-suelo'), it('cuello-isometrico'), it('cuello-estiramiento')]
    },
    {
      id: 'r-antebrazo-1', name: 'Agarre de hierro', emoji: '🤝', focus: ['antebrazos'], lvl: 1, tag: 'grupo',
      desc: 'Antebrazos y agarre: te dará más fuerza en todo lo demás.',
      items: [it('dead-hang'), it('paseo-granjero'), it('curl-muneca'), it('curl-muneca-inv')]
    },
    {
      id: 'r-abs-1', name: 'Abdomen express', emoji: '🧱', focus: ['abdomen'], lvl: 1, tag: 'grupo',
      desc: '6 minutos de core. Sin excusas.',
      items: [it('plancha', { sec: 40 }), it('crunch'), it('elev-piernas'), it('dead-bug'), it('mountain-climbers')]
    },
    {
      id: 'r-abs-2', name: 'Core de acero', emoji: '🧱', focus: ['abdomen', 'oblicuos'], lvl: 3, tag: 'grupo',
      desc: 'Nivel avanzado: isométricos duros y control total.',
      items: [it('hollow-hold'), it('vup'), it('toes-to-bar'), it('plancha-updown'), it('plancha-lateral')]
    },
    {
      id: 'r-oblicuos-1', name: 'Cintura y oblicuos', emoji: '🌀', focus: ['oblicuos'], lvl: 1, tag: 'grupo',
      desc: 'Rotación y antirrotación para una cintura funcional.',
      items: [it('plancha-lateral'), it('russian-twist'), it('bicicleta'), it('lenador-banda')]
    },
    {
      id: 'r-lumbar-1', name: 'Espalda baja sana', emoji: '🛡️', focus: ['lumbar'], lvl: 1, tag: 'grupo',
      desc: 'Rutina suave para proteger la columna y quitar molestias.',
      items: [it('gato-camello'), it('bird-dog'), it('superman'), it('puente-gluteo'), it('plancha-inversa')]
    },
    {
      id: 'r-gluteos-1', name: 'Glúteos en casa', emoji: '🍑', focus: ['gluteos'], lvl: 1, tag: 'grupo',
      desc: 'Activación completa sin material.',
      items: [it('puente-gluteo'), it('patada-gluteo'), it('fire-hydrant'), it('frog-pump'), it('clamshell')]
    },
    {
      id: 'r-gluteos-2', name: 'Glúteos con carga', emoji: '🍑', focus: ['gluteos', 'isquiotibiales'], lvl: 2, tag: 'grupo',
      desc: 'Hip thrust y bisagras. Fuerza real de cadera.',
      items: [it('hip-thrust'), it('peso-muerto-rumano'), it('zancada-bulgara'), it('abduccion-banda')]
    },
    {
      id: 'r-piernas-1', name: 'Piernas sin equipo', emoji: '🦵', focus: ['cuadriceps', 'gluteos'], lvl: 1, tag: 'grupo',
      desc: 'Sentadillas, zancadas e isométricos. Duele bien.',
      items: [it('sentadilla-aire'), it('zancadas'), it('sentadilla-pared'), it('elev-talones'), it('puente-gluteo')]
    },
    {
      id: 'r-piernas-2', name: 'Piernas pesadas', emoji: '🦵', focus: ['cuadriceps', 'isquiotibiales', 'gluteos'], lvl: 3, tag: 'grupo',
      desc: 'Barra, sentadilla y peso muerto. Día grande.',
      items: [it('sentadilla-barra'), it('peso-muerto-rumano'), it('zancada-bulgara'), it('elev-talones'), it('curl-femoral-suelo')]
    },
    {
      id: 'r-isquios-1', name: 'Isquiotibiales y cadena posterior', emoji: '🪢', focus: ['isquiotibiales', 'gluteos'], lvl: 2, tag: 'grupo',
      desc: 'La parte de atrás, que casi nadie entrena.',
      items: [it('peso-muerto-rumano'), it('peso-muerto-una-pierna'), it('curl-femoral-suelo'), it('nordic-curl'), it('estiramiento-isquios')]
    },
    {
      id: 'r-pantorrillas-1', name: 'Pantorrillas de acero', emoji: '🐎', focus: ['pantorrillas'], lvl: 1, tag: 'grupo',
      desc: 'Series largas: el gemelo necesita volumen.',
      items: [it('elev-talones', { reps: 20 }), it('elev-talones-una-pierna'), it('elev-talones-sentado'), it('salto-tobillo')]
    },
    {
      id: 'r-cardio-1', name: 'HIIT 12 minutos', emoji: '🔥', focus: ['cardio'], lvl: 2, tag: 'grupo',
      desc: 'Intervalos cortos, máxima quema.',
      items: [it('jumping-jacks', { sec: 40 }), it('rodillas-altas', { sec: 30 }), it('burpees', { reps: 8 }), it('skater-jumps', { sec: 30 }), it('mountain-climbers', { sec: 30 })]
    },
    {
      id: 'r-cardio-2', name: 'Cardio suave 20 min', emoji: '❤️', focus: ['cardio'], lvl: 1, tag: 'grupo',
      desc: 'Ritmo cómodo para recuperar y sumar racha.',
      items: [it('jumping-jacks', { sec: 60 }), it('sombra-boxeo', { sec: 60 }), it('talones-gluteos', { sec: 45 }), it('escaleras', { sec: 60 }), it('comba', { sec: 60 })]
    },
    {
      id: 'r-movilidad-1', name: 'Movilidad de 10 minutos', emoji: '🧘', focus: ['movilidad'], lvl: 1, tag: 'grupo',
      desc: 'Para días de descanso. También suma racha y puntos.',
      items: [it('gato-camello-mov'), it('rotacion-hombros'), it('estiramiento-isquios'), it('paloma'), it('postura-nino')]
    },

    /* ---------- POR OBJETIVO ---------- */
    {
      id: 'r-full-express', name: 'Cuerpo completo express', emoji: '⚡', focus: ['cuerpo_completo'], lvl: 1, tag: 'objetivo',
      desc: '15 minutos, todo el cuerpo, cero material. La rutina comodín.',
      items: [it('sentadilla-aire', { reps: 15 }), it('flex-clasica', { reps: 10 }), it('remo-invertido', { reps: 10 }), it('plancha', { sec: 40 }), it('puente-gluteo', { reps: 15 })]
    },
    {
      id: 'r-full-fuerza', name: 'Fuerza 5x5', emoji: '🏋️', focus: ['cuerpo_completo'], lvl: 3, tag: 'objetivo',
      desc: 'Pocos ejercicios, mucho peso, descansos largos.',
      items: [it('sentadilla-barra', { sets: 5, reps: 5, rest: 150 }), it('press-banca-barra', { sets: 5, reps: 5, rest: 150 }), it('remo-barra', { sets: 5, reps: 5, rest: 120 }), it('peso-muerto', { sets: 1, reps: 5, rest: 180 })]
    },
    {
      id: 'r-push', name: 'Empuje (push)', emoji: '🫸', focus: ['pecho', 'hombros', 'triceps'], lvl: 2, tag: 'objetivo',
      desc: 'Día de empuje de la rutina push/pull/legs.',
      items: [it('press-banca-mancuernas'), it('press-militar-mancuernas'), it('flex-declinada'), it('elev-laterales'), it('ext-triceps-oh')]
    },
    {
      id: 'r-pull', name: 'Tirón (pull)', emoji: '🫷', focus: ['espalda', 'biceps'], lvl: 2, tag: 'objetivo',
      desc: 'Día de tirón de la rutina push/pull/legs.',
      items: [it('dominadas-supinas'), it('remo-mancuernas'), it('jalon-banda'), it('curl-martillo'), it('encogimientos-mancuernas')]
    },
    {
      id: 'r-legs', name: 'Piernas (legs)', emoji: '🦿', focus: ['cuadriceps', 'gluteos', 'isquiotibiales'], lvl: 2, tag: 'objetivo',
      desc: 'Día de pierna de la rutina push/pull/legs.',
      items: [it('sentadilla-goblet'), it('peso-muerto-rumano'), it('zancadas'), it('hip-thrust'), it('elev-talones')]
    },
    {
      id: 'r-quema', name: 'Quema grasa full body', emoji: '🔥', focus: ['cardio', 'cuerpo_completo'], lvl: 2, tag: 'objetivo',
      desc: 'Circuito metabólico: fuerza y cardio mezclados.',
      items: [it('burpees', { reps: 10 }), it('sentadilla-salto', { reps: 12 }), it('flex-clasica', { reps: 10 }), it('mountain-climbers', { sec: 35 }), it('swing-kettlebell', { sec: 30 }), it('plancha', { sec: 40 })]
    },
    {
      id: 'r-resistencia', name: 'Resistencia muscular', emoji: '🔁', focus: ['cuerpo_completo'], lvl: 2, tag: 'objetivo',
      desc: 'Series largas y descansos cortos. Aguante puro.',
      items: [it('sentadilla-aire', { reps: 25, rest: 35 }), it('flex-rodillas', { reps: 20, rest: 35 }), it('remo-invertido', { reps: 15, rest: 35 }), it('zancadas', { reps: 20, rest: 35 }), it('crunch', { reps: 25, rest: 30 })]
    },
    {
      id: 'r-oficina', name: 'Pausa activa de oficina', emoji: '🪑', focus: ['movilidad', 'trapecio'], lvl: 1, tag: 'objetivo',
      desc: '5 minutos para desbloquear cuello, espalda y cadera.',
      items: [it('cuello-estiramiento'), it('rotacion-hombros'), it('estiramiento-pecho-puerta'), it('gato-camello-mov'), it('sentadilla-aire', { reps: 12 })]
    },
    {
      id: 'r-calentamiento', name: 'Calentamiento general', emoji: '🌡️', focus: ['movilidad', 'cardio'], lvl: 1, tag: 'objetivo',
      desc: '5 minutos antes de cualquier entreno serio.',
      items: [it('jumping-jacks', { sec: 40 }), it('rotacion-hombros', { sec: 30 }), it('gato-camello-mov', { sec: 30 }), it('sentadilla-aire', { reps: 10 }), it('movilidad-tobillo', { sec: 25 })]
    },
    {
      id: 'r-reto-100', name: 'Reto de las 100 repes', emoji: '💯', focus: ['cuerpo_completo'], lvl: 2, tag: 'objetivo',
      desc: '100 repeticiones de cada ejercicio, en las series que necesites.',
      items: [it('sentadilla-aire', { sets: 5, reps: 20 }), it('flex-clasica', { sets: 5, reps: 20 }), it('crunch', { sets: 5, reps: 20 }), it('zancadas', { sets: 5, reps: 20 })]
    }
  ];

  var byId = {};
  ROUTINES.forEach(function (r) { byId[r.id] = r; });

  function all() { return ROUTINES; }
  function get(id) {
    if (byId[id]) return byId[id];
    var p = App.Store.profile();
    var custom = p && p.customRoutines ? p.customRoutines.filter(function (r) { return r.id === id; })[0] : null;
    return custom || null;
  }
  function forGroup(g) {
    return ROUTINES.filter(function (r) { return r.focus.indexOf(g) >= 0; });
  }
  function byTag(tag) { return ROUTINES.filter(function (r) { return r.tag === tag; }); }

  /** Ejercicios resueltos de una rutina (ignora los que no existan) */
  function items(routine, profile) {
    if (!routine) return [];
    return routine.items.map(function (i) {
      var ex = Ex.byId(i.id);
      if (!ex) return null;
      var base = Ex.prescribe(ex, profile);
      return {
        ex: ex,
        sets: i.sets || base.sets,
        reps: i.reps || base.reps,
        sec: i.sec || base.sec,
        rest: i.rest || base.rest
      };
    }).filter(Boolean);
  }

  /** Minutos estimados de una rutina */
  function minutes(routine, profile) {
    var list = items(routine, profile);
    var sec = 0;
    list.forEach(function (i) {
      var work = i.ex.type === 'time' ? i.sec : i.reps * 3.2;
      sec += i.sets * (work + i.rest);
    });
    return Math.max(3, Math.round(sec / 60));
  }

  /** ¿Puede hacerla con su equipo? */
  function canDo(routine, profile) {
    var eq = (profile && profile.bio && profile.bio.equipment) || ['ninguno'];
    var list = items(routine, profile);
    var ok = list.filter(function (i) {
      return i.ex.eq.some(function (k) { return k === 'ninguno' || eq.indexOf(k) >= 0; });
    }).length;
    return list.length ? ok / list.length : 0;    // 1 = puede hacerla entera
  }

  /** Rutinas ordenadas por lo bien que le encajan al perfil */
  function suggested(profile, limit) {
    var goal = (profile && profile.bio && profile.bio.goal) || 'muscle';
    var lvlMap = { beginner: 1, intermediate: 2, advanced: 3 };
    var lvl = lvlMap[(profile && profile.bio && profile.bio.experience) || 'beginner'];
    var goalTags = {
      fat: ['r-quema', 'r-cardio-1', 'r-full-express', 'r-resistencia'],
      muscle: ['r-push', 'r-pull', 'r-legs', 'r-pecho-2', 'r-gluteos-2'],
      strength: ['r-full-fuerza', 'r-espalda-2', 'r-piernas-2', 'r-hombros-1'],
      endurance: ['r-resistencia', 'r-cardio-2', 'r-cardio-1', 'r-full-express'],
      health: ['r-full-express', 'r-movilidad-1', 'r-lumbar-1', 'r-oficina']
    }[goal] || [];
    var scored = ROUTINES.map(function (r) {
      var s = 0;
      if (goalTags.indexOf(r.id) >= 0) s += 100 - goalTags.indexOf(r.id) * 5;
      s += canDo(r, profile) * 40;
      s -= Math.abs(r.lvl - lvl) * 12;
      return { r: r, s: s };
    }).sort(function (a, b) { return b.s - a.s; });
    return scored.slice(0, limit || 8).map(function (x) { return x.r; });
  }

  /* ---------- Generador de entreno rápido ---------- */
  /**
   * generate(profile, {group, minutes, includeCardio})
   * Crea una rutina temporal equilibrada con lo que el usuario tiene.
   */
  function generate(profile, opts) {
    opts = opts || {};
    var mins = opts.minutes || 20;
    var target = opts.group || null;
    var pool = Ex.available(profile, { group: target });
    if (!pool.length) pool = Ex.filter({ group: target });

    var groups = target ? [target] : ['pecho', 'espalda', 'cuadriceps', 'gluteos', 'hombros', 'abdomen', 'biceps', 'triceps'];
    var seed = U.hashCode(U.today() + (profile ? profile.id : '') + (target || '') + mins);
    var picked = [];
    var perGroup = {};
    var maxItems = U.clamp(Math.round(mins / 3.5), 3, 9);

    U.shuffle(pool, seed).forEach(function (e) {
      if (picked.length >= maxItems) return;
      if (groups.indexOf(e.group) < 0 && !target) return;
      perGroup[e.group] = perGroup[e.group] || 0;
      if (!target && perGroup[e.group] >= 2) return;
      if (target && perGroup[e.group] >= maxItems) return;
      perGroup[e.group]++;
      picked.push(e);
    });
    // Si falta, rellenar con lo que haya
    U.shuffle(pool, seed + 7).forEach(function (e) {
      if (picked.length < Math.min(4, maxItems) && picked.indexOf(e) < 0) picked.push(e);
    });

    return {
      id: 'gen-' + U.today() + '-' + (target || 'full'),
      name: target ? ('Entreno de ' + Ex.groupName(target)) : 'Entreno rápido del día',
      emoji: target ? Ex.groupEmoji(target) : '⚡',
      focus: target ? [target] : ['cuerpo_completo'],
      lvl: 1, tag: 'generada', generated: true,
      desc: 'Creada al momento con tu equipo y tu nivel (' + mins + ' min aprox.).',
      items: picked.map(function (e) { return { id: e.id }; })
    };
  }

  /* ---------- Plan semanal ---------- */
  var SPLITS = {
    2: { fat: ['r-quema', 'r-full-express'], muscle: ['r-push', 'r-legs'], strength: ['r-full-fuerza', 'r-piernas-2'], endurance: ['r-cardio-1', 'r-resistencia'], health: ['r-full-express', 'r-movilidad-1'] },
    3: { fat: ['r-quema', 'r-cardio-1', 'r-full-express'], muscle: ['r-push', 'r-pull', 'r-legs'], strength: ['r-full-fuerza', 'r-espalda-2', 'r-piernas-2'], endurance: ['r-cardio-1', 'r-resistencia', 'r-cardio-2'], health: ['r-full-express', 'r-lumbar-1', 'r-movilidad-1'] },
    4: { fat: ['r-quema', 'r-cardio-1', 'r-full-express', 'r-abs-1'], muscle: ['r-push', 'r-pull', 'r-legs', 'r-brazos-1'], strength: ['r-full-fuerza', 'r-espalda-2', 'r-piernas-2', 'r-hombros-1'], endurance: ['r-cardio-1', 'r-resistencia', 'r-cardio-2', 'r-abs-1'], health: ['r-full-express', 'r-lumbar-1', 'r-movilidad-1', 'r-cardio-2'] },
    5: { fat: ['r-quema', 'r-cardio-1', 'r-full-express', 'r-abs-1', 'r-cardio-2'], muscle: ['r-push', 'r-pull', 'r-legs', 'r-hombros-1', 'r-brazos-1'], strength: ['r-full-fuerza', 'r-espalda-2', 'r-piernas-2', 'r-hombros-1', 'r-abs-2'], endurance: ['r-cardio-1', 'r-resistencia', 'r-cardio-2', 'r-abs-1', 'r-movilidad-1'], health: ['r-full-express', 'r-lumbar-1', 'r-movilidad-1', 'r-cardio-2', 'r-abs-1'] },
    6: { fat: ['r-quema', 'r-cardio-1', 'r-push', 'r-legs', 'r-cardio-2', 'r-abs-1'], muscle: ['r-push', 'r-pull', 'r-legs', 'r-pecho-2', 'r-espalda-2', 'r-piernas-1'], strength: ['r-full-fuerza', 'r-espalda-2', 'r-piernas-2', 'r-hombros-1', 'r-brazos-1', 'r-abs-2'], endurance: ['r-cardio-1', 'r-resistencia', 'r-cardio-2', 'r-abs-1', 'r-movilidad-1', 'r-full-express'], health: ['r-full-express', 'r-lumbar-1', 'r-movilidad-1', 'r-cardio-2', 'r-abs-1', 'r-oficina'] },
    7: { fat: ['r-quema', 'r-cardio-1', 'r-push', 'r-legs', 'r-cardio-2', 'r-abs-1', 'r-movilidad-1'], muscle: ['r-push', 'r-pull', 'r-legs', 'r-pecho-2', 'r-espalda-2', 'r-piernas-1', 'r-movilidad-1'], strength: ['r-full-fuerza', 'r-espalda-2', 'r-piernas-2', 'r-hombros-1', 'r-brazos-1', 'r-abs-2', 'r-movilidad-1'], endurance: ['r-cardio-1', 'r-resistencia', 'r-cardio-2', 'r-abs-1', 'r-movilidad-1', 'r-full-express', 'r-oficina'], health: ['r-full-express', 'r-lumbar-1', 'r-movilidad-1', 'r-cardio-2', 'r-abs-1', 'r-oficina', 'r-movilidad-1'] }
  };

  /**
   * plan(profile) -> [{dow:0..6, routineId|null, rest:bool}]
   * Reparte los días de entreno a lo largo de la semana dejando descansos.
   */
  function plan(profile) {
    var days = U.clamp((profile && profile.bio && profile.bio.daysPerWeek) || 3, 1, 7);
    var goal = (profile && profile.bio && profile.bio.goal) || 'muscle';
    var ids = (SPLITS[days] && SPLITS[days][goal]) || (SPLITS[3] && SPLITS[3].muscle);
    if (days === 1) ids = ['r-full-express'];
    var order = {
      1: [1], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5],
      6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6]
    }[days];
    var week = [];
    for (var d = 0; d < 7; d++) {
      var idx = order.indexOf(d);
      week.push(idx >= 0
        ? { dow: d, routineId: ids[idx % ids.length], rest: false }
        : { dow: d, routineId: null, rest: true });
    }
    return week;
  }

  /** La rutina que le toca hoy según el plan */
  function todayPlan(profile) {
    var w = plan(profile);
    return w[U.dowIndex(U.today())];
  }

  App.Routines = {
    all: all, get: get, forGroup: forGroup, byTag: byTag, items: items, minutes: minutes,
    canDo: canDo, suggested: suggested, generate: generate, plan: plan, todayPlan: todayPlan
  };
})(window.App);
