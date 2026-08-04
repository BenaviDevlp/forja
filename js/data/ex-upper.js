/* ============================================================
   FORJA · ex-upper.js — Tren superior
   Pecho · Espalda · Hombros · Trapecio · Bíceps · Tríceps · Antebrazos
   ============================================================ */
App.Ex.add([

  /* ================= PECHO ================= */
  {
    id: 'flex-clasica', name: 'Flexiones clásicas', group: 'pecho', sec: ['triceps', 'hombros', 'abdomen'],
    pattern: 'pushup', eq: ['ninguno'], lvl: 1, type: 'reps', met: 5.5, load: 0,
    def: { sets: 4, reps: 12, rest: 60 },
    steps: ['Manos en el suelo a la anchura de los hombros, cuerpo en línea recta desde la cabeza a los talones.',
      'Baja controlando hasta que el pecho quede a un puño del suelo, codos a unos 45°.',
      'Empuja el suelo y sube apretando el pecho, sin bloquear los codos de golpe.'],
    tips: ['Aprieta glúteos y abdomen: la cadera no sube ni cae.', 'Baja en 2 segundos, sube en 1.'],
    err: 'Abrir los codos en T carga el hombro. Mantenlos a 45°.',
    reg: 'flex-rodillas', prog: 'flex-declinada'
  },
  {
    id: 'flex-rodillas', name: 'Flexiones con rodillas apoyadas', group: 'pecho', sec: ['triceps', 'hombros'],
    pattern: 'pushupKnee', eq: ['ninguno', 'colchoneta'], lvl: 1, type: 'reps', met: 4, load: 0,
    def: { sets: 3, reps: 12, rest: 50 },
    steps: ['Apoya rodillas y manos, hombros justo encima de las manos.',
      'Mantén la línea recta desde la cabeza hasta las rodillas.',
      'Baja el pecho y empuja de vuelta sin dejar caer la cadera.'],
    tips: ['La versión perfecta para empezar y para acabar series al fallo.'],
    err: 'Sentarse hacia atrás quita todo el trabajo al pecho.',
    prog: 'flex-clasica'
  },
  {
    id: 'flex-inclinada', name: 'Flexiones con manos elevadas', group: 'pecho', sec: ['triceps', 'hombros'],
    pattern: 'pushupInc', eq: ['banco', 'ninguno'], lvl: 1, type: 'reps', met: 4.5, load: 0,
    def: { sets: 3, reps: 12, rest: 50 },
    steps: ['Coloca las manos en un banco, silla o escalón estable.',
      'Cuerpo en línea, pies atrás y juntos.',
      'Baja el pecho hacia el apoyo y empuja.'],
    tips: ['Cuanto más alto el apoyo, más fácil. Baja la altura para progresar.'],
    err: 'Usar un apoyo inestable. Comprueba que no resbale.',
    prog: 'flex-clasica'
  },
  {
    id: 'flex-declinada', name: 'Flexiones con pies elevados', group: 'pecho', sec: ['hombros', 'triceps'],
    pattern: 'pushupDecline', eq: ['banco'], lvl: 2, type: 'reps', met: 6, load: 0,
    def: { sets: 4, reps: 10, rest: 75 },
    steps: ['Pies sobre un banco o sofá, manos en el suelo bajo los hombros.',
      'Cuerpo firme en línea recta, mirada al suelo.',
      'Baja hasta que el pecho toque cerca del suelo y empuja.'],
    tips: ['Trabaja más la parte alta del pecho y el hombro.'],
    err: 'Dejar caer la cadera. Aprieta abdomen todo el rato.',
    reg: 'flex-clasica', prog: 'flex-arquero'
  },
  {
    id: 'flex-amplia', name: 'Flexiones con manos anchas', group: 'pecho', sec: ['hombros'],
    pattern: 'pushupWide', eq: ['ninguno'], lvl: 1, type: 'reps', met: 5.5, load: 0,
    def: { sets: 3, reps: 12, rest: 60 },
    steps: ['Manos algo más anchas que los hombros, dedos ligeramente hacia fuera.',
      'Baja el pecho controlando el movimiento.',
      'Empuja juntando la fuerza en el pecho, no en los brazos.'],
    tips: ['Más recorrido para el pectoral externo, menos tríceps.'],
    err: 'Abrirse demasiado reduce el rango y molesta el hombro.'
  },
  {
    id: 'flex-arquero', name: 'Flexiones arquero', group: 'pecho', sec: ['triceps', 'abdomen'],
    pattern: 'archer', eq: ['ninguno'], lvl: 3, type: 'reps', met: 7, load: 0, unil: true,
    def: { sets: 4, reps: 6, rest: 90 },
    steps: ['Manos muy separadas, una apuntando hacia fuera.',
      'Baja hacia un lado doblando ese brazo y estirando el otro.',
      'Sube y repite hacia el otro lado.'],
    tips: ['Paso previo a la flexión a una mano.'],
    err: 'Girar la cadera. El torso baja recto.',
    reg: 'flex-declinada'
  },
  {
    id: 'press-banca-mancuernas', name: 'Press de banca con mancuernas', group: 'pecho', sec: ['triceps', 'hombros'],
    pattern: 'benchPress', eq: ['mancuernas', 'banco'], lvl: 2, type: 'reps', met: 5, load: 2,
    def: { sets: 4, reps: 10, rest: 90 },
    steps: ['Tumbado en el banco, pies firmes en el suelo y omóplatos juntos.',
      'Baja las mancuernas a los lados del pecho, codos a 45°.',
      'Empuja hacia arriba juntando ligeramente las mancuernas.'],
    tips: ['Aprieta las escápulas contra el banco: hombro más seguro y más fuerza.'],
    err: 'Rebotar las mancuernas en el pecho.',
    prog: 'press-banca-barra'
  },
  {
    id: 'press-banca-barra', name: 'Press de banca con barra', group: 'pecho', sec: ['triceps', 'hombros'],
    pattern: 'benchPress', eq: ['barra', 'banco'], lvl: 3, type: 'reps', met: 5.5, load: 2,
    def: { sets: 5, reps: 6, rest: 120 },
    steps: ['Agarre algo más ancho que los hombros, barra sobre la línea del pecho.',
      'Baja la barra al esternón tocando suave, codos a 45°.',
      'Empuja explosivo manteniendo los omóplatos apretados.'],
    tips: ['Si entrenas solo, no busques el fallo o usa topes de seguridad.'],
    err: 'Levantar los glúteos del banco para ayudarte.'
  },
  {
    id: 'aperturas-mancuernas', name: 'Aperturas con mancuernas', group: 'pecho', sec: ['hombros'],
    pattern: 'fly', eq: ['mancuernas', 'banco'], lvl: 2, type: 'reps', met: 4, load: 2,
    def: { sets: 3, reps: 12, rest: 60 },
    steps: ['Tumbado, brazos arriba con codos ligeramente flexionados.',
      'Abre en arco hasta sentir estiramiento en el pecho.',
      'Cierra como si abrazaras un árbol, sin chocar las mancuernas.'],
    tips: ['Peso moderado: aquí manda la sensación, no la carga.'],
    err: 'Bajar demasiado con codos rectos fuerza la cápsula del hombro.'
  },
  {
    id: 'pullover-mancuerna', name: 'Pullover con mancuerna', group: 'pecho', sec: ['espalda', 'abdomen'],
    pattern: 'pullover', eq: ['mancuernas', 'banco'], lvl: 2, type: 'reps', met: 4, load: 2,
    def: { sets: 3, reps: 12, rest: 60 },
    steps: ['Tumbado, sujeta una mancuerna con las dos manos sobre el pecho.',
      'Llévala por detrás de la cabeza con los codos casi rectos.',
      'Vuelve al inicio contrayendo el pecho y los dorsales.'],
    tips: ['Respira profundo al bajar: abre la caja torácica.'],
    err: 'Arquear la espalda baja. Costillas abajo.'
  },

  /* ================= ESPALDA ================= */
  {
    id: 'dominadas', name: 'Dominadas (agarre prono)', group: 'espalda', sec: ['biceps', 'antebrazos', 'abdomen'],
    pattern: 'pullup', eq: ['dominadas'], lvl: 3, type: 'reps', met: 8, load: 0,
    def: { sets: 4, reps: 6, rest: 120 },
    steps: ['Cuélgate con las manos algo más anchas que los hombros, palmas al frente.',
      'Baja los omóplatos y tira con los codos hacia las costillas.',
      'Sube hasta pasar la barbilla la barra y baja controlado.'],
    tips: ['Si no llegas, usa banda elástica o haz solo la bajada en 5 segundos.'],
    err: 'Impulsar con las piernas y no llegar arriba.',
    reg: 'remo-invertido', prog: 'dominadas-lastre'
  },
  {
    id: 'dominadas-supinas', name: 'Dominadas supinas', group: 'espalda', sec: ['biceps'],
    pattern: 'chinup', eq: ['dominadas'], lvl: 2, type: 'reps', met: 8, load: 0,
    def: { sets: 4, reps: 7, rest: 110 },
    steps: ['Palmas hacia ti, manos a la anchura de los hombros.',
      'Pecho arriba, tira llevando los codos hacia abajo y atrás.',
      'Baja hasta brazos casi rectos sin soltar la tensión.'],
    tips: ['Más bíceps que la dominada prona: suele ser la primera que sale.'],
    err: 'Balancearse. Cruza los pies y aprieta el abdomen.'
  },
  {
    id: 'dominadas-lastre', name: 'Dominadas con lastre', group: 'espalda', sec: ['biceps', 'antebrazos'],
    pattern: 'pullup', eq: ['dominadas', 'mancuernas'], lvl: 3, type: 'reps', met: 9, load: 2,
    def: { sets: 5, reps: 5, rest: 150 },
    steps: ['Sujeta una mancuerna entre los pies o usa mochila cargada.',
      'Ejecuta la dominada con recorrido completo.',
      'Baja lento; no dejes que el peso te tire de golpe.'],
    tips: ['Solo si ya haces 10 dominadas limpias.'],
    err: 'Recortar el recorrido para poder con el peso.'
  },
  {
    id: 'remo-invertido', name: 'Remo invertido (bajo una mesa)', group: 'espalda', sec: ['biceps', 'abdomen'],
    pattern: 'invertedRow', eq: ['ninguno', 'banco'], lvl: 1, type: 'reps', met: 5, load: 0,
    def: { sets: 4, reps: 10, rest: 60 },
    steps: ['Túmbate bajo una mesa firme o barra baja y agárrala.',
      'Cuerpo recto apoyado en los talones.',
      'Tira del pecho hacia la barra y baja controlado.'],
    tips: ['Cuanto más horizontal el cuerpo, más difícil.'],
    err: 'Sacar la cadera arriba para llegar. El cuerpo es una tabla.',
    prog: 'dominadas'
  },
  {
    id: 'remo-mancuerna', name: 'Remo a una mano', group: 'espalda', sec: ['biceps', 'lumbar'],
    pattern: 'rowBent', eq: ['mancuernas', 'banco'], lvl: 1, type: 'reps', met: 5, load: 2, unil: true,
    def: { sets: 3, reps: 10, rest: 70 },
    steps: ['Apoya una mano y una rodilla en el banco, espalda plana.',
      'Deja el brazo colgando con la mancuerna.',
      'Tira el codo hacia la cadera y aprieta el dorsal arriba.'],
    tips: ['Imagina que guardas la mancuerna en el bolsillo del pantalón.'],
    err: 'Girar el torso para subir más peso.'
  },
  {
    id: 'remo-mancuernas', name: 'Remo con dos mancuernas', group: 'espalda', sec: ['lumbar', 'biceps'],
    pattern: 'rowBent', eq: ['mancuernas'], lvl: 2, type: 'reps', met: 5.5, load: 2,
    def: { sets: 4, reps: 10, rest: 80 },
    steps: ['Inclina el torso a unos 45°, rodillas algo flexionadas.',
      'Brazos colgando, espalda recta y mirada al suelo.',
      'Rema llevando los codos atrás y baja con control.'],
    tips: ['La cadera va atrás, no la espalda hacia abajo.'],
    err: 'Redondear la espalda baja: riesgo de lesión.'
  },
  {
    id: 'remo-barra', name: 'Remo con barra', group: 'espalda', sec: ['lumbar', 'trapecio', 'biceps'],
    pattern: 'rowBent', eq: ['barra'], lvl: 3, type: 'reps', met: 6, load: 2,
    def: { sets: 4, reps: 8, rest: 110 },
    steps: ['Barra en el suelo, agarre prono a la anchura de los hombros.',
      'Bisagra de cadera hasta el torso a 45°, espalda neutra.',
      'Tira la barra al ombligo y bájala controlando.'],
    tips: ['Aprieta el abdomen como si fueras a recibir un golpe.'],
    err: 'Usar impulso de cadera en cada repetición.'
  },
  {
    id: 'remo-renegado', name: 'Remo renegado', group: 'espalda', sec: ['abdomen', 'hombros'],
    pattern: 'renegadeRow', eq: ['mancuernas'], lvl: 3, type: 'reps', met: 7, load: 2, unil: true,
    def: { sets: 3, reps: 8, rest: 80 },
    steps: ['Plancha alta con las manos sobre dos mancuernas, pies separados.',
      'Rema una mancuerna hacia la cadera sin girar el torso.',
      'Apóyala y cambia de lado.'],
    tips: ['Pies más anchos = más estabilidad.'],
    err: 'Balancear la cadera en cada remo.'
  },
  {
    id: 'jalon-banda', name: 'Jalón con banda elástica', group: 'espalda', sec: ['biceps'],
    pattern: 'latPulldown', eq: ['banda'], lvl: 1, type: 'reps', met: 4.5, load: 1,
    def: { sets: 3, reps: 14, rest: 55 },
    steps: ['Ancla la banda arriba (puerta, barra) y agárrala con las dos manos.',
      'De rodillas o sentado, pecho arriba.',
      'Tira hacia el pecho bajando los codos y vuelve lento.'],
    tips: ['Alternativa perfecta si aún no puedes con dominadas.'],
    err: 'Tirar solo con los brazos. Piensa en "codos al bolsillo".'
  },
  {
    id: 'face-pull-banda', name: 'Face pull con banda', group: 'espalda', sec: ['hombros', 'trapecio'],
    pattern: 'facePull', eq: ['banda'], lvl: 1, type: 'reps', met: 4, load: 1,
    def: { sets: 3, reps: 15, rest: 45 },
    steps: ['Ancla la banda a la altura de la cara y agárrala con ambas manos.',
      'Tira hacia la frente abriendo los codos hacia fuera.',
      'Aprieta 1 segundo y vuelve controlando.'],
    tips: ['El mejor ejercicio para compensar horas de móvil y ordenador.'],
    err: 'Encoger los hombros. Hombros abajo, codos altos.'
  },

  /* ================= HOMBROS ================= */
  {
    id: 'press-militar-mancuernas', name: 'Press militar con mancuernas', group: 'hombros', sec: ['triceps', 'abdomen'],
    pattern: 'press', eq: ['mancuernas'], lvl: 2, type: 'reps', met: 5, load: 2,
    def: { sets: 4, reps: 10, rest: 80 },
    steps: ['De pie, mancuernas a la altura de los hombros, palmas al frente.',
      'Aprieta glúteos y abdomen para no arquear la espalda.',
      'Empuja arriba hasta casi estirar y baja controlado.'],
    tips: ['Si te duele el hombro, gira las palmas hacia dentro.'],
    err: 'Arquear la espalda baja para empujar más.'
  },
  {
    id: 'press-arnold', name: 'Press Arnold', group: 'hombros', sec: ['triceps'],
    pattern: 'arnold', eq: ['mancuernas'], lvl: 2, type: 'reps', met: 5, load: 2,
    def: { sets: 3, reps: 10, rest: 75 },
    steps: ['Empieza con las palmas hacia ti a la altura del pecho.',
      'Sube girando las manos hasta acabar con palmas al frente.',
      'Vuelve haciendo el giro al revés.'],
    tips: ['Cubre las tres partes del deltoides en un solo gesto.'],
    err: 'Ir demasiado rápido y perder el giro.'
  },
  {
    id: 'press-barra-pie', name: 'Press militar con barra', group: 'hombros', sec: ['triceps', 'abdomen', 'trapecio'],
    pattern: 'militaryPress', eq: ['barra'], lvl: 3, type: 'reps', met: 6, load: 2,
    def: { sets: 4, reps: 6, rest: 120 },
    steps: ['Barra en la clavícula, manos algo más anchas que los hombros.',
      'Aprieta todo el cuerpo, mete un poco la cadera.',
      'Empuja la barra en línea recta y mete la cabeza al final.'],
    tips: ['La barra acaba sobre la mitad del pie, no delante de la cara.'],
    err: 'Empujar con la espalda arqueada como un banco inclinado.'
  },
  {
    id: 'elev-laterales', name: 'Elevaciones laterales', group: 'hombros', sec: [],
    pattern: 'lateralRaise', eq: ['mancuernas', 'banda'], lvl: 1, type: 'reps', met: 4, load: 2,
    def: { sets: 4, reps: 14, rest: 50 },
    steps: ['De pie, mancuernas a los lados, codos con una pizca de flexión.',
      'Sube los brazos a los lados hasta la altura del hombro.',
      'Baja lento en 3 segundos.'],
    tips: ['Peso ligero y muchas repeticiones: aquí no hace falta ir a tope.'],
    err: 'Subir con impulso de cadera y hombros encogidos.'
  },
  {
    id: 'elev-frontales', name: 'Elevaciones frontales', group: 'hombros', sec: ['pecho'],
    pattern: 'frontRaise', eq: ['mancuernas', 'banda'], lvl: 1, type: 'reps', met: 4, load: 2,
    def: { sets: 3, reps: 12, rest: 50 },
    steps: ['Mancuernas delante de los muslos, palmas hacia el cuerpo.',
      'Sube un brazo (o los dos) al frente hasta la altura del hombro.',
      'Baja controlando sin dejar caer.'],
    tips: ['Alterna brazos para mantener mejor la postura.'],
    err: 'Balancear el torso hacia atrás.'
  },
  {
    id: 'elev-posteriores', name: 'Elevaciones posteriores', group: 'hombros', sec: ['espalda', 'trapecio'],
    pattern: 'facePull', eq: ['mancuernas', 'banda'], lvl: 1, type: 'reps', met: 4, load: 2,
    def: { sets: 3, reps: 14, rest: 50 },
    steps: ['Torso inclinado hacia delante, brazos colgando.',
      'Abre los brazos a los lados como alas, pulgares hacia abajo.',
      'Aprieta arriba y baja lento.'],
    tips: ['Deltoides posterior: el más olvidado y el que arregla la postura.'],
    err: 'Convertirlo en remo llevando los codos atrás.'
  },
  {
    id: 'pike-pushup', name: 'Pike push-up', group: 'hombros', sec: ['triceps', 'trapecio'],
    pattern: 'pikePushup', eq: ['ninguno'], lvl: 2, type: 'reps', met: 6, load: 0,
    def: { sets: 3, reps: 8, rest: 80 },
    steps: ['En V invertida: manos y pies en el suelo, cadera bien alta.',
      'Baja la coronilla hacia el suelo entre las manos.',
      'Empuja hasta estirar los brazos.'],
    tips: ['Pon los pies en un banco para hacerlo más vertical y difícil.'],
    err: 'Bajar el pecho en vez de la cabeza (se convierte en flexión).',
    prog: 'handstand-pared'
  },
  {
    id: 'shoulder-taps', name: 'Toques de hombro en plancha', group: 'hombros', sec: ['abdomen'],
    pattern: 'plank', eq: ['ninguno'], lvl: 1, type: 'time', met: 4.5, load: 0,
    def: { sets: 3, sec: 40, rest: 45 },
    steps: ['Plancha alta con brazos estirados y pies separados.',
      'Toca el hombro contrario con una mano sin mover la cadera.',
      'Alterna a ritmo constante.'],
    tips: ['Cuanto menos te muevas, mejor lo estás haciendo.'],
    err: 'Girar la cadera en cada toque.'
  },
  {
    id: 'handstand-pared', name: 'Vertical contra la pared', group: 'hombros', sec: ['abdomen', 'trapecio'],
    pattern: 'handstand', eq: ['pared'], lvl: 3, type: 'time', met: 7, load: 0,
    def: { sets: 4, sec: 25, rest: 90 },
    steps: ['Manos a un palmo de la pared, sube los pies caminando por ella.',
      'Aprieta abdomen y glúteos, mirada entre las manos.',
      'Aguanta respirando y baja con control.'],
    tips: ['Empieza de cara a la pared en posición de V invertida.'],
    err: 'Aguantar la respiración y arquear la espalda.'
  },

  /* ================= TRAPECIO Y CUELLO ================= */
  {
    id: 'encogimientos-mancuernas', name: 'Encogimientos con mancuernas', group: 'trapecio', sec: ['hombros'],
    pattern: 'shrug', eq: ['mancuernas'], lvl: 1, type: 'reps', met: 4, load: 2,
    def: { sets: 4, reps: 15, rest: 50 },
    steps: ['De pie con una mancuerna en cada mano, brazos rectos.',
      'Sube los hombros hacia las orejas sin doblar los codos.',
      'Aprieta arriba 1 segundo y baja lento.'],
    tips: ['Nada de rotar los hombros: solo arriba y abajo.'],
    err: 'Ayudarte con los brazos como si fuera un remo.'
  },
  {
    id: 'encogimientos-barra', name: 'Encogimientos con barra', group: 'trapecio', sec: ['antebrazos'],
    pattern: 'shrug', eq: ['barra'], lvl: 2, type: 'reps', met: 4.5, load: 2,
    def: { sets: 4, reps: 12, rest: 60 },
    steps: ['Barra delante de los muslos, agarre prono.',
      'Eleva los hombros lo máximo posible.',
      'Baja controlando el peso.'],
    tips: ['Si el agarre falla antes que el trapecio, usa correas o menos peso.'],
    err: 'Inclinar el cuello hacia delante.'
  },
  {
    id: 'remo-menton', name: 'Remo al mentón', group: 'trapecio', sec: ['hombros'],
    pattern: 'curl', eq: ['mancuernas', 'barra'], lvl: 2, type: 'reps', met: 4.5, load: 2,
    def: { sets: 3, reps: 12, rest: 60 },
    steps: ['Peso delante del cuerpo, agarre a la anchura de los hombros.',
      'Sube los codos hacia arriba y afuera hasta el pecho.',
      'Baja controlando.'],
    tips: ['No pases de la altura del pecho para cuidar el hombro.'],
    err: 'Subir hasta el mentón con agarre muy estrecho.'
  },
  {
    id: 'y-raise-suelo', name: 'Elevaciones en Y en el suelo', group: 'trapecio', sec: ['hombros', 'espalda'],
    pattern: 'superman', eq: ['colchoneta'], lvl: 1, type: 'reps', met: 3.5, load: 0,
    def: { sets: 3, reps: 12, rest: 45 },
    steps: ['Tumbado boca abajo, brazos formando una Y con pulgares arriba.',
      'Despega los brazos y el pecho unos centímetros.',
      'Aprieta 2 segundos y baja.'],
    tips: ['Trapecio inferior: el músculo clave contra los hombros caídos.'],
    err: 'Encoger los hombros hacia las orejas.'
  },
  {
    id: 'cuello-isometrico', name: 'Isométrico de cuello', group: 'trapecio', sec: [],
    pattern: 'neckStretch', eq: ['ninguno'], lvl: 1, type: 'time', met: 2.5, load: 0,
    def: { sets: 3, sec: 20, rest: 30 },
    steps: ['Pon la palma en la frente y empuja suave con la cabeza sin moverla.',
      'Aguanta la tensión respirando normal.',
      'Repite en los lados y en la nuca.'],
    tips: ['Fuerza suave: el cuello no necesita cargas altas.'],
    err: 'Empujar a tope y de golpe.'
  },
  {
    id: 'cuello-estiramiento', name: 'Estiramiento lateral de cuello', group: 'trapecio', sec: ['movilidad'],
    pattern: 'neckStretch', eq: ['ninguno'], lvl: 1, type: 'time', met: 2, load: 0,
    def: { sets: 2, sec: 30, rest: 15 },
    steps: ['Siéntate o quédate de pie con la espalda recta.',
      'Lleva la oreja al hombro ayudando suave con la mano.',
      'Respira profundo y cambia de lado.'],
    tips: ['Ideal al terminar cualquier entreno de tren superior.'],
    err: 'Tirar fuerte con la mano.'
  },

  /* ================= BÍCEPS ================= */
  {
    id: 'curl-mancuernas', name: 'Curl de bíceps con mancuernas', group: 'biceps', sec: ['antebrazos'],
    pattern: 'curl', eq: ['mancuernas'], lvl: 1, type: 'reps', met: 4, load: 2,
    def: { sets: 4, reps: 12, rest: 60 },
    steps: ['De pie, brazos estirados y palmas al frente.',
      'Flexiona el codo llevando la mancuerna al hombro sin mover el codo.',
      'Baja en 3 segundos hasta estirar del todo.'],
    tips: ['Estirar por completo abajo es donde más crece el bíceps.'],
    err: 'Balancear el cuerpo para subir el peso.'
  },
  {
    id: 'curl-martillo', name: 'Curl martillo', group: 'biceps', sec: ['antebrazos'],
    pattern: 'hammer', eq: ['mancuernas'], lvl: 1, type: 'reps', met: 4, load: 2,
    def: { sets: 3, reps: 12, rest: 60 },
    steps: ['Palmas enfrentadas como si sujetaras un martillo.',
      'Sube manteniendo esa posición neutra.',
      'Baja controlando.'],
    tips: ['Trabaja el braquial: hace que el brazo se vea más grueso.'],
    err: 'Girar la muñeca a mitad de la subida.'
  },
  {
    id: 'curl-concentrado', name: 'Curl concentrado', group: 'biceps', sec: [],
    pattern: 'concentration', eq: ['mancuernas', 'banco'], lvl: 2, type: 'reps', met: 4, load: 2, unil: true,
    def: { sets: 3, reps: 10, rest: 55 },
    steps: ['Sentado, apoya el codo en la cara interna del muslo.',
      'Sube la mancuerna girando un poco la palma hacia fuera.',
      'Baja del todo con control.'],
    tips: ['Aísla el bíceps: cero trampas posibles.'],
    err: 'Despegar el codo del muslo.'
  },
  {
    id: 'curl-barra', name: 'Curl con barra', group: 'biceps', sec: ['antebrazos'],
    pattern: 'curl', eq: ['barra'], lvl: 2, type: 'reps', met: 4.5, load: 2,
    def: { sets: 4, reps: 10, rest: 70 },
    steps: ['Barra con agarre supino a la anchura de los hombros.',
      'Sube sin mover los codos de los costados.',
      'Baja lento hasta estirar.'],
    tips: ['Codos pegados al cuerpo durante todo el recorrido.'],
    err: 'Usar impulso de espalda: se convierte en un remo.'
  },
  {
    id: 'curl-banda', name: 'Curl con banda elástica', group: 'biceps', sec: [],
    pattern: 'curlDown', eq: ['banda'], lvl: 1, type: 'reps', met: 3.5, load: 1,
    def: { sets: 3, reps: 16, rest: 45 },
    steps: ['Pisa la banda y sujeta los extremos con las palmas arriba.',
      'Sube hasta el hombro contra la resistencia.',
      'Baja lento notando cómo tira la banda.'],
    tips: ['La banda aprieta más al final: aguanta 1 segundo arriba.'],
    err: 'Dejar que la banda te devuelva el brazo de golpe.'
  },
  {
    id: 'curl-isometrico', name: 'Curl isométrico con toalla', group: 'biceps', sec: ['antebrazos'],
    pattern: 'curl', eq: ['ninguno'], lvl: 1, type: 'time', met: 3.5, load: 0,
    def: { sets: 3, sec: 25, rest: 40 },
    steps: ['Sujeta una toalla con una mano y pisa el otro extremo.',
      'Haz fuerza de curl contra la resistencia sin que suba nada.',
      'Aguanta apretando el bíceps.'],
    tips: ['Cero equipo y funciona de verdad si aprietas fuerte.'],
    err: 'Aguantar la respiración todo el tiempo.'
  },

  /* ================= TRÍCEPS ================= */
  {
    id: 'fondos-silla', name: 'Fondos en silla', group: 'triceps', sec: ['pecho', 'hombros'],
    pattern: 'dipChair', eq: ['banco'], lvl: 1, type: 'reps', met: 5, load: 0,
    def: { sets: 4, reps: 12, rest: 60 },
    steps: ['Manos en el borde de una silla estable, dedos hacia delante.',
      'Piernas estiradas o flexionadas según tu nivel.',
      'Baja doblando los codos hacia atrás y empuja arriba.'],
    tips: ['Pega la espalda a la silla para no cargar el hombro.'],
    err: 'Bajar demasiado o abrir los codos.',
    prog: 'fondos-paralelas'
  },
  {
    id: 'fondos-paralelas', name: 'Fondos en paralelas', group: 'triceps', sec: ['pecho', 'hombros'],
    pattern: 'dip', eq: ['dominadas'], lvl: 3, type: 'reps', met: 8, load: 0,
    def: { sets: 4, reps: 8, rest: 110 },
    steps: ['Sujétate en las paralelas con los brazos estirados.',
      'Baja hasta unos 90° de codo, torso ligeramente adelante.',
      'Empuja hasta arriba sin encoger los hombros.'],
    tips: ['Más vertical = más tríceps; más inclinado = más pecho.'],
    err: 'Bajar sin control hasta el fondo.'
  },
  {
    id: 'flex-diamante', name: 'Flexiones diamante', group: 'triceps', sec: ['pecho'],
    pattern: 'diamond', eq: ['ninguno'], lvl: 2, type: 'reps', met: 6, load: 0,
    def: { sets: 3, reps: 10, rest: 70 },
    steps: ['Manos juntas bajo el pecho formando un rombo con los dedos.',
      'Baja el pecho hacia las manos con los codos pegados.',
      'Empuja arriba apretando el tríceps.'],
    tips: ['La flexión con más activación de tríceps sin material.'],
    err: 'Abrir los codos: pierde todo el sentido.'
  },
  {
    id: 'flex-cerradas', name: 'Flexiones con manos estrechas', group: 'triceps', sec: ['pecho'],
    pattern: 'pushupClose', eq: ['ninguno'], lvl: 1, type: 'reps', met: 5.5, load: 0,
    def: { sets: 3, reps: 12, rest: 60 },
    steps: ['Manos justo bajo los hombros, algo más juntas de lo normal.',
      'Codos rozando los costados al bajar.',
      'Empuja manteniendo el cuerpo firme.'],
    tips: ['Paso intermedio hacia las diamante.'],
    err: 'Dejar caer la cadera.'
  },
  {
    id: 'ext-triceps-oh', name: 'Extensión de tríceps sobre la cabeza', group: 'triceps', sec: [],
    pattern: 'tricepsOh', eq: ['mancuernas'], lvl: 1, type: 'reps', met: 4, load: 2,
    def: { sets: 3, reps: 12, rest: 60 },
    steps: ['Sujeta una mancuerna con las dos manos sobre la cabeza.',
      'Baja por detrás de la cabeza doblando solo los codos.',
      'Estira arriba apretando el tríceps.'],
    tips: ['Codos mirando al frente, no hacia los lados.'],
    err: 'Mover los hombros en cada repetición.'
  },
  {
    id: 'patada-triceps', name: 'Patada de tríceps', group: 'triceps', sec: [],
    pattern: 'kickback', eq: ['mancuernas', 'banda'], lvl: 1, type: 'reps', met: 4, load: 2, unil: true,
    def: { sets: 3, reps: 14, rest: 50 },
    steps: ['Torso inclinado, codo pegado al costado y flexionado.',
      'Estira el brazo hacia atrás hasta bloquear.',
      'Aprieta 1 segundo y vuelve.'],
    tips: ['Peso ligero: lo que importa es el bloqueo final.'],
    err: 'Mover el hombro en vez del codo.'
  },
  {
    id: 'rompecraneos', name: 'Rompecráneos', group: 'triceps', sec: [],
    pattern: 'skullcrusher', eq: ['mancuernas', 'banco'], lvl: 2, type: 'reps', met: 4.5, load: 2,
    def: { sets: 4, reps: 10, rest: 70 },
    steps: ['Tumbado, brazos verticales con mancuernas o barra.',
      'Baja hacia la frente doblando solo los codos.',
      'Estira sin mover los brazos de sitio.'],
    tips: ['Lleva el peso un poco por detrás de la cabeza: más tensión.'],
    err: 'Convertirlo en press moviendo los hombros.'
  },
  {
    id: 'ext-triceps-banda', name: 'Extensión de tríceps con banda', group: 'triceps', sec: [],
    pattern: 'tricepsOh', eq: ['banda'], lvl: 1, type: 'reps', met: 3.5, load: 1,
    def: { sets: 3, reps: 16, rest: 45 },
    steps: ['Ancla la banda arriba o pisa un extremo.',
      'Codos fijos, estira los brazos contra la resistencia.',
      'Vuelve controlando.'],
    tips: ['Aprieta 1 segundo en la posición estirada.'],
    err: 'Dejar que los codos se abran hacia fuera.'
  },

  /* ================= ANTEBRAZOS Y AGARRE ================= */
  {
    id: 'curl-muneca', name: 'Curl de muñeca', group: 'antebrazos', sec: [],
    pattern: 'wristCurl', eq: ['mancuernas'], lvl: 1, type: 'reps', met: 3, load: 2,
    def: { sets: 3, reps: 15, rest: 45 },
    steps: ['Sentado, apoya los antebrazos en los muslos con las palmas arriba.',
      'Deja caer las muñecas y súbelas cerrando el puño.',
      'Baja lento hasta el estiramiento.'],
    tips: ['Recorrido corto y muchas repeticiones.'],
    err: 'Levantar los antebrazos del muslo.'
  },
  {
    id: 'curl-muneca-inv', name: 'Curl de muñeca inverso', group: 'antebrazos', sec: [],
    pattern: 'wristCurl', eq: ['mancuernas'], lvl: 1, type: 'reps', met: 3, load: 2,
    def: { sets: 3, reps: 15, rest: 45 },
    steps: ['Igual que el curl de muñeca pero con las palmas hacia abajo.',
      'Sube el dorso de la mano lo máximo posible.',
      'Baja controlando.'],
    tips: ['Previene molestias de codo si escribes mucho a teclado.'],
    err: 'Usar demasiado peso: la muñeca es delicada.'
  },
  {
    id: 'dead-hang', name: 'Colgarse de la barra', group: 'antebrazos', sec: ['espalda', 'hombros'],
    pattern: 'deadHang', eq: ['dominadas'], lvl: 1, type: 'time', met: 4, load: 0,
    def: { sets: 3, sec: 35, rest: 60 },
    steps: ['Agarra la barra con las dos manos y cuélgate relajado.',
      'Hombros activos (no del todo sueltos) y abdomen firme.',
      'Aguanta el máximo tiempo con buena forma.'],
    tips: ['Descomprime la espalda y prepara el agarre para dominadas.'],
    err: 'Colgarse totalmente suelto de los hombros durante mucho tiempo.'
  },
  {
    id: 'paseo-granjero', name: 'Paseo del granjero', group: 'antebrazos', sec: ['trapecio', 'abdomen'],
    pattern: 'farmer', eq: ['mancuernas', 'kettlebell'], lvl: 1, type: 'time', met: 5, load: 2,
    def: { sets: 4, sec: 40, rest: 60 },
    steps: ['Coge un peso pesado en cada mano.',
      'Camina con la espalda recta y los hombros atrás.',
      'Pasos cortos y firmes; no dejes que el peso te doble.'],
    tips: ['Trabaja agarre, core y postura a la vez.'],
    err: 'Inclinarse hacia un lado.'
  },
  {
    id: 'rotacion-muneca', name: 'Rotación de muñeca con peso', group: 'antebrazos', sec: [],
    pattern: 'wristCurl', eq: ['mancuernas'], lvl: 1, type: 'reps', met: 3, load: 2,
    def: { sets: 2, reps: 14, rest: 40 },
    steps: ['Sujeta una mancuerna por un extremo con el codo a 90°.',
      'Gira la palma de arriba a abajo despacio.',
      'Repite manteniendo el codo quieto.'],
    tips: ['Muy útil para deportes de raqueta y escalada.'],
    err: 'Girar desde el hombro.'
  }
]);
