/* Planul de acțiuni: planșa originală, cu locuri de cartele interactive. Se poate roti și apropia pe fiecare categorie. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var UI = LL.ui;
  var T = { 0: 'scale(1)', 1: 'scale(1.96) rotate(180deg) translate(24.6%,24.6%)', 2: 'scale(1.96) rotate(180deg) translate(-24.6%,24.6%)', 3: 'scale(1.96) translate(24.6%,-24.6%)', 4: 'scale(1.96) translate(-24.6%,-24.6%)' };
  LL.Board = function (root, plan, o) {
    var B = { view: o.view || 0, plan: plan }, P = LL.PLANS[plan], sel = null;
    root.innerHTML = '<div class="bview"><div class="board"><img class="bimg" src="assets/boards/plan-' + String(plan).padStart(2, '0') + '.webp" alt="Planul de acțiuni ' + LL.CASES[plan - 1].code + '" draggable="false">' +
      P.map(function (s, i) { return '<button class="spot c' + s.cat + (s.cat < 3 ? ' up' : '') + '" data-spot="' + i + '" style="left:' + s.x + '%;top:' + s.y + '%"><span class="in"></span></button>'; }).join('') + '</div></div>' +
      '<div class="tabs" role="tablist"><button class="tab t0" data-view="0"><b>Tot planul</b><i></i></button>' + [1, 2, 3, 4].map(function (c) { return '<button class="tab t' + c + '" data-view="' + c + '"><b>' + LL.CATS[c].n + '</b><i></i></button>'; }).join('') + '</div>';
    var bd = UI.$('.board', root), spots = UI.$$('.spot', root);
    B.el = root; B.spot = function (i) { return spots[i]; };
    B.setView = function (v) {
      B.view = +v; bd.style.transform = T[v]; bd.dataset.view = v; root.dataset.view = v;
      UI.$$('.tab', root).forEach(function (t) { t.classList.toggle('on', +t.dataset.view === +v); t.setAttribute('aria-selected', +t.dataset.view === +v); });
      spots.forEach(function (s, i) { s.tabIndex = !B.view || P[i].cat === B.view ? 0 : -1; });
      if (o.onView) o.onView(B.view);
    };
    B.select = function (i) { sel = i; spots.forEach(function (s, k) { s.classList.toggle('sel', k === i); }); };
    /* slots: starea locurilor; hot: lista locurilor evidențiate; mode: legal | x | anti */
    B.update = function (slots, players, hot, mode) {
      bd.dataset.mode = mode || '';
      spots.forEach(function (s, i) {
        var v = slots[i], h = '', key = v ? v.card + v.by + (v.x || '') : '';
        s.classList.toggle('hot', !!hot && hot.indexOf(i) >= 0); s.classList.toggle('full', !!v); s.classList.toggle('xed', !!(v && v.x));
        if (s.dataset.key === key) return; s.dataset.key = key;
        if (v) {
          var r = players[v.by].role, moved = v.x && LL.CARDS[v.x].kind !== 'pedeapsa';
          h = (moved ? '' : '<img class="cd" style="--c:' + LL.ROLES[r].c + '" src="' + UI.cardImg(v.card) + '" alt="">') + (v.x ? '<img class="cd xc" src="' + UI.cardImg(v.x) + '" alt="">' : '') + (moved ? '' : UI.face(r));
        }
        UI.$('.in', s).innerHTML = h;
        s.setAttribute('aria-label', LL.CARDS[P[i].id].n + (v ? ' – acoperit de ' + players[v.by].name + (v.x ? ', anulat de Antilex' : '') : ' – loc liber'));
      });
      UI.$$('.tab', root).forEach(function (t) {
        var c = +t.dataset.view, n = 0, g = 0; P.forEach(function (s, i) { if (!c || s.cat === c) { n++; if (slots[i] && !slots[i].x) g++; } });
        UI.$('i', t).textContent = g + '/' + n; t.classList.toggle('done', g === n);
      });
    };
    root.addEventListener('click', function (e) {
      var t = e.target.closest('.tab'), s = e.target.closest('.spot');
      if (t) { LL.snd('tap'); B.setView(+t.dataset.view); }
      else if (s && o.onSpot) o.onSpot(+s.dataset.spot);
    });
    bd.style.transition = 'none'; B.setView(B.view); void bd.offsetWidth; bd.style.transition = '';
    return B;
  };
  /* textele originale ale acțiunilor dintr-o categorie (sau din tot planul) */
  LL.planList = function (plan, view, slots, sel) {
    var P = LL.PLANS[plan], h = '';
    [1, 2, 3, 4].forEach(function (c) {
      if (view && view !== c) return;
      h += '<section class="pl c' + c + '"><h3>' + LL.CATS[c].n + '</h3>' + (view ? '<p class="hint">' + LL.CATS[c].h + '.</p>' : '');
      P.forEach(function (s, i) {
        if (s.cat !== c) return; var v = slots && slots[i], st = v ? (v.x ? 'xd' : 'ok') : '';
        h += '<details data-pl="' + i + '" class="' + st + '"' + (sel === i ? ' open' : '') + '><summary>' + LL.CARDS[s.id].n + '</summary><p>' + LL.esc(s.t).replace(/\n/g, '<br>') + '</p></details>';
      });
      h += '</section>';
    });
    return h;
  };
})(window.LL);
