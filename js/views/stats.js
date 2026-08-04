/* ============================================================
   FORJA · views/stats.js
   Estadísticas: gráficos, mapa de calor, tablas por grupo,
   récords personales, evolución del peso e historial.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, el = U.el, Ch = App.Chart;

  var period = 30;
  var metric = 'xp';

  function render(host) {
    var p = App.Store.profile();
    var s = App.Game.stats(p);
    U.clear(host);

    host.appendChild(el('div', { class: 'row-between' }, [
      el('h2', {}, ['Tus estadísticas']),
      el('button', { class: 'btn btn-sm', onclick: function () { App.Views.Profile.exportMenu(); } }, ['📤 Exportar'])
    ]));

    /* ---------- Resumen ---------- */
    host.appendChild(el('div', { class: 'stat-grid' }, [
      App.UI.stat(U.nf(s.sessions), 'Entrenos', 'brand'),
      App.UI.stat(U.nf(s.minutes), 'Minutos', 'info'),
      App.UI.stat(U.nfShort(s.volume) + ' kg', 'Volumen', 'purple'),
      App.UI.stat(U.nf(s.calories), 'kcal', 'brand'),
      App.UI.stat(U.nf(s.reps), 'Repes'),
      App.UI.stat(U.nf(s.sets), 'Series'),
      App.UI.stat('🔥 ' + s.streak, 'Racha', 'ok'),
      App.UI.stat('🔥 ' + s.bestStreak, 'Mejor racha', 'ok'),
      App.UI.stat(U.nf(s.prs), 'Récords'),
      App.UI.stat(U.nf(s.distinctEx), 'Ejercicios'),
      App.UI.stat(U.nf(s.groupsCount) + '/16', 'Grupos'),
      App.UI.stat(U.nf(s.perfectWeeks), 'Semanas ok')
    ]));

    if (!s.sessions) {
      host.appendChild(App.UI.empty('📊', 'Todavía no hay datos',
        'Cuando completes tu primer entreno verás aquí tus gráficos.',
        '⚡ Entrenar ahora', function () { App.quickWorkout(); }));
      return;
    }

    /* ---------- Evolución ---------- */
    var card = el('div', { class: 'card' });
    card.appendChild(el('div', { class: 'card-h' }, [
      el('h4', {}, ['📈 Evolución']),
      el('div', { class: 'seg' }, [[7, '7 d'], [30, '30 d'], [90, '90 d']].map(function (o) {
        return el('button', {
          class: period === o[0] ? 'is-active' : '',
          onclick: function () { period = o[0]; render(host); }
        }, [o[1]]);
      }))
    ]));
    card.appendChild(el('div', { class: 'seg mb-4' }, [
      ['xp', '⚡ XP'], ['minutes', '⏱ Minutos'], ['volume', '🏋️ Volumen'], ['calories', '🔥 kcal'], ['reps', '🔢 Repes']
    ].map(function (o) {
      return el('button', {
        class: metric === o[0] ? 'is-active' : '',
        onclick: function () { metric = o[0]; render(host); }
      }, [o[1]]);
    })));
    var cv = el('canvas');
    card.appendChild(el('div', { class: 'chart-box' }, [cv]));
    var data = App.Game.series(p, period, metric);
    Ch.register(cv, function () { Ch.line(cv, data, { height: 190, color: metricColor(metric) }); });
    var tot = U.sum(data, function (d) { return d.value; });
    card.appendChild(el('div', { class: 'row gap-2 mt-2 wrap' }, [
      App.UI.pill('Total: ' + U.nf(tot)),
      App.UI.pill('Media diaria: ' + U.nf(tot / period, 1)),
      App.UI.pill('Mejor día: ' + U.nf(Math.max.apply(null, data.map(function (d) { return d.value; }))))
    ]));
    host.appendChild(card);

    /* ---------- Mapa de calor ---------- */
    host.appendChild(heatmapCard(p));

    /* ---------- Volumen por grupo + radar ---------- */
    var groupsSorted = Object.keys(s.byGroup).sort(function (a, b) { return s.byGroup[b] - s.byGroup[a]; });
    var gc = el('div', { class: 'card' });
    gc.appendChild(el('div', { class: 'card-h' }, [el('h4', {}, ['💪 Volumen por músculo'])]));
    var cv2 = el('canvas');
    gc.appendChild(el('div', { class: 'chart-box' }, [cv2]));
    var barData = groupsSorted.map(function (g) {
      return { label: App.Ex.groupName(g), value: Math.round(s.byGroup[g]), color: App.Ex.groupColor(g), color2: App.Ex.groupColor(g) };
    });
    Ch.register(cv2, function () { Ch.bars(cv2, barData, { horizontal: true, labelWidth: 92 }); });
    host.appendChild(gc);

    var rc = el('div', { class: 'card' });
    rc.appendChild(el('div', { class: 'card-h' }, [
      el('h4', {}, ['🎯 Equilibrio muscular']),
      App.UI.pill(balanceLabel(s), balanceTone(s))
    ]));
    var cv3 = el('canvas');
    rc.appendChild(el('div', { class: 'chart-box' }, [cv3]));
    var axesKeys = ['pecho', 'espalda', 'hombros', 'biceps', 'triceps', 'abdomen', 'cuadriceps', 'gluteos', 'isquiotibiales', 'pantorrillas'];
    var maxV = Math.max.apply(null, axesKeys.map(function (g) { return s.byGroup[g] || 0; })) || 1;
    var axes = axesKeys.map(function (g) {
      return { label: App.Ex.groupName(g), value: (s.byGroup[g] || 0) / maxV };
    });
    Ch.register(cv3, function () { Ch.radar(cv3, axes, { height: 270 }); });
    var weakest = axesKeys.slice().sort(function (a, b) { return (s.byGroup[a] || 0) - (s.byGroup[b] || 0); })[0];
    rc.appendChild(el('div', { class: 'note mt-2' }, [
      el('div', { class: 'i' }, ['💡']),
      el('div', {}, ['Tu punto más flojo ahora mismo es ', el('b', {}, [App.Ex.groupName(weakest)]),
        '. ', el('button', {
          class: 'link-btn', onclick: function () { App.Views.Explore.openGroup(weakest); }
        }, ['Ver ejercicios'])])
    ]));
    host.appendChild(rc);

    /* ---------- Días de la semana ---------- */
    var dc = el('div', { class: 'card' });
    dc.appendChild(el('div', { class: 'card-h' }, [el('h4', {}, ['📅 Cuándo entrenas'])]));
    var cv4 = el('canvas');
    dc.appendChild(el('div', { class: 'chart-box' }, [cv4]));
    var perDow = [0, 0, 0, 0, 0, 0, 0];
    (p.sessions || []).forEach(function (ss) { perDow[U.dowIndex(ss.date)] += Math.round((ss.durationSec || 0) / 60); });
    Ch.register(cv4, function () {
      Ch.bars(cv4, U.DOW.map(function (d, i) { return { label: d, value: perDow[i] }; }), { height: 170 });
    });
    host.appendChild(dc);

    /* ---------- Peso ---------- */
    host.appendChild(weightCard(p));

    /* ---------- Tabla por grupo ---------- */
    var rows = groupsSorted.map(function (g) {
      var sess = (p.sessions || []).filter(function (ss) { return (ss.groups || []).indexOf(g) >= 0; });
      return { g: g, sessions: sess.length, volume: Math.round(s.byGroup[g]), last: sess.length ? sess[sess.length - 1].date : null };
    });
    host.appendChild(el('div', { class: 'card' }, [
      el('h4', {}, ['📋 Detalle por músculo']),
      el('div', { class: 'table-wrap mt-2' }, [
        el('table', { class: 'table' }, [
          el('thead', {}, [el('tr', {}, [
            el('th', {}, ['Músculo']), el('th', {}, ['Sesiones']), el('th', {}, ['Volumen']), el('th', {}, ['Último'])
          ])]),
          el('tbody', {}, rows.map(function (r) {
            return el('tr', {}, [
              el('td', {}, [App.Ex.groupEmoji(r.g) + ' ' + App.Ex.groupName(r.g)]),
              el('td', {}, [String(r.sessions)]),
              el('td', {}, [U.nfShort(r.volume) + ' kg']),
              el('td', {}, [r.last ? U.relDate(r.last) : '—'])
            ]);
          }))
        ])
      ])
    ]));

    /* ---------- Récords ---------- */
    var prIds = Object.keys(p.prs || {}).filter(function (k) { return (p.prs[k] || {}).date; });
    if (prIds.length) {
      prIds.sort(function (a, b) { return p.prs[b].date < p.prs[a].date ? -1 : 1; });
      host.appendChild(el('div', { class: 'card' }, [
        el('div', { class: 'card-h' }, [el('h4', {}, ['🏅 Récords personales']), App.UI.pill(prIds.length + ' marcas', 'ok')]),
        el('div', { class: 'table-wrap' }, [
          el('table', { class: 'table' }, [
            el('thead', {}, [el('tr', {}, [
              el('th', {}, ['Ejercicio']), el('th', {}, ['Marca']), el('th', {}, ['Peso']), el('th', {}, ['Fecha'])
            ])]),
            el('tbody', {}, prIds.map(function (id) {
              var ex = App.Ex.byId(id), pr = p.prs[id];
              if (!ex) return null;
              return el('tr', {
                onclick: function () { App.go('exercise', { id: id }); }, style: { cursor: 'pointer' }
              }, [
                el('td', {}, [ex.name]),
                el('td', {}, [ex.type === 'time' ? pr.sec + ' s' : pr.reps + ' reps']),
                el('td', {}, [pr.weight ? pr.weight + ' kg' : '—']),
                el('td', {}, [U.prettyDate(pr.date)])
              ]);
            }).filter(Boolean))
          ])
        ])
      ]));
    }

    /* ---------- Historial ---------- */
    host.appendChild(App.UI.sectionTitle('🕘 Historial (' + s.sessions + ')'));
    var hist = (p.sessions || []).slice().reverse();
    host.appendChild(el('div', { class: 'col gap-2' }, hist.slice(0, 40).map(function (ss) {
      return el('button', { class: 'mission', onclick: function () { sessionSheet(ss, p); } }, [
        el('div', { class: 'ico' }, [App.Ex.groupEmoji((ss.groups || [])[0] || 'cardio')]),
        el('div', { class: 'mi' }, [
          el('b', {}, [ss.routineName]),
          el('small', {}, [U.prettyDate(ss.date) + ' · ' + ss.time + ' · ' + U.mmss(ss.durationSec) + ' · ' + ss.sets + ' series'])
        ]),
        App.UI.pill('+' + U.nf(ss.xp) + ' XP', 'brand')
      ]);
    })));
    if (hist.length > 40) host.appendChild(el('div', { class: 'hint center' }, ['Se muestran los 40 más recientes.']));
  }

  function metricColor(m) {
    var P = Ch.palette();
    return { xp: P.brand, minutes: P.info, volume: P.purple, calories: '#ef4444', reps: P.ok }[m] || P.brand;
  }
  function balanceLabel(s) {
    var pushV = (s.byGroup.pecho || 0) + (s.byGroup.hombros || 0) + (s.byGroup.triceps || 0);
    var pullV = (s.byGroup.espalda || 0) + (s.byGroup.biceps || 0);
    var legV = (s.byGroup.cuadriceps || 0) + (s.byGroup.gluteos || 0) + (s.byGroup.isquiotibiales || 0);
    var total = pushV + pullV + legV || 1;
    if (legV / total < 0.2) return 'Te faltan piernas';
    if (pullV / total < 0.18) return 'Te falta espalda';
    if (pushV / total < 0.18) return 'Te falta empuje';
    return 'Bastante equilibrado';
  }
  function balanceTone(s) { return balanceLabel(s) === 'Bastante equilibrado' ? 'ok' : 'warn'; }

  /* ---------- Mapa de calor ---------- */
  function heatmapCard(p) {
    var weeks = 14;
    var end = U.today();
    var startDow = U.dowIndex(end);
    var last = U.addDays(end, 6 - startDow);       // domingo de esta semana
    var start = U.addDays(last, -(weeks * 7 - 1));
    var byDay = {};
    (p.sessions || []).forEach(function (ss) {
      byDay[ss.date] = (byDay[ss.date] || 0) + (ss.xp || 0);
    });
    var maxXp = Math.max.apply(null, [1].concat(Object.keys(byDay).map(function (k) { return byDay[k]; })));
    var grid = el('div', { class: 'heat' });
    for (var w = 0; w < weeks; w++) {
      for (var d = 0; d < 7; d++) {
        var key = U.addDays(start, w * 7 + d);
        var v = byDay[key] || 0;
        var lvl = v === 0 ? 0 : v / maxXp > 0.75 ? 4 : v / maxXp > 0.5 ? 3 : v / maxXp > 0.25 ? 2 : 1;
        grid.appendChild(el('i', {
          class: lvl ? 'l' + lvl : '',
          title: U.prettyDate(key) + (v ? ' · ' + U.nf(v) + ' XP' : ' · descanso'),
          style: key > end ? { opacity: '.25' } : null
        }));
      }
    }
    return el('div', { class: 'card' }, [
      el('div', { class: 'card-h' }, [
        el('h4', {}, ['🗓️ Constancia (' + weeks + ' semanas)']),
        App.UI.pill(Object.keys(byDay).length + ' días activos', 'ok')
      ]),
      grid,
      el('div', { class: 'heat-legend' }, [
        el('span', {}, ['Menos']),
        el('i', { class: '', style: { width: '13px', height: '13px', borderRadius: '3px', background: 'var(--surface-3)', display: 'inline-block' } }),
        el('i', { class: 'l1', style: { width: '13px', height: '13px', borderRadius: '3px', display: 'inline-block' } }),
        el('i', { class: 'l2', style: { width: '13px', height: '13px', borderRadius: '3px', display: 'inline-block' } }),
        el('i', { class: 'l3', style: { width: '13px', height: '13px', borderRadius: '3px', display: 'inline-block' } }),
        el('i', { class: 'l4', style: { width: '13px', height: '13px', borderRadius: '3px', display: 'inline-block' } }),
        el('span', {}, ['Más'])
      ])
    ]);
  }

  /* ---------- Peso ---------- */
  function weightCard(p) {
    var wp = App.Profile.weightProgress(p);
    var log = p.weightLog || [];
    var card = el('div', { class: 'card' });
    card.appendChild(el('div', { class: 'card-h' }, [
      el('h4', {}, ['⚖️ Evolución del peso']),
      el('button', { class: 'btn btn-sm btn-primary', onclick: function () { App.Views.Profile.weightSheet(); } }, ['+ Registrar'])
    ]));
    if (log.length < 2) {
      card.appendChild(el('div', { class: 'hint' }, ['Registra tu peso al menos dos veces para ver la gráfica.']));
    } else {
      var cv = el('canvas');
      card.appendChild(el('div', { class: 'chart-box' }, [cv]));
      var data = log.slice(-60).map(function (w) { return { label: U.prettyDate(w.date), value: w.kg }; });
      var min = Math.min.apply(null, data.map(function (d) { return d.value; }));
      var max = Math.max.apply(null, data.map(function (d) { return d.value; }));
      Ch.register(cv, function () {
        Ch.line(cv, data, { height: 180, color: '#38bdf8', min: Math.floor(min - 2), max: Math.ceil(max + 2) });
      });
    }
    if (wp) {
      card.appendChild(el('div', { class: 'stat-grid mt-2' }, [
        App.UI.stat(String(wp.now).replace('.', ',') + ' kg', 'Ahora', 'info'),
        App.UI.stat((wp.delta > 0 ? '+' : '') + String(wp.delta).replace('.', ',') + ' kg', 'Cambio', wp.delta === 0 ? '' : 'brand'),
        App.UI.stat(String(wp.target).replace('.', ',') + ' kg', 'Objetivo', 'ok'),
        App.UI.stat(Math.round(wp.pct) + '%', 'Progreso', 'purple')
      ]));
      card.appendChild(App.UI.bar(wp.pct, 'ok'));
      if (wp.reached) {
        card.appendChild(el('div', { class: 'note ok mt-2' }, [
          el('div', { class: 'i' }, ['🎯']), el('div', {}, ['¡Has llegado a tu peso objetivo! Actualiza tu análisis para fijar la siguiente meta.'])
        ]));
      }
    }
    return card;
  }

  /* ---------- Detalle de sesión ---------- */
  function sessionSheet(ss, p) {
    App.UI.sheet({
      title: ss.routineName,
      content: [
        el('div', { class: 'hint' }, [U.prettyDate(ss.date) + ' a las ' + ss.time]),
        el('div', { class: 'stat-grid mt-4' }, [
          App.UI.stat(U.mmss(ss.durationSec), 'Duración', 'info'),
          App.UI.stat('+' + U.nf(ss.xp), 'XP', 'brand'),
          App.UI.stat(U.nf(ss.calories), 'kcal'),
          App.UI.stat(U.nfShort(ss.volume) + ' kg', 'Volumen', 'purple'),
          App.UI.stat(U.nf(ss.reps), 'Repes'),
          App.UI.stat(U.nf(ss.sets), 'Series')
        ]),
        App.UI.sectionTitle('Ejercicios'),
        el('div', { class: 'col gap-2' }, (ss.entries || []).map(function (en) {
          var ex = App.Ex.byId(en.exId);
          return el('div', { class: 'mission' }, [
            el('div', { class: 'ico' }, [App.Ex.groupEmoji(en.group)]),
            el('div', { class: 'mi' }, [
              el('b', {}, [ex ? ex.name : en.exId]),
              el('small', {}, [(en.sets || []).map(function (x) {
                return (x.sec ? x.sec + 's' : x.reps) + (x.weight ? '×' + x.weight + 'kg' : '');
              }).join(' · ')])
            ]),
            App.UI.pill('+' + en.xp + ' XP', 'brand')
          ]);
        })),
        el('button', {
          class: 'btn btn-danger btn-block mt-4', onclick: function () {
            App.UI.confirm('¿Borrar este entreno?', 'Se restarán sus XP y puntos del total.', function () {
              p.sessions = p.sessions.filter(function (x) { return x.id !== ss.id; });
              p.xp = Math.max(0, p.xp - (ss.xp || 0));
              p.lp = Math.max(0, p.lp - (ss.lp || 0));
              App.Store.save(true);
              App.UI.closeSheet();
              App.UI.toast('Entreno borrado');
              App.render();
            }, 'Borrar');
          }
        }, ['🗑 Borrar entreno'])
      ]
    });
  }

  App.Views = App.Views || {};
  App.Views.Stats = { render: render };
})(window.App);
