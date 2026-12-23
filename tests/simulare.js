/* Rulare: node tests/simulare.js  – joacă automat mii de partide și verifică regulile. */
global.window = { LL: {} };
const path = require('path'), fs = require('fs'), J = f => { const c = fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'); (0, eval)(c.replace(/window\.LL = window\.LL \|\| \{\};/, '')); };
global.LL = window.LL;
['data/cases.js', 'data/plans.js', 'data/cards.js', 'core/util.js', 'core/questions.js', 'core/engine.js', 'core/ai.js'].forEach(J);
const E = LL.engine, A = LL.ai, assert = require('assert'); LL.planCat();
let seed = 7; LL.rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

// date
assert.equal(LL.CASES.length, 35); assert.equal(Object.values(LL.CARDS).reduce((a, c) => a + c.q, 0), 130);
let nq = 0;
LL.CASES.forEach(c => LL.questions(c).forEach(q => { nq++; for (let i = 0; i < 6; i++) { const o = LL.options(c, q);
  assert.equal(o.filter(x => x.ok).length, 1, c.code + q.q); assert(o.length >= (q.k === 'kind' || q.k === 'age' ? 2 : 4), c.code + ' ' + q.q + JSON.stringify(o)); assert.equal(new Set(o.map(x => x.t)).size, o.length);
  assert(LL.checkText(c, q, o.find(x => x.ok).t), c.code + ' ' + q.q + ' ' + o.find(x => x.ok).t);
  if (q.k !== 'pen') o.filter(x => !x.ok).forEach(x => assert(!LL.checkText(c, q, x.t), 'variantă greșită acceptată: ' + c.code + ' ' + q.q + ' ' + x.t + ' ~ ' + q.a)); } }));
console.log('întrebări verificate:', nq);

// exemple de punctaj din regulament
function mk(roles) { const S = E.newGame({ mode: 'full', age: 16, level: 'mediu' }, roles.map((r, i) => ({ name: 'J' + i }))); S.players.forEach((p, i) => p.role = roles[i]); S.antilex = 0; S.caseN = 4; S.s1 = { pts: roles.map(() => 0) }; E.deal(S); S.s2.hands = roles.map(() => []); return S; }
let S = mk(['mediator', 'avocat', 'primar', 'medic']);
const P4 = LL.PLANS[4]; P4.forEach((s, i) => { if (s.cat === 2) S.s2.slots[i] = { card: s.id, by: i % 2 ? 1 : 2, x: null }; });
assert.equal(P4.filter(s => s.cat === 2).length, 6); let r = E.score(S);
assert.equal(r.tot[1], 6); assert.equal(r.tot[2], 6); assert.equal(r.tot[3], 0); assert.equal(r.tot[0], P4.length - 6); // exemplul „Intervenție” = 6 puncte
P4.forEach((s, i) => S.s2.slots[i] = { card: s.id, by: 1, x: null }); r = E.score(S);
assert.equal(r.tot[2], 18); assert.equal(r.tot[3], 18); assert.equal(r.tot[1], 19); assert.equal(r.tot[0], 0); // tot planul + superputerea avocatului
S.s2.slots[0].x = 'x-in'; S.s2.xs = [{ card: 'x-in', si: 0, off: false }]; r = E.score(S); assert.equal(r.tot[0], 1 + Math.max(r.tot[1], r.tot[2], r.tot[3]));

// partide complete
const stat = {}; let games = 0;
for (const mode of ['full', 's1', 's2']) for (let n = 4; n <= 13; n++) for (let g = 0; g < 40; g++) {
  let S = E.newGame({ mode, age: [12, 14, 16][g % 3], level: ['usor', 'mediu', 'greu'][g % 3] }, Array.from({ length: n }, (_, i) => ({ name: 'J' + i })));
  S.players.forEach(p => E.drawRole(S, p.id)); assert.equal(new Set(S.players.map(p => p.role)).size, n);
  let w = null, guard = 0, prev = null;
  while (!w) {
    assert(guard++ < 60, 'partidă infinită'); E.startRound(S); S = JSON.parse(JSON.stringify(S)); // salvare / reluare
    if (prev != null) assert.equal(S.antilex, (prev + 1) % n); prev = S.antilex; assert(E.case_(S).age <= S.cfg.age);
    if (mode !== 's2') { let more = true; while (more && !w) { E.openQuestion(S); while (S.s1.cur.st !== 'done') { const b = A.nextBuzz(S); assert(b && b.pid !== S.antilex); E.buzz(S, b.pid); const o = A.answer(S); E.answer(S, o.ok, o.t); } w = E.winners(S); if (!w) more = E.nextQuestion(S); } }
    if (w || mode === 's1') continue;
    E.deal(S); const all = () => S.s2.hands.flat().length; const h0 = LL.HAND[n] * n; assert.equal(all(), h0);
    while (S.s2.step === 'play') { const t = S.s2.turn; assert.notEqual(t, S.antilex); const m = A.place(S, t); assert(E.place(S, t, m[0], m[1])); }
    S.players.forEach(p => { if (p.id !== S.antilex) assert.equal(E.moves(S, p.id).length, 0); });
    let x; while ((x = A.x(S))) assert(E.playX(S, x[0], x[1])); E.endAntilex(S);
    while (S.s2.step === 'anti') { const t = S.s2.turn; let a; while ((a = A.anti(S, t))) assert(E.playAnti(S, t, a[0], a[1])); E.endAnti(S, t); }
    assert.equal(S.s2.step, 'score'); S.players.forEach(p => assert(p.score >= 0)); w = E.winners(S);
  }
  games++; const k = mode + ' ' + n; stat[k] = stat[k] || { r: 0, ax: 0, g: 0 }; stat[k].g++; stat[k].r += S.round; if (w.includes(S.antilex)) stat[k].ax++;
}
console.log('partide complete:', games); Object.keys(stat).forEach(k => console.log(k.padEnd(8), 'ture medii', (stat[k].r / stat[k].g).toFixed(1), '| câștigă ca Antilex', Math.round(100 * stat[k].ax / stat[k].g) + '%'));
