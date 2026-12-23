/* Instrumente comune ale interfeței: ecrane, ferestre, cronometre, animații. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var acts = {}, timers = [], UI = LL.ui = { $: $, $$: $$ };
  UI.set = LL.store.settings();

  UI.on = function (o) { Object.assign(acts, o); };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    var f = acts[b.dataset.act]; if (f) { if (!b.dataset.quiet) LL.snd('tap'); f(b.dataset, b, e); }
  });

  /* cronometre legate de ecranul curent: la schimbarea ecranului se opresc toate */
  UI.after = function (ms, f) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); f(); }, ms); timers.push(t); return t; };
  UI.cancel = function (t) { clearTimeout(t); };
  UI.clearTimers = function () { timers.forEach(clearTimeout); timers = []; };

  UI.screen = function (name, html) {
    UI.clearTimers(); if (window.speechSynthesis) speechSynthesis.cancel(); UI.keys = null;
    var s = $('#stage'); document.body.dataset.screen = name; s.className = 'screen s-' + name; s.innerHTML = html; $('#fx').innerHTML = '';
    window.scrollTo(0, 0); s.scrollTop = 0;
    UI.anim(s, [{ opacity: 0 }, { opacity: 1 }], 320);
    return s;
  };
  UI.anim = function (el, frames, opt) {
    if (typeof opt === 'number') opt = { duration: opt };
    if (!el || !el.animate) return Promise.resolve();
    if (!UI.set.motion) { opt = Object.assign({}, opt, { duration: 1, delay: 0 }); }
    var a = el.animate(frames, Object.assign({ easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'none' }, opt));
    return a.finished.catch(function () {});
  };
  UI.stagger = function (els, frames, dur, step) { els.forEach(function (e, i) { UI.anim(e, frames, { duration: dur || 420, delay: UI.set.motion ? i * (step || 50) : 0, fill: 'backwards' }); }); };
  UI.rise = [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }];

  /* zborul unei cartele dintr-un loc în altul */
  UI.fly = function (img, from, to, o) {
    o = o || {}; if (!UI.set.motion || !from || !to || !from.width || !to.width) return Promise.resolve();
    var g = document.createElement('img'); g.src = img; g.className = 'fly'; g.alt = '';
    g.style.cssText = 'left:' + to.left + 'px;top:' + to.top + 'px;width:' + to.width + 'px;height:' + to.height + 'px'; $('#fx').appendChild(g);
    var dx = from.left + from.width / 2 - to.left - to.width / 2, dy = from.top + from.height / 2 - to.top - to.height / 2, k = from.width / to.width;
    return UI.anim(g, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ') rotate(' + (o.r0 || 0) + 'deg)' }, { transform: 'translate(' + dx * .4 + 'px,' + (dy * .4 - 60) + 'px) scale(' + (k + 1.6) / 2 + ') rotate(' + ((o.r1 || 0) + 6) + 'deg)', offset: .55 }, { transform: 'rotate(' + (o.r1 || 0) + 'deg)' }], { duration: o.ms || 620 }).then(function () { g.remove(); });
  };
  UI.burst = function (x, y, n) { // steluțele în patru colțuri de pe cartele
    if (!UI.set.motion) return;
    var cs = ['#eaa44a', '#fff5da', '#7fa82a', '#a27cc4', '#c0503c', '#7088c9'];
    for (var i = 0; i < (n || 14); i++) (function (i) {
      var s = document.createElement('i'), a = Math.random() * 6.28, d = 60 + Math.random() * 150; s.className = 'star'; s.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + cs[i % 6]; $('#fx').appendChild(s);
      UI.anim(s, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 40) + 'px) scale(' + (.6 + Math.random()) + ') rotate(180deg)', opacity: 0 }], { duration: 700 + Math.random() * 500 }).then(function () { s.remove(); });
    })(i);
  };

  UI.toast = function (t, k) { var b = $('#toast'); b.innerHTML = '<span class="' + (k || '') + '">' + t + '</span>'; clearTimeout(UI._t); UI._t = setTimeout(function () { b.innerHTML = ''; }, 2800); };

  /* fereastră: întoarce o promisiune cu valoarea butonului apăsat (data-close) */
  UI.modal = function (html, o) {
    o = o || {}; var m = $('#modal'), prev = document.activeElement;
    if (UI._close) UI._close(null);
    m.innerHTML = '<div class="veil' + (o.solid ? ' solid' : '') + '"><div class="dlg ' + (o.cls || '') + '" role="dialog" aria-modal="true" tabindex="-1">' + html + (o.x === false ? '' : '<button class="x" data-close="" aria-label="Închide"></button>') + '</div></div>';
    var d = $('.dlg', m); d.focus({ preventScroll: true });
    UI.anim(d, [{ opacity: 0, transform: 'translateY(24px) scale(.97)' }, { opacity: 1, transform: 'none' }], 300);
    return new Promise(function (res) {
      function done(v) { m.removeEventListener('click', click); document.removeEventListener('keydown', key); m.innerHTML = ''; UI._close = null; if (prev && prev.focus && document.contains(prev)) prev.focus({ preventScroll: true }); res(v); }
      function click(e) { var b = e.target.closest('[data-close]'); if (b) { LL.snd('tap'); done(b.dataset.close); } else if (o.x !== false && e.target.classList.contains('veil')) done(''); }
      function key(e) {
        if (e.key === 'Escape' && o.x !== false) done('');
        if (e.key === 'Tab') { var f = $$('button:not([disabled]),input,select,a[href]', d); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === d)) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } }
      }
      UI._close = done; m.addEventListener('click', click); document.addEventListener('keydown', key);
    });
  };
  UI.modalOpen = function () { return !!UI._close; };
  UI.ask = function (title, text, yes, no) { return UI.modal('<h2>' + title + '</h2><p>' + text + '</p><div class="row end"><button class="btn ghost" data-close="">' + (no || 'Renunță') + '</button><button class="btn" data-close="1">' + yes + '</button></div>', { cls: 'small' }).then(Boolean); };

  document.addEventListener('keydown', function (e) { if (UI.keys && !UI.modalOpen() && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) UI.keys(e); });

  /* ---------- fragmente refolosite ---------- */
  UI.roleImg = function (r) { return 'assets/roles/' + r + '.webp'; };
  UI.cardImg = function (c) { return 'assets/cards/' + c + '.webp'; };
  UI.face = function (r, cls) { var c = r === 'antilex' ? '#1c1c20' : r ? LL.ROLES[r].c : '#5b6b86'; return '<span class="face ' + (cls || '') + '" style="--c:' + c + (r ? ';background-image:url(' + UI.roleImg(r) + ')' : '') + '"></span>'; };
  UI.roleName = function (r) { return r === 'antilex' ? 'Antilex' : LL.ROLES[r].s; };
  UI.plate = function (t, cls) { return '<h1 class="plate ' + (cls || '') + '"><span>' + t + '</span></h1>'; };
  UI.zoomCard = function (id) {
    var c = LL.CARDS[id], cat = c.cat ? LL.CATS[c.cat].n : LL.ui.isX(id) ? 'Antilex' : 'Anti-Antilex';
    return UI.modal('<div class="zoom"><img src="' + UI.cardImg(id) + '" alt=""><div><p class="kick">' + cat + '</p><h2>' + c.n + '</h2><p>' + (c.t || LL.CATS[c.cat].h + '.') + '</p><p class="muted">Exemplare în cutie: ' + c.q + '</p></div></div>');
  };
  UI.isX = function (c) { return /^x-/.test(c); };
  UI.zoomRole = function (r, extra) {
    var R = r === 'antilex' ? LL.ANTILEX : LL.ROLES[r];
    return UI.modal('<div class="zoom"><img src="' + UI.roleImg(r) + '" alt=""><div>' + (extra || '') + '<h2>' + R.n + '</h2><p>' + R.d + '</p>' + (R.p ? '<h3>Superputere</h3><p>' + R.p + '</p>' : '') + '</div></div>');
  };
  UI.preload = function (l) { l.forEach(function (s) { var i = new Image(); i.src = s; }); };
})(window.LL);
