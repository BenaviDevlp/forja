/* ============================================================
   FORJA · missions.js
   Misiones diarias y semanales. Se generan de forma determinista
   (misma semilla = mismas misiones) para que tú y tus amigos
   podáis tener retos comparables el mismo día.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U;

  /* m(id, emoji, nombre, xp, lp, target, metrica) */
  function m(id, e, n, xp, lp, target, metric, unit) {
    return { id: id, e: e, n: n, xp: xp, lp: lp, target: target, metric: metric, unit: unit || '' };
  }

  /* ---------- Misiones diarias ---------- */
  var DAILY = [
    m('d-entrena', '✅', 'Completa 1 entrenamiento', 40, 15, 1, function (c) { return c.sessions; }, 'sesión'),
    m('d-reps-80', '🔢', 'Haz 80 repeticiones en total', 45, 15, 80, function (c) { return c.reps; }, 'reps'),
    m('d-reps-150', '🔢', 'Haz 150 repeticiones en total', 70, 25, 150, function (c) { return c.reps; }, 'reps'),
    m('d-min-15', '⏱️', 'Entrena 15 minutos', 40, 15, 15, function (c) { return c.minutes; }, 'min'),
    m('d-min-30', '⏱️', 'Entrena 30 minutos', 60, 20, 30, function (c) { return c.minutes; }, 'min'),
    m('d-kcal-150', '🔥', 'Quema 150 kcal', 50, 18, 150, function (c) { return c.calories; }, 'kcal'),
    m('d-kcal-300', '🔥', 'Quema 300 kcal', 80, 28, 300, function (c) { return c.calories; }, 'kcal'),
    m('d-xp-120', '⚡', 'Consigue 120 XP hoy', 50, 18, 120, function (c) { return c.xp; }, 'XP'),
    m('d-core', '🧱', 'Trabaja el core', 45, 15, 1, function (c) { return c.groups.abdomen || c.groups.oblicuos ? 1 : 0; }, ''),
    m('d-pierna', '🦵', 'Trabaja pierna o glúteo', 45, 15, 1, function (c) { return (c.groups.cuadriceps || c.groups.gluteos || c.groups.isquiotibiales) ? 1 : 0; }, ''),
    m('d-empuje', '🫸', 'Haz un ejercicio de empuje', 40, 14, 1, function (c) { return (c.groups.pecho || c.groups.hombros || c.groups.triceps) ? 1 : 0; }, ''),
    m('d-tiron', '🫷', 'Haz un ejercicio de tirón', 40, 14, 1, function (c) { return (c.groups.espalda || c.groups.biceps) ? 1 : 0; }, ''),
    m('d-cardio', '❤️‍🔥', 'Mete algo de cardio', 45, 16, 1, function (c) { return c.groups.cardio ? 1 : 0; }, ''),
    m('d-movilidad', '🧘', 'Dedica un rato a movilidad', 35, 12, 1, function (c) { return c.groups.movilidad ? 1 : 0; }, ''),
    m('d-grupos-3', '🧩', 'Trabaja 3 grupos distintos', 60, 22, 3, function (c) { return c.groupsCount; }, 'grupos'),
    m('d-series-12', '📚', 'Completa 12 series', 55, 18, 12, function (c) { return c.setsDone; }, 'series'),
    m('d-nuevo', '🆕', 'Prueba un ejercicio nuevo', 60, 20, 1, function (c) { return c.newExercises; }, ''),
    m('d-iso-90', '🪵', 'Aguanta 90 s de isométricos', 50, 18, 90, function (c) { return c.isoSeconds; }, 's')
  ];

  /* ---------- Misiones semanales ---------- */
  var WEEKLY = [
    m('w-dias-3', '📅', 'Entrena 3 días esta semana', 180, 55, 3, function (c) { return c.days; }, 'días'),
    m('w-dias-5', '📅', 'Entrena 5 días esta semana', 300, 90, 5, function (c) { return c.days; }, 'días'),
    m('w-xp-600', '⚡', 'Consigue 600 XP esta semana', 200, 60, 600, function (c) { return c.xp; }, 'XP'),
    m('w-xp-1200', '⚡', 'Consigue 1.200 XP esta semana', 320, 100, 1200, function (c) { return c.xp; }, 'XP'),
    m('w-min-120', '⏱️', 'Acumula 120 minutos', 220, 65, 120, function (c) { return c.minutes; }, 'min'),
    m('w-min-240', '⏱️', 'Acumula 240 minutos', 340, 105, 240, function (c) { return c.minutes; }, 'min'),
    m('w-grupos-6', '🧩', 'Trabaja 6 grupos musculares', 240, 70, 6, function (c) { return c.groupsCount; }, 'grupos'),
    m('w-cardio-2', '❤️‍🔥', 'Haz 2 sesiones con cardio', 200, 60, 2, function (c) { return c.cardioSessions; }, 'sesiones'),
    m('w-pierna-2', '🦵', 'Haz 2 sesiones de pierna', 200, 60, 2, function (c) { return c.legSessions; }, 'sesiones'),
    m('w-core-3', '🧱', 'Trabaja core 3 veces', 200, 60, 3, function (c) { return c.coreSessions; }, 'veces'),
    m('w-reps-700', '🔢', 'Suma 700 repeticiones', 260, 80, 700, function (c) { return c.reps; }, 'reps'),
    m('w-kcal-1500', '🔥', 'Quema 1.500 kcal', 280, 85, 1500, function (c) { return c.calories; }, 'kcal'),
    m('w-pr-1', '📈', 'Consigue un récord personal', 220, 65, 1, function (c) { return c.prs; }, 'PR'),
    m('w-movilidad-2', '🧘', 'Dos sesiones de movilidad', 180, 50, 2, function (c) { return c.mobilitySessions; }, 'sesiones')
  ];

  var dailyById = {}, weeklyById = {};
  DAILY.forEach(function (x) { dailyById[x.id] = x; });
  WEEKLY.forEach(function (x) { weeklyById[x.id] = x; });

  /** Elige n misiones distintas de un pool con semilla estable */
  function choose(pool, seedStr, n) {
    var arr = U.shuffle(pool, U.hashCode(seedStr));
    return arr.slice(0, n).map(function (x) { return x.id; });
  }

  /** Garantiza que el perfil tenga las misiones del día y de la semana */
  function ensure(profile) {
    if (!profile) return;
    if (!profile.missions) profile.missions = { dayKey: null, daily: [], weekKey: null, weekly: [], claimed: {}, doneCount: 0 };
    if (!profile.missions.claimed) profile.missions.claimed = {};
    if (typeof profile.missions.doneCount !== 'number') profile.missions.doneCount = 0;
    var day = U.today(), week = U.weekKey(day);
    var changed = false;
    if (profile.missions.dayKey !== day) {
      profile.missions.dayKey = day;
      profile.missions.daily = choose(DAILY, profile.id + day, 3);
      changed = true;
    }
    if (profile.missions.weekKey !== week) {
      profile.missions.weekKey = week;
      profile.missions.weekly = choose(WEEKLY, profile.id + week, 3);
      changed = true;
    }
    if (changed) App.Store.save();
    return profile.missions;
  }

  /**
   * evaluate(profile) -> {daily:[...], weekly:[...]}
   * Cada item: {mission, value, target, done, claimed, progress}
   */
  function evaluate(profile) {
    ensure(profile);
    var day = App.Game.dayCtx(profile);
    var week = App.Game.weekCtx(profile);
    function build(ids, dict, ctx, scope) {
      return (ids || []).map(function (id) {
        var mi = dict[id];
        if (!mi) return null;
        var v = 0;
        try { v = mi.metric(ctx) || 0; } catch (e) { v = 0; }
        var key = scope + ':' + (scope === 'd' ? profile.missions.dayKey : profile.missions.weekKey) + ':' + id;
        return {
          mission: mi, value: v, target: mi.target,
          done: v >= mi.target, claimed: !!profile.missions.claimed[key], key: key,
          progress: U.clamp(v / mi.target, 0, 1), scope: scope
        };
      }).filter(Boolean);
    }
    return {
      daily: build(profile.missions.daily, dailyById, day, 'd'),
      weekly: build(profile.missions.weekly, weeklyById, week, 'w')
    };
  }

  /** Reparte recompensas de las misiones recién completadas */
  function claimReady(profile) {
    var ev = evaluate(profile);
    var out = [];
    ev.daily.concat(ev.weekly).forEach(function (item) {
      if (item.done && !item.claimed) {
        profile.missions.claimed[item.key] = U.today();
        profile.missions.doneCount = (profile.missions.doneCount || 0) + 1;
        profile.xp += item.mission.xp;
        profile.lp += item.mission.lp;
        out.push(item);
      }
    });
    if (out.length) App.Store.save();
    return out;
  }

  App.Missions = {
    DAILY: DAILY, WEEKLY: WEEKLY,
    ensure: ensure, evaluate: evaluate, claimReady: claimReady
  };
})(window.App);
