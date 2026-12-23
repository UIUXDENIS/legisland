/* Efecte sonore discrete, sintetizate în browser (fără fișiere audio). Pot fi oprite oricând. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var ctx = null, out = null;
  function ready() {
    if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ctx = new C(); out = ctx.createGain(); out.gain.value = 0.32; out.connect(ctx.destination); }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function tone(f, t, d, type, v, f2) {
    var o = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime + t; o.type = type || 'sine'; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + d);
    g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(v || 0.3, n + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, n + d); o.connect(g); g.connect(out); o.start(n); o.stop(n + d + 0.03);
  }
  function noise(t, d, f, v) {
    var n = ctx.currentTime + t, len = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, len, ctx.sampleRate), a = b.getChannelData(0), i; for (i = 0; i < len; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 0.8; g.gain.value = v; s.connect(q); q.connect(g); g.connect(out); s.start(n);
  }
  var S = {
    tap: function () { tone(520, 0, 0.05, 'triangle', 0.12); },
    card: function () { noise(0, 0.16, 2400, 0.35); tone(210, 0.1, 0.07, 'sine', 0.2); },
    deal: function () { for (var i = 0; i < 6; i++) noise(i * 0.07, 0.09, 2100 + i * 160, 0.25); },
    buzz: function () { tone(150, 0, 0.22, 'square', 0.16, 118); tone(300, 0, 0.16, 'sine', 0.3); noise(0, 0.05, 900, 0.5); },
    ok: function () { tone(523, 0, 0.16, 'triangle', 0.26); tone(659, 0.09, 0.16, 'triangle', 0.26); tone(784, 0.18, 0.3, 'triangle', 0.28); },
    bad: function () { tone(233, 0, 0.2, 'triangle', 0.26, 196); tone(175, 0.16, 0.32, 'triangle', 0.26, 147); },
    step: function () { tone(390, 0, 0.06, 'triangle', 0.2, 520); },
    x: function () { tone(110, 0, 0.5, 'sawtooth', 0.09, 73); tone(220, 0.02, 0.4, 'sine', 0.24, 146); noise(0, 0.2, 500, 0.35); },
    anti: function () { tone(440, 0, 0.12, 'sine', 0.24); tone(440, 0.16, 0.12, 'sine', 0.24); tone(880, 0.32, 0.3, 'sine', 0.2); },
    gavel: function () { noise(0, 0.07, 700, 0.9); tone(140, 0, 0.12, 'sine', 0.5, 80); noise(0.24, 0.07, 700, 0.7); tone(140, 0.24, 0.12, 'sine', 0.4, 80); },
    win: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.13, 0.32, 'triangle', 0.24); }); }
  };
  LL.snd = function (k) { if (!LL.ui.set.sound || !S[k]) return; try { if (ready()) S[k](); } catch (e) {} };

  /* Lectura cu voce tare: folosită doar dacă dispozitivul are o voce în limba română */
  LL.voice = {
    get: function () { try { return speechSynthesis.getVoices().filter(function (v) { return /^ro/i.test(v.lang); })[0] || null; } catch (e) { return null; } },
    say: function (parts, onPart) {
      var v = LL.voice.get(); if (!v || !LL.ui.set.voice) return false; speechSynthesis.cancel();
      parts.forEach(function (t, i) { var u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = 0.98; if (onPart) u.onstart = function () { onPart(i); }; speechSynthesis.speak(u); });
      return true;
    },
    stop: function () { try { speechSynthesis.cancel(); } catch (e) {} }
  };
  try { speechSynthesis.getVoices(); } catch (e) {}
})(window.LL);
