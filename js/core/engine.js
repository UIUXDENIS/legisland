/* Motorul jocului. Starea (S) este un obiect simplu, salvabil în JSON; nicio funcție de aici nu atinge interfața. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var E = LL.engine = {};

  /* ---------- Pregătire ---------- */
  E.newGame = function (cfg, players) {
    var S = {
      v: 1, cfg: cfg, round: 0, antilex: -1, phase: 'roles', caseN: 0, cases: [], winners: null, started: Date.now(),
      players: players.map(function (p, i) { return { id: i, name: p.name, human: !!p.human, bday: p.bday || [LL.ri(1, 28), LL.ri(1, 12)], role: null, score: 0, st: { ok: 0, bad: 0, cards: 0, anti: 0, antilex: 0 } }; }),
      roleDeck: LL.shuffle(Object.keys(LL.ROLES)), s1: null, s2: null
    };
    return S;
  };
  E.drawRole = function (S, pid, slot) { // fiecare jucător extrage aleatoriu o cartelă de personaj
    var p = S.players[pid], free = S.roleDeck.filter(function (r) { return r; });
    if (p.role) return p.role;
    if (slot == null || !S.roleDeck[slot]) slot = S.roleDeck.indexOf(LL.pick(free));
    p.role = S.roleDeck[slot]; S.roleDeck[slot] = null;
    return p.role;
  };
  E.allRoles = function (S) { return S.players.every(function (p) { return p.role; }); };

  /* Primul Antilex: jucătorul cu ziua de naștere cea mai apropiată de ziua de azi */
  E.bdayDistance = function (b, now) {
    var y = now.getFullYear(), t = Date.UTC(y, now.getMonth(), now.getDate()), best = 999;
    [y - 1, y, y + 1].forEach(function (k) { best = Math.min(best, Math.abs(Date.UTC(k, b[1] - 1, b[0]) - t) / 864e5); });
    return Math.round(best);
  };
  E.firstAntilex = function (S, now) {
    now = now || new Date();
    var d = S.players.map(function (p) { return E.bdayDistance(p.bday, now); }), m = Math.min.apply(null, d);
    return LL.pick(S.players.filter(function (p, i) { return d[i] === m; })).id;
  };
  /* Începe o tură nouă: rolul Antilex trece la următorul jucător, în sensul acelor de ceasornic */
  E.startRound = function (S) {
    S.round++;
    S.antilex = S.antilex < 0 ? E.firstAntilex(S) : (S.antilex + 1) % S.players.length;
    S.players[S.antilex].st.antilex++;
    if (!S.cases.length) {
      var el = LL.CASES.filter(function (c) { return c.age <= S.cfg.age; }).map(function (c) { return c.n; });
      S.cases = LL.shuffle(el);
      if (S.caseN && S.cases[0] === S.caseN && S.cases.length > 1) S.cases.push(S.cases.shift());
      if (S.round === 1 && S.cfg.firstCase) S.cases = [S.cfg.firstCase].concat(S.cases.filter(function (n) { return n !== S.cfg.firstCase; }));
    }
    S.caseN = S.cases.shift();
    S.s1 = { qi: 0, pts: S.players.map(function () { return 0; }), cur: null };
    S.s2 = null;
    S.phase = 'antilex';
  };
  E.case_ = function (S) { return LL.CASES[S.caseN - 1]; };
  E.role = function (S, pid) { return pid === S.antilex ? 'antilex' : S.players[pid].role; };
  E.order = function (S) { // ordinea la masă, începând cu jucătorul de lângă Antilex, în sensul acelor de ceasornic
    var n = S.players.length, o = [];
    for (var i = 1; i < n; i++) o.push((S.antilex + i) % n);
    return o;
  };

  /* ---------- Etapa 1 ---------- */
  E.openQuestion = function (S) {
    var c = E.case_(S), q = LL.questions(c)[S.s1.qi];
    if (!q) return null;
    if (!S.s1.cur || S.s1.cur.qi !== S.s1.qi) S.s1.cur = { qi: S.s1.qi, st: 'open', tried: [], buzz: null, res: null, opts: LL.options(c, q), said: null };
    return q;
  };
  E.canBuzz = function (S, pid) { var u = S.s1.cur; return u && u.st === 'open' && pid !== S.antilex && u.tried.indexOf(pid) < 0; };
  E.buzz = function (S, pid) { if (!E.canBuzz(S, pid)) return false; S.s1.cur.buzz = pid; S.s1.cur.st = 'buzz'; return true; };
  function award(S, pid, n) { S.players[pid].score = Math.max(0, S.players[pid].score + n); S.s1.pts[pid] += n; }
  /* Răspunsul celui care a apăsat butonul. Corect = 1 punct; greșit = butonul devine din nou disponibil. */
  E.answer = function (S, ok, said) {
    var u = S.s1.cur; if (!u || u.st !== 'buzz') return null;
    u.said = said || null; u.tried.push(u.buzz);
    if (ok) { award(S, u.buzz, 1); S.players[u.buzz].st.ok++; u.st = 'done'; u.res = { ok: true, by: u.buzz }; }
    else {
      S.players[u.buzz].st.bad++; u.last = u.buzz; u.buzz = null; u.st = 'open';
      if (u.tried.length >= S.players.length - 1) E.nobody(S);
    }
    return u;
  };
  E.accept = function (S, pid) { // sinonim validat de toți: răspunsul respins devine corect
    var u = S.s1.cur; if (!u || u.last !== pid) return false;
    if (u.res && !u.res.ok) award(S, S.antilex, -1);
    S.players[pid].st.bad--; S.players[pid].st.ok++; award(S, pid, 1);
    u.st = 'done'; u.buzz = pid; u.res = { ok: true, by: pid }; return true;
  };
  /* Nimeni nu a răspuns corect: Antilex dezvăluie răspunsul și primește punctul */
  E.nobody = function (S) {
    var u = S.s1.cur; if (!u || u.st === 'done') return;
    u.st = 'done'; u.buzz = null; u.res = { ok: false, by: S.antilex }; award(S, S.antilex, 1);
  };
  E.nextQuestion = function (S) {
    S.s1.qi++; S.s1.cur = null;
    return S.s1.qi < LL.questions(E.case_(S)).length;
  };
  E.winners = function (S) {
    var m = Math.max.apply(null, S.players.map(function (p) { return p.score; }));
    return m >= LL.WIN ? S.players.filter(function (p) { return p.score === m; }).map(function (p) { return p.id; }) : null;
  };

  /* ---------- Etapa 2 ---------- */
  E.buildDeck = function (n) {
    var d = [], blue = [];
    Object.keys(LL.CARDS).forEach(function (k) { var c = LL.CARDS[k]; for (var i = 0; i < c.q; i++) (c.kind === 'pedeapsa' ? blue : d).push(k); });
    blue = LL.shuffle(blue); if (n <= 6) blue = blue.slice(0, 7); // 4–6 jucători: doar 7 din cele 14 cartele albastre
    return LL.shuffle(d.concat(blue));
  };
  E.deal = function (S) {
    var n = S.players.length, deck = E.buildDeck(n), h = LL.HAND[n];
    S.s2 = { step: 'play', plan: S.caseN, hands: S.players.map(function (p, i) { return E.sortHand(deck.slice(i * h, (i + 1) * h)); }), slots: LL.PLANS[S.caseN].map(function () { return null; }), turn: E.order(S)[0], placed: [], xs: [], anti: [], score: null };
    var o = E.order(S);
    for (var i = 0; i < o.length; i++) if (E.moves(S, o[i]).length) { S.s2.turn = o[i]; return; }
    E.toAntilex(S);
  };
  var KO = { pedeapsa: 5, coruptie: 6, furt: 7, anti: 8, reabilitare: 9 };
  E.sortHand = function (h) { var ks = Object.keys(LL.CARDS), v = function (k) { var c = LL.CARDS[k]; return (c.cat || KO[c.kind]) * 100 + ks.indexOf(k); }; return h.slice().sort(function (a, b) { return v(a) - v(b); }); };
  E.legal = function (S, pid, card, si) {
    var c = LL.CARDS[card], sp = LL.PLANS[S.s2.plan][si], r = LL.ROLES[S.players[pid].role];
    if (!c.cat || S.s2.slots[si] || pid === S.antilex) return false;
    return card === sp.id || r.wild === sp.cat; // superputerea Părintelui (prevenire) și a Polițistului (evaluare)
  };
  LL.planCat = function () { Object.keys(LL.PLANS).forEach(function (k) { LL.PLANS[k].forEach(function (s) { s.cat = LL.CARDS[s.id].cat; }); }); };
  E.moves = function (S, pid) {
    var m = [], seen = {};
    S.s2.hands[pid].forEach(function (card) {
      if (seen[card]) return; seen[card] = 1;
      S.s2.slots.forEach(function (_, si) { if (E.legal(S, pid, card, si)) m.push([card, si]); });
    });
    return m;
  };
  function take(h, card) { h.splice(h.indexOf(card), 1); }
  E.place = function (S, pid, card, si) {
    var s = S.s2;
    if (s.step !== 'play' || s.turn !== pid || s.hands[pid].indexOf(card) < 0 || !E.legal(S, pid, card, si)) return false;
    take(s.hands[pid], card); s.slots[si] = { card: card, by: pid, x: null }; s.placed.push({ card: card, by: pid });
    S.players[pid].st.cards++;
    var n = S.players.length, t = pid;
    for (var i = 0; i < n; i++) { t = (t + 1) % n; if (t !== S.antilex && E.moves(S, t).length) { s.turn = t; return true; } }
    E.toAntilex(S); return true; // toți și-au folosit cartelele pe care le puteau juca
  };
  E.isX = function (card) { return /^x-/.test(card); };
  E.isAnti = function (card) { return /^a-/.test(card); };
  E.toAntilex = function (S) { S.s2.step = 'antilex'; S.s2.turn = S.antilex; };
  E.xTargets = function (S) { var r = []; S.s2.slots.forEach(function (s, i) { if (s && !s.x) r.push(i); }); return r; };
  /* Antilex pune câte o cartelă peste acțiunea pe care vrea să o anuleze */
  E.playX = function (S, card, si) {
    var s = S.s2, h = s.hands[S.antilex], sl = s.slots[si];
    if (s.step !== 'antilex' || !E.isX(card) || h.indexOf(card) < 0 || !sl || sl.x) return false;
    take(h, card); sl.x = card; s.xs.push({ card: card, si: si, off: false });
    if (LL.CARDS[card].kind === 'coruptie') s.hands[sl.by].push(sl.card);
    if (LL.CARDS[card].kind === 'furt') h.push(sl.card);
    return true;
  };
  E.activeX = function (S) { return S.s2.xs.filter(function (x) { return !x.off; }); };
  E.antiPlayers = function (S) { return E.order(S).filter(function (p) { return S.s2.hands[p].some(E.isAnti); }); };
  E.endAntilex = function (S) { S.s2.step = 'anti'; S.s2.antiDone = []; E.nextAnti(S); };
  E.nextAnti = function (S) {
    var s = S.s2, left = E.activeX(S).length ? E.antiPlayers(S).filter(function (p) { return s.antiDone.indexOf(p) < 0; }) : [];
    if (left.length) s.turn = left[0]; else E.finish(S);
  };
  function restore(S, x) {
    var s = S.s2, sl = s.slots[x.si], k = LL.CARDS[x.card].kind, h;
    x.off = true; sl.x = null;
    if (k === 'coruptie') { h = s.hands[sl.by]; if (h.indexOf(sl.card) >= 0) take(h, sl.card); }
    if (k === 'furt') { h = s.hands[S.antilex]; if (h.indexOf(sl.card) >= 0) take(h, sl.card); }
  }
  /* Cartelele Anti-Antilex: anulează una sau toate cartelele lui Antilex; acțiunea acoperită redevine valabilă */
  E.playAnti = function (S, pid, card, si) {
    var s = S.s2; if (s.step !== 'anti' || s.turn !== pid || !E.isAnti(card) || s.hands[pid].indexOf(card) < 0) return false;
    if (card === 'a-re') { take(s.hands[pid], card); E.activeX(S).forEach(function (x) { restore(S, x); s.hands[S.antilex].push(x.card); }); }
    else {
      var x = E.activeX(S).filter(function (q) { return q.si === si; })[0]; if (!x) return false;
      take(s.hands[pid], card); restore(S, x);
    }
    s.anti.push({ card: card, by: pid, si: si == null ? -1 : si }); S.players[pid].st.anti++;
    return true;
  };
  E.antiTurnOver = function (S, pid) { return !E.activeX(S).length || !S.s2.hands[pid].some(E.isAnti); };
  E.endAnti = function (S, pid) { S.s2.antiDone.push(pid); E.nextAnti(S); };

  /* ---------- Punctajul etapei a doua (regulament, pag. 12–13) ---------- */
  E.score = function (S) {
    var s = S.s2, plan = LL.PLANS[s.plan], n = S.players.length, A = S.antilex, i,
      L = S.players.map(function () { return []; }), cats = {}, total = plan.length, covered = 0;
    [1, 2, 3, 4].forEach(function (c) { cats[c] = { need: 0, got: 0, by: {} }; });
    plan.forEach(function (sp, k) {
      var c = cats[sp.cat], sl = s.slots[k]; c.need++;
      if (sl && !sl.x) { c.got++; covered++; c.by[sl.by] = (c.by[sl.by] || 0) + 1; }
    });
    function add(p, v, t, k) { if (v) L[p].push({ v: v, t: t, k: k }); }
    if (covered === total) { for (i = 0; i < n; i++) if (i !== A) add(i, total, 'Toate acțiunile din Plan au fost realizate', 's1'); }
    else [1, 2, 3, 4].forEach(function (c) {
      var o = cats[c], nm = LL.CATS[c].n;
      Object.keys(o.by).forEach(function (p) {
        if (o.got === o.need) add(+p, o.need, '„' + nm + '” – categorie rezolvată complet', 's2');
        else add(+p, o.by[p], '„' + nm + '” – rezolvată parțial', 's4');
      });
    });
    var pen = s.xs.some(function (x) { return !x.off && LL.CARDS[x.card].kind === 'pedeapsa'; }), penPut = s.xs.some(function (x) { return LL.CARDS[x.card].kind === 'pedeapsa'; });
    for (i = 0; i < n; i++) {
      if (i === A) continue;
      var r = S.players[i].role, R = LL.ROLES[r];
      if (R.card) s.placed.forEach(function (p) { if (p.card === R.card) add(i, p.by === i ? 2 : 1, 'Superputere: ' + R.s, 'sp'); });
      if (r === 'avocat' && s.slots.some(function (x, k) { return x && !x.x && plan[k].cat === 3; })) add(i, 1, 'Superputere: Avocat', 'sp');
      if (r === 'mediator' && !penPut) add(i, 1, 'Superputere: Mediator', 'sp');
    }
    var sum = function (p) { return L[p].reduce(function (a, l) { return a + l.v; }, 0); }, s1 = S.s1 ? S.s1.pts : S.players.map(function () { return 0; });
    for (i = 0; i < n; i++) if (i !== A && S.players[i].role === 'primar' && S.players[i].score + sum(i) > 20) add(i, 1, 'Superputere: Primar', 'sp');
    var best = 0; for (i = 0; i < n; i++) if (i !== A) best = Math.max(best, sum(i) + s1[i]);
    add(A, total - covered, 'Acțiuni care nu au fost acoperite', 'x');
    if (pen) add(A, best, 'Cartelă de pedeapsă: cel mai mare punctaj din tură', 'xp');
    for (i = 0; i < n; i++) if (i !== A && S.players[i].role === 'specialist' && sum(i) + s1[i] > 5) add(A, -1, 'Superputere: Specialist în protecția drepturilor copilului', 'sp');
    return { lines: L, tot: L.map(function (_, p) { return sum(p); }), cats: cats, covered: covered, total: total };
  };
  E.finish = function (S) {
    var r = E.score(S); S.s2.step = 'score'; S.s2.score = r; S.s2.turn = -1;
    S.s2.before = S.players.map(function (p) { return p.score; });
    S.players.forEach(function (p, i) { p.score = Math.max(0, p.score + r.tot[i]); });
    S.phase = 's2score';
  };
})(window.LL);
