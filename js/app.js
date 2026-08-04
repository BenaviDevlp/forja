/* ============================================================
   FORJA · app.js
   Arranque, navegación entre vistas y barra superior.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U, el = U.el;

  var current = { view: 'home', params: {} };

  var VIEWS = {
    home: { host: '#view-home', render: function (h) { App.Views.Home.render(h); }, tab: 'home' },
    explore: { host: '#view-explore', render: function (h) { App.Views.Explore.render(h); }, tab: 'explore' },
    stats: { host: '#view-stats', render: function (h) { App.Views.Stats.render(h); }, tab: 'stats' },
    ranking: { host: '#view-ranking', render: function (h) { App.Views.Ranking.render(h); }, tab: 'ranking' },
    achievements: { host: '#view-achievements', render: function (h) { App.Views.Achievements.render(h); }, tab: null },
    profile: { host: '#view-profile', render: function (h) { App.Views.Profile.render(h); }, tab: null },
    exercise: { host: '#view-exercise', render: function (h, p) { App.Views.Explore.renderExercise(h, p.id); }, tab: 'explore' },
    routine: { host: '#view-routine', render: function (h, p) { App.Views.Explore.renderRoutine(h, p.id); }, tab: 'explore' }
  };

  /* ---------- Navegación ---------- */
  function go(name, params) {
    if (!VIEWS[name]) name = 'home';
    current = { view: name, params: params || {} };
    Object.keys(VIEWS).forEach(function (k) {
      var n = U.$(VIEWS[k].host);
      if (n) n.hidden = k !== name;
    });
    var v = VIEWS[name];
    var host = U.$(v.host);
    v.render(host, current.params);
    U.$$('#tabbar .tab').forEach(function (b) {
      b.classList.toggle('is-active', b.dataset.nav === v.tab);
    });
    var main = U.$('#main');
    if (main) main.scrollTop = 0;
    try { history.replaceState(null, '', '#' + name + (params && params.id ? '/' + params.id : '')); } catch (e) { /* no-op */ }
  }
  function render() {
    var v = VIEWS[current.view];
    if (v) v.render(U.$(v.host), current.params);
    refreshTop();
  }

  /* ---------- Barra superior ---------- */
  function refreshTop() {
    var p = App.Store.profile();
    if (!p) return;
    var lvl = App.Ranks.levelFromXp(p.xp);
    var rank = App.Ranks.rankFromLp(p.lp);
    U.$('#tbAvatar').textContent = p.avatar;
    U.$('#tbName').textContent = p.name;
    U.$('#tbRank').textContent = rank.label;
    U.$('#tbStreak').textContent = String(p.streak.current || 0);
    U.$('#tbCrowns').textContent = String(App.Ranks.crownsOf(p));
    U.$('#tbPoints').textContent = U.nfShort(p.lp || 0);
    U.$('#lvlLabel').textContent = 'Nivel ' + lvl.level;
    U.$('#lvlXp').textContent = U.nf(lvl.xpInLevel) + ' / ' + U.nf(lvl.xpForLevel) + ' XP';
    U.$('#lvlFill').style.width = (lvl.progress * 100) + '%';
    var sb = U.$('#btnSound');
    if (sb) {
      var on = App.Store.setting('sound') !== false;
      sb.classList.toggle('is-off', !on);
      sb.textContent = on ? '🔔' : '🔕';
    }
    var tb = U.$('#btnTheme');
    if (tb) tb.textContent = App.Store.db.settings.theme === 'dark' ? '🌙' : '☀️';
  }

  function setTheme(t) {
    document.body.dataset.theme = t;
    App.Store.setting('theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0d1117' : '#f4f6fa');
    refreshTop();
  }

  /* ---------- Acciones globales ---------- */
  function quickWorkout() {
    var p = App.Store.profile();
    var today = App.Routines.todayPlan(p);
    var planned = today.routineId ? App.Routines.get(today.routineId) : null;
    App.UI.sheet({
      title: '⚡ Entrenar ahora',
      content: [
        planned ? el('button', {
          class: 'btn btn-primary btn-block',
          onclick: function () { App.UI.closeSheet(); App.Views.Player.start(planned); }
        }, ['📅 Lo que toca hoy: ' + planned.name]) : null,
        el('div', { class: 'hint mt-2' }, ['O elige una duración y te montamos el entreno con tu material:']),
        el('div', { class: 'row gap-2 mt-2 wrap' }, [10, 15, 20, 30, 45].map(function (mins) {
          return el('button', {
            class: 'btn grow', onclick: function () {
              App.UI.closeSheet();
              App.Views.Player.start(App.Routines.generate(p, { minutes: mins }));
            }
          }, [mins + ' min']);
        })),
        App.UI.sectionTitle('Por parte del cuerpo'),
        el('div', { class: 'row gap-2 wrap' }, App.Ex.GROUPS.map(function (g) {
          return el('button', {
            class: 'btn btn-sm', onclick: function () {
              App.UI.closeSheet();
              App.Views.Player.start(App.Routines.generate(p, { group: g.key, minutes: 20 }));
            }
          }, [g.emoji + ' ' + g.name]);
        })),
        App.UI.sectionTitle('Rutinas recomendadas'),
        el('div', { class: 'scroll-x' }, App.Routines.suggested(p, 6).map(function (r) {
          return App.UI.routineCard(r, p, function () { App.UI.closeSheet(); App.go('routine', { id: r.id }); });
        }))
      ]
    });
  }

  function profileSheet() {
    var me = App.Store.profile();
    App.UI.sheet({
      title: '👤 Perfiles',
      content: [
        el('div', { class: 'col gap-2' }, App.Store.profiles().map(function (p) {
          return el('button', {
            class: 'lb-row' + (p.id === me.id ? ' is-me' : ''),
            onclick: function () {
              App.Store.switchProfile(p.id);
              App.UI.closeSheet();
              App.UI.toast('Hola de nuevo, ' + p.name, 'ok');
              dailyCheck();
              go('home'); refreshTop();
            }
          }, [
            el('span', { class: 'avatar sm' }, [p.avatar]),
            el('div', { class: 'grow', style: { textAlign: 'left' } }, [
              el('div', { class: 'lb-name' }, [p.name]),
              el('div', { class: 'lb-sub' }, [
                App.Ranks.rankFromLp(p.lp).label + ' · 🔥' + p.streak.current + ' · ' + (p.sessions || []).length + ' entrenos'
              ])
            ]),
            p.id === me.id ? App.UI.pill('activo', 'ok') : el('div', { class: 'go' }, ['›'])
          ]);
        })),
        el('button', {
          class: 'btn btn-primary btn-block mt-4',
          onclick: function () { App.UI.closeSheet(); newProfile(); }
        }, ['➕ Nuevo perfil']),
        el('button', {
          class: 'btn btn-block mt-2',
          onclick: function () { App.UI.closeSheet(); go('profile'); }
        }, ['⚙️ Ajustes y datos'])
      ]
    });
  }

  function newProfile() {
    U.$('#app').hidden = true;
    var host = U.$('#view-onboarding');
    App.Views.Onboarding.start(host, {
      onDone: function () {
        U.$('#app').hidden = false;
        dailyCheck();
        go('home');
        refreshTop();
      }
    });
  }

  function editAnalysis() {
    var p = App.Store.profile();
    U.$('#app').hidden = true;
    var host = U.$('#view-onboarding');
    App.Views.Onboarding.start(host, {
      profile: p,
      onDone: function () {
        U.$('#app').hidden = false;
        App.UI.toast('Análisis actualizado', 'ok');
        go('profile');
        refreshTop();
      }
    });
  }

  /* ---------- Comprobación diaria ---------- */
  function dailyCheck() {
    var p = App.Store.profile();
    if (!p) return;
    App.Game.refreshStreak(p);
    App.Missions.ensure(p);
    if (!p.metrics) App.Profile.refresh(p);
    var last = App.Store.setting('lastSeenDay');
    if (last !== U.today()) {
      App.Store.setting('lastSeenDay', U.today());
      // Aviso amable si la racha está en juego
      if (p.streak.current > 0 && p.streak.lastDay !== U.today()) {
        setTimeout(function () {
          App.UI.toast('🔥 Racha de ' + p.streak.current + ' días. Entrena hoy para mantenerla', 'xp', 4200);
        }, 1400);
      }
    }
    App.Game.checkAchievements(p);
  }

  /* ---------- Arranque ---------- */
  function boot() {
    App.Store.load();
    var db = App.Store.db;
    setTheme(db.settings.theme || 'dark');

    var p = App.Store.profile();
    var splash = U.$('#splash');

    function showApp() {
      splash.classList.add('is-out');
      setTimeout(function () { splash.hidden = true; }, 400);
      U.$('#app').hidden = false;
      U.$('#view-onboarding').hidden = true;
      dailyCheck();
      refreshTop();
      var hash = (location.hash || '').replace('#', '').split('/');
      if (hash[0] && VIEWS[hash[0]]) go(hash[0], hash[1] ? { id: hash[1] } : {});
      else go('home');
    }

    if (!p || !p.onboarded) {
      splash.classList.add('is-out');
      setTimeout(function () { splash.hidden = true; }, 400);
      U.$('#app').hidden = true;
      App.Views.Onboarding.start(U.$('#view-onboarding'), {
        onDone: function () { showApp(); }
      });
    } else {
      setTimeout(showApp, 420);
    }
  }

  /* ---------- Eventos globales ---------- */
  function wire() {
    U.on(U.$('#tabbar'), 'click', '.tab', function (ev, btn) {
      var nav = btn.dataset.nav;
      App.Sfx.unlock();
      App.Sfx.click();
      if (nav === 'quick') quickWorkout();
      else go(nav);
    });
    U.$('#btnProfileSwitch').addEventListener('click', profileSheet);
    U.$('#btnTheme').addEventListener('click', function () {
      setTheme(App.Store.db.settings.theme === 'dark' ? 'light' : 'dark');
      render();
    });
    U.$('#btnSound').addEventListener('click', function () {
      var on = App.Store.setting('sound') !== false;
      App.Store.setting('sound', !on);
      refreshTop();
      if (!on) { App.Sfx.unlock(); App.Sfx.go(); }
    });
    ['click', 'touchstart', 'keydown'].forEach(function (e) {
      window.addEventListener(e, function () { App.Sfx.unlock(); }, { once: true, passive: true });
    });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !App.Views.Player.isOpen()) { dailyCheck(); refreshTop(); }
    });
    window.addEventListener('hashchange', function () {
      var hash = (location.hash || '').replace('#', '').split('/');
      if (hash[0] && VIEWS[hash[0]] && hash[0] !== current.view) go(hash[0], hash[1] ? { id: hash[1] } : {});
    });
    // Service worker solo si se sirve por http(s); con file:// no está permitido
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () { /* sin cache, sigue funcionando */ });
      });
    }
  }

  App.go = go;
  App.render = render;
  App.refreshTop = refreshTop;
  App.setTheme = setTheme;
  App.quickWorkout = quickWorkout;
  App.newProfile = newProfile;
  App.editAnalysis = editAnalysis;
  App.boot = boot;
  App.dailyCheck = dailyCheck;

  document.addEventListener('DOMContentLoaded', function () { wire(); boot(); });
})(window.App);
