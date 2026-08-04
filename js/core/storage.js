/* ============================================================
   FORJA · storage.js
   Persistencia 100% local (localStorage). Nada sale del dispositivo.
   Un único documento JSON con varios perfiles (tú y tus amigos que
   entrenen en el mismo dispositivo) + rivales importados por archivo.
   ============================================================ */
(function (App) {
  'use strict';
  var U = App.U;
  var KEY = 'forja.db.v1';
  var BACKUP_KEY = 'forja.db.backup';
  var SCHEMA = 3;

  function emptyDB() {
    return {
      schema: SCHEMA,
      createdAt: Date.now(),
      activeProfileId: null,
      settings: {
        theme: 'dark',
        sound: true,
        vibration: true,
        units: 'metric',        // metric | imperial (solo visual)
        restAutoStart: true,
        countdownStart: 3,      // cuenta atrás antes de empezar una serie
        lastSeenDay: null
      },
      profiles: {},
      rivals: {}                // amigos importados: { id: {...tarjeta pública...} }
    };
  }

  function newProfile(name, avatar) {
    var t = U.today();
    return {
      id: U.uid('p'),
      name: name || 'Atleta',
      avatar: avatar || '🔥',
      createdAt: Date.now(),
      onboarded: false,

      /* Datos del análisis inicial */
      bio: {
        sex: 'm',              // m | f | x
        age: 20,
        heightCm: 170,
        weightKg: 70,
        waistCm: null,
        activity: 'light',     // sedentary|light|moderate|active|athlete
        goal: 'muscle',        // fat|muscle|strength|endurance|health
        experience: 'beginner',// beginner|intermediate|advanced
        daysPerWeek: 4,
        equipment: ['ninguno'],
        limits: []             // zonas a evitar
      },
      /* Resultado calculado del análisis (App.Profile.analyze) */
      metrics: null,

      /* Progresión */
      xp: 0,
      lp: 0,                    // puntos de liga (rango)
      crowns: 0,                // coronas extra (semanas perfectas, retos)
      sessions: [],             // entrenamientos completados
      weightLog: [{ date: t, kg: 70, waistCm: null }],
      prs: {},                  // records por ejercicio
      achievements: {},         // {achId: 'YYYY-MM-DD'}
      favorites: [],
      customRoutines: [],
      missions: { dayKey: null, daily: [], weekKey: null, weekly: [], claimed: {} },
      streak: { current: 0, best: 0, lastDay: null, freezes: 1 },
      notes: {}                 // {dayKey: texto}
    };
  }

  var db = null;

  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw) { db = emptyDB(); return db; }
    try {
      db = JSON.parse(raw);
    } catch (e) {
      console.warn('[FORJA] Datos corruptos, se intenta la copia de seguridad.', e);
      try { db = JSON.parse(localStorage.getItem(BACKUP_KEY)); } catch (e2) { db = null; }
      if (!db) db = emptyDB();
    }
    migrate(db);
    return db;
  }

  function migrate(d) {
    if (!d.schema) d.schema = 1;
    if (!d.settings) d.settings = emptyDB().settings;
    if (!d.profiles) d.profiles = {};
    if (!d.rivals) d.rivals = {};
    // Rellenar campos que puedan faltar en perfiles antiguos
    var base = newProfile();
    Object.keys(d.profiles).forEach(function (id) {
      var p = d.profiles[id];
      Object.keys(base).forEach(function (k) {
        if (p[k] === undefined) p[k] = U.clone(base[k]);
      });
      if (!p.streak) p.streak = { current: 0, best: 0, lastDay: null, freezes: 1 };
      if (!Array.isArray(p.sessions)) p.sessions = [];
      if (!Array.isArray(p.weightLog)) p.weightLog = [];
      if (typeof p.lp !== 'number') p.lp = 0;
      if (typeof p.xp !== 'number') p.xp = 0;
      if (typeof p.crowns !== 'number') p.crowns = 0;
      p.id = id;
    });
    var s = emptyDB().settings;
    Object.keys(s).forEach(function (k) { if (d.settings[k] === undefined) d.settings[k] = s[k]; });
    d.schema = SCHEMA;
    return d;
  }

  var saveTimer = null;
  function save(immediate) {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    if (!immediate) { saveTimer = setTimeout(function () { save(true); }, 250); return; }
    try {
      var prev = localStorage.getItem(KEY);
      var json = JSON.stringify(db);
      localStorage.setItem(KEY, json);
      if (prev && prev.length > 40) localStorage.setItem(BACKUP_KEY, prev);
    } catch (e) {
      console.error('[FORJA] No se pudo guardar', e);
      if (App.UI && App.UI.toast) {
        App.UI.toast('No se pudo guardar (¿almacenamiento lleno o modo privado?)', 'bad', 5000);
      }
    }
  }

  /* ---------- Perfiles ---------- */
  function profiles() {
    return Object.keys(db.profiles).map(function (k) { return db.profiles[k]; })
      .sort(function (a, b) { return a.createdAt - b.createdAt; });
  }
  function profile() {
    if (!db.activeProfileId || !db.profiles[db.activeProfileId]) {
      var list = profiles();
      db.activeProfileId = list.length ? list[0].id : null;
    }
    return db.activeProfileId ? db.profiles[db.activeProfileId] : null;
  }
  function createProfile(name, avatar) {
    var p = newProfile(name, avatar);
    db.profiles[p.id] = p;
    db.activeProfileId = p.id;
    save(true);
    return p;
  }
  function switchProfile(id) {
    if (db.profiles[id]) { db.activeProfileId = id; save(true); }
    return profile();
  }
  function deleteProfile(id) {
    delete db.profiles[id];
    if (db.activeProfileId === id) db.activeProfileId = null;
    profile();
    save(true);
  }

  /* ---------- Rivales (amigos importados por archivo/código) ---------- */
  function rivals() {
    return Object.keys(db.rivals).map(function (k) { return db.rivals[k]; });
  }
  function upsertRival(card) {
    if (!card || !card.id) return null;
    var prev = db.rivals[card.id];
    if (prev && prev.updatedAt > card.updatedAt) return prev; // no pisar con datos más viejos
    db.rivals[card.id] = card;
    save(true);
    return card;
  }
  function removeRival(id) { delete db.rivals[id]; save(true); }

  /* ---------- Ajustes ---------- */
  function setting(k, v) {
    if (v === undefined) return db.settings[k];
    db.settings[k] = v; save();
    return v;
  }

  /* ---------- Import / Export ---------- */
  function exportAll() {
    return JSON.stringify({ app: 'FORJA', kind: 'full-backup', exportedAt: Date.now(), db: db }, null, 2);
  }
  function exportCard(p) {
    p = p || profile();
    var g = App.Game;
    return JSON.stringify({
      app: 'FORJA', kind: 'profile-card', exportedAt: Date.now(),
      card: {
        id: p.id, name: p.name, avatar: p.avatar,
        xp: p.xp, lp: p.lp, crowns: p.crowns,
        level: g.levelFromXp(p.xp).level,
        rank: g.rankFromLp(p.lp).label,
        streak: p.streak.current, bestStreak: p.streak.best,
        sessions: p.sessions.length,
        volume: U.sum(p.sessions, function (s) { return s.volume || 0; }),
        minutes: Math.round(U.sum(p.sessions, function (s) { return s.durationSec || 0; }) / 60),
        weekLp: g.lpInRange(p, U.weekKey(), U.today()),
        achievements: Object.keys(p.achievements || {}).length,
        updatedAt: Date.now()
      }
    }, null, 2);
  }
  function importJson(text) {
    var data = JSON.parse(text);
    if (data.kind === 'full-backup' && data.db) {
      db = migrate(data.db); save(true);
      return { kind: 'full', msg: 'Copia restaurada por completo' };
    }
    if (data.kind === 'profile-card' && data.card) {
      var me = profile();
      if (me && data.card.id === me.id) return { kind: 'self', msg: 'Esa tarjeta eres tú' };
      upsertRival(data.card);
      return { kind: 'rival', msg: data.card.name + ' se añadió al ranking', card: data.card };
    }
    if (data.kind === 'profile-full' && data.profile) {
      var p = data.profile;
      p.id = db.profiles[p.id] ? U.uid('p') : p.id;
      db.profiles[p.id] = p; migrate(db); save(true);
      return { kind: 'profile', msg: 'Perfil de ' + p.name + ' importado' };
    }
    throw new Error('Formato no reconocido');
  }
  function exportProfileFull(p) {
    p = p || profile();
    return JSON.stringify({ app: 'FORJA', kind: 'profile-full', exportedAt: Date.now(), profile: p }, null, 2);
  }
  function wipe() {
    try { localStorage.removeItem(KEY); localStorage.removeItem(BACKUP_KEY); } catch (e) { /* no-op */ }
    db = emptyDB();
  }

  function usageKb() {
    try { return Math.round((localStorage.getItem(KEY) || '').length / 1024); } catch (e) { return 0; }
  }

  App.Store = {
    KEY: KEY,
    load: load, save: save,
    get db() { return db; },
    newProfile: newProfile,
    profiles: profiles, profile: profile, createProfile: createProfile,
    switchProfile: switchProfile, deleteProfile: deleteProfile,
    rivals: rivals, upsertRival: upsertRival, removeRival: removeRival,
    setting: setting,
    exportAll: exportAll, exportCard: exportCard, exportProfileFull: exportProfileFull,
    importJson: importJson, wipe: wipe, usageKb: usageKb
  };
})(window.App);
