/* Ecranul de start, configurarea partidei și „Cutia jocului”. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var UI = LL.ui, D = null;

  LL.screenMenu = function () {
    var sv = LL.store.load(), t = sv && sv.phase !== 'end' ? sv : null;
    UI.screen('menu', '<div class="cover" aria-hidden="true"><img src="assets/ui/coperta.webp" alt=""></div><section class="mbox"><h1><img src="assets/ui/logo-alb.svg" alt="LEGISLANDIA – LEGISLAND"></h1><p class="lead">Tărâmul este în pericol. Investighează cazurile, apără drepturile copiilor și oprește-l pe Antilex.</p>' +
      '<div class="mbtns">' + (t ? '<button class="btn big" data-act="resume"><span>Continuă partida<small>Tura ' + Math.max(1, t.round) + ' · ' + t.players.length + ' jucători · lider ' + LL.esc(LL.rank(t.players)[0].name) + ', ' + LL.pts(LL.rank(t.players)[0].score) + '</small></span></button>' : '') +
      '<button class="btn ' + (t ? 'cream' : 'big') + '" data-act="new">Joc nou</button><button class="btn ' + 'blue' + '" data-act="tutorial">Învață jucând</button></div>' +
      '<div class="mlinks"><button data-act="rules">Regulile jocului</button><button data-act="box">Cutia jocului</button><button data-act="opts">Setări</button><button data-act="about">Despre</button></div></section><ul class="tags" aria-label="Despre joc"><li class="b">12+</li><li class="g">4–13 jucători</li><li class="r">45 min</li></ul>');
    UI.stagger(UI.$$('.mbox > *, .tags li'), UI.rise, 600, 90);
    var st = UI.$('#stage'), im = UI.$('.cover img');
    st.onpointermove = function (e) { if (UI.set.motion && e.pointerType === 'mouse' && im.isConnected) im.style.translate = (.5 - e.clientX / innerWidth) * 22 + 'px ' + (.5 - e.clientY / innerHeight) * 16 + 'px'; };
  };

  /* ---------- Joc nou ---------- */
  function defaults() {
    var s = null; try { s = JSON.parse(localStorage.getItem('legislandia.setup.v1')); } catch (e) {}
    return s && s.players ? s : { mode: 'full', age: 12, answer: 'choice', level: 'mediu', firstCase: 0, players: [{ human: true, name: '', d: '', m: '' }].concat([1, 2, 3, 4, 5].map(function () { return { human: false, name: '' }; })) };
  }
  var MON = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
  function seg(k, l) { return '<div class="seg" role="radiogroup">' + l.map(function (o) { return '<button role="radio" aria-checked="' + (D[k] === o[0]) + '" class="' + (D[k] === o[0] ? 'on' : '') + '" data-act="su-set" data-k="' + k + '" data-v="' + o[0] + '"><b>' + o[1] + '</b>' + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</button>'; }).join('') + '</div>'; }
  function players() {
    var hn = 0, dn = 0;
    return D.players.map(function (p, i) {
      return '<li class="' + (p.human ? 'h' : 'd') + '"><button class="kind" data-act="su-kind" data-i="' + i + '" title="Schimbă tipul jucătorului" aria-label="' + (p.human ? 'Jucător real. Apasă pentru a-l face digital' : 'Jucător digital. Apasă pentru a-l face real') + '"><i></i></button>' + (p.human ? '<input maxlength="16" data-i="' + i + '" data-f="name" value="' + LL.esc(p.name) + '" placeholder="Jucătorul ' + (++hn) + '" aria-label="Numele jucătorului"><span class="bd"><select data-i="' + i + '" data-f="d" aria-label="Ziua de naștere: ziua"><option value="">zi</option>' + Array.from({ length: 31 }, function (_, k) { return '<option' + (+p.d === k + 1 ? ' selected' : '') + '>' + (k + 1) + '</option>'; }).join('') + '</select><select data-i="' + i + '" data-f="m" aria-label="Ziua de naștere: luna"><option value="">luna</option>' + MON.map(function (m, k) { return '<option value="' + (k + 1) + '"' + (+p.m === k + 1 ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></span>' : '<span class="dn">Jucător digital ' + (++dn) + '</span>') + '<button class="rm" data-act="su-rm" data-i="' + i + '" aria-label="Elimină jucătorul"' + (D.players.length <= 4 ? ' disabled' : '') + '></button></li>';
    }).join('');
  }
  function drawPlayers() {
    var n = D.players.length, h = D.players.filter(function (p) { return p.human; }).length;
    UI.$('#pl').innerHTML = players();
    UI.$('#pc').textContent = n + ' jucători';
    UI.$('#pn').textContent = n < 6 && D.mode !== 's1' ? 'Recomandare din regulament: minimum 6 participanți, pentru o experiență mai confortabilă și echilibrată.' : 'Fiecare primește ' + LL.HAND[n] + ' cartele de acțiune în etapa a doua.';
    UI.$('[data-act="su-add"]').disabled = n >= 13; UI.$('[data-act="su-addh"]').disabled = n >= 13;
    UI.$('#lvl').hidden = h === n; UI.$('#ans').hidden = D.mode === 's2';
  }
  LL.screenSetup = function () {
    D = D || defaults();
    UI.screen('setup', '<div class="wrap">' + UI.plate('Pregătirea jocului') + '<div class="sgrid"><section class="panel"><header><h2>Jucători</h2><b id="pc"></b></header><ul id="pl" class="plist"></ul><div class="row"><button class="btn sm" data-act="su-addh">+ Jucător real</button><button class="btn sm ghost" data-act="su-add">+ Jucător digital</button></div><p class="muted" id="pn"></p><p class="muted">Ziua de naștere hotărăște primul Antilex: jucătorul născut cel mai aproape de ziua de azi. Dacă nu o completezi, se alege la întâmplare. Datele rămân pe acest dispozitiv.</p></section>' +
      '<section class="panel"><h2>Cum jucăm</h2>' + seg('mode', [['full', 'Jocul complet', 'Investigația și Planul de acțiuni'], ['s1', 'Doar etapa 1', 'Întrebări și butonul'], ['s2', 'Doar etapa 2', 'Planul de acțiuni']]) +
      '<div id="ans"><h3>Răspunsul după apăsarea butonului</h3>' + seg('answer', [['choice', 'Alegi din variante'], ['text', 'Scrii răspunsul'], ['voice', 'Cu voce tare', 'Antilex decide']]) + '</div>' +
      '<h3>Vârsta celui mai mic jucător</h3><div id="ages">' + seg('age', [[12, '12–13 ani'], [14, '14–15 ani'], [16, '16+ ani']]) + '</div><p class="muted" id="agen"></p>' +
      '<div id="lvl"><h3>Ritmul jucătorilor digitali</h3>' + seg('level', [['usor', 'Relaxat'], ['mediu', 'Echilibrat'], ['greu', 'Rapid']]) + '</div>' +
      '<h3><label for="fc">Primul caz</label></h3><select id="fc"></select></section></div><div class="row end foot"><button class="btn ghost" data-act="menu">Înapoi</button><button class="btn big" data-act="su-go">Împarte rolurile</button></div></div>');
    drawPlayers(); cases(); UI.stagger(UI.$$('.panel'), UI.rise, 500, 90);
    UI.$('#stage').oninput = function (e) { var t = e.target; if (t.dataset.f) D.players[t.dataset.i][t.dataset.f] = t.value; if (t.id === 'fc') D.firstCase = +t.value; };
  };
  function cases() {
    var l = LL.CASES.filter(function (c) { return c.age <= D.age; }); if (!l.some(function (c) { return c.n === D.firstCase; })) D.firstCase = 0;
    UI.$('#fc').innerHTML = '<option value="0">Extras la întâmplare</option>' + l.map(function (c) { return '<option value="' + c.n + '"' + (c.n === D.firstCase ? ' selected' : '') + '>' + c.code + ' · ' + c.kind + '</option>'; }).join('');
    UI.$('#agen').textContent = l.length + ' din 35 de cazuri sunt potrivite, după vârsta minimă din codul cartelei. Cazurile descriu situații reale de viață, unele dificile.';
  }
  UI.on({
    menu: function () { LL.screenMenu(); },
    resume: function () { LL.app.resume(); },
    'new': function () { if (LL.store.load() && LL.store.load().phase !== 'end') UI.ask('Începi un joc nou?', 'Partida salvată va fi înlocuită când împarți rolurile.', 'Joc nou').then(function (y) { if (y) LL.screenSetup(); }); else LL.screenSetup(); },
    'su-set': function (d, b) { D[d.k] = d.k === 'age' ? +d.v : d.v; UI.$$('button', b.parentNode).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); drawPlayers(); if (d.k === 'age') cases(); },
    'su-kind': function (d) { var p = D.players[d.i]; p.human = !p.human; drawPlayers(); },
    'su-rm': function (d) { D.players.splice(d.i, 1); drawPlayers(); },
    'su-add': function () { D.players.push({ human: false, name: '' }); drawPlayers(); },
    'su-addh': function () { var i = D.players.map(function (p) { return p.human; }).lastIndexOf(true) + 1; D.players.splice(i, 0, { human: true, name: '', d: '', m: '' }); drawPlayers(); var f = UI.$$('#pl input'); if (f.length) f[f.length - 1].focus(); },
    'su-go': function () {
      try { localStorage.setItem('legislandia.setup.v1', JSON.stringify(D)); } catch (e) {}
      var hn = 0, used = {};
      var pl = D.players.map(function (p) { if (!p.human) return { human: false, name: '' }; hn++; var n = (p.name || '').trim() || 'Jucătorul ' + hn, b = n, k = 2; while (used[n]) n = b + ' ' + k++; used[n] = 1; return { human: true, name: n, bday: p.d && p.m ? [+p.d, +p.m] : null }; });
      LL.app.start({ mode: D.mode, age: D.age, answer: D.answer, level: D.level, firstCase: D.firstCase }, pl);
    },
    opts: function () { UI.modal('<h2>Setări</h2>' + LL.app.settingsHTML(), { cls: 'small' }); },
    about: function () {
      UI.modal('<h2>Despre LEGISLAND</h2><p>Jocul LEGISLAND a fost elaborat în cadrul proiectului UNICEF „PROTECT: Eforturi comune pentru protecția copiilor din Moldova”, implementat de Fundația Terre des hommes Moldova, cu sprijinul financiar al Ministerului Cooperării Economice și Dezvoltării (BMZ) al Republicii Federale Germania, prin intermediul Băncii Germane de Dezvoltare (KfW).</p><p><b>Autori:</b> Octombrina Moraru, consultantă, Fundația „Terre des hommes Moldova”; Beatris Corotnean, Amelia Gîrlă, Daniela Cîrlan, Alexandru Benzari, Cosmina Bușilă, Gabriel Pisică, Vasile Cocîrla, Margareta Zaharia, Ariana Sertinean – membri ai Grupului Consultativ al Copiilor pe lângă Fundația Terre des hommes Moldova.</p><p><b>Au contribuit:</b> tinerii Mădălina Jaloba, Matei Trohin, Valentina Chicu, Alexandra Chicu, Sofia Pelivan; specialiștii Aliona Dragomirețcaia, Iuliana Curea, Mariana Gornea, Natalia Popov, Ion Unciuc, Veronica Goinic, Diana Miron, Teodora Rebeja.</p><p><b>Adaptare și redactare text:</b> Corina Erhan, Dumitrița Butnaru, Rodica Corețchi. <b>Coordonatoare:</b> Liliana Astrahan. <b>Design:</b> Inbox Advertising.</p><p class="muted">Conținutul acestui joc este responsabilitatea exclusivă a Fundației Terre des hommes Moldova și nu reflectă neapărat punctul de vedere al UNICEF Moldova.</p>');
    },
    box: function () { LL.screenBox('roles'); },
    'box-tab': function (d) { LL.screenBox(d.v); },
    'z-card': function (d) { UI.zoomCard(d.c); },
    'z-role': function (d) { UI.zoomRole(d.r); }
  });

  LL.screenBox = function (tab) {
    var T = [['roles', 'Personaje', 14], ['1', 'Evaluare și analiză', 35], ['2', 'Intervenție', 30], ['3', 'Drepturi respectate', 20], ['4', 'Prevenire', 15], ['x', 'Antilex', 24], ['a', 'Anti-Antilex', 6]], h;
    if (tab === 'roles') h = Object.keys(LL.ROLES).concat('antilex').map(function (r) { return '<button class="gc" data-act="z-role" data-r="' + r + '"><img src="' + UI.roleImg(r) + '" alt="' + UI.roleName(r) + '" loading="lazy"></button>'; }).join('');
    else h = Object.keys(LL.CARDS).filter(function (k) { return tab === 'x' ? UI.isX(k) : tab === 'a' ? /^a-/.test(k) : LL.CARDS[k].cat === +tab; }).map(function (k) { return '<button class="gc" data-act="z-card" data-c="' + k + '"><img src="' + UI.cardImg(k) + '" alt="' + LL.CARDS[k].n + '" loading="lazy"><i>×' + LL.CARDS[k].q + '</i></button>'; }).join('');
    UI.screen('box', '<div class="wrap">' + UI.plate('Cutia jocului') + '<div class="chips">' + T.map(function (t) { return '<button class="chip k' + t[0] + (t[0] === tab ? ' on' : '') + '" data-act="box-tab" data-v="' + t[0] + '">' + t[1] + ' <i>' + t[2] + '</i></button>'; }).join('') + '</div><div class="gal">' + h + '</div><div class="row foot"><button class="btn ghost" data-act="menu">Înapoi</button></div></div>');
    UI.stagger(UI.$$('.gc'), [{ opacity: 0, transform: 'translateY(30px) rotate(3deg)' }, { opacity: 1, transform: 'none' }], 420, 35);
  };
})(window.LL);
