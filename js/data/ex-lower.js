/* ============================================================
   FORJA · ex-lower.js — Tren inferior
   Glúteos · Cuádriceps · Isquiotibiales · Pantorrillas
   ============================================================ */
App.Ex.add([

  /* ================= GLÚTEOS ================= */
  {
    id: 'puente-gluteo', name: 'Puente de glúteos', group: 'gluteos', sec: ['isquiotibiales', 'lumbar'],
    pattern: 'bridge', eq: ['colchoneta'], lvl: 1, type: 'reps', met: 4, load: 1,
    def: { sets: 3, reps: 16, rest: 45 },
    steps: ['Tumbado boca arriba con las rodillas flexionadas y pies cerca del glúteo.',
      'Empuja con los talones y sube la cadera hasta alinear rodilla-cadera-hombro.',
      'Aprieta 1 segundo arriba y baja sin apoyar del todo.'],
    tips: ['Si notas los isquios, acerca más los pies al glúteo.'],
    err: 'Arquear la lumbar para subir más alto.',
    prog: 'puente-una-pierna'
  },
  {
    id: 'puente-una-pierna', name: 'Puente de glúteos a una pierna', group: 'gluteos', sec: ['isquiotibiales'],
    pattern: 'bridge', eq: ['colchoneta'], lvl: 2, type: 'reps', met: 5, load: 0, unil: true,
    def: { sets: 3, reps: 12, rest: 55 },
    steps: ['Puente normal pero con una pierna estirada al frente.',
      'Empuja con el talón apoyado y sube la cadera nivelada.',
      'Baja lento y cambia de pierna.'],
    tips: ['La cadera no debe caer del lado de la pierna libre.'],
    err: 'Girar la cadera al subir.'
  },
  {
    id: 'hip-thrust', name: 'Hip thrust', group: 'gluteos', sec: ['isquiotibiales'],
    pattern: 'hipThrust', eq: ['banco', 'barra', 'mancuernas'], lvl: 2, type: 'reps', met: 5.5, load: 2,
    def: { sets: 4, reps: 12, rest: 90 },
    steps: ['Apoya la parte alta de la espalda en un banco, pies firmes.',
      'Coloca el peso sobre la cadera y baja los glúteos.',
      'Empuja la cadera arriba hasta el bloqueo y aprieta fuerte.'],
    tips: ['El ejercicio con más activación de glúteo que existe.'],
    err: 'Hiperextender la espalda en vez de bloquear la cadera.'
  },
  {
    id: 'frog-pump', name: 'Frog pump', group: 'gluteos', sec: [],
    pattern: 'frogPump', eq: ['colchoneta'], lvl: 1, type: 'reps', met: 4, load: 0,
    def: { sets: 3, reps: 20, rest: 40 },
    steps: ['Tumbado, plantas de los pies juntas y rodillas abiertas.',
      'Sube la cadera apretando los glúteos al máximo.',
      'Baja poco y vuelve a subir con ritmo.'],
    tips: ['Muchas repeticiones: busca ardor, no peso.'],
    err: 'Cerrar las rodillas al subir.'
  },
  {
    id: 'patada-gluteo', name: 'Patada de glúteo (donkey kick)', group: 'gluteos', sec: ['lumbar'],
    pattern: 'donkeyKick', eq: ['colchoneta', 'banda'], lvl: 1, type: 'reps', met: 4, load: 1, unil: true,
    def: { sets: 3, reps: 15, rest: 40 },
    steps: ['A cuatro patas con la espalda neutra.',
      'Sube un talón hacia el techo con la rodilla doblada a 90°.',
      'Aprieta arriba y baja sin apoyar la rodilla.'],
    tips: ['Añade banda por encima de las rodillas para subir la dificultad.'],
    err: 'Arquear la lumbar para subir más la pierna.'
  },
  {
    id: 'fire-hydrant', name: 'Fire hydrant', group: 'gluteos', sec: ['oblicuos'],
    pattern: 'fireHydrant', eq: ['colchoneta', 'banda'], lvl: 1, type: 'reps', met: 4, load: 1, unil: true,
    def: { sets: 3, reps: 15, rest: 40 },
    steps: ['A cuatro patas, rodillas a 90°.',
      'Abre una pierna hacia el lado sin mover el torso.',
      'Baja controlando y repite.'],
    tips: ['Trabaja el glúteo medio: clave para la estabilidad de rodilla.'],
    err: 'Girar todo el cuerpo para abrir más.'
  },
  {
    id: 'abduccion-banda', name: 'Abducción de pie con banda', group: 'gluteos', sec: [],
    pattern: 'abduction', eq: ['banda'], lvl: 1, type: 'reps', met: 3.5, load: 1, unil: true,
    def: { sets: 3, reps: 16, rest: 35 },
    steps: ['Banda alrededor de los tobillos, de pie y apoyado si hace falta.',
      'Abre una pierna al lado con la rodilla estirada.',
      'Vuelve controlando la resistencia.'],
    tips: ['Torso quieto: solo se mueve la pierna.'],
    err: 'Inclinar el cuerpo hacia el lado contrario.'
  },
  {
    id: 'monster-walk', name: 'Monster walk con banda', group: 'gluteos', sec: ['cuadriceps'],
    pattern: 'monsterWalk', eq: ['banda'], lvl: 1, type: 'time', met: 4.5, load: 1,
    def: { sets: 3, sec: 40, rest: 45 },
    steps: ['Banda por encima de las rodillas, media sentadilla.',
      'Camina de lado dando pasos amplios sin juntar los pies.',
      'Cambia de dirección a la mitad del tiempo.'],
    tips: ['Excelente calentamiento antes de sentadillas.'],
    err: 'Levantarse de la media sentadilla al caminar.'
  },
  {
    id: 'clamshell', name: 'Clamshell', group: 'gluteos', sec: [],
    pattern: 'clamshell', eq: ['colchoneta', 'banda'], lvl: 1, type: 'reps', met: 3.2, load: 1, unil: true,
    def: { sets: 3, reps: 18, rest: 35 },
    steps: ['De lado con las rodillas dobladas y los pies juntos.',
      'Abre la rodilla de arriba sin separar los pies.',
      'Baja despacio y repite.'],
    tips: ['Nota el trabajo en el lateral de la cadera.'],
    err: 'Rodar la cadera hacia atrás para abrir más.'
  },

  /* ================= CUÁDRICEPS ================= */
  {
    id: 'sentadilla-aire', name: 'Sentadilla con peso corporal', group: 'cuadriceps', sec: ['gluteos', 'abdomen'],
    pattern: 'squat', eq: ['ninguno'], lvl: 1, type: 'reps', met: 5, load: 0,
    def: { sets: 4, reps: 15, rest: 55 },
    steps: ['Pies a la anchura de los hombros, puntas ligeramente hacia fuera.',
      'Baja llevando la cadera atrás y abajo, pecho arriba.',
      'Sube empujando el suelo con todo el pie.'],
    tips: ['Rodillas en línea con los pies, no hacia dentro.'],
    err: 'Levantar los talones o redondear la espalda.',
    prog: 'sentadilla-goblet'
  },
  {
    id: 'sentadilla-goblet', name: 'Sentadilla goblet', group: 'cuadriceps', sec: ['gluteos', 'abdomen'],
    pattern: 'gobletSquat', eq: ['mancuernas', 'kettlebell'], lvl: 1, type: 'reps', met: 5.5, load: 2,
    def: { sets: 4, reps: 12, rest: 70 },
    steps: ['Sujeta una mancuerna pegada al pecho con las dos manos.',
      'Baja hasta que los codos pasen por dentro de las rodillas.',
      'Sube manteniendo el pecho alto.'],
    tips: ['El peso delante te obliga a mantener la técnica correcta.'],
    err: 'Separar el peso del pecho.'
  },
  {
    id: 'sentadilla-barra', name: 'Sentadilla con barra', group: 'cuadriceps', sec: ['gluteos', 'lumbar'],
    pattern: 'backSquat', eq: ['barra'], lvl: 3, type: 'reps', met: 6, load: 2,
    def: { sets: 5, reps: 6, rest: 150 },
    steps: ['Barra sobre el trapecio, agarre firme y codos abajo.',
      'Toma aire, aprieta el abdomen y baja controlado.',
      'Sube empujando el suelo, cadera y pecho a la vez.'],
    tips: ['Grábate de perfil una serie: aprenderás más que leyendo.'],
    err: 'Que las rodillas se metan hacia dentro al subir.'
  },
  {
    id: 'sentadilla-sumo', name: 'Sentadilla sumo', group: 'cuadriceps', sec: ['gluteos', 'isquiotibiales'],
    pattern: 'sumo', eq: ['ninguno', 'mancuernas'], lvl: 1, type: 'reps', met: 5, load: 1,
    def: { sets: 3, reps: 15, rest: 55 },
    steps: ['Pies muy separados y puntas hacia fuera 30-45°.',
      'Baja recto entre las piernas manteniendo el pecho alto.',
      'Sube apretando glúteos y aductores.'],
    tips: ['Muy útil si tienes poca movilidad de tobillo.'],
    err: 'Dejar caer las rodillas hacia dentro.'
  },
  {
    id: 'zancadas', name: 'Zancadas', group: 'cuadriceps', sec: ['gluteos', 'isquiotibiales'],
    pattern: 'lunge', eq: ['ninguno', 'mancuernas'], lvl: 1, type: 'reps', met: 5.5, load: 1, unil: true,
    def: { sets: 3, reps: 12, rest: 60 },
    steps: ['Da un paso largo al frente y baja la rodilla de atrás casi al suelo.',
      'Torso recto, rodilla delantera sobre el tobillo.',
      'Empuja para volver y alterna piernas.'],
    tips: ['Pasos largos cargan glúteo; cortos, cuádriceps.'],
    err: 'Adelantar la rodilla mucho más allá de la punta del pie.'
  },
  {
    id: 'zancada-bulgara', name: 'Zancada búlgara', group: 'cuadriceps', sec: ['gluteos'],
    pattern: 'bulgarian', eq: ['banco', 'mancuernas'], lvl: 2, type: 'reps', met: 6, load: 1, unil: true,
    def: { sets: 3, reps: 10, rest: 80 },
    steps: ['Apoya el pie de atrás en un banco a la altura de la rodilla.',
      'Baja recto hasta que el muslo delantero quede casi paralelo.',
      'Sube empujando con la pierna de delante.'],
    tips: ['Una de las mejores para piernas sin cargar la espalda.'],
    err: 'Poner el pie de delante demasiado cerca del banco.'
  },
  {
    id: 'step-up', name: 'Subida al cajón', group: 'cuadriceps', sec: ['gluteos', 'cardio'],
    pattern: 'stepUp', eq: ['banco', 'mancuernas'], lvl: 1, type: 'reps', met: 6, load: 1, unil: true,
    def: { sets: 3, reps: 12, rest: 60 },
    steps: ['Pon un pie completo sobre un cajón o silla firme.',
      'Sube empujando solo con esa pierna, sin impulso.',
      'Baja controlado y repite.'],
    tips: ['Altura de la rodilla para máxima activación de glúteo.'],
    err: 'Impulsarse con la pierna de abajo.'
  },
  {
    id: 'sentadilla-pared', name: 'Sentadilla isométrica en la pared', group: 'cuadriceps', sec: ['gluteos'],
    pattern: 'wallSit', eq: ['pared'], lvl: 1, type: 'time', met: 4.5, load: 0,
    def: { sets: 3, sec: 45, rest: 50 },
    steps: ['Espalda pegada a la pared y pies adelantados.',
      'Desliza hasta que los muslos queden paralelos al suelo.',
      'Aguanta respirando sin apoyar las manos.'],
    tips: ['Test perfecto para medir progreso: cronometra cada semana.'],
    err: 'Subir la cadera poco a poco para descansar.'
  },
  {
    id: 'sentadilla-salto', name: 'Sentadilla con salto', group: 'cuadriceps', sec: ['gluteos', 'cardio', 'pantorrillas'],
    pattern: 'squatJump', eq: ['ninguno'], lvl: 2, type: 'reps', met: 8, load: 0,
    def: { sets: 4, reps: 12, rest: 70 },
    steps: ['Baja a media sentadilla.',
      'Salta con toda la fuerza estirando el cuerpo.',
      'Cae con las rodillas suaves y vuelve a bajar.'],
    tips: ['Aterriza silencioso: significa que amortiguas bien.'],
    err: 'Caer con las piernas rígidas.'
  },
  {
    id: 'pistol-squat', name: 'Sentadilla a una pierna (pistol)', group: 'cuadriceps', sec: ['gluteos', 'abdomen'],
    pattern: 'pistol', eq: ['ninguno'], lvl: 3, type: 'reps', met: 7, load: 0, unil: true,
    def: { sets: 4, reps: 5, rest: 100 },
    steps: ['De pie sobre una pierna con la otra estirada al frente.',
      'Baja despacio manteniendo el equilibrio.',
      'Sube empujando con todo el pie.'],
    tips: ['Sujétate a algo o siéntate en un banco alto para empezar.'],
    err: 'Dejarse caer al final del recorrido.'
  },

  /* ================= ISQUIOTIBIALES ================= */
  {
    id: 'peso-muerto-rumano', name: 'Peso muerto rumano', group: 'isquiotibiales', sec: ['gluteos', 'lumbar'],
    pattern: 'romanian', eq: ['mancuernas', 'barra'], lvl: 2, type: 'reps', met: 5.5, load: 2,
    def: { sets: 4, reps: 10, rest: 90 },
    steps: ['De pie con el peso delante de los muslos y rodillas casi rectas.',
      'Lleva la cadera atrás bajando el peso pegado a las piernas.',
      'Sube apretando glúteos cuando notes el estiramiento.'],
    tips: ['Baja hasta donde puedas mantener la espalda recta, no más.'],
    err: 'Doblar la espalda en vez de la cadera.'
  },
  {
    id: 'peso-muerto', name: 'Peso muerto convencional', group: 'isquiotibiales', sec: ['gluteos', 'espalda', 'lumbar', 'antebrazos'],
    pattern: 'deadlift', eq: ['barra'], lvl: 3, type: 'reps', met: 6, load: 2,
    def: { sets: 5, reps: 5, rest: 150 },
    steps: ['Barra sobre el medio pie, agarre a la anchura de los hombros.',
      'Pecho arriba, espalda neutra, tira del suelo empujando con las piernas.',
      'Termina de pie bloqueando cadera; baja controlado.'],
    tips: ['La barra roza las piernas todo el recorrido.'],
    err: 'Levantar con la espalda antes de mover las piernas.'
  },
  {
    id: 'peso-muerto-una-pierna', name: 'Peso muerto a una pierna', group: 'isquiotibiales', sec: ['gluteos', 'abdomen'],
    pattern: 'singleLegDeadlift', eq: ['ninguno', 'mancuernas'], lvl: 2, type: 'reps', met: 5, load: 1, unil: true,
    def: { sets: 3, reps: 10, rest: 60 },
    steps: ['De pie sobre una pierna, la otra atrás en el aire.',
      'Baja el torso hasta la horizontal manteniendo la línea.',
      'Sube apretando el glúteo de apoyo.'],
    tips: ['Cadera nivelada: no la abras hacia el lado libre.'],
    err: 'Girar la cadera y perder el equilibrio.'
  },
  {
    id: 'curl-femoral-suelo', name: 'Curl femoral tumbado con banda', group: 'isquiotibiales', sec: ['pantorrillas'],
    pattern: 'legCurl', eq: ['banda', 'colchoneta'], lvl: 1, type: 'reps', met: 4, load: 1,
    def: { sets: 3, reps: 14, rest: 50 },
    steps: ['Boca abajo con la banda anclada y sujeta en los tobillos.',
      'Lleva los talones al glúteo doblando las rodillas.',
      'Baja lento resistiendo la banda.'],
    tips: ['Sin banda: hazlo con una toalla haciendo fuerza con la otra pierna.'],
    err: 'Levantar la cadera para ayudarte.'
  },
  {
    id: 'nordic-curl', name: 'Nordic curl asistido', group: 'isquiotibiales', sec: ['gluteos'],
    pattern: 'nordic', eq: ['colchoneta'], lvl: 3, type: 'reps', met: 5.5, load: 0,
    def: { sets: 3, reps: 6, rest: 100 },
    steps: ['De rodillas con los pies sujetos (bajo un mueble o por alguien).',
      'Baja el cuerpo recto lo más lento posible.',
      'Frena con las manos y vuelve empujando o con los isquios.'],
    tips: ['El ejercicio más efectivo para prevenir tirones de isquios.'],
    err: 'Doblar la cadera para hacerlo más fácil.'
  },
  {
    id: 'swing-kettlebell', name: 'Swing con kettlebell', group: 'isquiotibiales', sec: ['gluteos', 'cardio', 'lumbar'],
    pattern: 'swing', eq: ['kettlebell', 'mancuernas'], lvl: 2, type: 'time', met: 9, load: 2,
    def: { sets: 5, sec: 30, rest: 60 },
    steps: ['Pesa entre los pies, bisagra de cadera y agárrala con las dos manos.',
      'Lánzala atrás entre las piernas y empuja la cadera hacia delante.',
      'La pesa sube por inercia hasta el pecho; no la levantes con los brazos.'],
    tips: ['Es una bisagra explosiva, no una sentadilla.'],
    err: 'Convertirlo en sentadilla con elevación frontal.'
  },
  {
    id: 'buenos-dias-banda', name: 'Buenos días con banda', group: 'isquiotibiales', sec: ['lumbar', 'gluteos'],
    pattern: 'goodMorning', eq: ['banda'], lvl: 1, type: 'reps', met: 4, load: 1,
    def: { sets: 3, reps: 14, rest: 50 },
    steps: ['Pisa la banda y pásala por la nuca.',
      'Bisagra de cadera bajando el torso con la espalda recta.',
      'Sube contra la resistencia de la banda.'],
    tips: ['Versión segura del good morning con barra.'],
    err: 'Flexionar las rodillas como en una sentadilla.'
  },

  /* ================= PANTORRILLAS ================= */
  {
    id: 'elev-talones', name: 'Elevación de talones de pie', group: 'pantorrillas', sec: [],
    pattern: 'calfRaise', eq: ['ninguno', 'mancuernas'], lvl: 1, type: 'reps', met: 4, load: 1,
    def: { sets: 4, reps: 20, rest: 40 },
    steps: ['De pie, preferiblemente con el metatarso en un escalón.',
      'Sube lo más alto posible sobre las puntas.',
      'Aprieta 1 segundo arriba y baja hasta estirar el gemelo.'],
    tips: ['El rango completo importa más que el peso.'],
    err: 'Hacer rebotes cortos y rápidos.'
  },
  {
    id: 'elev-talones-una-pierna', name: 'Elevación de talones a una pierna', group: 'pantorrillas', sec: [],
    pattern: 'calfRaise', eq: ['ninguno'], lvl: 2, type: 'reps', met: 4.5, load: 0, unil: true,
    def: { sets: 3, reps: 15, rest: 45 },
    steps: ['Sobre una pierna, apóyate con una mano para el equilibrio.',
      'Sube al máximo y baja hasta el estiramiento.',
      'Cambia de pierna.'],
    tips: ['Corrige diferencias entre una pierna y la otra.'],
    err: 'Empujar con la mano de apoyo.'
  },
  {
    id: 'elev-talones-sentado', name: 'Elevación de talones sentado', group: 'pantorrillas', sec: [],
    pattern: 'calfSeated', eq: ['banco', 'mancuernas'], lvl: 1, type: 'reps', met: 3.5, load: 2,
    def: { sets: 4, reps: 18, rest: 40 },
    steps: ['Sentado con el peso sobre las rodillas y las puntas apoyadas.',
      'Sube los talones al máximo.',
      'Baja lento estirando bien.'],
    tips: ['Trabaja más el sóleo, que sostiene toda tu carrera.'],
    err: 'Rebotar sin recorrido.'
  },
  {
    id: 'saltos-comba-gemelos', name: 'Saltos cortos a la comba', group: 'pantorrillas', sec: ['cardio'],
    pattern: 'jumpRope', eq: ['comba', 'ninguno'], lvl: 1, type: 'time', met: 9, load: 0,
    def: { sets: 4, sec: 40, rest: 45 },
    steps: ['Salta solo con el tobillo, casi sin doblar la rodilla.',
      'Mantén el ritmo constante y el torso erguido.',
      'Aterriza en el metatarso.'],
    tips: ['Sin comba, simula el gesto: funciona igual.'],
    err: 'Saltar muy alto y aterrizar con el talón.'
  },
  {
    id: 'salto-tobillo', name: 'Saltos de tobillo (pogo)', group: 'pantorrillas', sec: ['cardio'],
    pattern: 'jump', eq: ['ninguno'], lvl: 2, type: 'time', met: 8.5, load: 0,
    def: { sets: 3, sec: 30, rest: 50 },
    steps: ['De pie con las piernas casi rectas.',
      'Salta seguido empujando solo con los tobillos.',
      'Mínimo tiempo de contacto con el suelo.'],
    tips: ['Mejora la reactividad para correr y saltar.'],
    err: 'Doblar mucho las rodillas en cada salto.'
  }
]);
