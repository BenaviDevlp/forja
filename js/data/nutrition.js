/* ============================================================
   FORJA · nutrition.js
   Consejos de alimentación después de cada tipo de entreno.
   Información general de educación nutricional, no consejo médico.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U;

  /* Consejos según el grupo muscular trabajado */
  var BY_GROUP = {
    pecho: [
      { e: '🥚', t: 'Proteína completa', d: 'Después de empujar mucho peso, apunta a 25-35 g de proteína: 4 huevos, un filete de pollo o un yogur griego grande con frutos secos.' },
      { e: '🍚', d: 'Añade una fuente de carbohidrato (arroz, patata, pan) para reponer el glucógeno que gastaste en las series pesadas.', t: 'Recarga de energía' }
    ],
    espalda: [
      { e: '🥩', t: 'Hierro y proteína', d: 'La espalda mueve mucha masa muscular. Carne roja magra, lentejas o espinacas con vitamina C ayudan a reponer hierro.' },
      { e: '💧', t: 'Hidrátate bien', d: 'Bebe 500 ml de agua en la siguiente hora: tirones y remos generan bastante sudoración.' }
    ],
    hombros: [
      { e: '🐟', t: 'Omega 3', d: 'Pescado azul, nueces o semillas de lino ayudan a controlar la inflamación de una articulación tan usada como el hombro.' },
      { e: '🥛', t: 'Caseína nocturna', d: 'Si entrenaste de noche, un lácteo antes de dormir mantiene la síntesis de proteína mientras duermes.' }
    ],
    trapecio: [
      { e: '🥜', t: 'Magnesio', d: 'Frutos secos, cacao puro y plátano ayudan a relajar la musculatura del cuello y trapecio.' },
      { e: '🍵', t: 'Menos cafeína tarde', d: 'La tensión cervical empeora con poco descanso. Corta la cafeína 8 horas antes de dormir.' }
    ],
    biceps: [
      { e: '🍌', t: 'Snack simple', d: 'Un plátano con un puñado de almendras cubre bien un entreno corto de brazos.' },
      { e: '🥤', t: 'Batido si vas con prisa', d: 'Leche o bebida vegetal + fruta + avena: rápido, barato y suficiente.' }
    ],
    triceps: [
      { e: '🍗', t: 'Proteína ligera', d: 'Pavo, atún o queso fresco batido: suficiente para un grupo pequeño como el tríceps.' },
      { e: '💧', t: 'Agua con sal si sudaste', d: 'Si el entreno fue largo, añade una pizca de sal a la comida para reponer sodio.' }
    ],
    antebrazos: [
      { e: '🥑', t: 'Grasas buenas', d: 'Aguacate, aceite de oliva y huevo entero: apoyan tendones y articulaciones.' },
      { e: '🍊', t: 'Vitamina C', d: 'Cítricos y pimiento ayudan a la síntesis de colágeno, clave para tendones del antebrazo.' }
    ],
    abdomen: [
      { e: '🥗', t: 'Fibra sin excesos', d: 'Verdura y fruta ayudan, pero evita comidas muy voluminosas justo antes de entrenar core.' },
      { e: '🚫', t: 'Los abdominales no se ven en la cocina por casualidad', d: 'El abdomen se define con déficit calórico moderado y proteína alta, no con más repeticiones.' }
    ],
    oblicuos: [
      { e: '🧂', t: 'Cuidado con el sodio', d: 'Mucha sal retiene líquido y hace que la cintura se vea más ancha. Cocina más en casa.' },
      { e: '🍽️', t: 'Comidas ordenadas', d: '3-4 comidas con proteína en cada una controlan el hambre mejor que picar todo el día.' }
    ],
    lumbar: [
      { e: '💧', t: 'Los discos necesitan agua', d: 'La hidratación afecta directamente a los discos intervertebrales. Bebe a lo largo de todo el día.' },
      { e: '🦴', t: 'Calcio y vitamina D', d: 'Lácteos, sardinas o bebidas enriquecidas, y algo de sol diario.' }
    ],
    gluteos: [
      { e: '🍠', t: 'Carbohidrato de calidad', d: 'Boniato, arroz o avena. El glúteo es enorme y consume mucha energía.' },
      { e: '🥚', t: 'Proteína en cada comida', d: 'Reparte 4 tomas de proteína al día para máximo desarrollo muscular.' }
    ],
    cuadriceps: [
      { e: '🍝', t: 'Recarga en serio', d: 'Un día de piernas vacía el glucógeno. Pasta, arroz o patata en la comida siguiente.' },
      { e: '🍒', t: 'Antioxidantes', d: 'Cereza, arándanos o granada pueden reducir el dolor muscular de los días siguientes.' }
    ],
    isquiotibiales: [
      { e: '💧', t: 'Sales minerales', d: 'Los calambres de isquios suelen ser por deshidratación o falta de potasio. Plátano, patata, agua.' },
      { e: '🥩', t: 'Proteína para reparar', d: 'La cadena posterior sufre mucho: 30 g de proteína en la hora siguiente.' }
    ],
    pantorrillas: [
      { e: '🍌', t: 'Potasio', d: 'Plátano, aguacate o dátiles ayudan contra los calambres del gemelo.' },
      { e: '🧦', t: 'Estira y eleva', d: 'Estira 30 segundos por pierna y eleva las piernas un rato para mejorar el retorno venoso.' }
    ],
    cardio: [
      { e: '🥤', t: 'Rehidrátate primero', d: 'Bebe 500-750 ml en la hora siguiente. Si sudaste mucho, añade algo de sodio.' },
      { e: '🍞', t: 'Carbo + proteína 3:1', d: 'Tras cardio intenso, la mezcla ideal es 3 partes de carbohidrato por 1 de proteína: tostada con pavo, o yogur con fruta.' },
      { e: '☕', t: 'La cafeína ayuda antes, no después', d: 'Úsala 30 minutos antes del cardio; después prioriza agua.' }
    ],
    movilidad: [
      { e: '🍵', t: 'Sesión ligera, comida normal', d: 'La movilidad gasta poco: no necesitas comida extra, solo mantener tu plan del día.' },
      { e: '💤', t: 'Duerme 7-9 horas', d: 'Ningún estiramiento compensa dormir mal. El descanso es la mitad del progreso.' }
    ]
  };

  /* Consejos según el objetivo del usuario */
  var BY_GOAL = {
    fat: [
      { e: '🎯', t: 'Déficit moderado', d: 'Bajar 300-500 kcal de tu gasto diario es suficiente. Déficits agresivos te hacen perder músculo y ganas.' },
      { e: '🥩', t: 'Proteína alta', d: 'Con déficit, sube la proteína a 1,8-2,2 g por kilo: conserva músculo y saciar es más fácil.' },
      { e: '🍽️', t: 'Volumen de comida', d: 'Verduras, caldos y frutas enteras llenan mucho con pocas calorías.' }
    ],
    muscle: [
      { e: '📈', t: 'Superávit pequeño', d: '200-400 kcal por encima de tu gasto. Más que eso es grasa, no músculo.' },
      { e: '🕐', t: 'Reparte la proteína', d: '4 tomas de 0,4 g/kg cada una funcionan mejor que una comida gigante.' },
      { e: '🛌', t: 'Dormir es anabólico', d: 'Menos de 6 horas reduce la testosterona y la recuperación de forma medible.' }
    ],
    strength: [
      { e: '⚡', t: 'Come antes de entrenar', d: 'Carbohidrato 1-2 horas antes mejora el rendimiento en series pesadas.' },
      { e: '🧂', t: 'Creatina y sal', d: 'La creatina monohidrato (3-5 g/día) es el suplemento con más evidencia para fuerza.' },
      { e: '⏱️', t: 'Descansa de verdad', d: 'En fuerza, 2-3 minutos entre series no es pereza: es parte del entrenamiento.' }
    ],
    endurance: [
      { e: '🍚', t: 'Carbohidratos son el combustible', d: 'En resistencia no los temas: 4-6 g por kilo en días largos.' },
      { e: '🧃', t: 'Bebida con sales', d: 'En sesiones de más de 60 minutos, agua con sodio y algo de azúcar mantiene el ritmo.' },
      { e: '🔋', t: 'Hierro y B12', d: 'Muy importantes si haces mucho cardio, sobre todo con dieta vegetariana.' }
    ],
    health: [
      { e: '🥦', t: 'Regla del plato', d: 'Medio plato de verdura, un cuarto de proteína, un cuarto de carbohidrato. Fácil de recordar.' },
      { e: '🚶', t: 'Muévete fuera del entreno', d: '8.000-10.000 pasos al día tienen tanto impacto en salud como el propio entreno.' },
      { e: '🍬', t: 'Menos ultraprocesados', d: 'No hace falta prohibir nada: reduce la frecuencia y ya notarás el cambio.' }
    ]
  };

  /* Snacks post-entreno rápidos */
  var SNACKS = [
    { e: '🥛', n: 'Batido de leche, plátano y avena', p: 22, kcal: 380 },
    { e: '🍞', n: 'Tostada integral con pavo y aguacate', p: 20, kcal: 330 },
    { e: '🥚', n: '3 huevos revueltos con pan', p: 24, kcal: 350 },
    { e: '🧀', n: 'Yogur griego con frutos rojos y nueces', p: 20, kcal: 300 },
    { e: '🍗', n: 'Pollo con arroz y verduras', p: 38, kcal: 520 },
    { e: '🐟', n: 'Lata de atún con tomate y pan', p: 26, kcal: 300 },
    { e: '🥜', n: 'Requesón con miel y almendras', p: 24, kcal: 340 },
    { e: '🌯', n: 'Wrap de garbanzos y espinacas', p: 18, kcal: 400 }
  ];

  /* Frases motivadoras (se muestran en el resumen y en inicio) */
  var QUOTES = [
    'El entreno de hoy es el que no tendrás que empezar de cero mañana.',
    'No tiene que ser perfecto. Tiene que ser constante.',
    'Los días que menos ganas tienes son los que más cuentan.',
    'Compite con quien fuiste la semana pasada.',
    'Una serie más de la que querías hacer: ahí está la diferencia.',
    'La disciplina es elegir lo que quieres a largo plazo.',
    'Nadie ha lamentado nunca haber entrenado.',
    'Progresar despacio sigue siendo progresar.',
    'El músculo escucha lo que haces, no lo que planeas.',
    'Hoy ganas puntos. Mañana ganas rango.'
  ];

  /**
   * Consejos para mostrar al terminar un entreno.
   * afterWorkout({groups:[...], calories, durationSec}, profile)
   */
  function afterWorkout(info, profile) {
    info = info || {};
    var out = [];
    var groups = (info.groups || []).slice();
    var seed = U.today() + (profile ? profile.id : '') + groups.join('');

    // 1-2 consejos del grupo principal y del secundario
    groups.slice(0, 2).forEach(function (g, i) {
      var arr = BY_GROUP[g];
      if (!arr || !arr.length) return;
      var tip = arr[U.hashCode(seed + g + i) % arr.length];
      out.push({ emoji: tip.e, title: tip.t, text: tip.d, tag: App.Ex.groupName(g) });
    });

    // 1 consejo del objetivo
    var goal = (profile && profile.bio && profile.bio.goal) || 'muscle';
    var gArr = BY_GOAL[goal] || [];
    if (gArr.length) {
      var gt = gArr[U.hashCode(seed + 'goal') % gArr.length];
      out.push({ emoji: gt.e, title: gt.t, text: gt.d, tag: 'Tu objetivo' });
    }

    // Snack concreto con proteína
    var snack = SNACKS[U.hashCode(seed + 'snack') % SNACKS.length];
    out.push({
      emoji: snack.e, title: 'Idea para la próxima comida',
      text: snack.n + ' · ' + snack.p + ' g de proteína · ' + snack.kcal + ' kcal aprox.',
      tag: 'Snack'
    });

    // Hidratación proporcional al gasto
    if (info.calories > 180) {
      out.push({
        emoji: '💧', title: 'Agua ahora',
        text: 'Bebe unos ' + Math.round(U.clamp(info.calories * 1.6, 300, 900)) +
          ' ml de agua en la próxima hora para recuperar lo que has sudado.',
        tag: 'Hidratación'
      });
    }
    return out;
  }

  function goalTips(goal) { return BY_GOAL[goal] || BY_GOAL.health; }
  function groupTips(group) { return BY_GROUP[group] || []; }
  function quote(seed) { return U.pick(QUOTES, seed === undefined ? undefined : String(seed)); }

  App.Nutrition = {
    BY_GROUP: BY_GROUP, BY_GOAL: BY_GOAL, SNACKS: SNACKS, QUOTES: QUOTES,
    afterWorkout: afterWorkout, goalTips: goalTips, groupTips: groupTips, quote: quote
  };
})(window.App);
