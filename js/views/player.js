/* ============================================================
   FORJA · views/player.js
   Reproductor de entrenamiento: cronómetro de sesión, contador de
   repeticiones, temporizador de series por tiempo, descansos con
   avisos sonoros, registro de peso y resumen final con consejos.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, el = U.el;

  var host = null, st = null, tick = null, wakeLock = null;
  var C = 2 * Math.PI * 95;   // circunferencia del anillo

  /* ---------- Arranque ---------- */
  function start(routine, opts) {
    opts = opts || {};
    var profile = App.Store.profile();
    var items = App.Routines.items(routine, profile);
    if (!items.length) { App.UI.toast('Esa rutina no tiene ejercicios disponibles', 'bad'); return; }

    host = U.$('#view-player');
    st = {
      routine: routine, items: items, profile: profile,
      idx: 0, setIdx: 0,
      logs: items.map(function () { return []; }),
      phase: 'ready',
      startedAt: Date.now(),
      pausedAt: null, pausedTotal: 0,
      endAt: 0, left: 0, running: false,
      count: 0, countMode: 'target',
      lastWeights: profile.lastWeights || {},
      result: null
    };
    host.hidden = false;
    document.body.style.overflow = 'hidden';
    App.Sfx.unlock();
    requestWakeLock();
    render();
    startTick();
    document.addEventListener('keydown', onKey);
  }

  function close(force) {
    if (!force && st && st.phase !== 'summary' && anyWork()) {
      App.UI.confirm('¿Salir del entreno?', 'Perderás las series que no hayas guardado.', function () { close(true); }, 'Sí, salir');
      return;
    }
    stopTick();
    releaseWakeLock();
    document.removeEventListener('keydown', onKey);
    document.body.style.overflow = '';
    if (host) { host.hidden = true; U.clear(host); }
    st = null;
    App.render();
  }

  function anyWork() {
    return st.logs.some(function (l) { return l.length; });
  }

  /* ---------- Utilidades de estado ---------- */
  function cur() { return st.items[st.idx]; }
  function totalSets() { return U.sum(st.items, function (i) { return i.sets; }); }
  function doneSets() { return U.sum(st.logs, function (l) { return l.length; }); }
  function elapsed() { return Math.round((Date.now() - st.startedAt - st.pausedTotal) / 1000); }
  function lastWeight(exId) { return st.lastWeights[exId] || 0; }

  /* ---------- Bucle de tiempo ---------- */
  function startTick() {
    stopTick();
    tick = setInterval(function () {
      if (!st) return;
      if ((st.phase === 'work' || st.phase === 'rest' || st.phase === 'countdown') && st.running) {
        var left = Math.max(0, Math.round((st.endAt - Date.now()) / 1000));
        var changed = left !== st.left;
        st.left = left;
        if (changed) {
          if (st.phase === 'countdown') {
            if (left > 0) { App.Sfx.tick(); }
            else { App.Sfx.go(); beginWorkTimer(); return; }
          } else if (left <= 3 && left > 0) {
            App.Sfx.tick();
          } else if (left === 0) {
            if (st.phase === 'work') { App.Sfx.setDone(); U.vibrate([120, 60, 120]); completeSet(cur().sec); return; }
            if (st.phase === 'rest') { App.Sfx.restEnd(); U.vibrate([200, 80, 200]); goWork(); return; }
          }
        }
        paint();
      } else {
        paintClock();
      }
    }, 250);
  }
  function stopTick() { if (tick) { clearInterval(tick); tick = null; } }

  /* ---------- Pantalla ---------- */
  function render() {
    U.clear(host);
    if (st.phase === 'summary') { renderSummary(); return; }

    var item = cur();
    var ex = item.ex;

    /* cabecera */
    host.appendChild(el('div', { class: 'pl-top' }, [
      el('button', { class: 'icon-btn', title: 'Salir', onclick: function () { close(false); } }, ['✕']),
      el('div', { class: 't' }, [
        el('b', { class: 'ellipsis' }, [st.routine.emoji + ' ' + st.routine.name]),
        el('small', { id: 'plClock' }, [U.mmss(elapsed()) + ' · ' + doneSets() + '/' + totalSets() + ' series'])
      ]),
      el('button', {
        class: 'icon-btn', title: 'Lista de ejercicios',
        onclick: showList
      }, ['📋'])
    ]));

    var prog = el('div', { class: 'pl-progress' });
    st.items.forEach(function (i, n) {
      for (var s = 0; s < i.sets; s++) {
        var cls = (st.logs[n].length > s) ? 'done' : (n === st.idx && s === st.logs[n].length ? 'now' : '');
        prog.appendChild(el('i', { class: cls }));
      }
    });
    host.appendChild(prog);

    var body = el('div', { class: 'pl-body' });
    host.appendChild(body);

    /* arte + título (el muñeco hace el movimiento del ejercicio) */
    body.appendChild(el('div', {
      class: 'pl-art',
      html: App.Art.art(ex.pattern, { focus: App.Art.focusOf(ex.group, ex.pattern), animate: true })
    }));
    body.appendChild(el('div', { class: 'pl-title' }, [
      el('h2', {}, [ex.name]),
      el('div', { class: 's' }, [
        App.Ex.groupEmoji(ex.group) + ' ' + App.Ex.groupName(ex.group) +
        (ex.unil ? ' · por cada lado' : '') +
        ' · Serie ' + (st.logs[st.idx].length + 1) + ' de ' + item.sets
      ])
    ]));

    /* chips de series */
    var chips = el('div', { class: 'set-chips' });
    for (var s = 0; s < item.sets; s++) {
      var log = st.logs[st.idx][s];
      var cls = log ? 'is-done' : (s === st.logs[st.idx].length ? 'is-now' : '');
      chips.appendChild(el('div', { class: 'set-chip ' + cls }, [
        log ? (ex.type === 'time' ? log.sec + 's' : String(log.reps)) : String(s + 1)
      ]));
    }
    body.appendChild(chips);

    if (st.phase === 'rest') renderRest(body);
    else if (st.phase === 'countdown') renderCountdown(body);
    else renderWork(body, item, ex);

    /* consejos rápidos */
    if (st.phase === 'ready' || st.phase === 'work') {
      var tipWrap = el('details', { class: 'card flat' }, [
        el('summary', { style: { cursor: 'pointer', fontWeight: '800' } }, ['Cómo se hace bien']),
        el('ol', { class: 'steps mt-2' }, ex.steps.map(function (s2) { return el('li', {}, [s2]); })),
        ex.tips.length ? el('div', { class: 'note ok mt-2' }, [el('div', { class: 'i' }, ['💡']), el('div', {}, [ex.tips[0]])]) : null,
        ex.err ? el('div', { class: 'note warn mt-2' }, [el('div', { class: 'i' }, ['⚠️']), el('div', {}, [ex.err])]) : null
      ]);
      body.appendChild(tipWrap);
    }
  }

  /* ---------- Fase de trabajo ---------- */
  function renderWork(body, item, ex) {
    if (ex.type === 'time') {
      var target = item.sec;
      st.left = st.running ? st.left : target;
      body.appendChild(ring(st.left, target, 'Aguanta'));
      body.appendChild(el('div', { class: 'counter-row mt-2' }, [
        el('button', { class: 'btn btn-icon', title: 'Quitar 10 s', onclick: function () { addTime(-10); } }, ['−10']),
        el('button', {
          class: 'btn btn-primary btn-lg grow',
          onclick: function () { st.running ? pauseWork() : (st.phase === 'work' ? resumeWork() : beginSet()); }
        }, [st.running ? '⏸ Pausar' : (st.phase === 'work' ? '▶ Seguir' : '▶ Empezar serie')]),
        el('button', { class: 'btn btn-icon', title: 'Añadir 10 s', onclick: function () { addTime(10); } }, ['+10'])
      ]));
      body.appendChild(el('button', {
        class: 'btn btn-ghost btn-block mt-2',
        onclick: function () { completeSet(Math.max(1, target - st.left)); }
      }, ['Terminar serie ahora']));
    } else {
      var targetReps = item.reps;
      if (st.count === 0 && st.countMode === 'target') st.count = targetReps;
      body.appendChild(el('div', { class: 'counter' }, [
        el('div', { class: 'lab' }, [st.countMode === 'tap' ? 'Toca para contar' : 'Repeticiones (objetivo ' + targetReps + ')']),
        el('div', { class: 'counter-row mt-2' }, [
          el('button', { class: 'btn btn-icon', onclick: function () { bump(-1); } }, ['−']),
          el('div', { class: 'big', id: 'plCount', style: { minWidth: '110px', textAlign: 'center' } }, [String(st.count)]),
          el('button', { class: 'btn btn-icon', onclick: function () { bump(1); } }, ['+'])
        ]),
        el('button', {
          class: 'btn btn-sm btn-ghost mt-2',
          onclick: function () {
            st.countMode = st.countMode === 'tap' ? 'target' : 'tap';
            st.count = st.countMode === 'tap' ? 0 : item.reps;
            render();
          }
        }, [st.countMode === 'tap' ? 'Volver al objetivo' : '👆 Contar tocando'])
      ]));

      if (st.countMode === 'tap') {
        body.appendChild(el('button', {
          class: 'counter-tap',
          onclick: function () { bump(1); App.Sfx.rep(); U.vibrate(20); }
        }, [
          el('div', { class: 'big' }, ['+1']),
          el('div', { class: 'hint' }, ['Toca aquí en cada repetición'])
        ]));
      }
    }

    if (ex.load >= 1) {
      body.appendChild(el('div', { class: 'field' }, [
        el('label', {}, ['Peso usado (kg) — opcional']),
        el('input', {
          class: 'input', type: 'number', inputmode: 'decimal', step: '0.5', min: '0',
          value: lastWeight(ex.id) || '', placeholder: '0 = solo peso corporal',
          oninput: function (e) { st.lastWeights[ex.id] = +e.target.value || 0; }
        })
      ]));
    }

    var foot = el('div', { class: 'pl-foot' }, [
      el('button', { class: 'btn btn-ghost', onclick: skipExercise }, ['Saltar ejercicio']),
      ex.type === 'time' && st.phase !== 'work'
        ? el('button', { class: 'btn btn-primary', onclick: beginSet }, ['Empezar ▶'])
        : el('button', {
          class: 'btn btn-ok', onclick: function () {
            completeSet(ex.type === 'time' ? item.sec : st.count);
          }
        }, ['Serie hecha ✓'])
    ]);
    host.appendChild(foot);
  }

  function bump(d) {
    st.count = U.clamp(st.count + d, 0, 999);
    var n = U.$('#plCount');
    if (n) n.textContent = String(st.count);
  }
  function addTime(d) {
    var item = cur();
    if (st.running) { st.endAt += d * 1000; st.left = Math.max(0, Math.round((st.endAt - Date.now()) / 1000)); }
    else { st.left = U.clamp(st.left + d, 5, 3600); item.sec = st.left; }
    paint();
  }

  function beginSet() {
    var cd = App.Store.setting('countdownStart');
    if (cd > 0) {
      st.phase = 'countdown';
      st.left = cd; st.endAt = Date.now() + cd * 1000 + 400; st.running = true;
      App.Sfx.say('Preparado');
      render();
    } else beginWorkTimer();
  }
  function beginWorkTimer() {
    var item = cur();
    st.phase = 'work'; st.running = true;
    st.left = item.sec;
    st.endAt = Date.now() + item.sec * 1000 + 200;
    render();
  }
  function pauseWork() { st.running = false; st.pauseLeft = st.left; render(); }
  function resumeWork() { st.running = true; st.endAt = Date.now() + st.left * 1000 + 200; render(); }

  /* ---------- Completar serie ---------- */
  function completeSet(value) {
    var item = cur(), ex = item.ex;
    var entry = ex.type === 'time'
      ? { sec: Math.max(1, Math.round(value || item.sec)) }
      : { reps: Math.max(0, Math.round(value || 0)) };
    var w = st.lastWeights[ex.id] || 0;
    if (w > 0) entry.weight = w;
    if (ex.type !== 'time' && entry.reps === 0) { App.UI.toast('Anota al menos 1 repetición', 'bad'); return; }

    st.logs[st.idx].push(entry);
    st.running = false;
    st.count = 0; st.countMode = 'target';
    App.Sfx.setDone();
    App.Store.profile().lastWeights = st.lastWeights;
    App.Store.save();

    var isLastSet = st.logs[st.idx].length >= item.sets;
    var isLastEx = st.idx >= st.items.length - 1;
    if (isLastSet && isLastEx) { finish(); return; }
    goRest(isLastSet);
  }

  function goRest(advance) {
    var item = cur();
    if (advance) st.idx++;
    st.phase = 'rest';
    var rest = item.rest || 60;
    st.left = rest; st.endAt = Date.now() + rest * 1000 + 200;
    st.running = App.Store.setting('restAutoStart') !== false;
    render();
  }
  function goWork() {
    st.phase = 'ready'; st.running = false; st.count = 0;
    var ex = cur().ex;
    App.Sfx.say(ex.name);
    render();
  }

  function renderRest(body) {
    var nextItem = cur();
    body.appendChild(ring(st.left, Math.max(1, nextItem.rest || 60), 'Descanso', true));
    body.appendChild(el('div', { class: 'counter-row mt-2' }, [
      el('button', { class: 'btn btn-icon', onclick: function () { addRest(-15); } }, ['−15']),
      el('button', {
        class: 'btn btn-primary btn-lg grow', onclick: function () {
          st.running = !st.running;
          if (st.running) st.endAt = Date.now() + st.left * 1000 + 200;
          render();
        }
      }, [st.running ? '⏸ Pausar' : '▶ Seguir']),
      el('button', { class: 'btn btn-icon', onclick: function () { addRest(15); } }, ['+15'])
    ]));
    body.appendChild(el('div', { class: 'card flat mt-2' }, [
      el('div', { class: 'stat-l' }, ['Ahora toca']),
      el('div', { class: 'row gap-2 mt-2' }, [
        el('div', {
          class: 'ex-art',
          html: App.Art.art(nextItem.ex.pattern, { focus: App.Art.focusOf(nextItem.ex.group, nextItem.ex.pattern), animate: true })
        }),
        el('div', { class: 'grow' }, [
          el('b', {}, [nextItem.ex.name]),
          el('div', { class: 'hint' }, [
            nextItem.ex.type === 'time'
              ? nextItem.sets + ' series de ' + nextItem.sec + ' s'
              : nextItem.sets + ' series de ' + nextItem.reps + ' repeticiones'
          ])
        ])
      ])
    ]));
    host.appendChild(el('div', { class: 'pl-foot' }, [
      el('button', { class: 'btn btn-ghost', onclick: function () { close(false); } }, ['Terminar entreno']),
      el('button', { class: 'btn btn-primary', onclick: goWork }, ['Saltar descanso ⏭'])
    ]));
  }
  function addRest(d) {
    st.left = U.clamp(st.left + d, 0, 900);
    if (st.running) st.endAt = Date.now() + st.left * 1000 + 200;
    paint();
  }

  function renderCountdown(body) {
    body.appendChild(el('div', { class: 'counter' }, [
      el('div', { class: 'big', id: 'plBig' }, [String(Math.max(1, st.left))]),
      el('div', { class: 'lab' }, ['¡Prepárate!'])
    ]));
    host.appendChild(el('div', { class: 'pl-foot' }, [
      el('button', { class: 'btn btn-ghost', onclick: function () { st.phase = 'ready'; st.running = false; render(); } }, ['Cancelar'])
    ]));
  }

  /* ---------- Anillo ---------- */
  function ring(left, total, label, isRest) {
    var p = U.clamp(1 - (left / Math.max(1, total)), 0, 1);
    return el('div', { class: 'ring' + (isRest ? ' is-rest' : ''), id: 'plRing' }, [
      el('div', {
        html: '<svg viewBox="0 0 210 210">' +
          '<defs>' +
          '<linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a18"/><stop offset="1" stop-color="#ffcc00"/></linearGradient>' +
          '<linearGradient id="ringGrad2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0ea5e9"/><stop offset="1" stop-color="#22d3ee"/></linearGradient>' +
          '</defs>' +
          '<circle class="ring-bg" cx="105" cy="105" r="95"/>' +
          '<circle class="ring-fg" cx="105" cy="105" r="95" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - p)) + '"/>' +
          '</svg>'
      }),
      el('div', { class: 'ring-txt' }, [
        el('div', { class: 'big', id: 'plBig' }, [U.mmss(left)]),
        el('div', { class: 'lab' }, [label])
      ])
    ]);
  }

  /* ---------- Repintado ligero ---------- */
  function paint() {
    paintClock();
    var big = U.$('#plBig');
    if (big) big.textContent = st.phase === 'countdown' ? String(Math.max(1, st.left)) : U.mmss(st.left);
    var fg = U.$('#plRing .ring-fg');
    if (fg) {
      var total = st.phase === 'rest' ? Math.max(1, cur().rest || 60) : Math.max(1, cur().sec || 1);
      var p = U.clamp(1 - (st.left / total), 0, 1);
      fg.setAttribute('stroke-dashoffset', String(C * (1 - p)));
    }
  }
  function paintClock() {
    var c = U.$('#plClock');
    if (c) c.textContent = U.mmss(elapsed()) + ' · ' + doneSets() + '/' + totalSets() + ' series';
  }

  /* ---------- Navegación entre ejercicios ---------- */
  function skipExercise() {
    if (st.idx >= st.items.length - 1) { finish(); return; }
    st.idx++; st.phase = 'ready'; st.running = false; st.count = 0;
    render();
  }
  function showList() {
    App.UI.sheet({
      title: 'Ejercicios de la sesión',
      content: [el('div', { class: 'col gap-2' }, st.items.map(function (i, n) {
        var doneN = st.logs[n].length;
        return el('button', {
          class: 'ex-card', onclick: function () {
            st.idx = n; st.phase = 'ready'; st.running = false; st.count = 0;
            App.UI.closeSheet(); render();
          }
        }, [
          el('div', { class: 'ex-art', html: App.Art.art(i.ex.pattern) }),
          el('div', { class: 'grow' }, [
            el('div', { class: 'n' }, [(n === st.idx ? '▶ ' : '') + i.ex.name]),
            el('div', { class: 'm' }, [
              App.UI.pill(doneN + '/' + i.sets + ' series', doneN >= i.sets ? 'ok' : ''),
              App.UI.pill(i.ex.type === 'time' ? i.sec + ' s' : i.reps + ' reps')
            ])
          ])
        ]);
      }))]
    });
  }

  /* ---------- Teclado ---------- */
  function onKey(ev) {
    if (!st || st.phase === 'summary') return;
    if (ev.code === 'Space') {
      ev.preventDefault();
      var ex = cur().ex;
      if (st.phase === 'rest') { st.running = !st.running; if (st.running) st.endAt = Date.now() + st.left * 1000; render(); }
      else if (ex.type === 'time') { st.running ? pauseWork() : (st.phase === 'work' ? resumeWork() : beginSet()); }
      else completeSet(st.count);
    } else if (ev.key === 'ArrowUp') { bump(1); }
    else if (ev.key === 'ArrowDown') { bump(-1); }
    else if (ev.key === 'Escape') { close(false); }
  }

  /* ---------- Fin y resumen ---------- */
  function finish() {
    var draft = {
      startedAt: st.startedAt,
      durationSec: elapsed(),
      routineId: st.routine.id,
      routineName: st.routine.name,
      entries: st.items.map(function (i, n) {
        return { exId: i.ex.id, sets: st.logs[n] };
      }).filter(function (e) { return e.sets.length; })
    };
    if (!draft.entries.length) { close(true); return; }

    var res = App.Game.finishSession(st.profile, draft);
    st.result = res;
    st.phase = 'summary';
    st.running = false;
    stopTick();
    releaseWakeLock();
    App.Sfx.finish();
    App.UI.confetti(140);
    render();
    App.refreshTop();

    // Celebraciones en cadena
    setTimeout(function () {
      if (res.rankUp && res.tierUp) App.UI.celebrateRank(res.rankUp);
      else if (res.levelUp) App.UI.celebrateLevel(res.levelUp);
      else if (res.achievements.length) App.UI.celebrateAchievements(res.achievements);
    }, 900);
  }

  function renderSummary() {
    var r = st.result;
    var p = st.profile;
    var tips = App.Nutrition.afterWorkout({ groups: r.groups, calories: r.calories, durationSec: r.session.durationSec }, p);

    host.appendChild(el('div', { class: 'pl-top' }, [
      el('div', { class: 't' }, [el('b', {}, ['Entreno completado']), el('small', {}, [U.relDate(r.session.date) + ' · ' + r.session.time])]),
      el('button', { class: 'icon-btn', onclick: function () { close(true); } }, ['✕'])
    ]));

    var body = el('div', { class: 'pl-body' });
    host.appendChild(body);

    body.appendChild(el('div', { class: 'card hero center' }, [
      el('div', { style: { fontSize: '46px' } }, ['🎉']),
      el('div', { class: 'summary-xp' }, ['+' + U.nf(r.xp) + ' XP']),
      el('div', { class: 'row gap-2', style: { justifyContent: 'center' } }, [
        App.UI.pill('⚡ +' + r.lp + ' puntos', 'brand'),
        r.streakBonus ? App.UI.pill('🔥 +' + r.streakBonus + ' por racha', 'warn') : null,
        r.prs.length ? App.UI.pill('📈 ' + r.prs.length + ' récord' + (r.prs.length > 1 ? 's' : ''), 'ok') : null
      ]),
      el('div', { class: 'hint mt-2' }, [App.Nutrition.quote(r.session.id)])
    ]));

    body.appendChild(el('div', { class: 'stat-grid' }, [
      App.UI.stat(U.mmss(r.session.durationSec), 'Duración', 'info'),
      App.UI.stat(U.nf(r.calories), 'kcal', 'brand'),
      App.UI.stat(U.nf(r.session.sets), 'Series'),
      App.UI.stat(U.nf(r.reps), 'Repes'),
      App.UI.stat(U.nfShort(r.volume) + ' kg', 'Volumen', 'purple'),
      App.UI.stat('🔥 ' + r.streak.current, 'Racha', 'ok')
    ]));

    // Detalle por ejercicio
    body.appendChild(App.UI.sectionTitle('Lo que has hecho'));
    body.appendChild(el('div', { class: 'col gap-2' }, r.session.entries.map(function (en) {
      var ex = App.Ex.byId(en.exId);
      var detail = en.sets.map(function (s) {
        return (s.sec ? s.sec + 's' : s.reps) + (s.weight ? '×' + s.weight + 'kg' : '');
      }).join(' · ');
      var isPr = r.prs.some(function (x) { return x.ex.id === en.exId; });
      return el('div', { class: 'mission' }, [
        el('div', { class: 'ico' }, [App.Ex.groupEmoji(en.group)]),
        el('div', { class: 'mi' }, [
          el('b', {}, [(isPr ? '📈 ' : '') + (ex ? ex.name : en.exId)]),
          el('small', {}, [detail])
        ]),
        App.UI.pill('+' + en.xp + ' XP', 'brand')
      ]);
    })));

    // Récords
    if (r.prs.length) {
      body.appendChild(App.UI.sectionTitle('Récords personales nuevos'));
      body.appendChild(el('div', { class: 'col gap-2' }, r.prs.map(function (x) {
        var v = x.ex.type === 'time' ? x.pr.sec + ' s'
          : (x.pr.weight ? x.pr.reps + ' reps × ' + x.pr.weight + ' kg' : x.pr.reps + ' reps');
        return el('div', { class: 'note ok' }, [el('div', { class: 'i' }, ['🏅']), el('div', {}, [el('b', {}, [x.ex.name]), ' · ', v])]);
      })));
    }

    // Misiones completadas
    if (r.missions.length) {
      body.appendChild(App.UI.sectionTitle('Misiones completadas'));
      body.appendChild(el('div', { class: 'col gap-2' }, r.missions.map(function (m) {
        return el('div', { class: 'mission is-done' }, [
          el('div', { class: 'ico' }, [m.mission.e]),
          el('div', { class: 'mi' }, [el('b', {}, [m.mission.n]), el('small', {}, ['+' + m.mission.xp + ' XP · +' + m.mission.lp + ' pts'])]),
          el('div', {}, ['✅'])
        ]);
      })));
    }

    // Consejos de alimentación
    body.appendChild(App.UI.sectionTitle('Qué comer ahora'));
    body.appendChild(el('div', { class: 'col gap-2' }, tips.map(function (t) {
      return el('div', { class: 'tip-card' }, [
        el('div', { class: 'e' }, [t.emoji]),
        el('div', {}, [
          el('div', { class: 'row gap-2' }, [el('b', {}, [t.title]), App.UI.pill(t.tag)]),
          el('div', { class: 'hint mt-2' }, [t.text])
        ])
      ]);
    })));

    // Estado de nivel y rango
    var lvl = App.Ranks.levelFromXp(p.xp), rank = App.Ranks.rankFromLp(p.lp);
    body.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'rank-row' }, [
        el('div', { class: 'rank-badge', html: App.Ranks.badge(rank, { k: 'sum' }) }),
        el('div', { class: 'grow' }, [
          el('div', { class: 'rank-name' }, [rank.label]),
          el('div', { class: 'hint' }, [rank.isLegend ? rank.title : 'Faltan ' + rank.lpToNext + ' puntos para ' + rank.nextLabel]),
          App.UI.bar(rank.progress * 100, '', true),
          el('div', { class: 'hint mt-2' }, ['Nivel ' + lvl.level + ' · ' + U.nf(lvl.xpInLevel) + '/' + U.nf(lvl.xpForLevel) + ' XP']),
          App.UI.bar(lvl.progress * 100, 'info', true)
        ])
      ])
    ]));

    host.appendChild(el('div', { class: 'pl-foot' }, [
      el('button', {
        class: 'btn btn-ghost', onclick: function () {
          App.Views.Ranking.shareCard();
        }
      }, ['Compartir 📤']),
      el('button', { class: 'btn btn-primary', onclick: function () { close(true); } }, ['Listo'])
    ]));
  }

  /* ---------- Pantalla encendida ---------- */
  function requestWakeLock() {
    try {
      if (navigator.wakeLock && navigator.wakeLock.request) {
        navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; }).catch(function () { });
      }
    } catch (e) { /* no-op */ }
  }
  function releaseWakeLock() {
    try { if (wakeLock) { wakeLock.release(); wakeLock = null; } } catch (e) { /* no-op */ }
  }

  App.Views = App.Views || {};
  App.Views.Player = { start: start, close: close, isOpen: function () { return !!st; } };
})(window.App);
