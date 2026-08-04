/* ============================================================
   FORJA · achievements.js
   Logros con progreso medible. Cada logro define una métrica
   (calculada en App.Game.stats) y un objetivo.
   Al desbloquearse dan XP y LP (puntos de liga).
   ============================================================ */
(function (App) {
  'use strict';

  /* a(id, emoji, nombre, descripción, métrica, objetivo, xp, lp, categoría) */
  function a(id, e, n, d, m, target, xp, lp, cat) {
    return { id: id, e: e, n: n, d: d, m: m, target: target, xp: xp, lp: lp, cat: cat || 'general' };
  }

  var LIST = [
    /* ---------- Primeros pasos ---------- */
    a('first-blood', '🎬', 'El primer paso', 'Completa tu primer entrenamiento', function (s) { return s.sessions; }, 1, 50, 15, 'inicio'),
    a('analisis', '🧬', 'Conócete', 'Completa el análisis corporal inicial', function (s) { return s.onboarded ? 1 : 0; }, 1, 30, 10, 'inicio'),
    a('primera-semana', '📅', 'Primera semana', 'Entrena 3 veces en la misma semana', function (s) { return s.bestWeekSessions; }, 3, 80, 25, 'inicio'),
    a('perfil-foto', '🎨', 'Con estilo', 'Elige tu avatar y tu nombre de guerra', function (s) { return s.customized ? 1 : 0; }, 1, 20, 5, 'inicio'),

    /* ---------- Constancia / rachas ---------- */
    a('racha-3', '🔥', 'Se está calentando', 'Racha de 3 días seguidos', function (s) { return s.bestStreak; }, 3, 60, 20, 'racha'),
    a('racha-7', '🔥', 'Semana de fuego', 'Racha de 7 días seguidos', function (s) { return s.bestStreak; }, 7, 150, 45, 'racha'),
    a('racha-14', '🔥', 'Dos semanas', 'Racha de 14 días seguidos', function (s) { return s.bestStreak; }, 14, 300, 90, 'racha'),
    a('racha-30', '🌋', 'Un mes sin fallar', 'Racha de 30 días seguidos', function (s) { return s.bestStreak; }, 30, 700, 200, 'racha'),
    a('racha-60', '☄️', 'Imparable', 'Racha de 60 días seguidos', function (s) { return s.bestStreak; }, 60, 1400, 400, 'racha'),
    a('racha-100', '👑', 'Leyenda de la constancia', 'Racha de 100 días seguidos', function (s) { return s.bestStreak; }, 100, 2500, 700, 'racha'),
    a('semana-perfecta', '✅', 'Semana perfecta', 'Cumple todos los días de tu plan en una semana', function (s) { return s.perfectWeeks; }, 1, 200, 60, 'racha'),
    a('semana-perfecta-4', '🏅', 'Mes perfecto', 'Consigue 4 semanas perfectas', function (s) { return s.perfectWeeks; }, 4, 600, 180, 'racha'),

    /* ---------- Volumen de trabajo ---------- */
    a('ses-10', '🔟', 'Diez entrenos', 'Completa 10 entrenamientos', function (s) { return s.sessions; }, 10, 150, 40, 'volumen'),
    a('ses-25', '💼', 'Veinticinco', 'Completa 25 entrenamientos', function (s) { return s.sessions; }, 25, 300, 80, 'volumen'),
    a('ses-50', '🏗️', 'Medio centenar', 'Completa 50 entrenamientos', function (s) { return s.sessions; }, 50, 600, 150, 'volumen'),
    a('ses-100', '💯', 'Centenario', 'Completa 100 entrenamientos', function (s) { return s.sessions; }, 100, 1200, 320, 'volumen'),
    a('ses-250', '🗿', 'Doscientos cincuenta', 'Completa 250 entrenamientos', function (s) { return s.sessions; }, 250, 2600, 700, 'volumen'),
    a('min-300', '⏱️', 'Cinco horas', 'Acumula 300 minutos de entrenamiento', function (s) { return s.minutes; }, 300, 200, 50, 'volumen'),
    a('min-1200', '⌛', 'Veinte horas', 'Acumula 1.200 minutos de entrenamiento', function (s) { return s.minutes; }, 1200, 700, 180, 'volumen'),
    a('min-3000', '🕰️', 'Cincuenta horas', 'Acumula 3.000 minutos de entrenamiento', function (s) { return s.minutes; }, 3000, 1600, 400, 'volumen'),
    a('reps-1000', '🔢', 'Mil repeticiones', 'Suma 1.000 repeticiones en total', function (s) { return s.reps; }, 1000, 250, 60, 'volumen'),
    a('reps-10000', '🧮', 'Diez mil repeticiones', 'Suma 10.000 repeticiones en total', function (s) { return s.reps; }, 10000, 1400, 350, 'volumen'),
    a('kcal-2000', '🍕', 'Una pizza entera', 'Quema 2.000 kcal en total', function (s) { return s.calories; }, 2000, 250, 60, 'volumen'),
    a('kcal-10000', '🔥', 'Horno encendido', 'Quema 10.000 kcal en total', function (s) { return s.calories; }, 10000, 900, 240, 'volumen'),
    a('vol-10t', '🏋️', 'Diez toneladas', 'Mueve 10.000 kg de volumen acumulado', function (s) { return s.volume; }, 10000, 400, 110, 'volumen'),
    a('vol-100t', '🚛', 'Cien toneladas', 'Mueve 100.000 kg de volumen acumulado', function (s) { return s.volume; }, 100000, 1600, 420, 'volumen'),

    /* ---------- Variedad ---------- */
    a('grupos-5', '🧩', 'Sin excusas', 'Entrena 5 grupos musculares distintos', function (s) { return s.groupsCount; }, 5, 150, 40, 'variedad'),
    a('grupos-10', '🗺️', 'Explorador', 'Entrena 10 grupos musculares distintos', function (s) { return s.groupsCount; }, 10, 300, 90, 'variedad'),
    a('grupos-todos', '🧠', 'Cuerpo completo', 'Entrena los 16 grupos musculares', function (s) { return s.groupsCount; }, 16, 800, 220, 'variedad'),
    a('ex-25', '📚', 'Repertorio', 'Prueba 25 ejercicios diferentes', function (s) { return s.distinctEx; }, 25, 250, 70, 'variedad'),
    a('ex-60', '🎓', 'Enciclopedia', 'Prueba 60 ejercicios diferentes', function (s) { return s.distinctEx; }, 60, 700, 190, 'variedad'),
    a('no-skip-legs', '🦵', 'Nunca te saltas pierna', '15 sesiones que incluyan pierna', function (s) { return s.legSessions; }, 15, 400, 110, 'variedad'),
    a('core-master', '🧱', 'Núcleo duro', '20 sesiones con trabajo de core', function (s) { return s.coreSessions; }, 20, 400, 110, 'variedad'),
    a('cardio-lover', '❤️‍🔥', 'Pulmones nuevos', '15 sesiones de cardio', function (s) { return s.cardioSessions; }, 15, 400, 110, 'variedad'),
    a('movilidad-fan', '🧘', 'Cuerpo elástico', '10 sesiones de movilidad', function (s) { return s.mobilitySessions; }, 10, 300, 80, 'variedad'),

    /* ---------- Marcas concretas ---------- */
    a('plancha-120', '🪵', 'Plancha de dos minutos', 'Aguanta 120 s de plancha en una serie', function (s) { return s.bestPlank; }, 120, 350, 100, 'marcas'),
    a('flex-50', '💥', 'Cincuenta flexiones', 'Haz 50 flexiones en una sola serie', function (s) { return s.bestPushupSet; }, 50, 400, 120, 'marcas'),
    a('sentadillas-100', '🦿', 'Cien sentadillas', 'Haz 100 sentadillas en una sola sesión', function (s) { return s.squatsInSession; }, 100, 400, 120, 'marcas'),
    a('dominadas-10', '🦅', 'Diez dominadas', 'Haz 10 dominadas en una sola serie', function (s) { return s.bestPullupSet; }, 10, 500, 150, 'marcas'),
    a('burpees-100', '😵', 'Cien burpees', 'Acumula 100 burpees', function (s) { return s.burpeesTotal; }, 100, 350, 100, 'marcas'),
    a('pr-10', '📈', 'Rompiendo récords', 'Consigue 10 récords personales', function (s) { return s.prs; }, 10, 300, 90, 'marcas'),
    a('pr-30', '🚀', 'Máquina de récords', 'Consigue 30 récords personales', function (s) { return s.prs; }, 30, 800, 220, 'marcas'),
    a('sesion-larga', '🐢', 'Maratón de gimnasio', 'Una sesión de más de 60 minutos', function (s) { return s.longestSession; }, 60, 300, 80, 'marcas'),
    a('sesion-xp', '⚡', 'Sesión brutal', 'Consigue 400 XP en un solo entreno', function (s) { return s.bestSessionXp; }, 400, 400, 110, 'marcas'),

    /* ---------- Horarios y curiosidades ---------- */
    a('madrugador', '🌅', 'Madrugador', '5 entrenos antes de las 8 de la mañana', function (s) { return s.earlyCount; }, 5, 250, 70, 'curioso'),
    a('nocturno', '🌙', 'Búho nocturno', '5 entrenos después de las 22 h', function (s) { return s.nightCount; }, 5, 250, 70, 'curioso'),
    a('finde', '🎉', 'Sin fines de semana libres', '8 entrenos en sábado o domingo', function (s) { return s.weekendCount; }, 8, 250, 70, 'curioso'),
    a('doble-sesion', '🥵', 'Doble sesión', 'Dos entrenos en el mismo día', function (s) { return s.doubleDays; }, 1, 200, 60, 'curioso'),
    a('lunes', '😤', 'Lunes conquistado', 'Entrena 8 lunes distintos', function (s) { return s.mondayCount; }, 8, 200, 60, 'curioso'),
    a('mes-completo', '📆', 'Mes activo', '20 entrenos dentro del mismo mes', function (s) { return s.bestMonthSessions; }, 20, 600, 160, 'curioso'),

    /* ---------- Progreso personal ---------- */
    a('peso-registro', '⚖️', 'Control de peso', 'Registra tu peso 10 veces', function (s) { return s.weightLogs; }, 10, 150, 40, 'progreso'),
    a('meta-peso', '🎯', 'Meta alcanzada', 'Llega a tu peso objetivo', function (s) { return s.reachedTargetWeight ? 1 : 0; }, 1, 800, 250, 'progreso'),
    a('nivel-10', '🔟', 'Nivel 10', 'Alcanza el nivel 10', function (s) { return s.level; }, 10, 0, 60, 'progreso'),
    a('nivel-25', '🥉', 'Nivel 25', 'Alcanza el nivel 25', function (s) { return s.level; }, 25, 0, 150, 'progreso'),
    a('nivel-50', '🥈', 'Nivel 50', 'Alcanza el nivel 50', function (s) { return s.level; }, 50, 0, 350, 'progreso'),
    a('nivel-75', '🥇', 'Nivel 75', 'Alcanza el nivel 75', function (s) { return s.level; }, 75, 0, 600, 'progreso'),
    a('rango-oro', '🏆', 'Llegar a Oro', 'Alcanza el rango Oro', function (s) { return s.tierIndex + 1; }, 4, 300, 0, 'progreso'),
    a('rango-diamante', '💎', 'Llegar a Diamante', 'Alcanza el rango Diamante', function (s) { return s.tierIndex + 1; }, 6, 700, 0, 'progreso'),
    a('rango-leyenda', '🐉', 'Leyenda', 'Alcanza el rango Leyenda', function (s) { return s.tierIndex + 1; }, 9, 2000, 0, 'progreso'),

    /* ---------- Social / competencia ---------- */
    a('rival-1', '🤝', 'Tienes rival', 'Añade a un amigo al ranking', function (s) { return s.rivals; }, 1, 100, 30, 'social'),
    a('rival-4', '👥', 'La pandilla', 'Ten 4 amigos en el ranking', function (s) { return s.rivals; }, 4, 250, 70, 'social'),
    a('lider', '🥇', 'Número uno', 'Ponte primero del ranking de puntos', function (s) { return s.isLeader ? 1 : 0; }, 1, 400, 0, 'social'),
    a('misiones-10', '📋', 'Cumplidor', 'Completa 10 misiones diarias', function (s) { return s.missionsDone; }, 10, 250, 70, 'social'),
    a('misiones-50', '🗂️', 'Coleccionista de misiones', 'Completa 50 misiones', function (s) { return s.missionsDone; }, 50, 800, 220, 'social')
  ];

  var byId = {};
  LIST.forEach(function (x) { byId[x.id] = x; });

  var CATS = [
    { key: 'inicio', name: 'Primeros pasos', e: '🎬' },
    { key: 'racha', name: 'Constancia', e: '🔥' },
    { key: 'volumen', name: 'Volumen', e: '📦' },
    { key: 'variedad', name: 'Variedad', e: '🧩' },
    { key: 'marcas', name: 'Marcas', e: '📈' },
    { key: 'curioso', name: 'Curiosidades', e: '🎲' },
    { key: 'progreso', name: 'Progreso', e: '🚀' },
    { key: 'social', name: 'Competencia', e: '🏆' }
  ];

  App.Achievements = {
    LIST: LIST, byId: byId, CATS: CATS,
    get: function (id) { return byId[id] || null; }
  };
})(window.App);
