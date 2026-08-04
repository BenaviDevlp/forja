/* ============================================================
   FORJA · views/onboarding.js
   Análisis inicial en el dispositivo del usuario: nombre, avatar,
   sexo, edad, altura, peso, cintura, actividad, objetivo,
   experiencia, días y material disponible. Al final calcula metas.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, el = U.el, P = App.Profile;

  var AVATARS = ['🔥', '💪', '🦍', '🐺', '🦅', '🐉', '🦁', '🐅', '🦈', '⚡', '🚀', '👑', '🥷', '🤖', '🐻', '🦾', '🎯', '🌟'];
  var STEPS = 8;

  var state = null, host = null, onDone = null;

  function start(container, opts) {
    opts = opts || {};
    host = container;
    onDone = opts.onDone || function () { };
    var p = opts.profile || null;
    state = {
      step: 0,
      editing: !!p,
      profileId: p ? p.id : null,
      name: p ? p.name : '',
      avatar: p ? p.avatar : U.pick(AVATARS),
      bio: p ? U.clone(p.bio) : {
        sex: 'm', age: 20, heightCm: 170, weightKg: 70, waistCm: null,
        activity: 'light', goal: 'muscle', experience: 'beginner',
        daysPerWeek: 4, equipment: ['ninguno'], limits: []
      }
    };
    container.hidden = false;
    render();
  }

  function render() {
    U.clear(host);
    var steps = el('div', { class: 'ob-steps' });
    for (var i = 0; i < STEPS; i++) steps.appendChild(el('i', { class: i <= state.step ? 'on' : '' }));
    host.appendChild(el('div', { class: 'ob-head' }, [
      el('div', { class: 'ob-kicker' }, [
        (state.editing ? 'Editar análisis' : 'Análisis inicial') + ' · paso ' + (state.step + 1) + ' de ' + STEPS
      ]),
      steps
    ]));
    var body = el('div', { class: 'ob-body' });
    host.appendChild(body);
    [stepWelcome, stepSex, stepBody, stepActivity, stepGoal, stepExperience, stepEquipment, stepResult][state.step](body);
    if (host.scrollIntoView) host.scrollIntoView({ block: 'start' });
    window.scrollTo(0, 0);
  }

  function foot(body, opts) {
    opts = opts || {};
    var f = el('div', { class: 'ob-foot' });
    if (state.step > 0) f.appendChild(el('button', { class: 'btn btn-ghost', onclick: back }, ['Atrás']));
    f.appendChild(el('button', {
      class: 'btn btn-primary',
      onclick: function () {
        if (opts.validate && opts.validate() === false) return;
        if (opts.action) { opts.action(); return; }
        next();
      }
    }, [opts.label || 'Continuar']));
    body.appendChild(f);
  }
  function next() { state.step = Math.min(STEPS - 1, state.step + 1); App.Sfx.click(); render(); }
  function back() { state.step = Math.max(0, state.step - 1); App.Sfx.click(); render(); }

  function title(t, sub) {
    return el('div', {}, [el('h1', {}, [t]), sub ? el('p', { class: 'muted' }, [sub]) : null]);
  }

  /** Rejilla de opciones única */
  function choices(list, current, onPick, cols) {
    return el('div', { class: 'choice-grid', style: cols ? { gridTemplateColumns: 'repeat(' + cols + ',1fr)' } : null },
      list.map(function (o) {
        return el('button', {
          class: 'choice' + (current === o.key ? ' is-sel' : ''),
          onclick: function () { App.Sfx.click(); onPick(o.key); }
        }, [
          el('span', { class: 'ico' }, [o.e || '•']),
          el('span', { class: 'grow' }, [
            el('b', {}, [o.name]),
            o.d ? el('span', { class: 'd' }, [o.d]) : null
          ])
        ]);
      }));
  }

  /** Rejilla de opciones múltiple */
  function multi(list, selected, onToggle) {
    return el('div', { class: 'choice-grid' }, list.map(function (o) {
      var on = selected.indexOf(o.key) >= 0;
      return el('button', {
        class: 'choice' + (on ? ' is-sel' : ''),
        onclick: function () { App.Sfx.click(); onToggle(o.key); }
      }, [
        el('span', { class: 'ico' }, [o.e || '•']),
        el('span', { class: 'grow' }, [
          el('b', {}, [o.name]),
          o.d ? el('span', { class: 'd' }, [o.d]) : null
        ]),
        el('span', {}, [on ? '✔' : ''])
      ]);
    }));
  }

  /* ---------- 1) Bienvenida, nombre y avatar ---------- */
  function stepWelcome(body) {
    body.appendChild(title(
      state.editing ? 'Tus datos' : '¡Bienvenido a FORJA!',
      'Todo se guarda solo en este dispositivo. Nada se envía a internet.'
    ));
    body.appendChild(el('div', { class: 'field' }, [
      el('label', {}, ['¿Cómo te llamamos?']),
      el('input', {
        class: 'input', type: 'text', maxlength: '18', placeholder: 'Nombre o apodo',
        value: state.name, oninput: function (e) { state.name = e.target.value; }
      }),
      el('div', { class: 'hint' }, ['Así te verán tus amigos en el ranking.'])
    ]));
    body.appendChild(el('div', { class: 'field' }, [
      el('label', {}, ['Elige tu avatar']),
      el('div', { class: 'row wrap gap-2' }, AVATARS.map(function (a) {
        return el('button', {
          class: 'choice' + (state.avatar === a ? ' is-sel' : ''),
          style: { flex: '0 0 auto', padding: '10px 14px' },
          onclick: function () { state.avatar = a; App.Sfx.click(); render(); }
        }, [el('span', { class: 'ico' }, [a])]);
      }))
    ]));
    foot(body, {
      label: 'Empezar análisis',
      validate: function () {
        if (!state.name.trim()) { App.UI.toast('Escribe un nombre para continuar', 'bad'); return false; }
        return true;
      }
    });
  }

  /* ---------- 2) Sexo y edad ---------- */
  function stepSex(body) {
    body.appendChild(title('Datos básicos', 'Sirven para calcular tu gasto calórico con precisión.'));
    body.appendChild(el('div', { class: 'field' }, [
      el('label', {}, ['Sexo biológico']),
      choices(P.SEXES, state.bio.sex, function (k) { state.bio.sex = k; render(); })
    ]));
    body.appendChild(el('div', { class: 'field' }, [
      el('label', {}, ['Edad: ' + state.bio.age + ' años']),
      el('input', {
        class: 'input', type: 'range', min: '12', max: '90', value: state.bio.age,
        oninput: function (e) { state.bio.age = +e.target.value; U.$('label', e.target.parentNode).textContent = 'Edad: ' + state.bio.age + ' años'; }
      }),
      el('div', { class: 'hint' }, ['La edad afecta al metabolismo basal.'])
    ]));
    foot(body);
  }

  /* ---------- 3) Altura, peso y cintura ---------- */
  function stepBody(body) {
    body.appendChild(title('Medidas', 'Con esto calculamos tu IMC, tu gasto y tu meta de peso.'));

    var live = el('div', { class: 'card flat' });
    function updateLive() {
      U.clear(live);
      var m = P.analyze(state.bio);
      live.appendChild(el('div', { class: 'row-between' }, [
        el('div', {}, [
          el('div', { class: 'stat-l' }, ['IMC estimado']),
          el('div', { class: 'stat-v' }, [String(m.bmi).replace('.', ',')])
        ]),
        App.UI.pill(m.bmiLabel, m.bmiTone)
      ]));
      var pos = U.clamp((m.bmi - 15) / (40 - 15), 0, 1) * 100;
      live.appendChild(el('div', { class: 'gauge' }, [el('i', { style: { left: pos + '%' } })]));
      live.appendChild(el('div', { class: 'hint mt-2' }, [
        'Rango saludable para tu altura: ' + m.idealMin + ' – ' + m.idealMax + ' kg'
      ]));
    }

    body.appendChild(el('div', { class: 'row gap-4 wrap' }, [
      el('div', { class: 'field grow' }, [
        el('label', {}, ['Altura (cm)']),
        el('input', {
          class: 'input big', type: 'number', inputmode: 'numeric', min: '100', max: '230', value: state.bio.heightCm,
          oninput: function (e) { state.bio.heightCm = U.clamp(+e.target.value || 0, 80, 250); updateLive(); }
        })
      ]),
      el('div', { class: 'field grow' }, [
        el('label', {}, ['Peso (kg)']),
        el('input', {
          class: 'input big', type: 'number', inputmode: 'decimal', step: '0.1', min: '25', max: '300', value: state.bio.weightKg,
          oninput: function (e) { state.bio.weightKg = U.clamp(+e.target.value || 0, 20, 350); updateLive(); }
        })
      ])
    ]));
    body.appendChild(el('div', { class: 'field' }, [
      el('label', {}, ['Cintura en cm (opcional)']),
      el('input', {
        class: 'input', type: 'number', inputmode: 'numeric', min: '40', max: '200',
        placeholder: 'Mídete a la altura del ombligo', value: state.bio.waistCm || '',
        oninput: function (e) { state.bio.waistCm = e.target.value ? U.clamp(+e.target.value, 30, 250) : null; updateLive(); }
      }),
      el('div', { class: 'hint' }, ['El índice cintura-altura predice la salud mejor que el IMC.'])
    ]));
    body.appendChild(live);
    updateLive();
    foot(body, {
      validate: function () {
        if (state.bio.heightCm < 100 || state.bio.weightKg < 25) {
          App.UI.toast('Revisa la altura y el peso', 'bad'); return false;
        }
        return true;
      }
    });
  }

  /* ---------- 4) Nivel de actividad ---------- */
  function stepActivity(body) {
    body.appendChild(title('¿Cuánto te mueves ahora?', 'Sé sincero: es lo que hace que el cálculo sirva.'));
    body.appendChild(choices(P.ACTIVITY, state.bio.activity, function (k) { state.bio.activity = k; render(); }, 1));
    var m = P.analyze(state.bio);
    body.appendChild(el('div', { class: 'note info' }, [
      el('div', { class: 'i' }, ['🔥']),
      el('div', {}, ['Con ese nivel gastarías unas ', el('b', {}, [U.nf(m.tdee) + ' kcal']), ' al día.'])
    ]));
    foot(body);
  }

  /* ---------- 5) Objetivo ---------- */
  function stepGoal(body) {
    body.appendChild(title('¿Qué quieres conseguir?', 'Ajustaremos rutinas, repeticiones, descansos y calorías.'));
    body.appendChild(choices(P.GOALS, state.bio.goal, function (k) { state.bio.goal = k; render(); }, 1));
    var m = P.analyze(state.bio);
    body.appendChild(el('div', { class: 'note' }, [
      el('div', { class: 'i' }, ['🎯']),
      el('div', {}, [
        'Objetivo de calorías: ', el('b', {}, [U.nf(m.calorieTarget) + ' kcal']),
        ' · Proteína: ', el('b', {}, [m.proteinG + ' g']),
        ' · Series de ', el('b', {}, [m.repRange]), ' repeticiones.'
      ])
    ]));
    foot(body);
  }

  /* ---------- 6) Experiencia y días ---------- */
  function stepExperience(body) {
    body.appendChild(title('Tu experiencia', 'Para no darte ejercicios imposibles ni demasiado fáciles.'));
    body.appendChild(choices(P.EXPERIENCE, state.bio.experience, function (k) { state.bio.experience = k; render(); }, 1));
    body.appendChild(el('div', { class: 'field' }, [
      el('label', {}, ['Días que puedes entrenar por semana']),
      el('div', { class: 'seg' }, [1, 2, 3, 4, 5, 6, 7].map(function (n) {
        return el('button', {
          class: state.bio.daysPerWeek === n ? 'is-active' : '',
          onclick: function () { state.bio.daysPerWeek = n; App.Sfx.click(); render(); }
        }, [String(n)]);
      })),
      el('div', { class: 'hint' }, ['Mejor pocos días y cumplirlos que muchos y fallar.'])
    ]));
    foot(body);
  }

  /* ---------- 7) Material y limitaciones ---------- */
  function stepEquipment(body) {
    body.appendChild(title('¿Qué material tienes?', 'Solo te propondremos ejercicios que puedas hacer de verdad.'));
    body.appendChild(multi(App.Ex.EQUIPMENT, state.bio.equipment, function (k) {
      var i = state.bio.equipment.indexOf(k);
      if (i >= 0) state.bio.equipment.splice(i, 1); else state.bio.equipment.push(k);
      if (!state.bio.equipment.length) state.bio.equipment = ['ninguno'];
      render();
    }));
    body.appendChild(el('div', { class: 'field mt-4' }, [
      el('label', {}, ['¿Alguna zona delicada? (opcional)']),
      multi(P.LIMITS, state.bio.limits, function (k) {
        var i = state.bio.limits.indexOf(k);
        if (i >= 0) state.bio.limits.splice(i, 1); else state.bio.limits.push(k);
        render();
      }),
      el('div', { class: 'hint' }, ['Te avisaremos en los ejercicios que suelen molestar esas zonas.'])
    ]));
    foot(body, { label: 'Ver mi análisis' });
  }

  /* ---------- 8) Resultado ---------- */
  function stepResult(body) {
    var m = P.analyze(state.bio);
    body.appendChild(title('Tu análisis está listo', P.summaryText(m, state.bio)));

    function item(k, v, sub) {
      return el('div', { class: 'analysis-item' }, [
        el('div', { class: 'k' }, [k]),
        el('div', { class: 'v' }, [v]),
        sub ? el('div', { class: 'hint' }, [sub]) : null
      ]);
    }
    var grid = el('div', { class: 'analysis-grid' }, [
      item('IMC', String(m.bmi).replace('.', ','), m.bmiLabel),
      item('Grasa estimada', String(m.bodyFat).replace('.', ',') + ' %', 'Aproximación por IMC y edad'),
      item('Metabolismo basal', U.nf(m.bmr) + ' kcal', 'En reposo absoluto'),
      item('Gasto diario', U.nf(m.tdee) + ' kcal', m.activityName),
      item('Objetivo diario', U.nf(m.calorieTarget) + ' kcal', m.goalName),
      item('Proteína', m.proteinG + ' g', 'Reparte en 3-4 comidas'),
      item('Carbohidratos', m.carbG + ' g', 'Energía para entrenar'),
      item('Grasas', m.fatG + ' g', 'Hormonas y saciedad'),
      item('Agua', U.nf(m.waterMl / 1000, 1) + ' L', 'Más si sudas mucho'),
      item('Peso objetivo', String(m.targetWeight).replace('.', ',') + ' kg',
        m.weeksToTarget ? 'Unas ' + m.weeksToTarget + ' semanas a ' + String(m.weeklyRate).replace('.', ',') + ' kg/sem' : 'Mantenimiento'),
      m.whtr ? item('Cintura-altura', String(m.whtr).replace('.', ','), m.whtrLabel) : null,
      item('Plan semanal', state.bio.daysPerWeek + ' días', m.minutesWeek + ' min por semana')
    ]);
    body.appendChild(grid);

    body.appendChild(el('div', { class: 'note warn mt-4' }, [
      el('div', { class: 'i' }, ['ℹ️']),
      el('div', {}, ['Estos números son estimaciones orientativas de educación deportiva. Si tienes alguna condición médica, consúltalo con un profesional.'])
    ]));

    // Vista previa del plan
    var plan = App.Routines.plan({ bio: state.bio });
    body.appendChild(App.UI.sectionTitle('Tu plan de la semana'));
    body.appendChild(el('div', { class: 'col gap-2' }, plan.map(function (d, i) {
      var r = d.routineId ? App.Routines.get(d.routineId) : null;
      return el('div', { class: 'plan-day' }, [
        el('div', { class: 'd' }, [U.DOW[i]]),
        el('div', { class: 'grow' }, [
          el('b', {}, [r ? r.emoji + ' ' + r.name : '😴 Descanso activo']),
          el('div', { class: 'hint' }, [r ? r.desc : 'Camina, estira o juega. También cuenta.'])
        ])
      ]);
    })));

    foot(body, { label: state.editing ? 'Guardar cambios' : '¡Empezar a entrenar!', action: finish });
  }

  function finish() {
    var store = App.Store;
    var p;
    if (state.editing && store.db.profiles[state.profileId]) {
      p = store.db.profiles[state.profileId];
    } else {
      p = store.createProfile(state.name.trim() || 'Atleta', state.avatar);
    }
    p.name = state.name.trim() || 'Atleta';
    p.avatar = state.avatar;
    p.bio = U.clone(state.bio);
    p.onboarded = true;
    p.metrics = P.analyze(p.bio);
    // Registrar peso inicial del día
    var day = U.today();
    var found = p.weightLog.filter(function (w) { return w.date === day; })[0];
    if (found) { found.kg = p.bio.weightKg; found.waistCm = p.bio.waistCm; }
    else p.weightLog.push({ date: day, kg: p.bio.weightKg, waistCm: p.bio.waistCm });
    store.db.activeProfileId = p.id;
    store.save(true);
    App.Missions.ensure(p);
    App.Game.checkAchievements(p);
    App.Sfx.finish();
    App.UI.confetti(90);
    host.hidden = true;
    onDone(p);
  }

  App.Views = App.Views || {};
  App.Views.Onboarding = { start: start, AVATARS: AVATARS };
})(window.App);
