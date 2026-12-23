/* Etapa 1: întrebările de pe cartela de caz, variantele de răspuns și verificarea răspunsurilor. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var STOP = ' de la cu in pe un o a al ale lui ei si sau dreptul drepturile una din prin pentru privind sa se si-l l-a s-a au fost niste '.split(' ');
  function toks(s) { return LL.norm(s).split(' ').filter(function (w) { return w.length > 2 && STOP.indexOf(w) < 0; }).map(function (w) { return w.slice(0, 5); }); }
  function overlap(a, b) { var A = toks(a), B = toks(b); return A.some(function (x) { return B.indexOf(x) >= 0; }); }
  /* fapte apropiate ca sens nu apar împreună ca variante, ca să existe un singur răspuns corect */
  var NEAR = [/furt|sustrag|pungas|jaf|talhar|hotie/, /vatam|violen|omor|viol/, /distrug|vandal|profan|incend/, /alcool|drog|ebriet/, /sexual|viol|intim/, /polit|112|urgent/, /parint|mama|tata/, /priet|coleg|amic/, /bautur|alcool/, /acasa|casa|locuin/, /violent|agres|brutal/, /supar|furi|enerv|indign|revolt/, /fug|plec/, /prins|retin/, /incident|situat|caz$/, /furt|infract|ilegal/, /masin|automobil/, /imagin|video|inregistr/, /drog|substant|interzis/, /curios|interes/];
  function near(a, b) { a = LL.norm(a); b = LL.norm(b); return NEAR.some(function (r) { return r.test(a) && r.test(b); }); }

  /* Lista completă de întrebări a unui caz, în ordinea de pe cartelă */
  LL.questions = function (c) {
    var q = [];
    c.story.forEach(function (s, i) { if (Array.isArray(s)) q.push({ k: 'story', seg: i, q: LL.cap(s[0]), a: s[1] }); });
    q.push({ k: 'rights', q: c.rq, a: c.rights.map(function (r) { return r[0]; }) });
    q.push({ k: 'fact', q: c.fq, a: [].concat.apply([], c.facts.map(function (f) { return f[0].indexOf('obiectelor de publicitate') > 0 ? [f[0].replace(' | ', ' / ')] : f[0].split(' | '); })) });
    q.push({ k: 'kind', q: 'Este contravenție sau infracțiune?', a: [c.kind] });
    q.push({ k: 'age', q: c.ageq, a: [c.ageA] });
    q.push({ k: 'pen', q: c.pq.replace(/una\s+dintre pedepsele\s*\(ce pedepse\??\)\s*:?/, 'una dintre pedepse. Ce pedepse?').replace(/pedeapsa\s*\(ce pedeapsă\??\)\s*:?/, 'o pedeapsă. Ce pedeapsă?'), a: c.pen });
    return q;
  };

  function similarity(a, b) { // variantele greșite trebuie să „sune” la fel ca răspunsul corect
    var s = 0, x = LL.norm(a), y = LL.norm(b);
    if (x.split(' ').length === y.split(' ').length) s += 2;
    if (x.slice(-2) === y.slice(-2)) s += 2; else if (x.slice(-1) === y.slice(-1)) s += 1;
    if (x.split(' ')[0] === y.split(' ')[0] && x.indexOf(' ') > 0) s += 2;
    return s - Math.abs(x.length - y.length) / 12;
  }
  var PEN = ['amendă', 'muncă neremunerată în folosul comunității', 'închisoare'];
  function penLabel(a) { return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' sau ' + a[a.length - 1]; }
  LL.penLabel = penLabel;

  LL.options = function (c, q) {
    var ok;
    if (q.k === 'kind') return [{ t: 'contravenție', ok: c.kind === 'contravenție' }, { t: 'infracțiune', ok: c.kind === 'infracțiune' }];
    if (q.k === 'age') return [{ t: 'DA', ok: c.ageA === 'DA' }, { t: 'NU', ok: c.ageA === 'NU' }];
    if (q.k === 'pen') {
      var sets = [[0], [1], [2], [0, 1], [0, 2], [0, 1, 2]].map(function (s) { return penLabel(s.map(function (i) { return PEN[i]; })); });
      ok = penLabel(PEN.filter(function (p) { return c.pen.indexOf(p) >= 0; }));
      return LL.shuffle([ok].concat(LL.shuffle(sets.filter(function (s) { return s !== ok; })).slice(0, 3))).map(function (t) { return { t: t, ok: t === ok }; });
    }
    ok = LL.pick(q.a);
    if (q.k === 'story' && /^\d+ ani$/.test(ok)) {
      var n = parseInt(ok, 10), near4 = [12, 13, 14, 15, 16, 17].filter(function (x) { return x !== n; });
      return LL.shuffle([ok].concat(LL.shuffle(near4).slice(0, 3).map(function (x) { return x + ' ani'; }))).map(function (t) { return { t: t, ok: t === ok }; });
    }
    /* variantele greșite provin tot din cartelele originale: mai întâi de la aceeași întrebare, apoi de la întrebări înrudite */
    var nq = LL.norm(q.q), last = nq.split(' ').pop(), out = [];
    var tiers = q.k === 'rights' || q.k === 'fact' ? [null] : [
      function (s) { return LL.norm(s[0]) === nq; },
      function (s) { return LL.norm(s[0]).split(' ').pop() === last && last !== 'ce'; },
      function (s) { return LL.norm(s[0]).split(' ')[0] === nq.split(' ')[0]; },
      function () { return true; }];
    tiers.forEach(function (fn) {
      if (out.length >= 3) return;
      var pool = [];
      LL.CASES.forEach(function (o) {
        if (o.n === c.n) return;
        if (q.k === 'rights') o.rights.forEach(function (r) { pool.push(r[0]); });
        else if (q.k === 'fact') o.facts.forEach(function (f) { pool.push(f[0].split(' | ')[0]); });
        else o.story.forEach(function (s) { if (Array.isArray(s) && !/^\d/.test(s[1][0]) && fn(s)) pool.push(LL.pick(s[1])); });
      });
      var all = LL.shuffle(pool).map(function (p) { return [p, similarity(ok, p) + LL.rnd() * 1.6]; }).sort(function (x, y) { return y[1] - x[1]; });
      for (var i = 0; i < all.length && out.length < 3; i++) {
        var p = all[i][0];
        if (LL.checkText(c, q, p) || q.a.concat(out).some(function (x) { return overlap(x, p) || LL.norm(x) === LL.norm(p) || near(x, p); })) continue;
        out.push(p);
      }
    });
    return LL.shuffle([ok].concat(out)).map(function (t) { return { t: t, ok: t === ok }; });
  };

  function lev(a, b) {
    var m = [], i, j;
    for (i = 0; i <= a.length; i++) m[i] = [i];
    for (j = 0; j <= b.length; j++) m[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }
  function word(a, b) { // tolerează o greșeală de tastare și formele flexionate ale aceluiași cuvânt
    if (a === b) return true;
    if (/\d/.test(a) || /\d/.test(b)) return false;
    var n = Math.min(a.length, b.length);
    return (n >= 4 && lev(a, b) <= (n > 6 ? 2 : 1)) || (n >= 5 && a.slice(0, 5) === b.slice(0, 5) && Math.abs(a.length - b.length) <= 4);
  }
  /* Răspuns scris: adevărat dacă se potrivește cu unul dintre răspunsurile de pe cartelă */
  LL.checkText = function (c, q, txt) {
    var t = LL.norm(txt); if (!t) return false;
    if (q.k === 'age') return /^(da|nu)\b/.test(t) && t.slice(0, 2) === LL.norm(c.ageA);
    if (q.k === 'kind') return word(t.split(' ').pop(), LL.norm(c.kind)) && t.slice(0, 2) === LL.norm(c.kind).slice(0, 2);
    var W = t.split(' ').filter(function (w) { return /\d/.test(w) || (w.length > 1 && STOP.indexOf(w) < 0); });
    if (q.k === 'pen') {
      var has = function (p) { return W.some(function (w) { return word(w, LL.norm(p).split(' ')[0]); }); };
      return c.pen.some(has) && !PEN.some(function (p) { return c.pen.indexOf(p) < 0 && has(p); });
    }
    return q.a.some(function (a) {
      if (LL.norm(a) === t) return true;
      var A = LL.norm(a).split(' ').filter(function (w) { return /\d/.test(w) || (w.length > 1 && STOP.indexOf(w) < 0 && w !== 'ani'); });
      if (!A.length) A = LL.norm(a).split(' ');
      var hit = A.filter(function (x) { return W.some(function (w) { return word(w, x); }); }).length;
      return hit >= Math.max(1, Math.ceil(A.length * 0.6)) && W.length <= A.length + 5;
    });
  };
  LL.answerText = function (q) { return q.k === 'pen' ? penLabel(q.a) : q.a.join(' / '); };
})(window.LL);
