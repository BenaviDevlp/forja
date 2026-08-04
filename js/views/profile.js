/* ============================================================
   FORJA · views/profile.js
   Perfil: datos del análisis, medidas, ajustes, copias de
   seguridad y gestión de perfiles.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, el = U.el, P = App.Profile;

  function render(host) {
    var p = App.Store.profile();
    var s = App.Game.stats(p);
    var mt = p.metrics || P.analyze(p.bio);
    var wp = P.weightProgress(p);
    U.clear(host);

    /* ---------- Cabecera ---------- */
    host.appendChild(el('div', { class: 'card hero' }, [
      el('div', { class: 'row gap-4' }, [
        el('button', {
          class: 'avatar lg', title: 'Cambiar avatar',
          onclick: function () { avatarSheet(p); }
        }, [p.avatar]),
        el('div', { class: 'grow' }, [
          el('h2', {}, [p.name]),
          el('div', { class: 'hint' }, [
            App.Ranks.rankFromLp(p.lp).label + ' · Nivel ' + App.Ranks.levelFromXp(p.xp).level +
            ' · 👑 ' + App.Ranks.crownsOf(p)
          ]),
          el('div', { class: 'row gap-2 mt-2 wrap' }, [
            App.UI.pill('🎯 ' + mt.goalName, 'brand'),
            App.UI.pill('📅 ' + p.bio.daysPerWeek + ' días/sem'),
            App.UI.pill(P.nameOf(P.EXPERIENCE, p.bio.experience))
          ])
        ])
      ]),
      el('div', { class: 'row gap-2 mt-4 wrap' }, [
        el('button', { class: 'btn btn-sm', onclick: function () { nameSheet(p); } }, ['✏️ Nombre']),
        el('button', { class: 'btn btn-sm', onclick: function () { App.editAnalysis(); } }, ['🧬 Rehacer análisis']),
        el('button', { class: 'btn btn-sm', onclick: function () { weightSheet(); } }, ['⚖️ Registrar peso'])
      ])
    ]));

    /* ---------- Análisis ---------- */
    host.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'card-h' }, [
        el('h4', {}, ['🧬 Tu análisis']),
        App.UI.pill(mt.bmiLabel, mt.bmiTone)
      ]),
      el('div', { class: 'analysis-grid' }, [
        aItem('Altura', mt.heightCm + ' cm'),
        aItem('Peso', String(mt.weightKg).replace('.', ',') + ' kg'),
        aItem('IMC', String(mt.bmi).replace('.', ','), mt.bmiLabel),
        aItem('Grasa estimada', String(mt.bodyFat).replace('.', ',') + ' %'),
        aItem('Metabolismo basal', U.nf(mt.bmr) + ' kcal'),
        aItem('Gasto diario', U.nf(mt.tdee) + ' kcal', mt.activityName),
        aItem('Objetivo', U.nf(mt.calorieTarget) + ' kcal', mt.goalName),
        aItem('Proteína', mt.proteinG + ' g'),
        aItem('Carbohidratos', mt.carbG + ' g'),
        aItem('Grasas', mt.fatG + ' g'),
        aItem('Agua', U.nf(mt.waterMl / 1000, 1) + ' L'),
        aItem('Peso objetivo', String(mt.targetWeight).replace('.', ',') + ' kg',
          mt.weeksToTarget ? '≈ ' + mt.weeksToTarget + ' semanas' : 'mantener'),
        mt.whtr ? aItem('Cintura-altura', String(mt.whtr).replace('.', ','), mt.whtrLabel) : null,
        aItem('Series', mt.repRange + ' reps', mt.restSec + ' s de descanso')
      ]),
      wp ? el('div', { class: 'mt-4' }, [
        el('div', { class: 'row-between' }, [
          el('small', { class: 'dim' }, ['Camino hacia tu peso objetivo']),
          el('small', { class: 'dim' }, [Math.round(wp.pct) + '%'])
        ]),
        App.UI.bar(wp.pct, 'ok')
      ]) : null
    ]));

    /* ---------- Ajustes del plan ---------- */
    host.appendChild(el('div', { class: 'card' }, [
      el('h4', {}, ['📅 Plan de entrenamiento']),
      el('div', { class: 'field mt-4' }, [
        el('label', {}, ['Días por semana']),
        el('div', { class: 'seg' }, [1, 2, 3, 4, 5, 6, 7].map(function (n) {
          return el('button', {
            class: p.bio.daysPerWeek === n ? 'is-active' : '',
            onclick: function () {
              p.bio.daysPerWeek = n; P.refresh(p); App.Sfx.click();
              App.UI.toast('Plan actualizado a ' + n + ' días', 'ok'); render(host);
            }
          }, [String(n)]);
        }))
      ]),
      el('div', { class: 'field mt-4' }, [
        el('label', {}, ['Objetivo']),
        el('div', { class: 'choice-grid' }, P.GOALS.map(function (g) {
          return el('button', {
            class: 'choice' + (p.bio.goal === g.key ? ' is-sel' : ''),
            onclick: function () { p.bio.goal = g.key; P.refresh(p); App.Sfx.click(); render(host); }
          }, [el('span', { class: 'ico' }, [g.e]), el('span', { class: 'grow' }, [el('b', {}, [g.name]), el('span', { class: 'd' }, [g.d])])]);
        }))
      ]),
      el('div', { class: 'field mt-4' }, [
        el('label', {}, ['Material disponible']),
        el('div', { class: 'choice-grid' }, App.Ex.EQUIPMENT.map(function (q) {
          var on = p.bio.equipment.indexOf(q.key) >= 0;
          return el('button', {
            class: 'choice' + (on ? ' is-sel' : ''),
            onclick: function () {
              var i = p.bio.equipment.indexOf(q.key);
              if (i >= 0) p.bio.equipment.splice(i, 1); else p.bio.equipment.push(q.key);
              if (!p.bio.equipment.length) p.bio.equipment = ['ninguno'];
              App.Store.save(); render(host);
            }
          }, [el('span', { class: 'ico' }, [q.e]), el('span', { class: 'grow' }, [el('b', {}, [q.name])]), el('span', {}, [on ? '✔' : ''])]);
        }))
      ]),
      el('div', { class: 'field mt-4' }, [
        el('label', {}, ['Zonas delicadas']),
        el('div', { class: 'choice-grid' }, P.LIMITS.map(function (q) {
          var on = (p.bio.limits || []).indexOf(q.key) >= 0;
          return el('button', {
            class: 'choice' + (on ? ' is-sel' : ''),
            onclick: function () {
              p.bio.limits = p.bio.limits || [];
              var i = p.bio.limits.indexOf(q.key);
              if (i >= 0) p.bio.limits.splice(i, 1); else p.bio.limits.push(q.key);
              App.Store.save(); render(host);
            }
          }, [el('span', { class: 'ico' }, [q.e]), el('span', { class: 'grow' }, [el('b', {}, [q.name])]), el('span', {}, [on ? '✔' : ''])]);
        }))
      ])
    ]));

    /* ---------- Ajustes de la app ---------- */
    var set = App.Store.setting;
    host.appendChild(el('div', { class: 'card' }, [
      el('h4', {}, ['⚙️ Ajustes']),
      toggle('Tema oscuro', App.Store.db.settings.theme === 'dark', function (v) {
        App.setTheme(v ? 'dark' : 'light'); render(host);
      }),
      toggle('Sonidos', set('sound') !== false, function (v) { set('sound', v); App.refreshTop(); }),
      toggle('Voz en los ejercicios', set('voice') !== false, function (v) { set('voice', v); }),
      toggle('Vibración', set('vibration') !== false, function (v) { set('vibration', v); }),
      toggle('Iniciar el descanso automáticamente', set('restAutoStart') !== false, function (v) { set('restAutoStart', v); }),
      toggle('Animar los muñecos (movimiento del ejercicio)', set('animArt') !== false, function (v) {
        set('animArt', v); render(host);
      }),
      el('div', { class: 'field mt-4' }, [
        el('label', {}, ['Cuenta atrás antes de cada serie']),
        el('div', { class: 'seg' }, [0, 3, 5, 10].map(function (n) {
          return el('button', {
            class: (set('countdownStart') || 0) === n ? 'is-active' : '',
            onclick: function () { set('countdownStart', n); App.Sfx.click(); render(host); }
          }, [n === 0 ? 'Sin cuenta' : n + ' s']);
        }))
      ])
    ]));

    /* ---------- Coronas manuales ---------- */
    host.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'card-h' }, [
        el('h4', {}, ['👑 Coronas del grupo']),
        App.UI.pill(String(p.crowns || 0) + ' extra', 'warn')
      ]),
      el('div', { class: 'hint' }, ['Si ganas el reto semanal entre amigos, añádete una corona. Es vuestro trofeo manual.']),
      el('div', { class: 'row gap-2 mt-4' }, [
        el('button', {
          class: 'btn grow', onclick: function () {
            p.crowns = Math.max(0, (p.crowns || 0) - 1); App.Store.save(true); App.refreshTop(); render(host);
          }
        }, ['−1']),
        el('button', {
          class: 'btn btn-primary grow', onclick: function () {
            p.crowns = (p.crowns || 0) + 1; App.Store.save(true);
            App.Sfx.achievement(); App.UI.confetti(70); App.refreshTop(); render(host);
          }
        }, ['+1 corona'])
      ])
    ]));

    /* ---------- Datos ---------- */
    host.appendChild(el('div', { class: 'card' }, [
      el('h4', {}, ['💾 Tus datos']),
      el('div', { class: 'hint mt-2' }, [
        'Todo se guarda en este navegador (' + App.Store.usageKb() + ' KB usados). ' +
        'Si borras los datos del navegador, se pierde el progreso: haz copias de vez en cuando.'
      ]),
      el('div', { class: 'row gap-2 mt-4 wrap' }, [
        el('button', { class: 'btn grow', onclick: exportMenu }, ['📤 Exportar']),
        el('button', { class: 'btn grow', onclick: function () { App.Views.Ranking.importSheet(); } }, ['📥 Importar'])
      ]),
      el('div', { class: 'row gap-2 mt-2 wrap' }, [
        el('button', {
          class: 'btn btn-sm btn-danger grow', onclick: function () {
            App.UI.confirm('¿Borrar este perfil?', 'Se eliminará "' + p.name + '" y todo su historial. No se puede deshacer.', function () {
              App.Store.deleteProfile(p.id);
              App.boot();
            }, 'Borrar perfil');
          }
        }, ['🗑 Borrar mi perfil']),
        el('button', {
          class: 'btn btn-sm btn-danger grow', onclick: function () {
            App.UI.confirm('¿Borrar TODO?', 'Se eliminan todos los perfiles, rivales y ajustes de este dispositivo.', function () {
              App.Store.wipe(); location.reload();
            }, 'Borrar todo');
          }
        }, ['💣 Reiniciar la app'])
      ])
    ]));

    /* ---------- Ayuda ---------- */
    host.appendChild(el('div', { class: 'card' }, [
      el('h4', {}, ['❓ Cómo compartirlo con tus amigos']),
      el('ol', { class: 'steps mt-2' }, [
        el('li', {}, ['Manda la carpeta de la app (o el archivo forja-completo.html) por WhatsApp, Drive o USB.']),
        el('li', {}, ['Cada uno la abre en su móvil u ordenador y hace su análisis inicial.']),
        el('li', {}, ['Para competir, cada uno exporta su tarjeta en Ranking y se la manda al resto.']),
        el('li', {}, ['Al importar las tarjetas, todos veis la misma tabla de clasificación.'])
      ]),
      el('div', { class: 'note info mt-2' }, [
        el('div', { class: 'i' }, ['📶']),
        el('div', {}, ['La app no necesita internet: los dibujos, rutinas y consejos van dentro del propio archivo.'])
      ]),
      el('div', { class: 'hint mt-4 center' }, ['FORJA · hecho para entrenar sin excusas.'])
    ]));
  }

  function aItem(k, v, sub) {
    return el('div', { class: 'analysis-item' }, [
      el('div', { class: 'k' }, [k]),
      el('div', { class: 'v' }, [v]),
      sub ? el('div', { class: 'hint' }, [sub]) : null
    ]);
  }

  function toggle(label, value, onChange) {
    var btn = el('button', {
      class: 'choice' + (value ? ' is-sel' : ''),
      style: { width: '100%', marginTop: '8px' },
      onclick: function () { App.Sfx.click(); onChange(!value); }
    }, [
      el('span', { class: 'ico' }, [value ? '🟢' : '⚪']),
      el('span', { class: 'grow' }, [el('b', {}, [label])]),
      el('span', {}, [value ? 'Sí' : 'No'])
    ]);
    return btn;
  }

  /* ---------- Hojas ---------- */
  function nameSheet(p) {
    var inp = el('input', { class: 'input', value: p.name, maxlength: '18' });
    App.UI.sheet({
      title: '✏️ Cambiar nombre',
      content: [
        el('div', { class: 'field' }, [el('label', {}, ['Tu nombre en el ranking']), inp]),
        el('button', {
          class: 'btn btn-primary btn-block mt-4', onclick: function () {
            var v = inp.value.trim();
            if (!v) { App.UI.toast('Escribe algo', 'bad'); return; }
            p.name = v; App.Store.save(true); App.UI.closeSheet();
            App.refreshTop(); App.render();
          }
        }, ['Guardar'])
      ]
    });
  }

  function avatarSheet(p) {
    App.UI.sheet({
      title: '🎨 Elige tu avatar',
      content: [el('div', { class: 'row wrap gap-2' }, App.Views.Onboarding.AVATARS.map(function (a) {
        return el('button', {
          class: 'choice' + (p.avatar === a ? ' is-sel' : ''),
          style: { flex: '0 0 auto', padding: '12px 16px' },
          onclick: function () {
            p.avatar = a; App.Store.save(true); App.Sfx.click();
            App.UI.closeSheet(); App.refreshTop(); App.render();
          }
        }, [el('span', { class: 'ico' }, [a])]);
      }))]
    });
  }

  function weightSheet() {
    var p = App.Store.profile();
    var last = p.weightLog.length ? p.weightLog[p.weightLog.length - 1] : { kg: p.bio.weightKg };
    var kg = el('input', { class: 'input big', type: 'number', step: '0.1', value: last.kg });
    var waist = el('input', { class: 'input', type: 'number', placeholder: 'Cintura en cm (opcional)', value: p.bio.waistCm || '' });
    App.UI.sheet({
      title: '⚖️ Registrar peso de hoy',
      content: [
        el('div', { class: 'field' }, [el('label', {}, ['Peso (kg)']), kg]),
        el('div', { class: 'field mt-4' }, [el('label', {}, ['Cintura (cm)']), waist]),
        el('div', { class: 'hint mt-2' }, ['Pésate siempre a la misma hora, en ayunas y después del baño: así los datos son comparables.']),
        el('button', {
          class: 'btn btn-primary btn-block mt-4', onclick: function () {
            var v = +kg.value;
            if (!v || v < 20 || v > 350) { App.UI.toast('Ese peso no parece correcto', 'bad'); return; }
            P.logWeight(p, U.round(v, 1), waist.value ? +waist.value : null);
            App.Game.checkAchievements(p);
            App.UI.closeSheet();
            App.UI.toast('Peso registrado', 'ok');
            App.render();
          }
        }, ['Guardar'])
      ]
    });
  }

  function exportMenu() {
    var p = App.Store.profile();
    App.UI.sheet({
      title: '📤 Exportar datos',
      content: [
        el('div', { class: 'col gap-2' }, [
          el('button', {
            class: 'btn btn-block', onclick: function () {
              U.download('forja-copia-completa-' + U.today() + '.json', App.Store.exportAll());
              App.UI.toast('Copia de seguridad descargada', 'ok');
            }
          }, ['💾 Copia de seguridad completa']),
          el('button', {
            class: 'btn btn-block', onclick: function () {
              U.download('forja-perfil-' + U.slug(p.name) + '.json', App.Store.exportProfileFull(p));
              App.UI.toast('Perfil exportado (para moverlo a otro móvil)', 'ok');
            }
          }, ['👤 Mi perfil completo']),
          el('button', {
            class: 'btn btn-block', onclick: function () {
              U.download('forja-tarjeta-' + U.slug(p.name) + '.json', App.Store.exportCard(p));
              App.UI.toast('Tarjeta lista para tus amigos', 'ok');
            }
          }, ['🏆 Tarjeta para el ranking']),
          el('button', {
            class: 'btn btn-block', onclick: function () {
              U.download('forja-entrenos-' + U.today() + '.csv', toCsv(p));
              App.UI.toast('CSV descargado (Excel)', 'ok');
            }
          }, ['📊 Historial en CSV'])
        ]),
        el('div', { class: 'hint mt-4' }, ['Guarda la copia completa en tu Drive de vez en cuando: es tu seguro contra borrar datos del navegador.'])
      ]
    });
  }

  function toCsv(p) {
    var rows = [['fecha', 'hora', 'rutina', 'minutos', 'series', 'repeticiones', 'volumen_kg', 'kcal', 'xp', 'puntos', 'grupos']];
    (p.sessions || []).forEach(function (s) {
      rows.push([s.date, s.time, '"' + (s.routineName || '') + '"', Math.round((s.durationSec || 0) / 60),
        s.sets || 0, s.reps || 0, s.volume || 0, s.calories || 0, s.xp || 0, s.lp || 0,
        '"' + (s.groups || []).join(' ') + '"']);
    });
    return rows.map(function (r) { return r.join(';'); }).join('\n');
  }

  App.Views = App.Views || {};
  App.Views.Profile = {
    render: render, weightSheet: weightSheet, exportMenu: exportMenu,
    nameSheet: nameSheet, avatarSheet: avatarSheet
  };
})(window.App);
