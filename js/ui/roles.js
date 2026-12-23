/* Extragerea rolurilor și alegerea lui Antilex. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var UI = LL.ui, E = LL.engine, busy = false;
  function drawer(S) { return S.players.filter(function (p) { return p.human && !p.role; })[0]; }

  LL.screenRoles = function (S) {
    busy = false;
    UI.screen('roles', '<div class="wrap center"><div id="rh"></div><div class="fan">' + S.roleDeck.map(function (r, i) { return '<button class="rc' + (r ? '' : ' gone') + '" style="--i:' + (i - 6) + '" data-act="role-pick" data-quiet="1" data-i="' + i + '" aria-label="Cartela ' + (i + 1) + '"' + (r ? '' : ' disabled') + '><img src="assets/cards/back-rol.webp" alt=""></button>'; }).join('') + '</div><ul class="seats"></ul><div class="row center" id="rf"></div></div>');
    UI.stagger(UI.$$('.rc'), [{ transform: 'translateY(-40vh) rotate(0deg)', opacity: 0 }, {}], 520, 45); LL.snd('deal'); seats(S); head(S);
  };
  function seats(S) { UI.$('.seats').innerHTML = S.players.map(function (p) { return '<li class="' + (p.role ? 'on' : '') + '">' + (p.role ? '<button data-act="z-role" data-r="' + p.role + '" aria-label="' + UI.roleName(p.role) + '">' + UI.face(p.role, 'lg') + '</button>' : UI.face(null, 'lg')) + '<b>' + LL.esc(p.human ? p.name : p.role ? p.name : 'Digital') + '</b><small>' + (p.role ? (p.human ? UI.roleName(p.role) : 'jucător digital') : '…') + '</small></li>'; }).join(''); }
  function head(S) {
    var p = drawer(S), d = S.players.filter(function (q) { return !q.role; });
    UI.$('#rh').innerHTML = p ? UI.plate(LL.esc(p.name) + ', extrage o cartelă') + '<p class="lead">Vei primi un rol de apărător al drepturilor copilului, cu o superputere a lui.</p>' : d.length ? UI.plate('Extrag jucătorii digitali') + '<p class="lead">Fiecare primește aleatoriu un rol.</p>' : UI.plate('Rolurile sunt împărțite') + '<p class="lead">Atinge un personaj pentru a-i vedea superputerea.</p>';
    if (!p && d.length) { busy = true; UI.after(420, function step() { var q = S.players.filter(function (x) { return !x.role; })[0]; if (!q) { busy = false; LL.app.save(); head(S); return; } take(S, q.id, null); UI.after(230, step); }); }
    if (!d.length) UI.$('#rf').innerHTML = '<button class="btn big" data-act="role-done">Cine va fi Antilex?</button>';
  }
  function take(S, pid, slot) {
    var before = S.roleDeck.slice(), r = E.drawRole(S, pid, slot), i = before.indexOf(r), b = UI.$('.rc[data-i="' + i + '"]'), p = S.players[pid];
    if (!p.human) p.name = LL.ROLES[r].s;
    var from = b.getBoundingClientRect(); b.classList.add('gone'); b.disabled = true; LL.snd('card'); seats(S);
    UI.fly('assets/cards/back-rol.webp', from, UI.$$('.seats .face')[pid].getBoundingClientRect(), { ms: 420 }); return r;
  }
  UI.on({
    'role-pick': function (d, b) {
      var S = LL.app.S, p = drawer(S); if (busy || !p) return; busy = true;
      var r = E.drawRole(S, p.id, +d.i); LL.snd('card'); b.classList.add('gone'); LL.app.save();
      UI.modal('<div class="reveal"><div class="flip"><img src="assets/cards/back-rol.webp" alt=""><img src="' + UI.roleImg(r) + '" alt="' + UI.roleName(r) + '"></div><div><p class="kick">' + LL.esc(p.name) + ', rolul tău este</p><h2>' + LL.ROLES[r].n + '</h2><h3>Superputere</h3><p>' + LL.ROLES[r].p + '</p><button class="btn" data-close="1">Am înțeles</button></div></div>', { x: false }).then(function () { busy = false; seats(S); head(S); });
      UI.after(250, function () { var f = UI.$('.flip'); if (f) f.classList.add('on'); LL.snd('ok'); });
    },
    'role-done': function () { LL.app.nextRound(); },
    'ax-go': function () { LL.app.go(LL.app.S.cfg.mode === 's2' ? 'readfull' : 'salut'); }
  });

  LL.screenAntilex = function (S) {
    var a = S.players[S.antilex], c = E.case_(S), first = S.round === 1, d = first ? E.bdayDistance(a.bday, new Date()) : 0;
    UI.screen('antilex', '<div class="axw"><div class="duo"><img class="own" src="' + UI.roleImg(a.role) + '" alt="' + UI.roleName(a.role) + '"><img class="ax" src="' + UI.roleImg('antilex') + '" alt="Antilex"></div><div class="axt"><p class="kick">Tura ' + S.round + '</p>' + UI.plate(LL.esc(a.name) + ' este Antilex', 'dark') + '<p class="lead">' + (first ? (a.human && d === 0 ? 'Ziua ta de naștere este chiar azi, așa că începi în rolul lui Antilex. La mulți ani!' : 'Are ziua de naștere cea mai apropiată de data de azi.') : 'Rolul trece la următorul jucător, în sensul acelor de ceasornic.') + ' Cartela Antilex se așază peste rolul de ' + UI.roleName(a.role) + ' pentru această tură.</p>' +
      '<div class="casechip"><b>' + c.code + '</b><span>' + c.kind + ' · ' + c.age + '+</span></div><button class="btn big" data-act="ax-go">Deschide cazul</button></div></div>');
    LL.snd('x'); UI.anim(UI.$('.duo .own'), [{ opacity: 0, transform: 'translateX(-60px) rotate(-14deg)' }, {}], 500);
    UI.anim(UI.$('.duo .ax'), [{ opacity: 0, transform: 'translateY(-70vh) rotate(24deg)' }, {}], { duration: 800, delay: 350, fill: 'backwards' });
    UI.keys = function (e) { if (e.key === 'Enter') UI.$('[data-act="ax-go"]').click(); };
    UI.preload(['assets/boards/plan-' + String(c.n).padStart(2, '0') + '.webp', 'assets/ui/buton.webp']);
  };
})(window.LL);
