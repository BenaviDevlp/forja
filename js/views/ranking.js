/* ============================================================
   FORJA · views/ranking.js
   Competencia con tus amigos. Como todo es local, los amigos se
   añaden importando su "tarjeta" (archivo o texto). También sirve
   para varios perfiles en el mismo dispositivo.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, el = U.el;

  var metric = 'lp';
  var METRICS = [
    { k: 'lp', n: '⚡ Puntos', key: 'lp', label: 'puntos' },
    { k: 'week', n: '📅 Semana', key: 'week', label: 'pts esta semana' },
    { k: 'streak', n: '🔥 Racha', key: 'streak', label: 'días' },
    { k: 'xp', n: '📈 XP', key: 'xp', label: 'XP' },
    { k: 'volume', n: '🏋️ Volumen', key: 'volume', label: 'kg' },
    { k: 'sessions', n: '🏁 Entrenos', key: 'sessions', label: 'sesiones' }
  ];

  function render(host) {
    var me = App.Store.profile();
    var m = METRICS.filter(function (x) { return x.k === metric; })[0] || METRICS[0];
    var rows = App.Game.leaderboard(metric);
    var myRow = rows.filter(function (r) { return r.id === me.id; })[0];
    U.clear(host);

    host.appendChild(el('div', { class: 'row-between' }, [
      el('h2', {}, ['Ranking']),
      App.UI.pill(rows.length + ' participantes', 'brand')
    ]));

    /* ---------- Reto de la semana ---------- */
    var daysLeft = 7 - U.dowIndex(U.today());
    host.appendChild(el('div', { class: 'card hero' }, [
      el('div', { class: 'row-between' }, [
        el('div', {}, [
          el('div', { class: 'stat-l' }, ['Reto de la semana']),
          el('h3', { class: 'mt-2' }, ['🏆 Quien sume más puntos'])
        ]),
        el('div', { class: 'center' }, [
          el('div', { class: 'stat-v' }, [String(daysLeft)]),
          el('div', { class: 'stat-l' }, [daysLeft === 1 ? 'día' : 'días'])
        ])
      ]),
      el('div', { class: 'hint mt-2' }, ['Termina el domingo a medianoche. El ganador se lleva una corona 👑 (dásela a mano en el perfil).']),
      el('div', { class: 'col gap-2 mt-4' }, App.Game.leaderboard('week').slice(0, 3).map(function (r) {
        return App.UI.lbRow(r, me.id, 'week', 'pts semana');
      }))
    ]));

    /* ---------- Mi tarjeta ---------- */
    var rank = App.Ranks.rankFromLp(me.lp);
    var lvl = App.Ranks.levelFromXp(me.xp);
    host.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'rank-row' }, [
        el('div', { class: 'rank-badge', html: App.Ranks.badge(rank, { k: 'lb' }) }),
        el('div', { class: 'grow' }, [
          el('div', { class: 'row-between' }, [
            el('div', {}, [
              el('div', { class: 'rank-name' }, [me.avatar + ' ' + me.name]),
              el('div', { class: 'hint' }, [rank.label + ' · Nivel ' + lvl.level])
            ]),
            myRow ? el('div', { class: 'center' }, [
              el('div', { class: 'stat-v' }, ['#' + myRow.pos]),
              el('div', { class: 'stat-l' }, ['puesto'])
            ]) : null
          ]),
          App.UI.bar(rank.progress * 100),
          el('div', { class: 'row gap-2 mt-2 wrap' }, [
            App.UI.pill('👑 ' + App.Ranks.crownsOf(me) + ' coronas', 'warn'),
            App.UI.pill('🔥 ' + me.streak.current + ' de racha'),
            App.UI.pill('⚡ ' + U.nf(me.lp) + ' pts', 'brand')
          ])
        ])
      ]),
      el('div', { class: 'row gap-2 mt-4 wrap' }, [
        el('button', { class: 'btn btn-primary grow', onclick: shareCard }, ['📤 Compartir mi tarjeta']),
        el('button', { class: 'btn grow', onclick: importSheet }, ['📥 Añadir amigo'])
      ])
    ]));

    /* ---------- Clasificación ---------- */
    host.appendChild(el('div', { class: 'seg' }, METRICS.map(function (o) {
      return el('button', {
        class: metric === o.k ? 'is-active' : '',
        onclick: function () { metric = o.k; App.Sfx.click(); render(host); }
      }, [o.n]);
    })));

    if (rows.length < 2) {
      host.appendChild(App.UI.empty('👥', 'Todavía compites solo',
        'Comparte tu tarjeta con tus amigos y pídeles la suya para verla aquí.',
        '📤 Compartir mi tarjeta', shareCard));
    }
    host.appendChild(el('div', { class: 'col gap-2' }, rows.map(function (r) {
      var row = App.UI.lbRow(r, me.id, m.key, m.label);
      row.style.cursor = 'pointer';
      row.onclick = function () { detailSheet(r); };
      return row;
    })));

    /* ---------- Tabla comparativa ---------- */
    host.appendChild(el('div', { class: 'card' }, [
      el('h4', {}, ['📊 Tabla comparativa']),
      el('div', { class: 'table-wrap mt-2' }, [
        el('table', { class: 'table' }, [
          el('thead', {}, [el('tr', {}, [
            el('th', {}, ['Atleta']), el('th', {}, ['Rango']), el('th', {}, ['Nv']),
            el('th', {}, ['Pts']), el('th', {}, ['Semana']), el('th', {}, ['🔥']),
            el('th', {}, ['Entrenos']), el('th', {}, ['👑']), el('th', {}, ['🏅'])
          ])]),
          el('tbody', {}, rows.map(function (r) {
            return el('tr', { class: r.id === me.id ? 'is-me' : '' }, [
              el('td', {}, [r.avatar + ' ' + r.name]),
              el('td', {}, [r.rank]),
              el('td', {}, [String(r.level)]),
              el('td', {}, [U.nf(r.lp)]),
              el('td', {}, [U.nf(r.week)]),
              el('td', {}, [String(r.streak)]),
              el('td', {}, [String(r.sessions)]),
              el('td', {}, [String(r.crowns)]),
              el('td', {}, [String(r.achievements)])
            ]);
          }))
        ])
      ]),
      el('div', { class: 'hint mt-2' }, ['Los datos de tus amigos son de la última tarjeta que importaste. Pídeles que te la manden otra vez para actualizar.'])
    ]));

    /* ---------- Perfiles locales ---------- */
    host.appendChild(App.UI.sectionTitle('👤 Perfiles en este dispositivo'));
    host.appendChild(el('div', { class: 'col gap-2' }, App.Store.profiles().map(function (pf) {
      var isMe = pf.id === me.id;
      return el('div', { class: 'lb-row' + (isMe ? ' is-me' : '') }, [
        el('span', { class: 'avatar sm' }, [pf.avatar]),
        el('div', { class: 'grow' }, [
          el('div', { class: 'lb-name' }, [pf.name]),
          el('div', { class: 'lb-sub' }, [App.Ranks.rankFromLp(pf.lp).label + ' · ' + (pf.sessions || []).length + ' entrenos'])
        ]),
        isMe ? App.UI.pill('activo', 'ok') : el('button', {
          class: 'btn btn-sm', onclick: function () {
            App.Store.switchProfile(pf.id);
            App.UI.toast('Ahora entrenas como ' + pf.name, 'ok');
            App.render(); App.refreshTop();
          }
        }, ['Cambiar'])
      ]);
    })));
    host.appendChild(el('button', {
      class: 'btn btn-block', onclick: function () { App.newProfile(); }
    }, ['➕ Añadir otro perfil (para un amigo que entrene aquí)']));
  }

  /* ---------- Detalle de un participante ---------- */
  function detailSheet(r) {
    var rank = r.rankObj || App.Ranks.rankFromLp(r.lp);
    App.UI.sheet({
      title: r.avatar + ' ' + r.name,
      content: [
        el('div', { class: 'rank-row' }, [
          el('div', { class: 'rank-badge', html: App.Ranks.badge(rank, { k: 'd' + r.id }) }),
          el('div', { class: 'grow' }, [
            el('div', { class: 'rank-name' }, [r.rank]),
            el('div', { class: 'hint' }, ['Nivel ' + r.level + ' · ' + U.nf(r.xp) + ' XP']),
            App.UI.bar(rank.progress * 100)
          ])
        ]),
        el('div', { class: 'stat-grid mt-4' }, [
          App.UI.stat(U.nf(r.lp), 'Puntos', 'brand'),
          App.UI.stat(U.nf(r.week), 'Semana', 'info'),
          App.UI.stat('🔥 ' + r.streak, 'Racha', 'ok'),
          App.UI.stat('👑 ' + r.crowns, 'Coronas', 'warn'),
          App.UI.stat(U.nf(r.sessions), 'Entrenos'),
          App.UI.stat(U.nfShort(r.volume) + ' kg', 'Volumen', 'purple'),
          App.UI.stat(U.nf(r.minutes), 'Minutos'),
          App.UI.stat(U.nf(r.achievements), 'Logros')
        ]),
        !r.local ? el('div', { class: 'hint mt-4' }, ['Tarjeta importada' + (r.updatedAt ? ' el ' + new Date(r.updatedAt).toLocaleDateString('es-ES') : '') + '.']) : null,
        !r.local ? el('button', {
          class: 'btn btn-danger btn-block mt-4', onclick: function () {
            App.UI.confirm('¿Quitar a ' + r.name + '?', 'Puedes volver a importar su tarjeta cuando quieras.', function () {
              App.Store.removeRival(r.id);
              App.UI.closeSheet();
              App.render();
            }, 'Quitar');
          }
        }, ['Quitar del ranking']) : null
      ]
    });
  }

  /* ---------- Compartir tarjeta ---------- */
  function shareCard() {
    var me = App.Store.profile();
    var json = App.Store.exportCard(me);
    var rank = App.Ranks.rankFromLp(me.lp);
    var s = App.Game.stats(me);
    var text = [
      '🔥 FORJA · ' + me.avatar + ' ' + me.name,
      'Rango: ' + rank.label + ' (' + U.nf(me.lp) + ' pts) · Nivel ' + App.Ranks.levelFromXp(me.xp).level,
      'Racha: ' + me.streak.current + ' días · Mejor: ' + me.streak.best,
      'Entrenos: ' + s.sessions + ' · ' + U.nf(s.minutes) + ' min · ' + U.nfShort(s.volume) + ' kg',
      'Coronas: ' + s.crowns + ' · Logros: ' + Object.keys(me.achievements).length,
      '¿Me superas?'
    ].join('\n');

    App.UI.sheet({
      title: '📤 Compartir mi tarjeta',
      content: [
        el('div', { class: 'card flat' }, [el('pre', { style: { whiteSpace: 'pre-wrap', margin: '0', fontSize: '13px' } }, [text])]),
        el('div', { class: 'row gap-2 mt-4 wrap' }, [
          navigator.share ? el('button', {
            class: 'btn btn-primary grow', onclick: function () {
              navigator.share({ title: 'Mi progreso en FORJA', text: text }).catch(function () { });
            }
          }, ['Compartir texto']) : null,
          el('button', {
            class: 'btn grow', onclick: function () {
              U.copyText(text).then(function () { App.UI.toast('Texto copiado', 'ok'); });
            }
          }, ['Copiar resumen'])
        ]),
        el('div', { class: 'note info mt-4' }, [
          el('div', { class: 'i' }, ['ℹ️']),
          el('div', {}, ['Para que aparezcas en SU ranking, mándale el archivo de tarjeta y que lo importe.'])
        ]),
        el('div', { class: 'row gap-2 mt-2 wrap' }, [
          el('button', {
            class: 'btn btn-primary grow', onclick: function () {
              U.download('forja-tarjeta-' + U.slug(me.name) + '.json', json);
              App.UI.toast('Archivo descargado: mándalo por WhatsApp', 'ok', 3500);
            }
          }, ['⬇️ Descargar tarjeta']),
          el('button', {
            class: 'btn grow', onclick: function () {
              U.copyText(json).then(function () { App.UI.toast('Tarjeta copiada al portapapeles', 'ok'); });
            }
          }, ['Copiar tarjeta'])
        ])
      ]
    });
  }

  /* ---------- Importar amigo ---------- */
  function importSheet() {
    var ta = el('textarea', { class: 'input', rows: '6', placeholder: 'Pega aquí la tarjeta que te ha enviado tu amigo…' });
    var file = el('input', {
      type: 'file', accept: '.json,application/json', class: 'input',
      onchange: function (e) {
        var f = e.target.files[0];
        if (!f) return;
        var fr = new FileReader();
        fr.onload = function () { doImport(String(fr.result)); };
        fr.readAsText(f);
      }
    });
    App.UI.sheet({
      title: '📥 Añadir amigo al ranking',
      content: [
        el('div', { class: 'hint' }, ['Pídele que entre en Ranking → Compartir mi tarjeta → Descargar tarjeta, y te mande el archivo.']),
        el('div', { class: 'field mt-4' }, [el('label', {}, ['Desde archivo']), file]),
        el('div', { class: 'field mt-4' }, [el('label', {}, ['O pegando el texto']), ta]),
        el('button', {
          class: 'btn btn-primary btn-block mt-4',
          onclick: function () { doImport(ta.value); }
        }, ['Importar'])
      ]
    });
  }

  function doImport(text) {
    if (!text || !text.trim()) { App.UI.toast('No hay nada que importar', 'bad'); return; }
    try {
      var res = App.Store.importJson(text);
      App.UI.closeSheet();
      App.UI.toast('✅ ' + res.msg, 'ok', 3200);
      App.Sfx.achievement();
      App.Game.checkAchievements(App.Store.profile());
      App.render(); App.refreshTop();
    } catch (e) {
      App.UI.toast('Ese texto no es una tarjeta válida', 'bad', 3200);
    }
  }

  App.Views = App.Views || {};
  App.Views.Ranking = { render: render, shareCard: shareCard, importSheet: importSheet };
})(window.App);
