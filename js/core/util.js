window.LL = window.LL || {};
(function (LL) {
  'use strict';
  LL.rnd = Math.random; // testele îl pot înlocui cu un generator determinist
  LL.ri = function (a, b) { return a + Math.floor(LL.rnd() * (b - a + 1)); };
  LL.pick = function (a) { return a[Math.floor(LL.rnd() * a.length)]; };
  LL.shuffle = function (a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(LL.rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  LL.norm = function (s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9: ]+/g, ' ').replace(/\s+/g, ' ').trim();
  };
  LL.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  LL.cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  LL.pts = function (n) { var a = Math.abs(n); return n + (a === 1 ? ' punct' : (a === 0 || (a % 100 > 0 && a % 100 < 20)) ? ' puncte' : ' de puncte'); };

  /* Salvare locală – toate accesările sunt protejate (mod privat, stocare plină etc.) */
  var K = 'legislandia.v1', KS = 'legislandia.set.v1';
  LL.store = {
    save: function (S) { try { localStorage.setItem(K, JSON.stringify(S)); return true; } catch (e) { return false; } },
    load: function () { try { var s = JSON.parse(localStorage.getItem(K)); return s && s.v === 1 && s.players ? s : null; } catch (e) { return null; } },
    clear: function () { try { localStorage.removeItem(K); } catch (e) {} },
    settings: function () { var d = { sound: true, motion: true, voice: false }; try { return Object.assign(d, JSON.parse(localStorage.getItem(KS)) || {}); } catch (e) { return d; } },
    saveSettings: function (s) { try { localStorage.setItem(KS, JSON.stringify(s)); } catch (e) {} }
  };
})(window.LL);
