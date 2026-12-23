/* Etapa 1: cele două lecturi ale cazului, butonul și întrebările. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var UI = LL.ui, E = LL.engine, A = LL.ai, S, C, Q, KEYS = ['Q', 'P', 'Z', 'M', 'T', 'A', 'L', 'V', 'Y', 'C', 'N', 'E', 'I'];

  function sheet(body, extra) { // cartela de caz, compusă ca originalul
    return '<article class="case"><header><span class="age">' + C.age + '<sup>+</sup></span><div class="code"><b>' + C.code + '</b><small>' + C.kind + '</small></div></header><div class="cin"><h2><small>Să aflăm, din start, mai multe despre</small>Cele întâmplate</h2><div class="story">' + body + '</div>' + (extra || '') + '</div></article>';
  }
  /* mode: 'gap' = pauze (prima lectură); 'full' = toate răspunsurile; număr = a doua lectură, până la întrebarea curentă */
  function story(mode) {
    var h = '<p>', n = 0;
    for (var i = 0; i < C.story.length; i++) {
      var s = C.story[i];
      if (typeof s === 'string') h += '<span class="sg">' + LL.esc(s).replace(/\n/g, '</span></p><p><span class="sg">') + '</span>';
      else {
        if (mode === 'gap') h += '<span class="gap" aria-label="pauză">…</span>';
        else if (mode === 'full' || n < mode) h += '<mark>' + LL.esc(s[1].join('/')) + '</mark>';
        else { h += '<span class="gap now">' + LL.esc(s[0]) + '</span>'; break; }
        n++;
      }
    }
    return (h + '</p>').replace(/<p><span class="sg">\s*<\/span><\/p>/g, '');
  }
  function after(upTo) { // secțiunile de jos ale cartelei apar pe măsură ce se răspunde
    var base = C.story.filter(Array.isArray).length, k = upTo - base, h = '';
    if (k > 0) h += '<section><h4>' + C.rq + '</h4>' + C.rights.map(function (r) { return '<b class="or">' + r[0] + '</b><p>' + r[1] + '</p>'; }).join('') + '</section>';
    if (k > 1) h += '<section><h4>' + C.fq + '</h4>' + C.facts.map(function (r) { return '<b class="or">' + r[0] + '</b><p>' + r[1] + '</p>'; }).join('') + '</section>';
    if (k > 2) h += '<section class="half"><h4>Este contravenție sau infracțiune?</h4><p class="two">' + ['infracțiune', 'contravenție'].map(function (x) { return '<i class="' + (x === C.kind ? 'on' : '') + '">' + x + '</i>'; }).join('') + '</p></section>';
    if (k > 3) h += '<section class="half"><h4>' + C.ageq + '</h4><p class="two">' + ['DA', 'NU'].map(function (x) { return '<i class="' + (x === C.ageA ? 'on' : '') + '">' + x + '</i>'; }).join('') + '</p></section>';
    if (k > 4) h += '<section><p>' + C.pq + '</p><p class="pens">' + C.pen.map(function (x) { return '<i>' + x + '</i>'; }).join('') + '</p></section>';
    return h ? '<div class="secs">' + h + '</div>' : '';
  }
  function speech(mode) { var o = [], t = ''; C.story.forEach(function (s) { if (typeof s === 'string') { if (mode === 'gap') o.push(s); else t += s; } else if (mode !== 'gap') t += s[1][0]; }); return mode === 'gap' ? o : t.split('\n'); }
  function names(l) { return l.map(function (i) { return LL.esc(S.players[i].name); }).join(', '); }

  LL.screenSalut = function (s) {
    S = s; C = E.case_(S); var a = S.players[S.antilex];
    UI.screen('salut', '<div class="wrap narrow"><article class="case salut"><header><span class="age">12<sup>+</sup></span><div class="code"><b>Cartela de salut</b></div></header><div class="cin"><h2>Bună, Antilex!</h2><div class="story box"><p>' + (a.human ? LL.esc(a.name) + ', este momentul să începem jocul nostru deosebit.' : 'Este momentul să începem jocul nostru deosebit. În această tură, cazul îl citește ' + LL.esc(a.name) + '.') + ' Cu ajutorul lui Antilex, participanții vor cunoaște istoria și vor completa cazul cu informațiile ce lipsesc.</p></div><h3 class="bar">Pasul 1</h3><p>„Prieteni, eu vă voi citi un text. Fiți atenți, mai ales la pauze: acestea indică o lipsă de informații, pe care le vom descoperi împreună!”</p><h3 class="bar">Pasul 2</h3><p>„Acum voi citi cazul din nou, dar, în loc de pauze, voi pune întrebări.”</p><h3 class="bar red">Iată cum:</h3><ul><li>Răspunde cel care atinge primul butonul. Răspuns corect: 1 punct.</li><li>Fiecare jucător poate răspunde o singură dată la o întrebare.</li><li>Este corect cuvântul scris pe cartelă sau orice sinonim, dacă îl validați toți împreună.</li><li>Dacă nimeni nu răspunde corect, punctul îi revine lui Antilex.</li></ul><button class="btn big" data-act="s1-read">Acum, hai la treabă!</button></div></article></div>');
    UI.stagger(UI.$$('.cin > *'), UI.rise, 420, 60); UI.keys = function (e) { if (e.key === 'Enter') UI.$('[data-act="s1-read"]').click(); };
  };

  LL.screenRead = function (s) {
    S = s; C = E.case_(S);
    UI.screen('read', '<div class="wrap narrow"><p class="kick c">Prima lectură · doar ascultați, fără presupuneri</p>' + sheet(story('gap')) + '<div class="row end foot"><button class="btn big" data-act="s1-start">A doua lectură, cu întrebări</button></div></div>');
    var g = UI.$$('.sg, .gap'); if (!LL.voice.say(speech('gap'), function (i) { g.forEach(function (e) { e.classList.remove('rd'); }); var x = UI.$$('.sg')[i]; if (x) x.classList.add('rd'); })) { var t = 0; g.forEach(function (e) { UI.anim(e, [{ opacity: .06 }, { opacity: 1 }], { duration: 500, delay: UI.set.motion ? t : 0, fill: 'backwards' }); t += e.classList.contains('gap') ? 320 : 140 + e.textContent.length * 5; }); }
  };

  LL.screenReadFull = function (s) { // „Doar etapa 2”: cazul se citește cu toate cuvintele corecte, fără întrebări
    S = s; C = E.case_(S);
    UI.screen('read', '<div class="wrap narrow">' + sheet(story('full'), after(99)) + '<div class="row end foot"><button class="btn big" data-act="s1-prep2">Spre Planul de acțiuni</button></div></div>');
    LL.voice.say(speech('full'));
  };

  /* ---------- A doua lectură ---------- */
  LL.screenPlay1 = function (s) {
    S = s; C = E.case_(S);
    var hs = S.players.filter(function (p) { return p.human && p.id !== S.antilex; });
    UI.screen('play1', '<div class="p1"><div class="pcase"></div><section class="duel"><ul class="ring"></ul><div class="qbox"></div><div class="bz' + (hs.length > 1 ? ' multi' : '') + '"></div></section></div>');
    question();
  };
  function hsList() { return S.players.filter(function (p) { return p.human && p.id !== S.antilex; }); }
  function ring() {
    var u = S.s1.cur;
    UI.$('.ring').innerHTML = S.players.map(function (p) { var ax = p.id === S.antilex, done = u.res && u.res.by === p.id; return '<li class="' + (ax ? 'ax ' : '') + (u.buzz === p.id && u.st === 'buzz' ? 'act ' : '') + (u.tried.indexOf(p.id) >= 0 && !(done && u.res.ok) ? 'out ' : '') + (done ? 'got ' : '') + '" data-p="' + p.id + '">' + UI.face(E.role(S, p.id)) + '<b>' + LL.esc(p.name) + '</b><em>' + p.score + '</em></li>'; }).join('');
  }
  function question() {
    Q = E.openQuestion(S); LL.app.save(); var n = LL.questions(C).length, base = C.story.filter(Array.isArray).length;
    UI.$('.pcase').innerHTML = sheet(story(S.s1.qi < base ? S.s1.qi : 'full'), after(S.s1.qi));
    var box = UI.$('.pcase'), g = UI.$('.gap.now') || UI.$('.secs section:last-child'); if (g) UI.after(60, function () { var c = UI.$('.case', box), y = g.getBoundingClientRect().top - c.getBoundingClientRect().top; c.scrollTo({ top: Math.max(0, c.scrollTop + y - c.clientHeight * .55), behavior: UI.set.motion ? 'smooth' : 'auto' }); });
    if (g && S.s1.qi < base) UI.anim(g, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1 }, { transform: 'none' }], 480);
    UI.$('.qbox').innerHTML = '<p class="kick">Întrebarea ' + (S.s1.qi + 1) + ' din ' + n + '</p><h2 class="' + (Q.q.length > 60 ? 'long' : '') + '">' + LL.esc(Q.q) + '</h2><div class="ans"></div>';
    UI.anim(UI.$('.qbox'), UI.rise, 380); ring(); render();
    if (UI.set.voice) LL.voice.say([Q.q]);
  }
  var tBot = null, tEnd = null;
  function render() {
    var u = S.s1.cur, z = UI.$('.bz'), an = UI.$('.ans'), hs = hsList(), can = hs.filter(function (p) { return E.canBuzz(S, p.id); });
    UI.cancel(tBot); UI.cancel(tEnd); ring();
    if (u.st === 'open') {
      if (!u.tried.length) an.innerHTML = '';
      z.innerHTML = '<div class="buzzer' + (can.length ? '' : ' idle') + '"><button class="bigb" ' + (hs.length === 1 && can.length ? 'data-act="buzz" data-quiet="1" data-p="' + hs[0].id + '"' : 'aria-disabled="true"') + ' aria-label="Butonul Legisland"><img src="assets/ui/buton.webp" alt=""></button></div>' +
        (hs.length > 1 ? '<div class="pads">' + hs.map(function (p) { var i = hs.indexOf(p), ok = E.canBuzz(S, p.id); return '<button class="pad" style="--c:' + LL.ROLES[p.role].c + '" data-act="buzz" data-quiet="1" data-p="' + p.id + '"' + (ok ? '' : ' disabled') + '>' + UI.face(p.role) + '<b>' + LL.esc(p.name) + '</b><kbd>' + KEYS[i] + '</kbd></button>'; }).join('') + '</div>' : '') +
        '<p class="tip">' + (hs.length === 1 && can.length ? 'Știi răspunsul? Atinge primul butonul <kbd>Spațiu</kbd>' : hs.length > 1 && can.length ? 'Primul care apasă răspunde' : hs.length === 0 ? 'Jucătorii digitali se întrec la buton' : 'Ai folosit unica încercare la această întrebare') + '</p>' +
        (can.length || hs.length === 0 ? '<button class="btn link" data-act="s1-none">' + (S.players[S.antilex].human && !hs.length ? 'Dezvăluie răspunsul' : 'Nimeni nu știe răspunsul') + '</button>' : '');
      var b = A.nextBuzz(S);
      if (b) tBot = UI.after(b.ms, function () { buzz(b.pid); });
      else if (can.length && S.players.some(function (p) { return !p.human && p.id !== S.antilex; })) { // jucătorii digitali au greșit toți: ultima șansă
        z.insertAdjacentHTML('beforeend', '<div class="time"><i></i></div>'); UI.$('.time i').style.animationDuration = '20s'; tEnd = UI.after(20000, function () { E.nobody(S); done(); });
      }
    } else if (u.st === 'buzz') turn();
    else done();
  }
  function buzz(pid) {
    if (!E.buzz(S, pid)) return; UI.cancel(tBot); UI.cancel(tEnd); LL.snd('buzz'); LL.voice.stop(); LL.app.save();
    var b = UI.$('.bigb'); UI.anim(b, [{ transform: 'none' }, { transform: 'scale(.9) translateY(8px)' }, { transform: 'none' }], 240).then(function () { if (S.s1 && S.s1.cur && S.s1.cur.st === 'buzz') turn(); });
  }
  function who(p) { return '<div class="who" style="--c:' + LL.ROLES[p.role].c + '">' + UI.face(p.role, 'lg') + '<b>' + LL.esc(p.name) + '</b></div>'; }
  function turn() { // cel care a atins butonul răspunde
    var u = S.s1.cur, p = S.players[u.buzz], z = UI.$('.bz'), an = UI.$('.ans'); ring(); z.innerHTML = who(p); UI.anim(UI.$('.who'), [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260);
    if (!p.human) {
      an.innerHTML = '<div class="say dots"><i></i><i></i><i></i></div>';
      UI.after(1000, function () {
        var o = A.answer(S), solo = S.players[S.antilex].human && !hsList().length;
        an.innerHTML = '<div class="say">„' + LL.esc(o.t) + '”</div>';
        if (solo) { // Antilex este singurul jucător real: el dă verdictul, cartela îl verifică
          an.innerHTML += '<div class="judge"><p>Pe cartela ta scrie: <b>' + LL.esc(LL.answerText(Q)) + '</b></p><button class="btn ok" data-act="s1-judge" data-v="1">Corect / Da</button><button class="btn no" data-act="s1-judge" data-v="0">Incorect / Nu</button></div>'; u.bot = o; return;
        }
        UI.after(850, function () { verdict(o.ok, o.t); });
      });
      return;
    }
    if (S.cfg.answer === 'text') { an.innerHTML = '<form class="write"><input maxlength="80" autocomplete="off" autocapitalize="off" aria-label="Răspunsul tău" placeholder="Scrie răspunsul"><button class="btn">Răspunde</button></form>'; var f = UI.$('.write'); UI.$('input', f).focus(); f.onsubmit = function (e) { e.preventDefault(); var v = UI.$('input', f).value.trim(); if (v) verdict(LL.checkText(C, Q, v), v); }; }
    else if (S.cfg.answer === 'voice') an.innerHTML = '<div class="judge"><p>Spune răspunsul cu voce tare, apoi Antilex verifică cartela.</p><button class="btn" data-act="s1-show">Arată răspunsul de pe cartelă</button></div>';
    else {
      an.innerHTML = '<div class="opts">' + u.opts.map(function (o, i) { return '<button data-act="s1-opt" data-quiet="1" data-i="' + i + '"' + ((u.used || []).indexOf(o.t) >= 0 ? ' disabled' : '') + '><kbd>' + (i + 1) + '</kbd><span>' + LL.esc(o.t) + '</span></button>'; }).join('') + '</div>';
      UI.stagger(UI.$$('.opts button'), UI.rise, 260, 45);
    }
  }
  function verdict(ok, said) {
    var u = S.s1.cur, by = u.buzz, p = S.players[by], an = UI.$('.ans'); if (u.st !== 'buzz') return;
    E.answer(S, ok, said); LL.app.save(); LL.snd(ok ? 'ok' : 'bad');
    var r = UI.$('.ring [data-p="' + by + '"]'); if (ok && r) { var q = r.getBoundingClientRect(); UI.burst(q.left + q.width / 2, q.top + q.height / 2); }
    if (u.st === 'done') { done(ok ? null : { by: by, said: said }); return; }
    an.innerHTML = '<div class="verd no"><b>Incorect / Nu</b>' + (said ? '<span>' + LL.esc(p.name) + ': „' + LL.esc(said) + '”</span>' : '') + (p.human && S.cfg.answer === 'text' ? '<button class="btn link" data-act="s1-syn" data-p="' + by + '">E un sinonim? Validați-l împreună</button>' : '') + '</div>';
    UI.anim(UI.$('.verd'), [{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(-6px)' }, { transform: 'none' }], 320); render();
  }
  function done(wrong) {
    UI.cancel(tBot); UI.cancel(tEnd); ring(); LL.app.save();
    var u = S.s1.cur, p = S.players[u.res.by], w = E.winners(S), last = S.s1.qi + 1 >= LL.questions(C).length;
    if (!u.res.ok && !u.snd) { u.snd = 1; LL.snd('x'); }
    UI.$('.ans').innerHTML = '<div class="verd ' + (u.res.ok ? 'ok' : 'ax') + '"><b>' + (u.res.ok ? 'Corect! / Da' : 'Punctul merge la Antilex') + '</b><span>' + (u.res.ok ? LL.esc(p.name) + ' primește 1 punct' : 'Nimeni nu a răspuns corect') + '</span></div><p class="right"><small>Răspunsul de pe cartelă</small>' + LL.esc(LL.answerText(Q)) + '</p>' + (wrong && S.players[wrong.by].human && S.cfg.answer === 'text' ? '<button class="btn link" data-act="s1-syn" data-p="' + wrong.by + '">E un sinonim? Validați-l împreună</button>' : '');
    UI.$('.bz').innerHTML = '<button class="btn big" data-act="s1-next">' + (w ? 'Avem un câștigător' : last ? 'Încheie investigația' : 'Continuă lectura') + ' <kbd>Enter</kbd></button>';
    var base = C.story.filter(Array.isArray).length, g = UI.$('.gap.now');
    if (g) g.outerHTML = '<mark class="new">' + LL.esc(Q.a.join('/')) + '</mark>';
    else if (S.s1.qi >= base) { var c = UI.$('.case'), st = c.scrollTop, old = UI.$('.secs'); if (old) old.remove(); UI.$('.cin').insertAdjacentHTML('beforeend', after(S.s1.qi + 1)); c.scrollTop = st; UI.after(80, function () { c.scrollTo({ top: c.scrollHeight, behavior: UI.set.motion ? 'smooth' : 'auto' }); }); }
  }
  UI.on({
    's1-read': function () { LL.app.go('read1'); }, 's1-start': function () { LL.app.go('play1'); },
    's1-prep2': function () { LL.app.go('prep2'); },
    buzz: function (d) { buzz(+d.p); },
    's1-none': function () { E.nobody(S); done(); },
    's1-opt': function (d, b) { var o = S.s1.cur.opts[d.i]; UI.$$('.opts button').forEach(function (x) { x.disabled = true; }); b.classList.add(o.ok ? 'ok' : 'no'); S.s1.cur.used = (S.s1.cur.used || []).concat(o.t); UI.after(420, function () { verdict(o.ok, o.t); }); },
    's1-show': function () { UI.$('.ans').innerHTML = '<div class="judge"><p>Pe cartelă scrie: <b>' + LL.esc(LL.answerText(Q)) + '</b></p><button class="btn ok" data-act="s1-say" data-v="1">Corect / Da</button><button class="btn no" data-act="s1-say" data-v="0">Incorect / Nu</button></div>'; },
    's1-say': function (d) { if (+d.v) verdict(true, ''); else { verdict(false, ''); if (S.s1.cur.st === 'open') { E.nobody(S); done(); } } }, // răspunsul a fost deja arătat tuturor
    's1-judge': function (d) { var o = S.s1.cur.bot, ok = !!+d.v; if (ok !== o.ok) UI.toast('Verificare: cartela arată că răspunsul este ' + (o.ok ? 'corect' : 'incorect') + '.', 'warn'); verdict(o.ok, o.t); },
    's1-syn': function (d) { UI.cancel(tBot); UI.cancel(tEnd); UI.ask('Validați varianta?', 'Este corect cuvântul de pe cartelă sau orice sinonim al lui, dacă sunteți de acord toți împreună.<br><br>Pe cartelă scrie: <b>' + LL.esc(LL.answerText(Q)) + '</b>', 'Da, o validăm', 'Nu').then(function (y) { if (y && E.accept(S, +d.p)) { LL.snd('ok'); done(); } else { if (S.s1.cur.st === 'open') E.nobody(S); done(); } }); },
    's1-next': function () {
      if (E.winners(S)) { finish(); return; }
      if (E.nextQuestion(S)) question(); else finish();
    },
    's1-end': function () { var f = S.players.map(function (p, i) { return p.score - S.s1.pts[i]; }); LL.app.toTrack(f, S.cfg.mode === 's1' ? 'round' : 'prep2', 'Punctele primei etape'); }
  });
  function finish() { LL.app.go('end1'); }

  LL.screenEnd1 = function (s) {
    S = s; C = E.case_(S); var m = Math.max.apply(null, S.s1.pts);
    UI.screen('end1', '<div class="wrap narrow center">' + UI.plate('Cazul este investigat') + '<p class="lead">' + (S.cfg.mode === 's1' ? 'Cunoașteți toate detaliile cazului ' + C.code + '.' : 'Felicitări! Sunteți pregătiți pentru etapa a doua. Punctele acumulate se transferă.') + '</p><ul class="bars">' + S.players.slice().sort(function (a, b) { return S.s1.pts[b.id] - S.s1.pts[a.id]; }).map(function (p) { return '<li style="--w:' + (m ? S.s1.pts[p.id] / m * 100 : 0) + '%;--c:' + (p.id === S.antilex ? '#3a3a42' : LL.ROLES[p.role].c) + '">' + UI.face(E.role(S, p.id)) + '<b>' + LL.esc(p.name) + (p.id === S.antilex ? ' <small>Antilex</small>' : '') + '</b><i></i><em>' + (S.s1.pts[p.id] > 0 ? '+' : '') + S.s1.pts[p.id] + '</em></li>'; }).join('') + '</ul><button class="btn big" data-act="s1-end">Mută pionii</button></div>');
    LL.snd('gavel'); UI.stagger(UI.$$('.bars li'), UI.rise, 380, 60); UI.keys = function (e) { if (e.key === 'Enter') UI.$('[data-act="s1-end"]').click(); };
  };
  document.addEventListener('keydown', function (e) {
    if (document.body.dataset.screen !== 'play1' || UI.modalOpen() || !S || !S.s1 || !S.s1.cur || document.activeElement.tagName === 'INPUT' || e.repeat) return;
    var u = S.s1.cur, hs = hsList();
    if (u.st === 'open') { if (e.code === 'Space' && hs.length === 1) { e.preventDefault(); buzz(hs[0].id); } else if (hs.length > 1) { var i = KEYS.indexOf(e.key.toUpperCase()); if (hs[i]) { e.preventDefault(); buzz(hs[i].id); } } }
    else if (u.st === 'buzz' && /^[1-4]$/.test(e.key)) { var b = UI.$$('.opts button')[e.key - 1]; if (b) b.click(); }
    else if (u.st === 'done' && e.key === 'Enter') { e.preventDefault(); var n = UI.$('[data-act="s1-next"]'); if (n) n.click(); }
  });
})(window.LL);
