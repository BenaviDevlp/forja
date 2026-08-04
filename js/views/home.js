/* ============================================================
   FORJA · views/home.js
   Inicio: saludo, racha, plan de hoy, misiones, rango, resumen
   de la semana y accesos rápidos.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, el = U.el;

  function render(host) {
    var p = App.Store.profile();
    var s = App.Game.stats(p);
    var lvl = App.Ranks.levelFromXp(p.xp);
    var rank = App.Ranks.rankFromLp(p.lp);
    var day = App.Game.dayCtx(p);
    var week = App.Game.weekCtx(p);
    var planToday = App.Routines.todayPlan(p);
    var routine = planToday.routineId ? App.Routines.get(planToday.routineId) : null;
    var mt = p.metrics || App.Profile.analyze(p.bio);

    U.clear(host);

    /* ---------- Héroe: entreno de hoy ---------- */
    var trainedToday = day.sessions > 0;
    host.appendChild(el('div', { class: 'card hero' }, [
      el('div', { class: 'row-between' }, [
        el('div', {}, [
          el('div', { class: 'stat-l' }, [U.greeting() + ', ' + p.name]),
          el('h2', { class: 'mt-2' }, [trainedToday ? '¡Hoy ya has entrenado! 🎉' : (routine ? 'Hoy toca ' + routine.name : 'Hoy es día de descanso')])
        ]),
        el('div', { class: 'center' }, [
          el('div', { style: { fontSize: '30px' } }, ['🔥']),
          el('div', { class: 'stat-v' }, [String(p.streak.current)]),
          el('div', { class: 'stat-l' }, ['días'])
        ])
      ]),
      el('p', { class: 'hint mt-2' }, [
        trainedToday
          ? U.nf(day.xp) + ' XP hoy · ' + day.minutes + ' min · ' + U.nf(day.calories) + ' kcal'
          : (routine ? routine.desc : 'Camina, estira o haz movilidad: también suma racha.')
      ]),
      el('div', { class: 'row gap-2 mt-4 wrap' }, [
        routine
          ? el('button', {
            class: 'btn btn-primary grow', onclick: function () { App.Views.Player.start(routine); }
          }, ['▶ ' + (trainedToday ? 'Entrenar otra vez' : 'Empezar ahora') + ' · ' + App.Routines.minutes(routine, p) + ' min'])
          : el('button', {
            class: 'btn btn-primary grow', onclick: function () { App.Views.Player.start(App.Routines.get('r-movilidad-1')); }
          }, ['🧘 Movilidad de 10 minutos']),
        el('button', { class: 'btn', onclick: function () { App.quickWorkout(); } }, ['⚡ Rápido'])
      ]),
      p.streak.current > 0 && !trainedToday
        ? el('div', { class: 'note warn mt-4' }, [
          el('div', { class: 'i' }, ['🔥']),
          el('div', {}, ['Llevas ', el('b', {}, [p.streak.current + ' días']), ' de racha. Entrena hoy para no perderla' +
            ((p.streak.freezes || 0) > 0 ? ' (tienes ' + p.streak.freezes + ' salvavidas)' : '') + '.'])
        ])
        : null
    ]));

    /* ---------- Misiones ---------- */
    var mis = App.Missions.evaluate(p);
    var allMis = mis.daily.concat(mis.weekly);
    host.appendChild(App.UI.sectionTitle('🎯 Misiones', 'Ver logros', function () { App.go('achievements'); }));
    host.appendChild(el('div', { class: 'col gap-2' }, allMis.map(function (m) {
      return el('div', { class: 'mission' + (m.done ? ' is-done' : '') }, [
        el('div', { class: 'ico' }, [m.done ? '✅' : m.mission.e]),
        el('div', { class: 'mi' }, [
          el('b', {}, [m.mission.n]),
          el('small', {}, [
            (m.scope === 'd' ? 'Hoy' : 'Semana') + ' · ' +
            U.nf(Math.min(m.value, m.target)) + '/' + U.nf(m.target) + ' ' + m.mission.unit +
            ' · +' + m.mission.xp + ' XP'
          ]),
          App.UI.bar(m.progress * 100, m.done ? 'ok' : '', true)
        ])
      ]);
    })));

    /* ---------- Rango y nivel ---------- */
    host.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'rank-row' }, [
        el('div', { class: 'rank-badge', html: App.Ranks.badge(rank, { k: 'home' }) }),
        el('div', { class: 'grow' }, [
          el('div', { class: 'row-between' }, [
            el('div', { class: 'rank-name' }, [rank.label]),
            el('div', { class: 'crowns' }, [
              s.crowns > 0 ? ('👑'.repeat(Math.min(s.crowns, 8)) + (s.crowns > 8 ? ' ×' + s.crowns : '')) : '—'
            ])
          ]),
          el('div', { class: 'hint' }, [
            rank.isLegend ? rank.title : 'Faltan ' + U.nf(rank.lpToNext) + ' puntos para ' + rank.nextLabel
          ]),
          App.UI.bar(rank.progress * 100),
          el('div', { class: 'row-between mt-2' }, [
            el('small', { class: 'dim' }, ['Nivel ' + lvl.level]),
            el('small', { class: 'dim' }, [U.nf(lvl.xpInLevel) + '/' + U.nf(lvl.xpForLevel) + ' XP'])
          ]),
          App.UI.bar(lvl.progress * 100, 'info', true)
        ])
      ]),
      el('div', { class: 'row gap-2 mt-4 wrap' }, [
        App.UI.pill('⚡ ' + U.nf(p.lp) + ' puntos totales', 'brand'),
        App.UI.pill('📅 ' + U.nf(week.xp) + ' XP esta semana', 'info'),
        App.UI.pill('🏆 ' + s.sessions + ' entrenos', 'ok')
      ])
    ]));

    /* ---------- Plan semanal ---------- */
    var plan = App.Routines.plan(p);
    var weekStart = U.weekKey();
    host.appendChild(App.UI.sectionTitle('📅 Tu semana', 'Cambiar plan', function () { App.go('profile'); }));
    host.appendChild(el('div', { class: 'col gap-2' }, plan.map(function (d, i) {
      var dayK = U.addDays(weekStart, i);
      var doneThat = (p.sessions || []).some(function (ss) { return ss.date === dayK; });
      var r = d.routineId ? App.Routines.get(d.routineId) : null;
      var isToday = dayK === U.today();
      return el('div', { class: 'plan-day' + (isToday ? ' is-today' : '') + (doneThat ? ' is-done' : '') }, [
        el('div', { class: 'd' }, [doneThat ? '✔' : U.DOW[i]]),
        el('div', { class: 'grow' }, [
          el('b', {}, [r ? r.emoji + ' ' + r.name : '😴 Descanso']),
          el('div', { class: 'hint' }, [
            doneThat ? 'Completado' : (r ? App.Routines.minutes(r, p) + ' min · ' + App.Routines.items(r, p).length + ' ejercicios' : 'Movilidad opcional')
          ])
        ]),
        r ? el('button', {
          class: 'btn btn-sm' + (isToday ? ' btn-primary' : ''),
          onclick: function () { App.Views.Player.start(r); }
        }, ['▶']) : null
      ]);
    })));

    /* ---------- Rutinas sugeridas ---------- */
    host.appendChild(App.UI.sectionTitle('🔥 Recomendado para ti', 'Ver todo', function () { App.go('explore'); }));
    host.appendChild(el('div', { class: 'scroll-x' }, App.Routines.suggested(p, 6).map(function (r) {
      return App.UI.routineCard(r, p, function () { App.go('routine', { id: r.id }); });
    })));

    /* ---------- Metas del día ---------- */
    host.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'card-h' }, [
        el('h4', {}, ['🍽️ Tus metas diarias']),
        el('button', { class: 'link-btn', onclick: function () { App.go('profile'); } }, ['Editar'])
      ]),
      el('div', { class: 'stat-grid' }, [
        App.UI.stat(U.nf(mt.calorieTarget), 'kcal objetivo', 'brand'),
        App.UI.stat(mt.proteinG + ' g', 'Proteína', 'ok'),
        App.UI.stat(U.nf(mt.waterMl / 1000, 1) + ' L', 'Agua', 'info'),
        App.UI.stat(U.nf(mt.stepsGoal), 'Pasos', 'purple')
      ]),
      el('div', { class: 'hint mt-2' }, [
        'Basado en tu análisis: ' + mt.goalName.toLowerCase() + ', ' + mt.activityName.toLowerCase() + '.'
      ])
    ]));

    /* ---------- Mapa muscular de la semana ---------- */
    var trainedGroups = Object.keys(week.groups);
    host.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'card-h' }, [
        el('h4', {}, ['🫀 Trabajado esta semana']),
        App.UI.pill(trainedGroups.length + ' grupos', trainedGroups.length >= 5 ? 'ok' : 'warn')
      ]),
      el('div', { html: App.BodyMap.svg({ main: trainedGroups, view: 'both' }) }),
      el('div', { class: 'bodymap-legend' }, [
        el('span', {}, ['🟠 Trabajado']),
        el('span', {}, ['⚪ Pendiente'])
      ]),
      trainedGroups.length < 4
        ? el('div', { class: 'note mt-2' }, [el('div', { class: 'i' }, ['💡']), el('div', {}, ['Intenta cubrir empuje, tirón, pierna y core cada semana.'])])
        : null
    ]));

    /* ---------- Últimos entrenos ---------- */
    var last = (p.sessions || []).slice(-4).reverse();
    host.appendChild(App.UI.sectionTitle('🕘 Últimos entrenos', 'Ver estadísticas', function () { App.go('stats'); }));
    if (!last.length) {
      host.appendChild(App.UI.empty('🏁', 'Aún no hay entrenos', 'Cuando completes el primero aparecerá aquí.',
        'Empezar ahora', function () { App.quickWorkout(); }));
    } else {
      host.appendChild(el('div', { class: 'col gap-2' }, last.map(function (ss) {
        return el('div', { class: 'mission' }, [
          el('div', { class: 'ico' }, [App.Ex.groupEmoji((ss.groups || [])[0] || 'cardio')]),
          el('div', { class: 'mi' }, [
            el('b', {}, [ss.routineName]),
            el('small', {}, [
              U.relDate(ss.date) + ' · ' + U.mmss(ss.durationSec) + ' · ' + ss.sets + ' series · ' + U.nf(ss.calories) + ' kcal'
            ])
          ]),
          App.UI.pill('+' + U.nf(ss.xp) + ' XP', 'brand')
        ]);
      })));
    }

    /* ---------- Frase ---------- */
    host.appendChild(el('div', { class: 'note info' }, [
      el('div', { class: 'i' }, ['💬']),
      el('div', {}, [App.Nutrition.quote(U.today() + p.id)])
    ]));
  }

  App.Views = App.Views || {};
  App.Views.Home = { render: render };
})(window.App);
