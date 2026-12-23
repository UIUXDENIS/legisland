/* Pornirea aplicației și trecerea de la o fază la alta. Faza curentă este salvată automat, deci partida poate fi reluată oricând. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var UI = LL.ui, E = LL.engine, App = LL.app = { S: null };
  LL.planCat();

  App.save = function () { if (App.S) LL.store.save(App.S); };
  App.go = function (phase) {
    var S = App.S; if (phase) S.phase = phase; App.save(); App.hud();
    ({ roles: LL.screenRoles, antilex: LL.screenAntilex, salut: LL.screenSalut, read1: LL.screenRead, play1: LL.screenPlay1, end1: LL.screenEnd1, readfull: LL.screenReadFull, prep2: LL.screenPrep2, play2: LL.screenPlay2, s2score: LL.screenScore2, track: LL.screenTrack, end: LL.screenWin })[S.phase](S);
  };
  App.start = function (cfg, players) { App.S = E.newGame(cfg, players); App.go('roles'); };
  App.resume = function () { App.S = LL.store.load(); if (App.S) App.go(); else LL.screenMenu(); };
  App.menu = function () { App.save(); App.S = null; UI.$('#hud').hidden = true; LL.screenMenu(); };
  App.humans = function () { return App.S.players.filter(function (p) { return p.human; }); };

  /* Mută pionii, apoi continuă cu faza următoare (sau cu finalul, dacă cineva a ajuns la 35) */
  App.toTrack = function (from, next, title) { var S = App.S; S.track = { from: from, next: E.winners(S) ? 'end' : next, title: title }; App.go('track'); };
  App.nextRound = function () { E.startRound(App.S); App.go('antilex'); };

  LL.screenTrack = function (S) {
    var t = S.track, now = S.players.map(function (p) { return p.score; });
    UI.screen('track', '<div class="tb big">' + LL.trackHTML() + '<aside>' + UI.plate(t.title || 'Punctajul') + '<ol class="rank">' + LL.rank(S.players).map(function (p) { var d = p.score - t.from[p.id]; return '<li data-r="' + p.id + '">' + UI.face(p.role) + '<span><b>' + LL.esc(p.name) + '</b><small>' + (p.human ? UI.roleName(p.role) : 'jucător digital') + '</small></span>' + (d ? '<u>' + (d > 0 ? '+' : '') + d + '</u>' : '') + '<em>' + t.from[p.id] + '</em></li>'; }).join('') + '</ol><p class="muted">Jocul se încheie când un jucător ajunge la 35 de puncte. Punctele se păstrează pentru tura următoare.</p><button class="btn big" data-act="track-next">' + (t.next === 'end' ? 'Vezi câștigătorul' : t.next === 'prep2' ? 'Spre etapa a doua' : 'Tura următoare') + '</button></aside></div>');
    var r = UI.$('.track'); LL.trackPawns(r, S.players, t.from);
    UI.after(600, function () { LL.trackMove(r, S.players, t.from, now, function (i, v) { var e = UI.$('[data-r="' + i + '"] em'); if (e) e.textContent = v; }).then(function () { S.track.from = now; App.save(); }); });
    UI.keys = function (e) { if (e.key === 'Enter') UI.$('[data-act="track-next"]').click(); };
  };

  App.hud = function () {
    var S = App.S, h = UI.$('#hud'), c = S.round ? E.case_(S) : null, ph = { roles: 'Împărțirea rolurilor', antilex: 'Cine este Antilex?', salut: 'Etapa 1', read1: 'Etapa 1 · Prima lectură', play1: 'Etapa 1 · A doua lectură', end1: 'Etapa 1 · Rezultate', readfull: 'Cazul', prep2: 'Etapa 2 · Pregătire', play2: 'Etapa 2 · Planul de acțiuni', s2score: 'Etapa 2 · Rezultate', track: 'Punctaj', end: 'Finalul jocului' }[S.phase];
    h.hidden = false;
    h.innerHTML = '<button class="logo" data-act="hud-menu" aria-label="Meniul jocului"><img src="assets/ui/logo-alb.svg" alt="LEGISLAND"></button><p class="ph">' + (S.round ? '<b>Tura ' + S.round + '</b>' : '') + '<span>' + ph + '</span>' + (c && S.phase !== 'antilex' ? '<i>' + c.code + '</i>' : '') + '</p><nav>' +
      (S.round ? '<button class="ib ic-track" data-act="hud-track" aria-label="Tabla de punctaj" title="Tabla de punctaj"></button>' : '') + '<button class="ib ic-rules" data-act="rules" aria-label="Regulile jocului" title="Regulile jocului"></button>' + App.sndBtn() + '<button class="ib ic-menu" data-act="hud-menu" aria-label="Meniu" title="Meniu"></button></nav>';
  };
  App.sndBtn = function () { return '<button class="ib ic-snd' + (UI.set.sound ? '' : ' off') + '" data-act="sound" aria-label="Sunet" aria-pressed="' + UI.set.sound + '" title="Sunet"></button>'; };
  App.settingsHTML = function () {
    function sw(k, t, d) { return '<button class="sw' + (UI.set[k] ? ' on' : '') + '" role="switch" aria-checked="' + UI.set[k] + '" data-act="set" data-k="' + k + '"><span><b>' + t + '</b><small>' + d + '</small></span><i></i></button>'; }
    return '<div class="sws">' + sw('sound', 'Efecte sonore', 'Buton, cartele, pioni') + sw('motion', 'Animații', 'Mișcarea cartelelor și a pionilor') + (LL.voice.get() ? sw('voice', 'Lectură cu voce tare', 'Cazul este citit de vocea în română a dispozitivului') : '') + '</div>';
  };
  UI.on({
    'hud-track': function () { LL.showTrack(App.S); },
    'hud-menu': function () {
      UI.modal('<h2>Pauză</h2><p>Partida este salvată automat pe acest dispozitiv.</p>' + App.settingsHTML() + '<div class="col"><button class="btn" data-close="">Continuă partida</button><button class="btn ghost" data-close="menu">Salvează și ieși în meniul principal</button><button class="btn link" data-close="quit">Încheie definitiv partida</button></div>', { cls: 'small' }).then(function (v) {
        if (v === 'menu') App.menu();
        if (v === 'quit') UI.ask('Închei partida?', 'Punctele și progresul acestei partide vor fi șterse de pe dispozitiv.', 'Da, încheie', 'Nu').then(function (y) { if (y) { LL.store.clear(); App.S = null; UI.$('#hud').hidden = true; LL.screenMenu(); } });
      });
    },
    sound: function () { UI.set.sound = !UI.set.sound; LL.store.saveSettings(UI.set); UI.$$('.ic-snd').forEach(function (b) { b.classList.toggle('off', !UI.set.sound); b.setAttribute('aria-pressed', UI.set.sound); }); UI.$$('[data-k=sound]').forEach(function (b) { b.classList.toggle('on', UI.set.sound); }); LL.snd('tap'); UI.toast(UI.set.sound ? 'Sunet pornit' : 'Sunet oprit'); },
    set: function (d, b) { UI.set[d.k] = !UI.set[d.k]; LL.store.saveSettings(UI.set); b.classList.toggle('on', UI.set[d.k]); b.setAttribute('aria-checked', UI.set[d.k]); document.body.classList.toggle('still', !UI.set.motion); if (d.k === 'sound') UI.$$('.ic-snd').forEach(function (x) { x.classList.toggle('off', !UI.set.sound); }); },
    rules: function () { LL.showRules(); },
    'track-next': function () { var n = App.S.track.next; if (n === 'round') App.nextRound(); else App.go(n); },
    'win-again': function () { var o = App.S; App.start(Object.assign({}, o.cfg, { firstCase: 0 }), o.players.map(function (p) { return { name: p.human ? p.name : '', human: p.human, bday: p.bday }; })); },
    'win-menu': function () { LL.store.clear(); App.S = null; UI.$('#hud').hidden = true; LL.screenMenu(); }
  });

  LL.screenWin = function (S) {
    S.winners = E.winners(S); var w = S.winners.map(function (i) { return S.players[i]; }), R = LL.rank(S.players);
    UI.screen('win', '<div class="winbox"><div class="podium">' + w.map(function (p) { return '<img src="assets/pawns/' + p.role + '.webp" alt="">'; }).join('') + '</div><div class="wintext"><p class="kick">' + (w.length > 1 ? 'Câștigătorii jocului' : 'Câștigătorul jocului') + '</p>' + UI.plate(w.map(function (p) { return LL.esc(p.name); }).join(' și ')) + '<p class="lead">' + (w.length > 1 ? 'Au ajuns împreună la ' : UI.roleName(w[0].role) + ', cu ') + LL.pts(w[0].score) + (w.length > 1 ? '.' : ', după ' + S.round + (S.round === 1 ? ' tură.' : ' ture.')) + ' Felicitări! Împreună ați apărat drepturile copiilor și tinerilor din Legisland.</p><div class="tablew"><table><thead><tr><th>Jucător</th><th>Puncte</th><th title="Răspunsuri corecte în prima etapă">Răspunsuri</th><th title="Cartele de acțiune puse pe Plan">Acțiuni</th><th title="Ture jucate ca Antilex">Antilex</th></tr></thead><tbody>' + R.map(function (p) { return '<tr' + (S.winners.indexOf(p.id) >= 0 ? ' class="w"' : '') + '><td>' + UI.face(p.role) + '<span>' + LL.esc(p.name) + '</span></td><td><b>' + p.score + '</b></td><td>' + p.st.ok + '</td><td>' + p.st.cards + '</td><td>' + p.st.antilex + '</td></tr>'; }).join('') + '</tbody></table></div><div class="row"><button class="btn big" data-act="win-again">Încă o partidă</button><button class="btn ghost" data-act="win-menu">Meniul principal</button></div></div></div>');
    LL.snd('win'); UI.stagger(UI.$$('.podium img'), [{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 700, 140);
    [300, 900, 1500].forEach(function (t, i) { UI.after(t, function () { UI.burst(innerWidth * (.25 + i * .22), innerHeight * .3, 22); }); });
  };

  document.body.classList.toggle('still', !UI.set.motion);
  window.addEventListener('pagehide', App.save);
  LL.screenMenu();
})(window.LL);
