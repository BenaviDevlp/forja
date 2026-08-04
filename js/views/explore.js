/* ============================================================
   FORJA · views/explore.js
   Explorador: grupos musculares con mapa anatómico, rutinas,
   buscador con filtros, favoritos, detalle de ejercicio y de rutina.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, el = U.el, Ex = App.Ex;

  var f = { q: '', group: null, lvl: 0, type: null, onlyMine: false, fav: false, tab: 'grupos' };

  /* ==================== LISTA PRINCIPAL ==================== */
  function render(host) {
    var p = App.Store.profile();
    U.clear(host);

    host.appendChild(el('div', { class: 'row-between' }, [
      el('h2', {}, ['Ejercicios y rutinas']),
      App.UI.pill(Ex.all().length + ' ejercicios', 'brand')
    ]));

    /* buscador */
    host.appendChild(el('div', { class: 'field' }, [
      el('input', {
        class: 'input', type: 'search', placeholder: '🔎 Buscar ejercicio o grupo…', value: f.q,
        oninput: U.debounce(function (e) { f.q = e.target.value; f.tab = f.q ? 'lista' : 'grupos'; render(host); }, 250)
      })
    ]));

    /* pestañas */
    host.appendChild(el('div', { class: 'seg' }, [
      ['grupos', '🫀 Por músculo'], ['rutinas', '📋 Rutinas'], ['lista', '📚 Todos'], ['fav', '⭐ Favoritos']
    ].map(function (t) {
      return el('button', {
        class: f.tab === t[0] ? 'is-active' : '',
        onclick: function () { f.tab = t[0]; App.Sfx.click(); render(host); }
      }, [t[1]]);
    })));

    if (f.tab === 'grupos') renderGroups(host, p);
    else if (f.tab === 'rutinas') renderRoutines(host, p);
    else if (f.tab === 'fav') renderFavorites(host, p);
    else renderList(host, p);
  }

  /* ---------- Grupos ---------- */
  function renderGroups(host, p) {
    var s = App.Game.stats(p);
    host.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'card-h' }, [
        el('h4', {}, ['Toca un músculo para ver sus ejercicios']),
        App.UI.pill(Ex.GROUPS.length + ' grupos')
      ]),
      el('div', {
        html: App.BodyMap.svg({ main: Object.keys(s.byGroup), view: 'both' }),
        onclick: function (ev) {
          var t = ev.target.closest('[data-g]');
          if (t) { App.Sfx.click(); openGroup(t.getAttribute('data-g')); }
        }
      }),
      el('div', { class: 'bodymap-legend' }, [el('span', {}, ['🟠 Ya lo has entrenado alguna vez'])])
    ]));

    host.appendChild(el('div', { class: 'group-grid' }, Ex.GROUPS.map(function (g) {
      var n = Ex.byGroup(g.key).length;
      var vol = s.byGroup[g.key] || 0;
      return el('button', { class: 'group-card', onclick: function () { openGroup(g.key); } }, [
        el('div', { html: App.BodyMap.icon(g.key) }),
        el('b', {}, [g.emoji + ' ' + g.name]),
        el('small', {}, [n + ' ejercicios' + (vol ? ' · ' + U.nfShort(vol) + ' kg' : '')])
      ]);
    })));
  }

  function openGroup(key) {
    var g = Ex.group(key);
    if (!g) return;
    var p = App.Store.profile();
    var list = Ex.byGroup(key);
    var routines = App.Routines.forGroup(key);
    App.UI.sheet({
      title: g.emoji + ' ' + g.name,
      content: [
        el('div', { class: 'row gap-4' }, [
          el('div', { style: { width: '96px', flex: '0 0 auto' }, html: App.BodyMap.icon(key) }),
          el('div', { class: 'grow' }, [
            el('p', { class: 'hint' }, [g.blurb]),
            el('div', { class: 'row gap-2 wrap' }, [
              App.UI.pill(list.length + ' ejercicios'),
              App.UI.pill(routines.length + ' rutinas')
            ])
          ])
        ]),
        el('button', {
          class: 'btn btn-primary btn-block mt-4',
          onclick: function () {
            App.UI.closeSheet();
            App.Views.Player.start(App.Routines.generate(p, { group: key, minutes: 20 }));
          }
        }, ['⚡ Entreno automático de ' + g.name]),
        routines.length ? App.UI.sectionTitle('Rutinas de ' + g.name) : null,
        routines.length ? el('div', { class: 'scroll-x' }, routines.map(function (r) {
          return App.UI.routineCard(r, p, function () { App.UI.closeSheet(); App.go('routine', { id: r.id }); });
        })) : null,
        App.UI.sectionTitle('Todos los ejercicios'),
        el('div', { class: 'ex-list' }, list.map(function (ex) {
          return App.UI.exCard(ex, function () { App.UI.closeSheet(); App.go('exercise', { id: ex.id }); }, p);
        }))
      ]
    });
  }

  /* ---------- Rutinas ---------- */
  function renderRoutines(host, p) {
    host.appendChild(el('div', { class: 'row gap-2 wrap' }, [
      el('button', {
        class: 'btn btn-primary grow',
        onclick: function () { App.Views.Player.start(App.Routines.generate(p, { minutes: 20 })); }
      }, ['⚡ Entreno rápido del día']),
      el('button', { class: 'btn', onclick: function () { newCustom(p); } }, ['➕ Crear rutina'])
    ]));

    if (p.customRoutines && p.customRoutines.length) {
      host.appendChild(App.UI.sectionTitle('🛠️ Mis rutinas'));
      host.appendChild(el('div', { class: 'scroll-x' }, p.customRoutines.map(function (r) {
        return App.UI.routineCard(r, p, function () { App.go('routine', { id: r.id }); });
      })));
    }

    host.appendChild(App.UI.sectionTitle('🎯 Por objetivo'));
    host.appendChild(el('div', { class: 'scroll-x' }, App.Routines.byTag('objetivo').map(function (r) {
      return App.UI.routineCard(r, p, function () { App.go('routine', { id: r.id }); });
    })));

    host.appendChild(App.UI.sectionTitle('💪 Por parte del cuerpo'));
    host.appendChild(el('div', { class: 'scroll-x' }, App.Routines.byTag('grupo').map(function (r) {
      return App.UI.routineCard(r, p, function () { App.go('routine', { id: r.id }); });
    })));
  }

  /* ---------- Lista con filtros ---------- */
  function renderList(host, p) {
    var wrap = el('div', { class: 'card flat' });
    wrap.appendChild(el('div', { class: 'row gap-2 wrap' }, [
      el('select', {
        class: 'input', style: { maxWidth: '190px' },
        onchange: function (e) { f.group = e.target.value || null; render(host); }
      }, [el('option', { value: '' }, ['Todos los músculos'])].concat(Ex.GROUPS.map(function (g) {
        return el('option', { value: g.key, selected: f.group === g.key }, [g.emoji + ' ' + g.name]);
      }))),
      el('select', {
        class: 'input', style: { maxWidth: '160px' },
        onchange: function (e) { f.lvl = +e.target.value || 0; render(host); }
      }, [
        el('option', { value: '0', selected: !f.lvl }, ['Cualquier nivel']),
        el('option', { value: '1', selected: f.lvl === 1 }, ['Principiante']),
        el('option', { value: '2', selected: f.lvl === 2 }, ['Hasta intermedio']),
        el('option', { value: '3', selected: f.lvl === 3 }, ['Hasta avanzado'])
      ]),
      el('select', {
        class: 'input', style: { maxWidth: '150px' },
        onchange: function (e) { f.type = e.target.value || null; render(host); }
      }, [
        el('option', { value: '' }, ['Reps y tiempo']),
        el('option', { value: 'reps', selected: f.type === 'reps' }, ['Por repeticiones']),
        el('option', { value: 'time', selected: f.type === 'time' }, ['Por tiempo'])
      ]),
      el('button', {
        class: 'btn btn-sm' + (f.onlyMine ? ' btn-primary' : ''),
        onclick: function () { f.onlyMine = !f.onlyMine; render(host); }
      }, ['🎒 Con mi material'])
    ]));
    host.appendChild(wrap);

    var list = Ex.filter({
      q: f.q, group: f.group, lvl: f.lvl || 0, type: f.type,
      equipment: f.onlyMine ? (p.bio.equipment || ['ninguno']) : null
    });
    host.appendChild(el('div', { class: 'row-between' }, [
      el('small', { class: 'dim' }, [list.length + ' resultados']),
      list.length ? el('button', {
        class: 'link-btn', onclick: function () {
          App.Views.Player.start({
            id: 'sel-' + Date.now(), name: 'Selección (' + Math.min(list.length, 8) + ')', emoji: '🎯',
            focus: [f.group || 'cuerpo_completo'], lvl: 1, tag: 'generada',
            desc: 'Los primeros ejercicios del filtro actual.',
            items: list.slice(0, 8).map(function (e) { return { id: e.id }; })
          });
        }
      }, ['▶ Entrenar estos']) : null
    ]));

    if (!list.length) {
      host.appendChild(App.UI.empty('🔍', 'Nada por aquí', 'Prueba con otro filtro o borra la búsqueda.'));
      return;
    }
    host.appendChild(el('div', { class: 'ex-list' }, list.map(function (ex) {
      return App.UI.exCard(ex, function () { App.go('exercise', { id: ex.id }); }, p);
    })));
  }

  /* ---------- Favoritos ---------- */
  function renderFavorites(host, p) {
    var favs = Ex.byIds(p.favorites || []);
    if (!favs.length) {
      host.appendChild(App.UI.empty('⭐', 'Sin favoritos todavía',
        'Abre un ejercicio y toca la estrella para guardarlo aquí.',
        'Ver ejercicios', function () { f.tab = 'lista'; render(host); }));
      return;
    }
    host.appendChild(el('button', {
      class: 'btn btn-primary btn-block',
      onclick: function () {
        App.Views.Player.start({
          id: 'fav-' + Date.now(), name: 'Mis favoritos', emoji: '⭐',
          focus: ['cuerpo_completo'], lvl: 1, tag: 'generada',
          desc: 'Entreno con tus ejercicios favoritos.',
          items: favs.slice(0, 10).map(function (e) { return { id: e.id }; })
        });
      }
    }, ['▶ Entrenar con mis favoritos (' + Math.min(favs.length, 10) + ')']));
    host.appendChild(el('div', { class: 'ex-list' }, favs.map(function (ex) {
      return App.UI.exCard(ex, function () { App.go('exercise', { id: ex.id }); }, p);
    })));
  }

  /* ==================== DETALLE DE EJERCICIO ==================== */
  function renderExercise(host, id) {
    var p = App.Store.profile();
    var ex = Ex.byId(id);
    U.clear(host);
    if (!ex) { host.appendChild(App.UI.empty('❓', 'Ejercicio no encontrado')); return; }

    var pres = Ex.prescribe(ex, p);
    var pr = p.prs[ex.id];
    var isFav = (p.favorites || []).indexOf(ex.id) >= 0;
    var warn = (p.bio.limits || []).filter(function (l) { return riskFor(ex).indexOf(l) >= 0; });

    host.appendChild(el('div', { class: 'row-between' }, [
      el('button', { class: 'btn btn-sm btn-ghost', onclick: function () { App.go('explore'); } }, ['‹ Volver']),
      el('button', {
        class: 'btn btn-sm' + (isFav ? ' btn-primary' : ''),
        onclick: function () {
          var i = p.favorites.indexOf(ex.id);
          if (i >= 0) p.favorites.splice(i, 1); else p.favorites.push(ex.id);
          App.Store.save(); App.Sfx.click();
          App.UI.toast(i >= 0 ? 'Quitado de favoritos' : '⭐ Guardado en favoritos', 'ok', 1500);
          renderExercise(host, id);
        }
      }, [isFav ? '⭐ En favoritos' : '☆ Favorito'])
    ]));

    var heroArt = el('div', {
      class: 'detail-hero',
      html: App.Art.art(ex.pattern, { focus: App.Art.focusOf(ex.group, ex.pattern), animate: true })
    });
    host.appendChild(heroArt);
    if (App.Art.canAnimate()) {
      host.appendChild(el('div', { class: 'row-between' }, [
        el('small', { class: 'dim' }, ['La figura repite el movimiento a ritmo controlado.']),
        el('div', { class: 'seg' }, [[1.6, 'Lento'], [1, 'Normal'], [0.6, 'Rápido']].map(function (o) {
          return el('button', {
            class: o[0] === 1 ? 'is-active' : '',
            onclick: function (ev) {
              U.$$('.seg button', ev.target.parentNode.parentNode).forEach(function (b) { b.classList.remove('is-active'); });
              ev.target.classList.add('is-active');
              heroArt.innerHTML = App.Art.art(ex.pattern, {
                focus: App.Art.focusOf(ex.group, ex.pattern), animate: true, speed: 1 / o[0]
              });
            }
          }, [o[1]]);
        }))
      ]));
    }

    host.appendChild(el('div', {}, [
      el('h2', {}, [ex.name]),
      el('div', { class: 'row gap-2 wrap mt-2' }, [
        App.UI.pill(Ex.groupEmoji(ex.group) + ' ' + Ex.groupName(ex.group), 'brand'),
        App.UI.pill(Ex.LEVELS[ex.lvl]),
        App.UI.pill(ex.type === 'time' ? '⏱ Por tiempo' : '🔢 Por repeticiones'),
        App.UI.pill('🔥 ' + ex.met + ' MET'),
        ex.unil ? App.UI.pill('↔️ Unilateral', 'info') : null
      ].concat((ex.sec || []).map(function (g) { return App.UI.pill('+ ' + Ex.groupName(g)); })))
    ]));

    if (warn.length) {
      host.appendChild(el('div', { class: 'note warn' }, [
        el('div', { class: 'i' }, ['⚠️']),
        el('div', {}, ['Marcaste molestias en ', el('b', {}, [warn.map(function (w) { return App.Profile.nameOf(App.Profile.LIMITS, w); }).join(', ')]),
          '. Ve con cuidado, baja el rango o elige una variante más suave.'])
      ]));
    }

    host.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'card-h' }, [el('h4', {}, ['📐 Tu prescripción']), App.UI.pill(App.Profile.goalDef(p.bio.goal).name, 'ok')]),
      el('div', { class: 'stat-grid' }, [
        App.UI.stat(pres.sets, 'Series'),
        App.UI.stat(ex.type === 'time' ? pres.sec + 's' : pres.reps, ex.type === 'time' ? 'Tiempo' : 'Repes', 'brand'),
        App.UI.stat(pres.rest + 's', 'Descanso', 'info'),
        App.UI.stat(Ex.equipName(ex.eq[0]), 'Material')
      ])
    ]));

    host.appendChild(el('div', { class: 'card' }, [
      el('h4', {}, ['🎬 Cómo se hace']),
      el('ol', { class: 'steps mt-2' }, ex.steps.map(function (s) { return el('li', {}, [s]); }))
    ]));

    if (ex.tips.length) {
      host.appendChild(el('div', { class: 'col gap-2' }, ex.tips.map(function (t) {
        return el('div', { class: 'note ok' }, [el('div', { class: 'i' }, ['💡']), el('div', {}, [t])]);
      })));
    }
    if (ex.err) {
      host.appendChild(el('div', { class: 'note warn' }, [
        el('div', { class: 'i' }, ['🚫']),
        el('div', {}, [el('b', {}, ['Error típico: ']), ex.err])
      ]));
    }

    // Músculos implicados
    host.appendChild(el('div', { class: 'card' }, [
      el('h4', {}, ['🫀 Músculos implicados']),
      el('div', { html: App.BodyMap.svg({ main: [ex.group], soft: ex.sec || [], view: 'both' }) }),
      el('div', { class: 'bodymap-legend' }, [el('span', {}, ['🟠 Principal']), el('span', {}, ['🟡 Secundario'])])
    ]));

    // Récord personal
    if (pr && pr.date) {
      host.appendChild(el('div', { class: 'card' }, [
        el('div', { class: 'card-h' }, [el('h4', {}, ['📈 Tu récord']), App.UI.pill(U.relDate(pr.date))]),
        el('div', { class: 'stat-grid' }, [
          ex.type === 'time' ? App.UI.stat(pr.sec + 's', 'Mejor tiempo', 'ok') : App.UI.stat(pr.reps, 'Mejor serie', 'ok'),
          pr.weight ? App.UI.stat(pr.weight + ' kg', 'Más peso', 'brand') : null,
          pr.volume ? App.UI.stat(U.nfShort(pr.volume) + ' kg', 'Mejor volumen', 'purple') : null
        ].filter(Boolean))
      ]));
    }

    // Progresión / regresión
    var reg = ex.reg ? Ex.byId(ex.reg) : null;
    var prog = ex.prog ? Ex.byId(ex.prog) : null;
    if (reg || prog) {
      host.appendChild(App.UI.sectionTitle('🪜 Progresiones'));
      host.appendChild(el('div', { class: 'ex-list' }, [
        reg ? el('div', {}, [el('small', { class: 'dim' }, ['Más fácil']), App.UI.exCard(reg, function () { App.go('exercise', { id: reg.id }); }, p)]) : null,
        prog ? el('div', {}, [el('small', { class: 'dim' }, ['Más difícil']), App.UI.exCard(prog, function () { App.go('exercise', { id: prog.id }); }, p)]) : null
      ].filter(Boolean)));
    }

    // Consejos de alimentación del grupo
    var tips = App.Nutrition.groupTips(ex.group);
    if (tips.length) {
      host.appendChild(App.UI.sectionTitle('🍽️ Después de este ejercicio'));
      host.appendChild(el('div', { class: 'col gap-2' }, tips.map(function (t) {
        return el('div', { class: 'tip-card' }, [
          el('div', { class: 'e' }, [t.e]),
          el('div', {}, [el('b', {}, [t.t]), el('div', { class: 'hint mt-2' }, [t.d])])
        ]);
      })));
    }

    // Otros del mismo grupo
    var others = Ex.byGroup(ex.group).filter(function (e) { return e.id !== ex.id; }).slice(0, 6);
    if (others.length) {
      host.appendChild(App.UI.sectionTitle('Más de ' + Ex.groupName(ex.group)));
      host.appendChild(el('div', { class: 'ex-list' }, others.map(function (e) {
        return App.UI.exCard(e, function () { App.go('exercise', { id: e.id }); }, p);
      })));
    }

    host.appendChild(el('button', {
      class: 'btn btn-primary btn-lg btn-block mt-4',
      onclick: function () {
        App.Views.Player.start({
          id: 'solo-' + ex.id, name: ex.name, emoji: Ex.groupEmoji(ex.group),
          focus: [ex.group], lvl: ex.lvl, tag: 'generada',
          desc: 'Sesión de un solo ejercicio.',
          items: [{ id: ex.id }]
        });
      }
    }, ['▶ Entrenar solo este ejercicio']));
  }

  function riskFor(ex) {
    var r = [];
    if (['cuadriceps', 'gluteos'].indexOf(ex.group) >= 0 || /squat|lunge|jump|pistol/i.test(ex.pattern)) r.push('rodilla');
    if (['lumbar', 'isquiotibiales'].indexOf(ex.group) >= 0 || /hinge|deadlift|goodMorning|swing/i.test(ex.pattern)) r.push('espalda');
    if (['hombros', 'pecho'].indexOf(ex.group) >= 0 || /press|dip|handstand|pike/i.test(ex.pattern)) r.push('hombro');
    if (['antebrazos'].indexOf(ex.group) >= 0 || /pushup|plank|wrist|bearCrawl/i.test(ex.pattern)) r.push('muneca');
    if (ex.group === 'trapecio' || /neck|shrug/i.test(ex.pattern)) r.push('cuello');
    if (/calf|jump|rope|skater/i.test(ex.pattern)) r.push('tobillo');
    return r;
  }

  /* ==================== DETALLE DE RUTINA ==================== */
  function renderRoutine(host, id) {
    var p = App.Store.profile();
    var r = App.Routines.get(id);
    U.clear(host);
    if (!r) { host.appendChild(App.UI.empty('❓', 'Rutina no encontrada')); return; }
    var items = App.Routines.items(r, p);
    var mins = App.Routines.minutes(r, p);
    var groups = {};
    items.forEach(function (i) { groups[i.ex.group] = 1; (i.ex.sec || []).forEach(function (g) { groups[g] = 0.5; }); });
    var totalSets = U.sum(items, function (i) { return i.sets; });
    var isCustom = !!(p.customRoutines || []).filter(function (x) { return x.id === r.id; })[0];

    host.appendChild(el('div', { class: 'row-between' }, [
      el('button', { class: 'btn btn-sm btn-ghost', onclick: function () { App.go('explore'); } }, ['‹ Volver']),
      isCustom ? el('button', {
        class: 'btn btn-sm btn-danger', onclick: function () {
          App.UI.confirm('¿Borrar rutina?', 'Se eliminará "' + r.name + '".', function () {
            p.customRoutines = p.customRoutines.filter(function (x) { return x.id !== r.id; });
            App.Store.save(true); App.go('explore');
          }, 'Borrar');
        }
      }, ['🗑 Borrar']) : null
    ]));

    host.appendChild(el('div', { class: 'card hero' }, [
      el('div', { style: { fontSize: '34px' } }, [r.emoji]),
      el('h2', {}, [r.name]),
      el('p', { class: 'hint mt-2' }, [r.desc]),
      el('div', { class: 'row gap-2 wrap' }, [
        App.UI.pill('⏱ ' + mins + ' min', 'brand'),
        App.UI.pill('🎬 ' + items.length + ' ejercicios'),
        App.UI.pill('📚 ' + totalSets + ' series'),
        App.UI.pill(Ex.LEVELS[r.lvl] || 'Todos los niveles')
      ]),
      el('button', {
        class: 'btn btn-primary btn-lg btn-block mt-4',
        onclick: function () { App.Views.Player.start(r); }
      }, ['▶ Empezar rutina'])
    ]));

    host.appendChild(el('div', { class: 'card' }, [
      el('h4', {}, ['🫀 Músculos que trabaja']),
      el('div', { html: App.BodyMap.svg({ main: Object.keys(groups).filter(function (k) { return groups[k] === 1; }), soft: Object.keys(groups).filter(function (k) { return groups[k] !== 1; }), view: 'both' }) })
    ]));

    host.appendChild(App.UI.sectionTitle('Ejercicios en orden'));
    host.appendChild(el('div', { class: 'col gap-2' }, items.map(function (i, n) {
      return el('button', {
        class: 'ex-card', onclick: function () { App.go('exercise', { id: i.ex.id }); }
      }, [
        el('div', { class: 'ex-art', html: App.Art.art(i.ex.pattern, { focus: App.Art.focusOf(i.ex.group, i.ex.pattern) }) }),
        el('div', { class: 'grow' }, [
          el('div', { class: 'n' }, [(n + 1) + '. ' + i.ex.name]),
          el('div', { class: 'm' }, [
            App.UI.pill(i.sets + ' × ' + (i.ex.type === 'time' ? i.sec + 's' : i.reps), 'brand'),
            App.UI.pill('descanso ' + i.rest + 's'),
            App.UI.pill(Ex.groupName(i.ex.group))
          ])
        ]),
        el('div', { class: 'go' }, ['›'])
      ]);
    })));
  }

  /* ==================== CREAR RUTINA ==================== */
  function newCustom(p) {
    var picked = [];
    var listHost = el('div', { class: 'ex-list', style: { maxHeight: '46dvh', overflowY: 'auto' } });
    var counter = el('div', { class: 'hint' }, ['0 ejercicios elegidos']);
    var nameInput = el('input', { class: 'input', placeholder: 'Nombre de la rutina', maxlength: '28' });
    var search = el('input', {
      class: 'input', type: 'search', placeholder: '🔎 Buscar para añadir…',
      oninput: U.debounce(function (e) { fill(e.target.value); }, 220)
    });

    function fill(q) {
      U.clear(listHost);
      Ex.filter({ q: q, equipment: p.bio.equipment }).slice(0, 40).forEach(function (ex) {
        var on = picked.indexOf(ex.id) >= 0;
        listHost.appendChild(el('button', {
          class: 'ex-card' + (on ? ' is-fav' : ''),
          onclick: function () {
            var i = picked.indexOf(ex.id);
            if (i >= 0) picked.splice(i, 1); else picked.push(ex.id);
            counter.textContent = picked.length + ' ejercicios elegidos';
            fill(q);
          }
        }, [
          el('div', { class: 'ex-art', html: App.Art.art(ex.pattern) }),
          el('div', { class: 'grow' }, [
            el('div', { class: 'n' }, [(on ? '✔ ' : '') + ex.name]),
            el('div', { class: 'm' }, [App.UI.pill(Ex.groupName(ex.group))])
          ])
        ]));
      });
    }
    fill('');

    App.UI.sheet({
      title: '➕ Crear rutina propia',
      content: [
        el('div', { class: 'field' }, [el('label', {}, ['Nombre']), nameInput]),
        search, counter, listHost,
        el('button', {
          class: 'btn btn-primary btn-block mt-4',
          onclick: function () {
            if (picked.length < 2) { App.UI.toast('Elige al menos 2 ejercicios', 'bad'); return; }
            var r = {
              id: U.uid('cr'), name: (nameInput.value || 'Mi rutina').trim(), emoji: '🛠️',
              focus: [Ex.byId(picked[0]).group], lvl: 2, tag: 'custom',
              desc: 'Rutina creada por ti con ' + picked.length + ' ejercicios.',
              items: picked.map(function (id) { return { id: id }; })
            };
            p.customRoutines.push(r);
            App.Store.save(true);
            App.UI.closeSheet();
            App.UI.toast('Rutina guardada', 'ok');
            App.go('routine', { id: r.id });
          }
        }, ['Guardar rutina'])
      ]
    });
  }

  App.Views = App.Views || {};
  App.Views.Explore = { render: render, renderExercise: renderExercise, renderRoutine: renderRoutine, openGroup: openGroup };
})(window.App);
