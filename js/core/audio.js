/* ============================================================
   FORJA · audio.js
   Sonidos generados con WebAudio (sin archivos externos, offline).
   Además voz opcional con speechSynthesis para las cuentas atrás.
   ============================================================ */
(function (App) {
  'use strict';
  var ctx = null;
  var unlocked = false;

  function enabled() { return !App.Store || App.Store.setting('sound') !== false; }

  function ac() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* no-op */ } }
    return ctx;
  }

  /** Desbloquea el audio en el primer gesto del usuario (política de navegadores) */
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    var c = ac();
    if (!c) return;
    try {
      var b = c.createBuffer(1, 1, 22050);
      var s = c.createBufferSource();
      s.buffer = b; s.connect(c.destination); s.start(0);
    } catch (e) { /* no-op */ }
  }

  /** Un tono simple */
  function tone(freq, durMs, type, gain, whenMs) {
    if (!enabled()) return;
    var c = ac(); if (!c) return;
    var t0 = c.currentTime + (whenMs || 0) / 1000;
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain === undefined ? 0.22 : gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
    osc.connect(g); g.connect(c.destination);
    osc.start(t0); osc.stop(t0 + durMs / 1000 + 0.03);
  }

  function seq(notes) { // [{f,d,t,type,g}]
    var acc = 0;
    notes.forEach(function (n) {
      tone(n.f, n.d, n.type || 'sine', n.g, acc + (n.t || 0));
      acc += n.d * 0.9 + (n.t || 0);
    });
  }

  var S = {
    tick: function () { tone(880, 70, 'triangle', 0.12); },
    tickLow: function () { tone(600, 60, 'triangle', 0.08); },
    go: function () { seq([{ f: 660, d: 110 }, { f: 990, d: 220, type: 'triangle' }]); },
    rep: function () { tone(1200, 55, 'square', 0.09); },
    setDone: function () { seq([{ f: 720, d: 90 }, { f: 960, d: 90 }, { f: 1200, d: 170 }]); },
    restEnd: function () { seq([{ f: 500, d: 120, type: 'square' }, { f: 500, d: 120, type: 'square' }, { f: 800, d: 240, type: 'triangle' }]); },
    finish: function () { seq([{ f: 523, d: 130 }, { f: 659, d: 130 }, { f: 784, d: 130 }, { f: 1046, d: 380, type: 'triangle' }]); },
    achievement: function () { seq([{ f: 880, d: 100 }, { f: 1108, d: 100 }, { f: 1318, d: 100 }, { f: 1760, d: 320, type: 'triangle' }]); },
    levelUp: function () { seq([{ f: 392, d: 110 }, { f: 523, d: 110 }, { f: 659, d: 110 }, { f: 784, d: 140 }, { f: 1046, d: 420, type: 'triangle' }]); },
    rankUp: function () { seq([{ f: 330, d: 120, type: 'sawtooth', g: .12 }, { f: 494, d: 120, type: 'sawtooth', g: .12 }, { f: 659, d: 160, type: 'triangle' }, { f: 988, d: 520, type: 'triangle' }]); },
    error: function () { seq([{ f: 220, d: 130, type: 'square', g: .12 }, { f: 165, d: 220, type: 'square', g: .12 }]); },
    click: function () { tone(420, 35, 'sine', 0.06); }
  };

  /* ---------- Voz (opcional, sin internet en la mayoría de sistemas) ---------- */
  var voice = null, voiceReady = false;
  function pickVoice() {
    if (!window.speechSynthesis) return null;
    var vs = window.speechSynthesis.getVoices() || [];
    voice = vs.filter(function (v) { return /^es/i.test(v.lang); })[0] || vs[0] || null;
    voiceReady = true;
    return voice;
  }
  if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = pickVoice;
    setTimeout(pickVoice, 400);
  }
  function say(text, rate) {
    if (!enabled() || !window.speechSynthesis) return;
    if (App.Store && App.Store.setting('voice') === false) return;
    try {
      if (!voiceReady) pickVoice();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = (voice && voice.lang) || 'es-ES';
      if (voice) u.voice = voice;
      u.rate = rate || 1.05; u.pitch = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) { /* no-op */ }
  }
  function shutUp() { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* no-op */ } }

  App.Sfx = Object.assign({ unlock: unlock, tone: tone, say: say, shutUp: shutUp, enabled: enabled }, S);
})(window.App);
