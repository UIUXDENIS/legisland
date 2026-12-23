/* Tabla de punctaj originală, pe care pionii se mișcă pas cu pas. */
window.LL = window.LL || {};
(function (LL) {
  'use strict';
  var UI = LL.ui;
  function clamp(v) { return Math.max(0, Math.min(LL.WIN, v)); }
  LL.trackHTML = function (cls) { return '<div class="track ' + (cls || '') + '"><img src="assets/boards/punctaj.webp" alt="Tabla de punctaj, de la START la 35" draggable="false"><div class="pawns"></div></div>'; };
  function layout(root, pos, players) { // mai mulți pioni pe aceeași căsuță stau alături
    var by = {}; pos.forEach(function (v, i) { (by[clamp(v)] = by[clamp(v)] || []).push(i); });
    Object.keys(by).forEach(function (k) {
      by[k].forEach(function (i, n) {
        var e = UI.$('[data-pw="' + i + '"]', root), m = by[k].length, per = k === '0' ? 5 : 3, row = Math.floor(n / per), inRow = Math.min(per, m - row * per), gap = k === '0' ? 4.1 : 2.6;
        if (!e) return; e.style.left = LL.TRACK[k][0] + ((n % per) - (inRow - 1) / 2) * gap + '%'; e.style.top = LL.TRACK[k][1] + (row - (Math.ceil(m / per) - 1) / 2) * 3.4 + 2.6 + '%'; e.style.zIndex = Math.round(LL.TRACK[k][1] * 10 + row * 34 + n);
      });
    });
  }
  LL.trackPawns = function (root, players, pos) {
    UI.$('.pawns', root).innerHTML = players.map(function (p, i) { return p.role ? '<span class="pw" data-pw="' + i + '" title="' + LL.esc(p.name) + '"><img src="assets/pawns/' + p.role + '.webp" alt=""></span>' : ''; }).join('');
    layout(root, pos, players);
  };
  /* mută pionii de la „from” la „to”; întoarce o promisiune */
  LL.trackMove = function (root, players, from, to, onStep) {
    var cur = from.slice(), order = players.map(function (_, i) { return i; }).filter(function (i) { return clamp(from[i]) !== clamp(to[i]); }).sort(function (a, b) { return Math.abs(to[a] - from[a]) - Math.abs(to[b] - from[b]); });
    if (!UI.set.motion) { cur = to.slice(); layout(root, cur, players); if (onStep) order.forEach(function (i) { onStep(i, to[i], true); }); return Promise.resolve(); }
    return new Promise(function (res) {
      (function next() {
        if (!order.length) return UI.after(250, res);
        var i = order.shift(), d = to[i] > cur[i] ? 1 : -1, end = to[i], e = UI.$('[data-pw="' + i + '"]', root), left = Math.abs(end - cur[i]), ms = left > 14 ? 85 : left > 6 ? 125 : 190;
        if (e) e.classList.add('go');
        (function step() {
          if (cur[i] === end) { if (e) e.classList.remove('go'); if (onStep) onStep(i, cur[i], true); return UI.after(160, next); }
          cur[i] += d; layout(root, cur, players); if (e) UI.anim(UI.$('img', e), [{ transform: 'none' }, { transform: 'translateY(-22%)' }, { transform: 'none' }], ms); LL.snd('step'); if (onStep) onStep(i, cur[i], false); UI.after(ms, step);
        })();
      })();
    });
  };
  LL.rank = function (players) { return players.slice().sort(function (a, b) { return b.score - a.score || a.id - b.id; }); };
  LL.showTrack = function (S) {
    UI.modal('<h2>Tabla de punctaj</h2><div class="tb">' + LL.trackHTML() + '<ol class="rank">' + LL.rank(S.players).map(function (p) { return '<li>' + UI.face(p.role) + '<span><b>' + LL.esc(p.name) + '</b>' + (p.role ? '<small>' + UI.roleName(p.role) + (p.id === S.antilex ? ' · Antilex în tura aceasta' : '') + '</small>' : '') + '</span><em>' + p.score + '</em></li>'; }).join('') + '</ol></div>', { cls: 'wide' });
    LL.trackPawns(UI.$('#modal .track'), S.players, S.players.map(function (p) { return p.score; }));
  };
})(window.LL);
