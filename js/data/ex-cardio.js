/* ============================================================
   FORJA · ex-cardio.js — Cardio/HIIT y Movilidad
   ============================================================ */
App.Ex.add([

  /* ================= CARDIO / HIIT ================= */
  {
    id: 'jumping-jacks', name: 'Jumping jacks', group: 'cardio', sec: ['hombros', 'pantorrillas'],
    pattern: 'jack', eq: ['ninguno'], lvl: 1, type: 'time', met: 8, load: 0,
    def: { sets: 4, sec: 40, rest: 30 },
    steps: ['De pie con los brazos a los lados.',
      'Salta abriendo las piernas y subiendo los brazos por encima de la cabeza.',
      'Vuelve al centro y repite a ritmo constante.'],
    tips: ['El calentamiento universal: 2 minutos y ya estás listo.'],
    err: 'Aterrizar con las piernas rígidas.'
  },
  {
    id: 'burpees', name: 'Burpees', group: 'cardio', sec: ['pecho', 'cuadriceps', 'abdomen'],
    pattern: 'burpee', eq: ['ninguno'], lvl: 2, type: 'reps', met: 10, load: 0,
    def: { sets: 4, reps: 10, rest: 60 },
    steps: ['De pie, baja las manos al suelo y salta a plancha.',
      'Haz una flexión (opcional) y vuelve con los pies a las manos.',
      'Salta arriba estirando todo el cuerpo.'],
    tips: ['El ejercicio que más calorías quema por minuto sin material.'],
    err: 'Dejar caer la cadera al llegar a la plancha.'
  },
  {
    id: 'rodillas-altas', name: 'Rodillas altas', group: 'cardio', sec: ['cuadriceps', 'abdomen'],
    pattern: 'highKnees', eq: ['ninguno'], lvl: 1, type: 'time', met: 8.5, load: 0,
    def: { sets: 4, sec: 35, rest: 35 },
    steps: ['Corre en el sitio subiendo las rodillas a la altura de la cadera.',
      'Brazos activos acompañando el movimiento.',
      'Apoya en el metatarso, no en el talón.'],
    tips: ['Cuenta cada rodilla derecha para medir el ritmo.'],
    err: 'Inclinar el torso atrás para subir más la rodilla.'
  },
  {
    id: 'talones-gluteos', name: 'Talones al glúteo', group: 'cardio', sec: ['isquiotibiales'],
    pattern: 'jog', eq: ['ninguno'], lvl: 1, type: 'time', met: 7.5, load: 0,
    def: { sets: 3, sec: 35, rest: 30 },
    steps: ['Trota en el sitio llevando los talones al glúteo.',
      'Mantén el torso recto y el abdomen firme.',
      'Ritmo rápido y constante.'],
    tips: ['Buen calentamiento para los isquiotibiales antes de correr.'],
    err: 'Doblar la cadera hacia delante.'
  },
  {
    id: 'comba', name: 'Saltar a la comba', group: 'cardio', sec: ['pantorrillas', 'antebrazos'],
    pattern: 'jumpRope', eq: ['comba'], lvl: 1, type: 'time', met: 11, load: 0,
    def: { sets: 5, sec: 60, rest: 45 },
    steps: ['Codos cerca del cuerpo, gira la comba con las muñecas.',
      'Salta lo justo para pasar la cuerda.',
      'Mantén el ritmo; si fallas, sigue sin parar el cronómetro.'],
    tips: ['10 minutos de comba equivalen a bastante más de carrera suave.'],
    err: 'Saltar demasiado alto y cansarse en 30 segundos.'
  },
  {
    id: 'sprint-sitio', name: 'Sprint en el sitio', group: 'cardio', sec: ['cuadriceps'],
    pattern: 'sprint', eq: ['ninguno'], lvl: 2, type: 'time', met: 11, load: 0,
    def: { sets: 6, sec: 20, rest: 40 },
    steps: ['Corre en el sitio al máximo esfuerzo posible.',
      'Brazos rápidos, apoyo en el metatarso.',
      'Descansa y repite: es trabajo interválico.'],
    tips: ['20 segundos a tope, 40 de descanso: protocolo clásico de HIIT.'],
    err: 'Ir a ritmo medio en vez de máximo.'
  },
  {
    id: 'skater-jumps', name: 'Saltos de patinador', group: 'cardio', sec: ['gluteos', 'cuadriceps'],
    pattern: 'skater', eq: ['ninguno'], lvl: 2, type: 'time', met: 8.5, load: 0,
    def: { sets: 4, sec: 35, rest: 40 },
    steps: ['Salta lateralmente de un pie al otro.',
      'Aterriza amortiguando con la pierna de apoyo.',
      'La otra pierna cruza ligeramente por detrás.'],
    tips: ['Trabaja el glúteo medio y la estabilidad de rodilla.'],
    err: 'Aterrizar con la rodilla hacia dentro.'
  },
  {
    id: 'sombra-boxeo', name: 'Boxeo a la sombra', group: 'cardio', sec: ['hombros', 'oblicuos'],
    pattern: 'shadowbox', eq: ['ninguno'], lvl: 1, type: 'time', met: 7.5, load: 0,
    def: { sets: 5, sec: 60, rest: 45 },
    steps: ['Guardia arriba, pies móviles y rodillas suaves.',
      'Lanza combinaciones girando la cadera en cada golpe.',
      'Vuelve siempre a la guardia.'],
    tips: ['Muy divertido y quema mucho: perfecto para rondas de 1 minuto.'],
    err: 'Golpear solo con el brazo, sin rotación.'
  },
  {
    id: 'escaleras', name: 'Subir escaleras', group: 'cardio', sec: ['cuadriceps', 'gluteos'],
    pattern: 'stairs', eq: ['ninguno'], lvl: 1, type: 'time', met: 9, load: 0,
    def: { sets: 4, sec: 60, rest: 60 },
    steps: ['Sube escalones a buen ritmo apoyando todo el pie.',
      'Baja caminando para recuperar.',
      'Repite las series manteniendo el ritmo.'],
    tips: ['El cardio más accesible si vives en un edificio.'],
    err: 'Bajar corriendo: mucho impacto en la rodilla.'
  },
  {
    id: 'hiit-tabata', name: 'Tabata cuerpo completo', group: 'cardio', sec: ['cuadriceps', 'pecho', 'abdomen'],
    pattern: 'burpee', eq: ['ninguno'], lvl: 3, type: 'time', met: 12, load: 0,
    def: { sets: 8, sec: 20, rest: 10 },
    steps: ['Elige un ejercicio intenso (burpees, sentadilla con salto, escaladores).',
      '20 segundos al máximo, 10 de descanso.',
      'Completa 8 rondas: 4 minutos brutales.'],
    tips: ['Si acabas fresco, no era un tabata.'],
    err: 'Bajar el ritmo en las últimas rondas por haber empezado muy fuerte.'
  },
  {
    id: 'plancha-jacks', name: 'Plancha con salto de piernas', group: 'cardio', sec: ['abdomen', 'hombros'],
    pattern: 'mountain', eq: ['ninguno'], lvl: 2, type: 'time', met: 8, load: 0,
    def: { sets: 3, sec: 35, rest: 40 },
    steps: ['En plancha alta con las manos firmes.',
      'Salta abriendo y cerrando los pies como un jumping jack.',
      'La cadera no sube ni baja.'],
    tips: ['Cardio y core al mismo tiempo, sin impacto en las rodillas.'],
    err: 'Levantar la cadera con cada salto.'
  },

  /* ================= MOVILIDAD Y ESTIRAMIENTOS ================= */
  {
    id: 'estiramiento-isquios', name: 'Estiramiento de isquiotibiales', group: 'movilidad', sec: ['isquiotibiales'],
    pattern: 'stretchFwd', eq: ['ninguno'], lvl: 1, type: 'time', met: 2.3, load: 0,
    def: { sets: 2, sec: 40, rest: 15 },
    steps: ['De pie con las piernas casi rectas.',
      'Baja el torso desde la cadera buscando los pies.',
      'Respira profundo y suelta el cuello.'],
    tips: ['No hace falta llegar al suelo: busca la tensión, no el dolor.'],
    err: 'Rebotar para bajar más.'
  },
  {
    id: 'estiramiento-cuadriceps', name: 'Estiramiento de cuádriceps', group: 'movilidad', sec: ['cuadriceps'],
    pattern: 'stretchQuad', eq: ['ninguno'], lvl: 1, type: 'time', met: 2.3, load: 0, unil: true,
    def: { sets: 2, sec: 30, rest: 10 },
    steps: ['De pie, sujeta un tobillo y llévalo al glúteo.',
      'Rodillas juntas y cadera ligeramente hacia delante.',
      'Aguanta y cambia de pierna.'],
    tips: ['Apóyate en la pared si te cuesta el equilibrio.'],
    err: 'Abrir la rodilla hacia el lado.'
  },
  {
    id: 'mariposa', name: 'Mariposa (aductores)', group: 'movilidad', sec: [],
    pattern: 'butterfly', eq: ['colchoneta'], lvl: 1, type: 'time', met: 2.2, load: 0,
    def: { sets: 2, sec: 45, rest: 15 },
    steps: ['Sentado con las plantas de los pies juntas.',
      'Sujeta los tobillos y lleva las rodillas al suelo con los codos.',
      'Espalda recta y respiración lenta.'],
    tips: ['Mejora mucho la sentadilla profunda.'],
    err: 'Encorvar la espalda para bajar más.'
  },
  {
    id: 'postura-nino', name: 'Postura del niño', group: 'movilidad', sec: ['lumbar', 'hombros'],
    pattern: 'childPose', eq: ['colchoneta'], lvl: 1, type: 'time', met: 2, load: 0,
    def: { sets: 2, sec: 45, rest: 10 },
    steps: ['De rodillas, siéntate sobre los talones.',
      'Estira los brazos al frente y baja el pecho al suelo.',
      'Respira profundo soltando la espalda.'],
    tips: ['Perfecta para terminar cualquier sesión y bajar pulsaciones.'],
    err: 'Aguantar la respiración.'
  },
  {
    id: 'paloma', name: 'Postura de la paloma (cadera)', group: 'movilidad', sec: ['gluteos'],
    pattern: 'pigeon', eq: ['colchoneta'], lvl: 2, type: 'time', met: 2.4, load: 0, unil: true,
    def: { sets: 2, sec: 45, rest: 15 },
    steps: ['Desde cuatro patas, pasa una pierna cruzada al frente.',
      'Estira la otra hacia atrás y baja la cadera.',
      'Aguanta y cambia de lado.'],
    tips: ['Alivia el glúteo tenso y la ciática de estar sentado.'],
    err: 'Cargar todo el peso en una rodilla girada.'
  },
  {
    id: 'estiramiento-pecho-puerta', name: 'Estiramiento de pecho en marco de puerta', group: 'movilidad', sec: ['pecho', 'hombros'],
    pattern: 'shoulderStretch', eq: ['pared'], lvl: 1, type: 'time', met: 2.2, load: 0,
    def: { sets: 2, sec: 30, rest: 15 },
    steps: ['Apoya el antebrazo en el marco con el codo a la altura del hombro.',
      'Gira el cuerpo lentamente hacia el lado opuesto.',
      'Aguanta y cambia de brazo.'],
    tips: ['Obligatorio si haces mucho pecho o pasas horas al ordenador.'],
    err: 'Forzar girando de golpe.'
  },
  {
    id: 'gato-camello-mov', name: 'Movilidad de columna gato-camello', group: 'movilidad', sec: ['lumbar'],
    pattern: 'catCow', eq: ['colchoneta'], lvl: 1, type: 'time', met: 2.5, load: 0,
    def: { sets: 2, sec: 45, rest: 15 },
    steps: ['A cuatro patas en posición neutra.',
      'Alterna redondear y arquear la espalda con la respiración.',
      'Movimiento lento y fluido.'],
    tips: ['El mejor primer minuto de cualquier calentamiento.'],
    err: 'Mover solo la zona lumbar.'
  },
  {
    id: 'estiramiento-mundial', name: 'Estiramiento del mejor del mundo', group: 'movilidad', sec: ['gluteos', 'isquiotibiales', 'oblicuos'],
    pattern: 'worldGreatest', eq: ['colchoneta'], lvl: 2, type: 'time', met: 3, load: 0, unil: true,
    def: { sets: 2, sec: 40, rest: 20 },
    steps: ['Desde zancada profunda, apoya la mano interior en el suelo.',
      'Gira el torso abriendo el otro brazo hacia el techo.',
      'Vuelve, estira la pierna de delante y cambia de lado.'],
    tips: ['Un solo movimiento que abre cadera, torso y hombro.'],
    err: 'Hacerlo rápido sin respirar.'
  },
  {
    id: 'rotacion-hombros', name: 'Círculos de hombros y brazos', group: 'movilidad', sec: ['hombros', 'trapecio'],
    pattern: 'wristStretch', eq: ['ninguno'], lvl: 1, type: 'time', met: 2.6, load: 0,
    def: { sets: 2, sec: 30, rest: 10 },
    steps: ['De pie, haz círculos grandes con los brazos hacia atrás.',
      'Después hacia delante, con control.',
      'Termina con círculos pequeños de hombro.'],
    tips: ['Calentamiento imprescindible antes de empujar o tirar.'],
    err: 'Encoger los hombros durante el giro.'
  },
  {
    id: 'movilidad-tobillo', name: 'Movilidad de tobillo en pared', group: 'movilidad', sec: ['pantorrillas'],
    pattern: 'stretchQuad', eq: ['pared'], lvl: 1, type: 'time', met: 2.4, load: 0, unil: true,
    def: { sets: 2, sec: 30, rest: 10 },
    steps: ['Pon el pie a un palmo de la pared.',
      'Lleva la rodilla hacia la pared sin levantar el talón.',
      'Repite acercando el pie poco a poco.'],
    tips: ['Más movilidad de tobillo = sentadilla más profunda y segura.'],
    err: 'Levantar el talón para llegar.'
  }
]);
