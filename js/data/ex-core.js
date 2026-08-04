/* ============================================================
   FORJA · ex-core.js — Centro del cuerpo
   Abdomen · Oblicuos · Lumbares
   ============================================================ */
App.Ex.add([

  /* ================= ABDOMEN ================= */
  {
    id: 'plancha', name: 'Plancha frontal', group: 'abdomen', sec: ['hombros', 'lumbar'],
    pattern: 'plank', eq: ['colchoneta', 'ninguno'], lvl: 1, type: 'time', met: 3.8, load: 0,
    def: { sets: 3, sec: 45, rest: 45 },
    steps: ['Apoya antebrazos y puntas de los pies, codos bajo los hombros.',
      'Cuerpo en línea recta: cabeza, cadera y talones alineados.',
      'Aprieta abdomen y glúteos y respira sin perder la forma.'],
    tips: ['Mejor 3 series de 30 segundos perfectos que 1 de 2 minutos hundido.'],
    err: 'Subir la cadera o hundir la espalda baja.',
    prog: 'plancha-updown'
  },
  {
    id: 'plancha-updown', name: 'Plancha con subida y bajada', group: 'abdomen', sec: ['hombros', 'triceps'],
    pattern: 'plankUpDown', eq: ['colchoneta'], lvl: 2, type: 'time', met: 5, load: 0,
    def: { sets: 3, sec: 40, rest: 50 },
    steps: ['Empieza en plancha con antebrazos apoyados.',
      'Sube a plancha alta apoyando una mano y luego la otra.',
      'Vuelve a bajar alternando el lado que inicia.'],
    tips: ['Pies un poco separados para no bailar.'],
    err: 'Mover la cadera de lado a lado.'
  },
  {
    id: 'crunch', name: 'Crunch abdominal', group: 'abdomen', sec: [],
    pattern: 'crunch', eq: ['colchoneta'], lvl: 1, type: 'reps', met: 3.8, load: 0,
    def: { sets: 3, reps: 18, rest: 45 },
    steps: ['Tumbado con rodillas dobladas y manos en las sienes.',
      'Despega los omóplatos enrollando la parte alta del tronco.',
      'Baja sin apoyar del todo la cabeza.'],
    tips: ['Exhala al subir: se activa mucho más el abdomen.'],
    err: 'Tirar del cuello con las manos.'
  },
  {
    id: 'situp', name: 'Abdominales completos (sit-up)', group: 'abdomen', sec: ['cuadriceps'],
    pattern: 'situp', eq: ['colchoneta'], lvl: 2, type: 'reps', met: 4.5, load: 1,
    def: { sets: 3, reps: 15, rest: 55 },
    steps: ['Tumbado, rodillas flexionadas y pies apoyados.',
      'Sube el torso completo hasta acercarte a las rodillas.',
      'Baja vértebra a vértebra con control.'],
    tips: ['Cruza los brazos al pecho para no tirar del cuello.'],
    err: 'Subir de golpe con impulso de brazos.'
  },
  {
    id: 'elev-piernas', name: 'Elevación de piernas tumbado', group: 'abdomen', sec: ['oblicuos'],
    pattern: 'legRaise', eq: ['colchoneta'], lvl: 1, type: 'reps', met: 4, load: 0,
    def: { sets: 3, reps: 14, rest: 50 },
    steps: ['Tumbado, manos bajo los glúteos y piernas estiradas.',
      'Sube las piernas juntas hasta la vertical sin doblar rodillas.',
      'Baja despacio y frena antes de tocar el suelo.'],
    tips: ['Si te molesta la espalda, dobla un poco las rodillas.'],
    err: 'Dejar caer las piernas y arquear la zona lumbar.'
  },
  {
    id: 'flutter-kicks', name: 'Tijeras (flutter kicks)', group: 'abdomen', sec: ['cuadriceps'],
    pattern: 'flutter', eq: ['colchoneta'], lvl: 1, type: 'time', met: 4.5, load: 0,
    def: { sets: 3, sec: 35, rest: 40 },
    steps: ['Tumbado con las piernas estiradas y algo levantadas.',
      'Alterna subir y bajar las piernas en un movimiento corto.',
      'Mantén la espalda baja pegada al suelo.'],
    tips: ['Manos bajo la cadera para proteger la lumbar.'],
    err: 'Separar la espalda baja del suelo.'
  },
  {
    id: 'hollow-hold', name: 'Hollow hold', group: 'abdomen', sec: ['oblicuos'],
    pattern: 'hollow', eq: ['colchoneta'], lvl: 2, type: 'time', met: 4, load: 0,
    def: { sets: 4, sec: 30, rest: 55 },
    steps: ['Tumbado, brazos estirados detrás de la cabeza.',
      'Despega hombros y piernas formando un plátano.',
      'Aprieta la espalda baja contra el suelo y aguanta.'],
    tips: ['La base de todo el core en gimnasia. Empieza con rodillas dobladas.'],
    err: 'Hueco entre la lumbar y el suelo.'
  },
  {
    id: 'vup', name: 'V-ups', group: 'abdomen', sec: ['cuadriceps'],
    pattern: 'vup', eq: ['colchoneta'], lvl: 3, type: 'reps', met: 6, load: 0,
    def: { sets: 3, reps: 12, rest: 60 },
    steps: ['Tumbado con brazos y piernas estirados.',
      'Sube todo a la vez buscando tocar los pies con las manos.',
      'Baja controlado sin apoyar del todo.'],
    tips: ['Si es muy duro, sube una pierna cada vez.'],
    err: 'Rebotar con impulso en cada repetición.'
  },
  {
    id: 'dead-bug', name: 'Dead bug', group: 'abdomen', sec: ['lumbar'],
    pattern: 'deadbug', eq: ['colchoneta'], lvl: 1, type: 'reps', met: 3.5, load: 0,
    def: { sets: 3, reps: 12, rest: 45 },
    steps: ['Tumbado, brazos arriba y rodillas a 90°.',
      'Estira brazo y pierna contrarios hasta cerca del suelo.',
      'Vuelve y cambia de lado sin mover la espalda.'],
    tips: ['El ejercicio más seguro para empezar si te duele la espalda.'],
    err: 'Arquear la lumbar al estirar.'
  },
  {
    id: 'rodillas-al-pecho-barra', name: 'Elevación de rodillas en barra', group: 'abdomen', sec: ['antebrazos', 'oblicuos'],
    pattern: 'hangingRaise', eq: ['dominadas'], lvl: 2, type: 'reps', met: 5.5, load: 0,
    def: { sets: 3, reps: 10, rest: 70 },
    steps: ['Cuélgate de la barra con el cuerpo quieto.',
      'Sube las rodillas hacia el pecho enrollando la pelvis.',
      'Baja lento sin balancearte.'],
    tips: ['Piensa en llevar la pelvis a las costillas, no solo las rodillas.'],
    err: 'Usar el balanceo del cuerpo.',
    prog: 'toes-to-bar'
  },
  {
    id: 'toes-to-bar', name: 'Punta de pies a la barra', group: 'abdomen', sec: ['antebrazos', 'espalda'],
    pattern: 'toesToBar', eq: ['dominadas'], lvl: 3, type: 'reps', met: 7, load: 0,
    def: { sets: 4, reps: 8, rest: 90 },
    steps: ['Cuélgate con los hombros activos.',
      'Sube las piernas rectas hasta tocar la barra con los pies.',
      'Baja controlando para no balancearte.'],
    tips: ['Requiere buena movilidad de isquiotibiales.'],
    err: 'Doblar las rodillas y usar impulso.'
  },
  {
    id: 'mountain-climbers', name: 'Escaladores', group: 'abdomen', sec: ['cardio', 'hombros'],
    pattern: 'mountain', eq: ['ninguno'], lvl: 1, type: 'time', met: 8, load: 0,
    def: { sets: 4, sec: 35, rest: 40 },
    steps: ['Plancha alta con las manos bajo los hombros.',
      'Lleva una rodilla al pecho y cambia rápido.',
      'Mantén la cadera baja y estable.'],
    tips: ['Sirve como abdominal y como cardio en el mismo gesto.'],
    err: 'Levantar la cadera con cada rodilla.'
  },

  /* ================= OBLICUOS ================= */
  {
    id: 'plancha-lateral', name: 'Plancha lateral', group: 'oblicuos', sec: ['abdomen', 'hombros'],
    pattern: 'sidePlank', eq: ['colchoneta'], lvl: 1, type: 'time', met: 4, load: 0, unil: true,
    def: { sets: 3, sec: 35, rest: 40 },
    steps: ['De lado, apoya el antebrazo con el codo bajo el hombro.',
      'Sube la cadera hasta formar una línea recta.',
      'Aguanta respirando y cambia de lado.'],
    tips: ['Apoya la rodilla de abajo para una versión más fácil.'],
    err: 'Dejar caer la cadera poco a poco.'
  },
  {
    id: 'russian-twist', name: 'Giros rusos', group: 'oblicuos', sec: ['abdomen'],
    pattern: 'russianTwist', eq: ['colchoneta', 'mancuernas'], lvl: 1, type: 'reps', met: 4.5, load: 1,
    def: { sets: 3, reps: 20, rest: 45 },
    steps: ['Sentado con el torso inclinado atrás y los pies apoyados o elevados.',
      'Gira el tronco llevando las manos a un lado del cuerpo.',
      'Alterna lados con control.'],
    tips: ['El giro nace del tronco, no de los brazos.'],
    err: 'Mover solo los brazos sin girar el torso.'
  },
  {
    id: 'bicicleta', name: 'Abdominales bicicleta', group: 'oblicuos', sec: ['abdomen'],
    pattern: 'bike', eq: ['colchoneta'], lvl: 1, type: 'time', met: 5, load: 0,
    def: { sets: 3, sec: 40, rest: 45 },
    steps: ['Tumbado, manos en las sienes y piernas levantadas.',
      'Lleva el codo hacia la rodilla contraria girando el torso.',
      'Alterna a ritmo controlado.'],
    tips: ['Estira bien la pierna que baja: más recorrido, más trabajo.'],
    err: 'Ir muy rápido sin llegar a girar.'
  },
  {
    id: 'plancha-lateral-cadera', name: 'Plancha lateral con caída de cadera', group: 'oblicuos', sec: ['abdomen'],
    pattern: 'sidePlank', eq: ['colchoneta'], lvl: 2, type: 'reps', met: 4.5, load: 0, unil: true,
    def: { sets: 3, reps: 12, rest: 45 },
    steps: ['Ponte en plancha lateral bien alineado.',
      'Baja la cadera unos centímetros y súbela apretando el oblicuo.',
      'Repite y cambia de lado.'],
    tips: ['Movimiento corto y muy controlado.'],
    err: 'Bajar hasta apoyar la cadera en el suelo.'
  },
  {
    id: 'lenador-banda', name: 'Leñador con banda', group: 'oblicuos', sec: ['abdomen', 'hombros'],
    pattern: 'twist', eq: ['banda'], lvl: 2, type: 'reps', met: 5, load: 1, unil: true,
    def: { sets: 3, reps: 12, rest: 50 },
    steps: ['Ancla la banda alta a un lado y agárrala con las dos manos.',
      'Tira en diagonal hacia la cadera opuesta girando el tronco.',
      'Vuelve controlando y cambia de lado.'],
    tips: ['Pies fijos: el giro sale del tronco.'],
    err: 'Girar con los brazos estirados y la espalda redondeada.'
  },
  {
    id: 'plancha-antirotacion', name: 'Antirrotación con banda', group: 'oblicuos', sec: ['abdomen'],
    pattern: 'stand', eq: ['banda'], lvl: 2, type: 'time', met: 4, load: 1, unil: true,
    def: { sets: 3, sec: 25, rest: 40 },
    steps: ['Ancla la banda a un lado a la altura del pecho.',
      'Estira los brazos al frente y resiste el tirón sin girar.',
      'Aguanta y cambia de lado.'],
    tips: ['El core también sirve para NO moverse: eso es antirrotación.'],
    err: 'Dejar que el torso gire hacia el anclaje.'
  },

  /* ================= LUMBARES ================= */
  {
    id: 'superman', name: 'Superman', group: 'lumbar', sec: ['gluteos', 'espalda'],
    pattern: 'superman', eq: ['colchoneta'], lvl: 1, type: 'reps', met: 3.5, load: 0,
    def: { sets: 3, reps: 14, rest: 45 },
    steps: ['Tumbado boca abajo con brazos estirados al frente.',
      'Despega a la vez brazos, pecho y piernas.',
      'Aprieta 2 segundos arriba y baja lento.'],
    tips: ['Mirada al suelo para no forzar el cuello.'],
    err: 'Subir mirando al techo con el cuello en tensión.'
  },
  {
    id: 'bird-dog', name: 'Bird dog', group: 'lumbar', sec: ['abdomen', 'gluteos'],
    pattern: 'birdDog', eq: ['colchoneta'], lvl: 1, type: 'reps', met: 3.5, load: 0, unil: true,
    def: { sets: 3, reps: 12, rest: 40 },
    steps: ['A cuatro patas, manos bajo hombros y rodillas bajo cadera.',
      'Estira a la vez brazo y pierna contrarios.',
      'Aguanta 2 segundos y cambia de lado.'],
    tips: ['Imagina un vaso de agua en la espalda: no se derrama.'],
    err: 'Girar la cadera al estirar la pierna.'
  },
  {
    id: 'puente-gluteo-lumbar', name: 'Extensión de espalda en el suelo', group: 'lumbar', sec: ['gluteos'],
    pattern: 'cobra', eq: ['colchoneta'], lvl: 1, type: 'reps', met: 3, load: 0,
    def: { sets: 3, reps: 15, rest: 40 },
    steps: ['Boca abajo con las manos en las sienes.',
      'Eleva el pecho unos centímetros usando la espalda baja.',
      'Baja controlando sin dejarte caer.'],
    tips: ['Rango corto: no busques hiperextender.'],
    err: 'Subir a tope forzando la lumbar.'
  },
  {
    id: 'good-morning', name: 'Buenos días (good morning)', group: 'lumbar', sec: ['isquiotibiales', 'gluteos'],
    pattern: 'goodMorning', eq: ['ninguno', 'barra'], lvl: 2, type: 'reps', met: 4.5, load: 1,
    def: { sets: 3, reps: 12, rest: 60 },
    steps: ['De pie, manos en la nuca y rodillas algo flexionadas.',
      'Lleva la cadera atrás bajando el torso con la espalda recta.',
      'Sube apretando glúteos e isquiotibiales.'],
    tips: ['Aprende el gesto sin peso antes de añadir barra.'],
    err: 'Redondear la espalda al bajar.'
  },
  {
    id: 'plancha-inversa', name: 'Plancha inversa', group: 'lumbar', sec: ['gluteos', 'hombros'],
    pattern: 'bridge', eq: ['colchoneta'], lvl: 2, type: 'time', met: 4, load: 0,
    def: { sets: 3, sec: 30, rest: 45 },
    steps: ['Sentado con las manos detrás y las piernas estiradas.',
      'Sube la cadera hasta formar una línea recta.',
      'Aprieta glúteos y aguanta mirando al frente.'],
    tips: ['Compensa todas las horas de estar encorvado.'],
    err: 'Dejar la cadera baja o la cabeza colgando atrás.'
  },
  {
    id: 'gato-camello', name: 'Gato-camello', group: 'lumbar', sec: ['movilidad'],
    pattern: 'catCow', eq: ['colchoneta'], lvl: 1, type: 'time', met: 2.5, load: 0,
    def: { sets: 2, sec: 40, rest: 20 },
    steps: ['A cuatro patas en posición neutra.',
      'Redondea la espalda hacia arriba soltando el aire.',
      'Luego arquéala suave metiendo aire. Alterna despacio.'],
    tips: ['Perfecto para calentar o para acabar el día sentado.'],
    err: 'Ir rápido y forzar el final del rango.'
  }
]);
