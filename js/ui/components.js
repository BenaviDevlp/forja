/* ============================================================
   FORJA · components.js
   Piezas de interfaz reutilizables: avisos, modales, hojas
   inferiores, confeti, tarjetas y barras de progreso.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, el = U.el;

  /* ---------- Toast ---------- */
  function toast(msg, kind, ms) {
    var root = U.$('#toastRoot');
    var node = el('div', { class: 'toast ' + (kind || '') }, [msg]);
    root.appendChild(node);
    setTimeout(function () {
      node.classList.add('is-out');
      setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 320);
    }, ms || 2600);
    return node;
  }

  /* ---------- Modal ---------- */
  function modal(opts) {
    var root = U.$('#modalRoot');
    U.clear(root);
    root.hidden = false;
    var box = el('div', { class: 'modal' });
    if (opts.title) box.appendChild(el('h3', {}, [opts.title]));
    if (opts.text) box.appendChild(el('p', { class: 'muted' }, [opts.text]));
    if (opts.content) U.appendChildren(box, opts.content);

    var actions = el('div', { class: 'modal-actions' });
    (opts.actions || [{ label: 'Cerrar' }]).forEach(function (a) {
      actions.appendChild(el('button', {
        class: 'btn ' + (a.class || ''),
        onclick: function () {
          if (a.onClick) { if (a.onClick() === false) return; }
          if (a.keepOpen) return;
          close();
        }
      }, [a.label]));
    });
    box.appendChild(actions);
    root.appendChild(box);
    root.onclick = function (ev) { if (ev.target === root && opts.dismissable !== false) close(); };

    function close() { root.hidden = true; U.clear(root); }
    return { close: close, box: box };
  }

  function confirm(title, text, onYes, yesLabel) {
    return modal({
      title: title, text: text,
      actions: [
        { label: 'Cancelar', class: 'btn-ghost' },
        { label: yesLabel || 'Sí, adelante', class: 'btn-primary', onClick: onYes }
      ]
    });
  }

  /* ---------- Bottom sheet ---------- */
  function sheet(opts) {
    var root = U.$('#sheetRoot');
    U.clear(root);
    root.hidden = false;
    var box = el('div', { class: 'sheet' }, [el('div', { class: 'sheet-grip' })]);
    if (opts.title) box.appendChild(el('div', { class: 'row-between mb-4' }, [
      el('h3', {}, [opts.title]),
      el('button', { class: 'icon-btn', onclick: close }, ['✕'])
    ]));
    if (opts.content) U.appendChildren(box, opts.content);
    root.appendChild(box);
    root.onclick = function (ev) { if (ev.target === root) close(); };
    function close() { root.hidden = true; U.clear(root); }
    return { close: close, box: box };
  }
  function closeSheet() { var r = U.$('#sheetRoot'); r.hidden = true; U.clear(r); }

  /* ---------- Confeti / celebración ---------- */
  var fx = { raf: 0, parts: [], ctx: null };
  function confetti(amount, colors) {
    var cv = U.$('#fxCanvas');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    fx.ctx = cv.getContext('2d');
    fx.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var pal = colors || ['#ff7a18', '#ffcc00', '#22c55e', '#38bdf8', '#a855f7', '#fff'];
    for (var i = 0; i < (amount || 90); i++) {
      fx.parts.push({
        x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.4,
        vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4,
        s: 4 + Math.random() * 7, r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3,
        c: pal[Math.floor(Math.random() * pal.length)], life: 1
      });
    }
    if (!fx.raf) tickFx();
  }
  function tickFx() {
    var ctx = fx.ctx;
    if (!ctx) { fx.raf = 0; return; }
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    fx.parts.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.r += p.vr;
      if (p.y > innerHeight + 40) p.life = 0;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
      ctx.restore();
    });
    fx.parts = fx.parts.filter(function (p) { return p.life > 0; });
    if (fx.parts.length) fx.raf = requestAnimationFrame(tickFx);
    else { ctx.clearRect(0, 0, innerWidth, innerHeight); fx.raf = 0; }
  }

  /* ---------- Celebraciones ---------- */
  function celebrateLevel(level) {
    App.Sfx.levelUp(); confetti(120);
    return modal({
      dismissable: true,
      content: [el('div', { class: 'levelup' }, [
        el('div', { class: 'lu-ico' }, ['🎉']),
        el('h2', {}, ['¡Nivel ' + level + '!']),
        el('p', { class: 'muted' }, ['Sigues subiendo. Cada serie cuenta.'])
      ])],
      actions: [{ label: '¡Vamos!', class: 'btn-primary' }]
    });
  }
  function celebrateRank(rank) {
    App.Sfx.rankUp(); confetti(160, [rank.c1, rank.c2, '#fff', '#ffd94a']);
    return modal({
      dismissable: true,
      content: [el('div', { class: 'levelup' }, [
        el('div', { style: { width: '120px' }, html: App.Ranks.badge(rank, { k: 'cel' }) }),
        el('h2', {}, ['¡' + rank.label + '!']),
        el('p', { class: 'muted' }, [rank.title]),
        rank.crownsFromRank > 0
          ? el('div', { class: 'crowns' }, [new Array(rank.crownsFromRank + 1).join('👑') + ' ' + rank.crownsFromRank + ' coronas'])
          : null
      ])],
      actions: [{ label: 'Seguir subiendo', class: 'btn-primary' }]
    });
  }
  function celebrateAchievements(list) {
    if (!list || !list.length) return null;
    App.Sfx.achievement(); confetti(110);
    return modal({
      title: list.length > 1 ? '¡' + list.length + ' logros desbloqueados!' : '¡Logro desbloqueado!',
      content: list.map(function (a) {
        return el('div', { class: 'tip-card mt-2' }, [
          el('div', { class: 'e' }, [a.e]),
          el('div', {}, [
            el('b', {}, [a.n]),
            el('div', { class: 'hint' }, [a.d]),
            el('div', { class: 'pill brand mt-2' }, ['+' + a.xp + ' XP · +' + a.lp + ' pts'])
          ])
        ]);
      }),
      actions: [{ label: 'Genial', class: 'btn-primary' }]
    });
  }

  /* ---------- Piezas ---------- */
  function stat(value, label, cls) {
    return el('div', { class: 'stat ' + (cls || '') }, [
      el('div', { class: 'stat-v' }, [value]),
      el('div', { class: 'stat-l' }, [label])
    ]);
  }
  function bar(pct, cls, thin) {
    return el('div', { class: 'bar' + (thin ? ' thin' : '') }, [
      el('div', { class: 'bar-fill ' + (cls || ''), style: { width: U.clamp(pct, 0, 100) + '%' } })
    ]);
  }
  function pill(text, cls) { return el('span', { class: 'pill ' + (cls || '') }, [text]); }
  function levelDots(lvl) {
    return el('span', { class: 'level-dots' }, [1, 2, 3].map(function (i) {
      return el('i', { class: i <= lvl ? 'on' : '' });
    }));
  }
  function sectionTitle(title, actionLabel, onAction) {
    return el('div', { class: 'section-title' }, [
      el('h3', {}, [title]),
      actionLabel ? el('button', { class: 'link-btn', onclick: onAction }, [actionLabel]) : null
    ]);
  }
  function empty(icon, title, text, actionLabel, onAction) {
    return el('div', { class: 'empty' }, [
      el('div', { class: 'ico' }, [icon]),
      el('strong', {}, [title]),
      text ? el('div', { class: 'hint' }, [text]) : null,
      actionLabel ? el('button', { class: 'btn btn-primary btn-sm mt-2', onclick: onAction }, [actionLabel]) : null
    ]);
  }

  /** Tarjeta compacta de ejercicio */
  function exCard(ex, onClick, profile) {
    var focus = App.Art.focusOf(ex.group, ex.pattern);
    var fav = profile && profile.favorites && profile.favorites.indexOf(ex.id) >= 0;
    return el('button', { class: 'ex-card' + (fav ? ' is-fav' : ''), onclick: onClick }, [
      el('div', { class: 'ex-art', html: App.Art.art(ex.pattern, { focus: focus }) }),
      el('div', { class: 'grow' }, [
        el('div', { class: 'n' }, [(fav ? '⭐ ' : '') + ex.name]),
        el('div', { class: 'm' }, [
          pill(App.Ex.groupEmoji(ex.group) + ' ' + App.Ex.groupName(ex.group)),
          pill(ex.type === 'time' ? '⏱ ' + (ex.def.sec || 30) + 's' : '✖ ' + (ex.def.reps || 10)),
          levelDots(ex.lvl)
        ])
      ]),
      el('div', { class: 'go' }, ['›'])
    ]);
  }

  /** Tarjeta de rutina */
  function routineCard(r, profile, onClick) {
    var mins = App.Routines.minutes(r, profile);
    var can = App.Routines.canDo(r, profile);
    var n = App.Routines.items(r, profile).length;
    return el('button', { class: 'routine-card', onclick: onClick }, [
      el('div', { class: 'rc-ico' }, [r.emoji]),
      el('h4', {}, [r.name]),
      el('div', { class: 'hint' }, [r.desc]),
      el('div', { class: 'rc-meta' }, [
        pill('⏱ ' + mins + ' min'),
        pill('🎬 ' + n + ' ejercicios'),
        can < 1 ? pill('⚠️ falta material', 'warn') : pill('✔ puedes hacerla', 'ok')
      ])
    ]);
  }

  /** Fila de clasificación */
  function lbRow(row, meId, metricKey, metricLabel) {
    var top = row.pos <= 3 ? ' top' + row.pos : '';
    return el('div', { class: 'lb-row' + (row.id === meId ? ' is-me' : '') + top }, [
      el('div', { class: 'lb-pos' }, [row.pos <= 3 ? ['🥇', '🥈', '🥉'][row.pos - 1] : row.pos]),
      el('span', { class: 'avatar sm' }, [row.avatar]),
      el('div', { class: 'grow' }, [
        el('div', { class: 'lb-name' }, [row.name + (row.local ? '' : ' ·')]),
        el('div', { class: 'lb-sub' }, [
          row.rank + ' · Nv ' + row.level + ' · 👑' + row.crowns + ' · 🔥' + row.streak
        ])
      ]),
      el('div', { class: 'lb-val' }, [
        el('b', {}, [U.nfShort(row[metricKey] || 0)]),
        el('div', { class: 'lb-sub' }, [metricLabel])
      ])
    ]);
  }

  App.UI = {
    toast: toast, modal: modal, confirm: confirm, sheet: sheet, closeSheet: closeSheet,
    confetti: confetti, celebrateLevel: celebrateLevel, celebrateRank: celebrateRank,
    celebrateAchievements: celebrateAchievements,
    stat: stat, bar: bar, pill: pill, levelDots: levelDots, sectionTitle: sectionTitle,
    empty: empty, exCard: exCard, routineCard: routineCard, lbRow: lbRow
  };
})(window.App);
