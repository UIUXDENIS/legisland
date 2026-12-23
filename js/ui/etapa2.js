/* Etapa 2: Planul de acțiuni, cartelele din mână, Antilex, Anti-Antilex și punctajul. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var UI = LL.ui, E = LL.engine, A = LL.ai, S, B, sel = null, seen = null, shown = null, info = null, busy = false;
  function P() { return LL.PLANS[S.s2.plan]; }
  function me() { return S.players[S.s2.turn]; }
  function humans() { return S.players.filter(function (p) { return p.human; }); }

  LL.screenPrep2 = function (s) {
    S = s; var c = E.case_(S), n = S.players.length, h = LL.HAND[n], P0 = LL.PLANS[c.n], cn = function (k) { return P0.filter(function (x) { return x.cat === k; }).length; };
    UI.screen('prep2', '<div class="p2p"><div class="pv"><img src="assets/boards/plan-' + String(c.n).padStart(2, '0') + '.webp" alt="Planul de acțiuni ' + c.code + '"></div><div><p class="kick">' + c.code + '</p>' + UI.plate('Planul de acțiuni') + '<p class="lead">Butonul se pune deoparte. Acum sunteți specialiști: acoperiți împreună cele ' + P0.length + ' acțiuni din Plan, înainte ca Antilex să le anuleze.</p><ul class="catc">' + [1, 2, 3, 4].map(function (k) { return '<li class="c' + k + '"><b>' + cn(k) + '</b>' + LL.CATS[k].n + '</li>'; }).join('') + '</ul><p>Antilex distribuie câte <b>' + h + ' cartele</b> fiecărui jucător. Cartelele rămân secrete.' + (n <= 6 ? ' Fiind ' + n + ' jucători, se folosesc doar 7 dintre cele 14 cartele albastre.' : '') + '</p><button class="btn big" data-act="s2-deal">Împarte cartelele</button></div></div>');
    UI.preload(Object.keys(LL.CARDS).map(UI.cardImg));
    UI.anim(UI.$('.pv img'), [{ transform: 'rotate(-24deg) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], 700); UI.keys = function (e) { if (e.key === 'Enter') UI.$('[data-act="s2-deal"]').click(); };
  };

  LL.screenPlay2 = function (s) {
    S = s; sel = null; seen = null; info = null; busy = false;
    UI.screen('play2', '<div class="p2"><ul class="rail"></ul><div class="bwrap"></div><aside class="side"><div class="sbox"></div><div class="plist2"></div></aside><div class="dock"><div class="dhead"></div><div class="hand"></div></div></div>');
    B = LL.Board(UI.$('.bwrap'), S.s2.plan, { onSpot: spot, onView: function () { list(); } });
    turn();
  };
  function rail() {
    UI.$('.rail').innerHTML = S.players.map(function (p) { return '<li class="' + (p.id === S.antilex ? 'ax ' : '') + (S.s2.turn === p.id ? 'act' : '') + '" data-p="' + p.id + '"><button data-act="s2-who" data-p="' + p.id + '" aria-label="' + LL.esc(p.name) + '">' + UI.face(E.role(S, p.id)) + '<span><b>' + LL.esc(p.name) + '</b><small>' + (p.id === S.antilex ? 'Antilex' : p.human ? UI.roleName(p.role) : 'digital') + '</small></span><i title="Cartele în mână">' + S.s2.hands[p.id].length + '</i><em title="Puncte">' + p.score + '</em></button></li>'; }).join('');
    var a = UI.$('.rail .act'); if (a) { var r = a.parentNode; r.scrollTo({ left: a.offsetLeft - r.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); }
  }
  function list() { var e = UI.$('.plist2'); if (e && B) { e.innerHTML = LL.planList(S.s2.plan, B.view, S.s2.slots, info); var o = UI.$('details[open]', e); if (o) o.scrollIntoView({ block: 'nearest' }); } }
  function hotList() {
    var s = S.s2, p = me(); if (!p || !p.human || busy) return [];
    if (s.step === 'play') return sel ? P().map(function (_, i) { return i; }).filter(function (i) { return E.legal(S, p.id, sel, i); }) : [];
    if (s.step === 'antilex') return sel ? E.xTargets(S) : [];
    if (s.step === 'anti') return sel && sel !== 'a-re' ? E.activeX(S).map(function (x) { return x.si; }) : [];
    return [];
  }
  function board() { B.update(S.s2.slots, S.players, hotList(), S.s2.step === 'play' ? 'legal' : S.s2.step === 'antilex' ? 'x' : 'anti'); }

  /* mâna afișată: a jucătorului real aflat la rând; când joacă ceilalți, a singurului jucător real */
  function handOwner() { var h = humans(), p = me(); if (p && p.human) return p; return h.length === 1 ? h[0] : null; }
  function usable(p, c) {
    var s = S.s2, k = LL.CARDS[c]; if (s.step === 'play') return p.id !== S.antilex && !!k.cat && P().some(function (_, i) { return E.legal(S, p.id, c, i); });
    if (s.step === 'antilex') return p.id === S.antilex && E.isX(c) && E.xTargets(S).length > 0;
    return p.id !== S.antilex && E.isAnti(c) && E.activeX(S).length > 0;
  }
  function hand() {
    var p = handOwner(), h = UI.$('.hand'), d = UI.$('.dhead'), t = me();
    if (!p || (p.human && humans().length > 1 && seen !== p.id)) { h.innerHTML = ''; d.innerHTML = '<p>Cartelele jucătorilor sunt secrete.</p>'; return; }
    var L = S.s2.hands[p.id], my = t && t.id === p.id;
    d.innerHTML = '<p>' + (sel ? '<b>' + LL.CARDS[sel].n + '</b> ' + (LL.CARDS[sel].cat ? LL.CATS[LL.CARDS[sel].cat].n : LL.CARDS[sel].t) : my ? '<b>' + LL.esc(p.name) + '</b>, alege o cartelă' : 'Cartelele tale: <b>' + L.length + '</b>') + '</p>' + (sel ? '<button class="btn link" data-act="s2-zoom">Mărește cartela</button>' : '');
    h.innerHTML = L.map(function (c, i) { var u = my && usable(p, c); return '<button class="hc' + (u ? '' : ' no') + (sel === c && L.indexOf(c) === i ? ' on' : '') + '" data-c="' + c + '" data-i="' + i + '" aria-label="' + LL.CARDS[c].n + (u ? '' : ' – nu poate fi jucată acum') + '"><img src="' + UI.cardImg(c) + '" alt="" draggable="false"></button>'; }).join('');
    fit();
  }
  function fit() { var h = UI.$('.hand'); if (!h) return; var c = UI.$$('.hc', h), n = c.length; if (!n) return; var w = c[0].offsetWidth, room = h.clientWidth - 24, min = innerWidth < 760 ? 40 : 30, step = Math.max(min, Math.min(w + 6, (room - w) / Math.max(1, n - 1))); h.style.setProperty('--st', step - w + 'px'); h.classList.toggle('scr', step * (n - 1) + w > room + 1); }
  window.addEventListener('resize', fit);

  function box(html) { UI.$('.sbox').innerHTML = html; UI.anim(UI.$('.sbox'), UI.rise, 260); }
  function curtain(p, text) { // mai mulți jucători reali pe același dispozitiv: cartelele rămân secrete
    if (humans().length < 2 || seen === p.id) return Promise.resolve();
    seen = null; hand();
    return UI.modal('<div class="pass">' + UI.face(E.role(S, p.id), 'xl') + '<h2>' + LL.esc(p.name) + ', e rândul tău</h2><p>' + text + ' Ceilalți nu privesc ecranul: cartelele sunt secrete.</p><button class="btn big" data-close="1">Arată-mi cartelele</button></div>', { x: false, cls: 'small' }).then(function () { seen = p.id; });
  }

  function turn() {
    var s = S.s2, p = me(); sel = null; busy = false; LL.app.save();
    if (s.step === 'score') { LL.app.go('s2score'); return; }
    rail(); board(); list(); hand();
    if (!p.human) {
      busy = true;
      if (s.step === 'play') { box('<p class="kick">La rând</p><h2>' + LL.esc(p.name) + '</h2><p>Alege o cartelă de acțiune.</p>'); UI.after(humans().length ? 950 : 600, function () { var m = A.place(S, p.id); place(p.id, m[0], m[1], UI.$('.rail [data-p="' + p.id + '"] .face').getBoundingClientRect()); }); }
      else if (s.step === 'antilex') { box('<p class="kick">Rândul lui Antilex</p><h2>' + LL.esc(p.name) + '</h2><p>Încearcă să împiedice rezolvarea cazului.</p>'); B.setView(0); UI.after(1100, botX); }
      else { box('<p class="kick">Anti-Antilex</p><h2>' + LL.esc(p.name) + '</h2><p>Are cartele care pot anula acțiunile lui Antilex.</p>'); UI.after(1000, botAnti); }
      return;
    }
    if (s.step === 'play') curtain(p, 'Pune o cartelă de acțiune care se potrivește cu Planul.').then(function () { var r = LL.ROLES[p.role]; hand(); box('<p class="kick">Rândul tău</p><h2>Pune o cartelă pe Plan</h2><p>Alege o cartelă din mână, apoi locul acțiunii cu același nume.</p><p class="sp" style="--c:' + r.c + '"><b>Superputere</b>' + r.p + '</p>'); });
    else if (s.step === 'antilex') {
      var x = s.hands[p.id].filter(E.isX).length, can = x && E.xTargets(S).length;
      curtain(p, 'Ești Antilex.').then(function () { hand(); box('<p class="kick">Antilex</p><h2>' + (can ? 'Anulează acțiuni' : 'Nu poți anula nimic') + '</h2><p>' + (can ? 'Pune câte o cartelă Antilex peste acțiunea pe care vrei să o anulezi. Poți folosi toate cartelele Antilex pe care le ai (' + x + ').' : x ? 'Nu mai sunt acțiuni de anulat pe Plan.' : 'Nu ai cartele Antilex în mână.') + '</p><button class="btn" data-act="s2-xend">' + (s.xs.length || !can ? 'Am terminat' : 'Nu folosesc nicio cartelă') + '</button>'); });
    } else curtain(p, 'Ai cartele Anti-Antilex.').then(function () { hand(); box('<p class="kick">Anti-Antilex</p><h2>Contracarează-l pe Antilex</h2><p>Pune o cartelă Anti-Antilex peste una dintre cartelele lui. „Antilex la reabilitare” le anulează pe toate.</p><button class="btn" data-act="s2-aend">' + (s.anti.some(function (a) { return a.by === p.id; }) ? 'Am terminat' : 'Păstrez cartelele') + '</button>'); });
  }

  function choose(c) {
    var p = me(); if (busy || !p.human) return; LL.snd('card'); sel = sel === c ? null : c; info = null;
    if (sel && !usable(p, sel)) { var k = LL.CARDS[sel], why = S.s2.step === 'play' ? (k.cat ? 'Această acțiune nu este liberă în Plan.' : E.isX(sel) ? 'Cartelele Antilex pot fi puse doar de Antilex.' : 'O poți folosi după ce joacă Antilex.') : S.s2.step === 'antilex' ? 'Acum poți juca doar cartele Antilex.' : 'Acum poți juca doar cartele Anti-Antilex.'; UI.toast('<b>' + k.n + '.</b> ' + why); }
    var h = hotList();
    if (h.length && S.s2.step === 'play' && (innerWidth < 760 || B.view)) B.setView(P()[h[0]].cat);
    if (sel === 'a-re') box('<p class="kick">Anti-Antilex</p><h2>Antilex la reabilitare</h2><p>' + LL.CARDS['a-re'].t + '</p><button class="btn" data-act="s2-reab">Folosește cartela</button><button class="btn link" data-act="s2-aend">Păstrez cartelele</button>');
    board(); hand();
    if (h.length === 1) { info = h[0]; list(); }
  }
  function spot(i) {
    var s = S.s2, p = me(), v = s.slots[i]; info = i; B.select(i); list();
    if (sel && p.human && !busy) {
      if (hotList().indexOf(i) >= 0) { play(i); return; }
      LL.snd('bad'); UI.anim(B.spot(i), [{ transform: 'translate(-50%,-50%) rotate(-6deg)' }, { transform: 'translate(-50%,-50%) rotate(6deg)' }, { transform: 'translate(-50%,-50%)' }], 260);
      UI.toast(v && s.step === 'play' ? 'Acțiunea este deja acoperită.' : s.step === 'play' ? 'Aici se cere „' + LL.CARDS[P()[i].id].n + '”.' : 'Cartela nu poate fi pusă aici.'); return;
    }
    if (innerWidth < 1100) UI.modal('<p class="kick" style="color:' + LL.CATS[P()[i].cat].c + '">' + LL.CATS[P()[i].cat].n + '</p><h2>' + LL.CARDS[P()[i].id].n + '</h2><p>' + LL.esc(P()[i].t).replace(/\n/g, '<br>') + '</p>' + (v ? '<p class="muted">Acoperit de ' + LL.esc(S.players[v.by].name) + (v.x ? ', anulat de Antilex: ' + LL.CARDS[v.x].n : '') + '.</p>' : ''), { cls: 'small' });
    else LL.snd('tap');
  }
  function rectOf(c) { var e = UI.$('.hc.on') || UI.$('.hc[data-c="' + c + '"]'); return e ? e.getBoundingClientRect() : UI.$('.dock').getBoundingClientRect(); }
  function play(i, from) { var p = me(), c = sel; from = from || rectOf(c); sel = null; if (S.s2.step === 'play') place(p.id, c, i, from); else if (S.s2.step === 'antilex') doX(c, i, from); else doAnti(p.id, c, i, from); }
  function spotRect(i) { var r = B.spot(i).getBoundingClientRect(), h = r.width * 1.47; return { left: r.left, top: r.top + r.height / 2 - h / 2, width: r.width, height: h }; }
  function rot(i) { return P()[i].cat < 3 && !B.view ? 180 : 0; }

  function place(pid, c, i, from) {
    busy = true; if (!E.place(S, pid, c, i)) { busy = false; return turn(); } LL.app.save(); LL.snd('card'); info = i;
    var keep = S.s2.slots[i]; if (B.view && B.view !== P()[i].cat) B.setView(P()[i].cat); hand();
    UI.fly(UI.cardImg(c), from, spotRect(i), { r1: rot(i), ms: 560 }).then(function () {
      B.update(S.s2.slots, S.players, []); list(); var r = B.spot(i).getBoundingClientRect(); UI.anim(UI.$('.in', B.spot(i)), [{ scale: 1.25 }, { scale: 1 }], 220);
      var sp = S.players.filter(function (p) { return p.id !== S.antilex && LL.ROLES[p.role].card === c; })[0]; if (sp) UI.toast('Superputere: ' + LL.esc(sp.name) + ' +' + (sp.id === pid ? 2 : 1), 'good');
      var cat = P()[i].cat, all = P().every(function (q, k) { return q.cat !== cat || S.s2.slots[k]; }); if (all && keep) { UI.burst(r.left + r.width / 2, r.top + r.height / 2, 20); LL.snd('ok'); UI.toast('Categoria „' + LL.CATS[cat].n + '” este completă!', 'good'); }
      UI.after(all ? 900 : 260, turn);
    });
  }
  function doX(c, i, from) {
    busy = true; if (!E.playX(S, c, i)) { busy = false; return turn(); } LL.app.save(); hand();
    return UI.fly(UI.cardImg(c), from, spotRect(i), { r1: rot(i) - 8, ms: 700 }).then(function () { LL.snd('x'); B.update(S.s2.slots, S.players, []); list(); UI.anim(UI.$('.board'), [{ translate: '0 0' }, { translate: '-5px 3px' }, { translate: '5px -3px' }, { translate: '0 0' }], 260); UI.toast('<b>' + LL.CARDS[c].n + '.</b> Acțiunea „' + LL.CARDS[S.s2.slots[i].card].n + '” este anulată.', 'warn'); UI.after(1200, me().human ? turn : botX); });
  }
  function botX() { var m = A.x(S); if (m) { doX(m[0], m[1], UI.$('.rail .ax .face').getBoundingClientRect()); return; } if (!S.s2.xs.length) UI.toast('Antilex nu are ce anula.'); UI.after(700, function () { E.endAntilex(S); turn(); }); }
  function doAnti(pid, c, i, from) {
    busy = true; if (!E.playAnti(S, pid, c, i)) { busy = false; return turn(); } LL.app.save(); hand();
    var t = i == null ? UI.$('.bview').getBoundingClientRect() : null, to = t ? { left: t.left + t.width / 2 - 70, top: t.top + t.height / 2 - 103, width: 140, height: 206 } : spotRect(i);
    return UI.fly(UI.cardImg(c), from, to, { r1: t ? 0 : rot(i), ms: 700 }).then(function () { LL.snd('anti'); B.update(S.s2.slots, S.players, []); list(); UI.burst(to.left + to.width / 2, to.top + to.height / 2, 16); UI.toast('<b>' + LL.CARDS[c].n + '.</b> ' + (i == null ? 'Toate cartelele lui Antilex sunt anulate.' : 'Cartela lui Antilex este anulată.'), 'good'); UI.after(1200, function () { if (E.antiTurnOver(S, pid)) { E.endAnti(S, pid); turn(); } else if (S.players[pid].human) turn(); else botAnti(); }); });
  }
  function botAnti() { var p = me(), m = A.anti(S, p.id); if (m) doAnti(p.id, m[0], m[1], UI.$('.rail [data-p="' + p.id + '"] .face').getBoundingClientRect()); else { E.endAnti(S, p.id); turn(); } }

  /* ---------- mâna: atingere sau tragere pe Plan ---------- */
  var dr = null;
  document.addEventListener('pointerdown', function (e) { var b = e.target.closest('.s-play2 .hc'); if (!b || e.button) return; dr = { b: b, c: b.dataset.c, x: e.clientX, y: e.clientY, id: e.pointerId, on: false }; });
  document.addEventListener('pointermove', function (e) {
    if (!dr || e.pointerId !== dr.id) return;
    if (!dr.on) {
      if (Math.abs(e.clientX - dr.x) > 14 && Math.abs(e.clientY - dr.y) < 14 && e.pointerType !== 'mouse') { dr = null; return; }
      if (dr.y - e.clientY < 16 || busy || !me() || !me().human || !usable(me(), dr.c)) return;
      dr.on = true; sel = null; choose(dr.c); var r = dr.b.getBoundingClientRect(), g = dr.g = document.createElement('img'); g.src = UI.cardImg(dr.c); g.className = 'fly drag'; g.style.width = Math.min(110, r.width || 90) + 'px'; UI.$('#fx').appendChild(g);
    }
    dr.g.style.left = e.clientX + 'px'; dr.g.style.top = e.clientY + 'px'; e.preventDefault();
  }, { passive: false });
  function drop(e) {
    if (!dr || e.pointerId !== dr.id) return; var d = dr; dr = null; if (!d.on) return; justDragged = Date.now();
    var r = d.g.getBoundingClientRect(); d.g.remove(); if (e.type === 'pointercancel') return;
    var hot = hotList(), best = -1, bd = 1e9; hot.forEach(function (i) { var q = B.spot(i).getBoundingClientRect(), m = Math.hypot(q.left + q.width / 2 - e.clientX, q.top + q.height / 2 - e.clientY); if (m < bd) { bd = m; best = i; } });
    if (best >= 0 && bd < Math.max(70, B.spot(best).getBoundingClientRect().width)) play(best, r);
  }
  var justDragged = 0; document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
  document.addEventListener('click', function (e) { var b = e.target.closest('.s-play2 .hc'); if (b && Date.now() - justDragged > 250) choose(b.dataset.c); });

  UI.on({
    's2-deal': function () { E.deal(S); LL.snd('deal'); LL.app.go('play2'); },
    's2-zoom': function () { if (sel) UI.zoomCard(sel); },
    's2-who': function (d) { var p = S.players[d.p]; UI.zoomRole(E.role(S, p.id), '<p class="kick">' + LL.esc(p.name) + ' · ' + LL.pts(p.score) + '</p>'); },
    's2-xend': function () { if (busy) return; E.endAntilex(S); turn(); },
    's2-aend': function () { if (busy) return; E.endAnti(S, me().id); turn(); },
    's2-reab': function () { if (busy) return; var f = rectOf('a-re'); sel = null; doAnti(me().id, 'a-re', null, f); },
    's2-end': function () { LL.app.toTrack(S.s2.before, 'round', 'Punctele turei ' + S.round); }
  });

  LL.screenScore2 = function (s) {
    S = s; var r = S.s2.score, full = r.covered === r.total;
    UI.screen('score2', '<div class="wrap">' + UI.plate(full ? 'Planul este realizat integral' : 'Haideți să calculăm punctele') + '<div class="catr">' + [1, 2, 3, 4].map(function (c) { var o = r.cats[c]; return '<div class="c' + c + '"><b>' + o.got + '<small>/' + o.need + '</small></b><span>' + LL.CATS[c].n + '</span><i>' + (o.got === o.need ? 'complet' : o.got ? 'parțial' : 'nesoluționat') + '</i></div>'; }).join('') + '</div><ul class="sc">' +
      S.players.slice().sort(function (a, b) { return r.tot[b.id] - r.tot[a.id]; }).map(function (p) { return '<li class="' + (p.id === S.antilex ? 'ax' : '') + '"><div>' + UI.face(E.role(S, p.id)) + '<b>' + LL.esc(p.name) + (p.id === S.antilex ? ' <small>Antilex</small>' : '') + '</b><em>' + (r.tot[p.id] > 0 ? '+' : '') + r.tot[p.id] + '</em></div>' + (r.lines[p.id].length ? '<dl>' + r.lines[p.id].map(function (l) { return '<dt>' + l.t + '</dt><dd>' + (l.v > 0 ? '+' : '') + l.v + '</dd>'; }).join('') + '</dl>' : '<dl><dt>Fără puncte în această etapă</dt><dd>0</dd></dl>') + '</li>'; }).join('') + '</ul><div class="row end foot"><button class="btn ghost" data-act="s2-how">Cum se calculează?</button><button class="btn big" data-act="s2-end">Mută pionii</button></div></div>');
    LL.snd(full ? 'win' : 'gavel'); UI.stagger(UI.$$('.catr > div, .sc li'), UI.rise, 380, 45); UI.keys = function (e) { if (e.key === 'Enter') UI.$('[data-act="s2-end"]').click(); };
  };
})(window.LL);
