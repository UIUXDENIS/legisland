/* Jucătorii digitali: când apasă butonul, cât de des răspund corect și ce cartele aleg. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var E = LL.engine, A = LL.ai = {};
  A.LEVELS = { usor: { t: [8, 13], ok: 0.45, n: 'Relaxat' }, mediu: { t: [5.5, 10], ok: 0.62, n: 'Echilibrat' }, greu: { t: [3.2, 7], ok: 0.8, n: 'Rapid' } };
  A.lv = function (S) { return A.LEVELS[S.cfg.level] || A.LEVELS.mediu; };

  A.nextBuzz = function (S) { // {pid, ms} sau null dacă niciun jucător digital nu mai poate încerca
    var c = S.players.filter(function (p) { return !p.human && E.canBuzz(S, p.id); });
    if (!c.length) return null;
    var l = A.lv(S), k = S.s1.cur.tried.length ? 0.55 : 1;
    return { pid: LL.pick(c).id, ms: 1000 * k * (l.t[0] + LL.rnd() * (l.t[1] - l.t[0])) };
  };
  A.answer = function (S) {
    var u = S.s1.cur, good = LL.rnd() < A.lv(S).ok, left = u.opts.filter(function (o) { return o.ok === good && (u.used || []).indexOf(o.t) < 0; });
    if (!left.length) left = u.opts.filter(function (o) { return o.ok; });
    var o = LL.pick(left); u.used = (u.used || []).concat(o.t); return o;
  };

  A.place = function (S, pid) {
    var s = S.s2, plan = LL.PLANS[s.plan], role = LL.ROLES[S.players[pid].role], best = null, bv = -1e9;
    E.moves(S, pid).forEach(function (m) {
      var sp = plan[m[1]], exact = m[0] === sp.id, need = 0, got = 0, mine = false;
      plan.forEach(function (q, i) { if (q.cat === sp.cat) { need++; if (s.slots[i]) { got++; if (s.slots[i].by === pid) mine = true; } } });
      var v = (exact ? 3 : 0) + (m[0] === role.card ? 3 : 0) + (mine ? 0 : 2.5) + got / need * 2 + LL.rnd();
      if (v > bv) { bv = v; best = m; }
    });
    return best;
  };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function gap(S) { var r = E.score(S), t = 0; r.tot.forEach(function (v, i) { t += i === S.antilex ? v * 2 : -v; }); return t; } // cât de bine stă Antilex
  A.x = function (S) {
    var h = S.s2.hands[S.antilex].filter(E.isX), t = E.xTargets(S), best = null, bv = -1e9;
    if (!h.length || !t.length) return null;
    var card = h.filter(function (c) { return LL.CARDS[c].kind === 'pedeapsa'; })[0] || h[0];
    t.forEach(function (si) { var T = clone(S); E.playX(T, card, si); var v = gap(T) + LL.rnd() * 0.5; if (v > bv) { bv = v; best = [card, si]; } });
    return best;
  };
  A.anti = function (S, pid) {
    var h = S.s2.hands[pid].filter(E.isAnti), xs = E.activeX(S), best = null, bv = 1e9;
    if (!h.length || !xs.length) return null;
    if (h.indexOf('a-re') >= 0 && (xs.length > 1 || h.length === 1)) return ['a-re', null];
    var card = h.filter(function (c) { return c !== 'a-re'; })[0];
    xs.forEach(function (x) { var T = clone(S); E.playAnti(T, pid, card, x.si); var v = gap(T); if (v < bv) { bv = v; best = [card, x.si]; } });
    return best;
  };
})(window.LL);
