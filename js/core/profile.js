/* ============================================================
   FORJA · profile.js
   Análisis corporal inicial y cálculo de metas.
   Fórmulas estándar (Mifflin-St Jeor, IMC, ICA, Deurenberg).
   Información educativa: no sustituye a un médico o dietista.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U;

  var ACTIVITY = [
    { key: 'sedentary', name: 'Sedentario', d: 'Trabajo sentado, casi nada de movimiento', f: 1.2, e: '🪑' },
    { key: 'light', name: 'Ligero', d: 'Camino algo o entreno 1-2 días', f: 1.375, e: '🚶' },
    { key: 'moderate', name: 'Moderado', d: 'Entreno 3-4 días por semana', f: 1.55, e: '🏃' },
    { key: 'active', name: 'Activo', d: 'Entreno 5-6 días o trabajo físico', f: 1.725, e: '🔥' },
    { key: 'athlete', name: 'Muy activo', d: 'Doble sesión o deporte de competición', f: 1.9, e: '🏆' }
  ];
  var GOALS = [
    { key: 'fat', name: 'Perder grasa', d: 'Bajar peso manteniendo músculo', e: '🔥', kcal: -0.18, protein: 2.0 },
    { key: 'muscle', name: 'Ganar músculo', d: 'Aumentar masa muscular', e: '💪', kcal: 0.1, protein: 1.9 },
    { key: 'strength', name: 'Ganar fuerza', d: 'Levantar más peso', e: '🏋️', kcal: 0.05, protein: 1.8 },
    { key: 'endurance', name: 'Mejorar resistencia', d: 'Aguantar más tiempo', e: '🏃', kcal: 0, protein: 1.6 },
    { key: 'health', name: 'Salud y hábito', d: 'Sentirme mejor y crear rutina', e: '🌱', kcal: 0, protein: 1.5 }
  ];
  var EXPERIENCE = [
    { key: 'beginner', name: 'Principiante', d: 'Menos de 6 meses entrenando', e: '🌱' },
    { key: 'intermediate', name: 'Intermedio', d: 'Entre 6 meses y 2 años', e: '⚡' },
    { key: 'advanced', name: 'Avanzado', d: 'Más de 2 años constante', e: '🔥' }
  ];
  var SEXES = [
    { key: 'm', name: 'Hombre', e: '♂️' },
    { key: 'f', name: 'Mujer', e: '♀️' },
    { key: 'x', name: 'Prefiero no decirlo', e: '⚪' }
  ];
  var LIMITS = [
    { key: 'rodilla', name: 'Rodillas', e: '🦵' },
    { key: 'espalda', name: 'Espalda baja', e: '🛡️' },
    { key: 'hombro', name: 'Hombros', e: '🪨' },
    { key: 'muneca', name: 'Muñecas', e: '🤝' },
    { key: 'cuello', name: 'Cuello', e: '⛰️' },
    { key: 'tobillo', name: 'Tobillos', e: '🦶' }
  ];

  function activityF(key) {
    var a = ACTIVITY.filter(function (x) { return x.key === key; })[0];
    return a ? a.f : 1.375;
  }
  function goalDef(key) {
    return GOALS.filter(function (x) { return x.key === key; })[0] || GOALS[4];
  }
  function nameOf(arr, key) {
    var x = arr.filter(function (i) { return i.key === key; })[0];
    return x ? x.name : key;
  }

  function bmiCategory(bmi) {
    if (bmi < 18.5) return { label: 'Bajo peso', color: '#38bdf8', tone: 'info' };
    if (bmi < 25) return { label: 'Peso normal', color: '#22c55e', tone: 'ok' };
    if (bmi < 30) return { label: 'Sobrepeso', color: '#f59e0b', tone: 'warn' };
    if (bmi < 35) return { label: 'Obesidad grado I', color: '#ef4444', tone: 'bad' };
    return { label: 'Obesidad grado II+', color: '#dc2626', tone: 'bad' };
  }

  /**
   * analyze(bio) -> métricas del análisis inicial
   */
  function analyze(bio) {
    var h = U.clamp(+bio.heightCm || 170, 100, 230);
    var w = U.clamp(+bio.weightKg || 70, 25, 350);
    var age = U.clamp(+bio.age || 20, 10, 100);
    var sex = bio.sex || 'm';
    var hm = h / 100;

    var bmi = w / (hm * hm);
    var cat = bmiCategory(bmi);

    // Mifflin-St Jeor
    var sexOffset = sex === 'm' ? 5 : (sex === 'f' ? -161 : -78);
    var bmr = 10 * w + 6.25 * h - 5 * age + sexOffset;
    var tdee = bmr * activityF(bio.activity);

    var g = goalDef(bio.goal);
    var calorieTarget = Math.round(tdee * (1 + g.kcal));
    var proteinG = Math.round(w * g.protein);
    var fatG = Math.round((calorieTarget * 0.27) / 9);
    var carbG = Math.max(50, Math.round((calorieTarget - proteinG * 4 - fatG * 9) / 4));
    var waterMl = Math.round(U.clamp(w * 35 + (bio.daysPerWeek || 3) * 60, 1500, 4500));

    // Rango de peso saludable por IMC 18,5-24,9
    var idealMin = U.round(18.5 * hm * hm, 1);
    var idealMax = U.round(24.9 * hm * hm, 1);
    var targetWeight;
    if (bio.goal === 'fat') targetWeight = U.round(Math.max(idealMin, Math.min(w - 1, w * 0.92)), 1);
    else if (bio.goal === 'muscle') targetWeight = U.round(Math.min(idealMax + 2, w * 1.06), 1);
    else targetWeight = U.round(U.clamp(w, idealMin, idealMax), 1);

    // Índice cintura-altura (mejor indicador de riesgo que el IMC)
    var whtr = bio.waistCm ? U.round(bio.waistCm / h, 3) : null;
    var whtrLabel = whtr === null ? null
      : (whtr < 0.4 ? 'Bajo' : whtr < 0.5 ? 'Saludable' : whtr < 0.6 ? 'Elevado' : 'Alto');

    // Estimación de grasa corporal (Deurenberg): aproximada
    var sexN = sex === 'm' ? 1 : 0;
    var bodyFat = U.round(U.clamp(1.2 * bmi + 0.23 * age - 10.8 * sexN - 5.4, 3, 60), 1);

    // Ritmo razonable de cambio de peso por semana
    var weeklyRate = bio.goal === 'fat' ? U.round(w * 0.0075, 2)
      : bio.goal === 'muscle' ? U.round(w * 0.0035, 2) : 0;
    var weeksToTarget = weeklyRate > 0 ? Math.ceil(Math.abs(w - targetWeight) / weeklyRate) : 0;

    var minutesWeek = (bio.daysPerWeek || 3) * (bio.goal === 'fat' ? 35 : bio.goal === 'endurance' ? 40 : 30);
    var stepsGoal = bio.goal === 'fat' ? 10000 : 8000;

    return {
      computedAt: Date.now(),
      heightCm: h, weightKg: w, age: age, sex: sex,
      bmi: U.round(bmi, 1), bmiLabel: cat.label, bmiColor: cat.color, bmiTone: cat.tone,
      bmr: Math.round(bmr), tdee: Math.round(tdee),
      calorieTarget: calorieTarget, proteinG: proteinG, fatG: fatG, carbG: carbG,
      waterMl: waterMl, idealMin: idealMin, idealMax: idealMax,
      targetWeight: targetWeight, weeklyRate: weeklyRate, weeksToTarget: weeksToTarget,
      whtr: whtr, whtrLabel: whtrLabel, bodyFat: bodyFat,
      minutesWeek: minutesWeek, stepsGoal: stepsGoal,
      restSec: bio.goal === 'strength' ? 150 : bio.goal === 'fat' ? 40 : 75,
      repRange: bio.goal === 'strength' ? '4-6' : bio.goal === 'muscle' ? '8-12' : bio.goal === 'endurance' ? '15-25' : '10-15',
      goalName: nameOf(GOALS, bio.goal), activityName: nameOf(ACTIVITY, bio.activity),
      experienceName: nameOf(EXPERIENCE, bio.experience)
    };
  }

  /** Recalcula métricas usando el último peso registrado */
  function refresh(profile) {
    if (!profile) return null;
    var last = profile.weightLog && profile.weightLog.length ? profile.weightLog[profile.weightLog.length - 1] : null;
    if (last) {
      profile.bio.weightKg = last.kg;
      if (last.waistCm) profile.bio.waistCm = last.waistCm;
    }
    profile.metrics = analyze(profile.bio);
    App.Store.save();
    return profile.metrics;
  }

  /** Registra peso (y cintura) del día */
  function logWeight(profile, kg, waistCm) {
    var day = U.today();
    var existing = profile.weightLog.filter(function (x) { return x.date === day; })[0];
    if (existing) { existing.kg = kg; if (waistCm) existing.waistCm = waistCm; }
    else profile.weightLog.push({ date: day, kg: kg, waistCm: waistCm || null });
    profile.weightLog.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    refresh(profile);
    return profile.weightLog;
  }

  /** Diferencia respecto al objetivo */
  function weightProgress(profile) {
    var mt = profile.metrics;
    if (!mt || !profile.weightLog.length) return null;
    var first = profile.weightLog[0].kg;
    var now = profile.weightLog[profile.weightLog.length - 1].kg;
    var target = mt.targetWeight;
    var total = Math.abs(target - first) || 1;
    var done = Math.abs(now - first);
    var goingRight = (target > first && now >= first) || (target < first && now <= first);
    return {
      first: first, now: now, target: target,
      delta: U.round(now - first, 1),
      pct: U.clamp((goingRight ? done : 0) / total * 100, 0, 100),
      reached: Math.abs(now - target) <= 0.5 || (target < first ? now <= target : now >= target)
    };
  }

  /** Texto de recomendación inicial */
  function summaryText(metrics, bio) {
    var parts = [];
    parts.push('Con ' + metrics.heightCm + ' cm y ' + metrics.weightKg + ' kg tu IMC es ' +
      metrics.bmi + ' (' + metrics.bmiLabel.toLowerCase() + ').');
    parts.push('Tu cuerpo gasta unas ' + U.nf(metrics.tdee) + ' kcal al día con tu nivel de actividad.');
    if (bio.goal === 'fat') parts.push('Para perder grasa apunta a ' + U.nf(metrics.calorieTarget) + ' kcal y ' + metrics.proteinG + ' g de proteína al día.');
    else if (bio.goal === 'muscle') parts.push('Para ganar músculo come sobre ' + U.nf(metrics.calorieTarget) + ' kcal con ' + metrics.proteinG + ' g de proteína.');
    else parts.push('Mantén unas ' + U.nf(metrics.calorieTarget) + ' kcal con ' + metrics.proteinG + ' g de proteína al día.');
    parts.push('Plan: ' + bio.daysPerWeek + ' días por semana, series de ' + metrics.repRange + ' repeticiones y ' + metrics.restSec + ' s de descanso.');
    return parts.join(' ');
  }

  App.Profile = {
    ACTIVITY: ACTIVITY, GOALS: GOALS, EXPERIENCE: EXPERIENCE, SEXES: SEXES, LIMITS: LIMITS,
    analyze: analyze, refresh: refresh, logWeight: logWeight, weightProgress: weightProgress,
    bmiCategory: bmiCategory, summaryText: summaryText, activityF: activityF, goalDef: goalDef, nameOf: nameOf
  };
})(window.App);
