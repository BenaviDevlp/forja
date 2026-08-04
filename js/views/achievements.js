/* ============================================================
   FORJA · views/achievements.js
   Logros con progreso, escalera de rangos y coronas.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, el = U.el;

  var filter = 'all';

  function render(host) {
    var p = App.Store.profile();
    var list = App.Game.achievementProgress(p);
    var doneList = list.filter(function (x) { return x.done; });
    var pctDone = list.length ? (doneList.length / list.length) * 100 : 0;
    var rank = App.Ranks.rankFromLp(p.lp);
    var crowns = App.Ranks.crownsOf(p);
    U.clear(host);

    host.appendChild(el('div', { class: 'row-between' }, [
      el('h2', {}, ['Logros y rangos']),
      App.UI.pill(doneList.length + '/' + list.length, 'brand')
    ]));

    /* ---------- Resumen ---------- */
    host.appendChild(el('div', { class: 'card hero' }, [
      el('div', { class: 'rank-row' }, [
        el('div', { class: 'rank-badge', html: App.Ranks.badge(rank, { k: 'ach' }) }),
        el('div', { class: 'grow' }, [
          el('div', { class: 'rank-name' }, [rank.label]),
          el('div', { class: 'hint' }, [rank.title]),
          App.UI.bar(rank.progress * 100),
          el('div', { class: 'row gap-2 mt-2 wrap' }, [
            App.UI.pill('👑 ' + crowns + ' coronas', 'warn'),
            App.UI.pill('⚡ ' + U.nf(p.lp) + ' pts', 'brand'),
            App.UI.pill('🏅 ' + doneList.length + ' logros', 'ok')
          ])
        ])
      ]),
      el('div', { class: 'mt-4' }, [
        el('div', { class: 'row-between' }, [
          el('small', { class: 'dim' }, ['Progreso de la colección']),
          el('small', { class: 'dim' }, [Math.round(pctDone) + '%'])
        ]),
        App.UI.bar(pctDone, 'ok')
      ])
    ]));

    /* ---------- Escalera de rangos ---------- */
    host.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'card-h' }, [
        el('h4', {}, ['🪜 Escalera de rangos']),
        App.UI.pill('4 divisiones por rango')
      ]),
      el('div', { class: 'scroll-x' }, App.Ranks.TIERS.map(function (t, i) {
        var reached = rank.tierIndex >= i;
        var lpStart = App.Ranks.TIER_START[i];
        return el('div', {
          class: 'card flat center', style: {
            width: '124px', opacity: reached ? '1' : '.5',
            borderColor: rank.tierIndex === i ? 'var(--brand)' : 'var(--line)'
          }
        }, [
          el('div', {
            style: { width: '58px', margin: '0 auto' },
            html: App.Ranks.badge({
              tierIndex: i, tierKey: t.key, c1: t.c1, c2: t.c2, label: t.name,
              division: 1, divisionRoman: 'I', isLegend: i === App.Ranks.TIERS.length - 1
            }, { k: 'lad' + i })
          }),
          el('b', { style: { fontSize: '13px' } }, [t.name]),
          el('div', { class: 'hint' }, [U.nf(lpStart) + ' pts']),
          reached ? App.UI.pill('👑', 'warn') : null
        ]);
      })),
      el('div', { class: 'hint mt-2' }, [
        'Cada rango tiene 4 divisiones (IV → I). Al completar un rango entero ganas una corona 👑. ' +
        'Los puntos se ganan entrenando, con misiones y con logros; no bajan nunca.'
      ])
    ]));

    /* ---------- Filtro ---------- */
    host.appendChild(el('div', { class: 'seg' }, [
      ['all', 'Todos'], ['done', '✅ Conseguidos'], ['near', '🔥 Casi'], ['todo', '🔒 Pendientes']
    ].map(function (o) {
      return el('button', {
        class: filter === o[0] ? 'is-active' : '',
        onclick: function () { filter = o[0]; App.Sfx.click(); render(host); }
      }, [o[1]]);
    })));

    /* ---------- Por categorías ---------- */
    App.Achievements.CATS.forEach(function (cat) {
      var items = list.filter(function (x) { return x.ac.cat === cat.key; }).filter(passFilter);
      if (!items.length) return;
      var doneN = list.filter(function (x) { return x.ac.cat === cat.key && x.done; }).length;
      var totalN = list.filter(function (x) { return x.ac.cat === cat.key; }).length;
      host.appendChild(App.UI.sectionTitle(cat.e + ' ' + cat.name + ' · ' + doneN + '/' + totalN));
      host.appendChild(el('div', { class: 'ach-grid' }, items.map(function (x) {
        return el('button', {
          class: 'ach' + (x.done ? ' is-on' : ''),
          onclick: function () { detail(x); }
        }, [
          el('div', { class: 'ico' }, [x.ac.e]),
          el('b', {}, [x.ac.n]),
          el('small', {}, [x.done ? '✅ ' + U.relDate(x.date) : U.nf(Math.min(x.value, x.target)) + ' / ' + U.nf(x.target)]),
          !x.done ? el('div', { class: 'ach-bar' }, [App.UI.bar(x.progress * 100, '', true)]) : null
        ]);
      })));
    });

    host.appendChild(el('div', { class: 'note info' }, [
      el('div', { class: 'i' }, ['👑']),
      el('div', {}, ['Las coronas también se pueden dar a mano: si ganas el reto semanal del grupo, añádete una desde tu perfil.'])
    ]));
  }

  function passFilter(x) {
    if (filter === 'done') return x.done;
    if (filter === 'todo') return !x.done;
    if (filter === 'near') return !x.done && x.progress >= 0.4;
    return true;
  }

  function detail(x) {
    App.UI.modal({
      title: x.ac.e + ' ' + x.ac.n,
      text: x.ac.d,
      content: [
        el('div', { class: 'row-between mt-4' }, [
          el('small', { class: 'dim' }, ['Progreso']),
          el('small', { class: 'dim' }, [U.nf(Math.min(x.value, x.target)) + ' / ' + U.nf(x.target)])
        ]),
        App.UI.bar(x.progress * 100, x.done ? 'ok' : ''),
        el('div', { class: 'row gap-2 mt-4 wrap' }, [
          App.UI.pill('+' + x.ac.xp + ' XP', 'brand'),
          App.UI.pill('+' + x.ac.lp + ' puntos', 'info'),
          x.done ? App.UI.pill('Conseguido el ' + U.prettyDate(x.date), 'ok') : App.UI.pill('Pendiente', 'warn')
        ])
      ],
      actions: [{ label: 'Cerrar', class: 'btn-primary' }]
    });
  }

  App.Views = App.Views || {};
  App.Views.Achievements = { render: render };
})(window.App);
