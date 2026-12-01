/* Scènes, suite 3 : circuit de la LED de la carte (active à l'état bas). À charger avant scene.js. */
(function () {
  var U = Sim._u, h = U.h, sv = U.sv, S = window.Scene = window.Scene || {};
  function T(x, y, t, cls, anchor) { var e = sv('text', { x: x, y: y, class: cls || 't2' }); if (anchor) e.setAttribute('text-anchor', anchor); e.textContent = t; return e; }
  function Rc(x, y, w, hh, cls, rx) { return sv('rect', { x: x, y: y, width: w, height: hh, rx: rx == null ? 12 : rx, class: cls }); }
  function Ln(x1, y1, x2, y2, cls) { return sv('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: cls || 'ln1' }); }
  function G(attrs, kids) { var g = sv('g', attrs || {}); (kids || []).forEach(function (k) { if (k) g.appendChild(k); }); return g; }
  function at(e, n, fx, until) { e.setAttribute('data-at', n); if (fx) e.setAttribute('data-fx', fx); if (until != null) e.setAttribute('data-until', until); return e; }

  /* Circuit : 3,3 V en haut, résistance, LED, puis la broche PC13 en bas.
     0 : le circuit.  1 : broche à 3,3 V, pas de courant.  2 : broche à 0 V, le courant passe, la LED brille.  3 : conclusion. */
  S.ledckt = function (host) {
    var s = sv('svg', { viewBox: '0 0 1600 520', class: 'bdsvg led-svg' }); host.appendChild(s);
    var x = 520;
    s.appendChild(Ln(x - 160, 60, x + 160, 60, 'ln-pin')); s.appendChild(T(x - 180, 70, '3,3 V', 't1', 'end'));
    s.appendChild(Ln(x, 60, x, 130, 'ln-pin'));
    s.appendChild(Rc(x - 36, 130, 72, 120, 'i-sram', 8)); s.appendChild(T(x + 60, 200, 'résistance', 't2'));
    s.appendChild(Ln(x, 250, x, 300, 'ln-pin'));
    s.appendChild(sv('circle', { cx: x, cy: 340, r: 44, class: 'b-led led-off' })); s.appendChild(T(x + 70, 350, 'LED de la carte', 't2'));
    s.appendChild(Ln(x, 384, x, 440, 'ln-pin'));
    s.appendChild(sv('circle', { cx: x, cy: 452, r: 14, class: 'pin-dot' })); s.appendChild(T(x - 30, 460, 'PC13', 't1', 'end'));
    /* courant */
    var p = 'M' + x + ',60 L' + x + ',440';
    s.appendChild(at(sv('circle', { r: 12, class: 'pulse' }, sv('animateMotion', { dur: '1.2s', repeatCount: 'indefinite', path: p })), 2, null, 2));
    s.appendChild(at(sv('circle', { cx: x, cy: 340, r: 70, class: 'glow-led' }), 2, null, 2));
    /* niveaux */
    s.appendChild(at(G({}, [Rc(760, 120, 780, 130, 'badge', 18), T(1150, 175, 'on écrit 1 : la broche est à 3,3 V', 't1', 'middle'), T(1150, 225, 'même tension aux deux bouts : aucun courant', 't2', 'middle')]), 1, 'zoom', 1));
    s.appendChild(at(G({}, [Rc(760, 120, 780, 130, 'badge', 18), T(1150, 175, 'on écrit 0 : la broche est à 0 V', 't1', 'middle'), T(1150, 225, 'le courant traverse la LED : elle s’allume', 't2', 'middle')]), 2, 'zoom', 2));
    s.appendChild(at(G({}, [Rc(760, 100, 780, 190, 'badge', 18), T(1150, 160, '0 allume, 1 éteint', 't1 acc', 'middle'), T(1150, 215, 'la LED est « à l’envers » : on dit', 't2', 'middle'), T(1150, 250, 'qu’elle est active à l’état bas', 't2', 'middle')]), 3, 'zoom'));
  };
  window.SceneHooks = window.SceneHooks || {};
  window.SceneHooks.led = { step: function (n, sl) { var l = sl.querySelector('.led-off'); if (l) l.classList.toggle('lit', n === 2); } };
})();

/* Vue mémoire : code à gauche, cases (adresse, nom, valeur, flèches) à droite. Configuration JSON dans data-cfg. */
(function () {
  var U = Sim._u, h = U.h, sv = U.sv, S = window.Scene = window.Scene || {};
  function T(x, y, t, cls, anchor) { var e = sv('text', { x: x, y: y, class: cls || 't2' }); if (anchor) e.setAttribute('text-anchor', anchor); e.textContent = t; return e; }
  function at(e, n, until, fx) { e.setAttribute('data-at', n); if (until != null && until < 1e8) e.setAttribute('data-until', until); if (fx) e.setAttribute('data-fx', fx); return e; }
  S.memview = function (host) {
    var cfg = JSON.parse(host.getAttribute('data-cfg')), code = h('div', { class: 'cdx-code' });
    cfg.code.forEach(function (l) { var d = h('div', { class: 'cl' }); d.textContent = l[0]; d.innerHTML = Sim.pc(l[0]); d.setAttribute('data-at', l[1]); if (l[2] != null) d.setAttribute('data-until', l[2]); code.appendChild(d); });
    var n = cfg.cells.length, s = sv('svg', { viewBox: '0 0 920 ' + (n * 104 + 20), class: 'bdsvg mv-svg' });
    cfg.cells.forEach(function (c, i) {
      var y = 14 + i * 104;
      s.appendChild(T(250, y + 52, c.a, 'mv-addr', 'end'));
      s.appendChild(sv('rect', { x: 270, y: y, width: 420, height: 84, rx: 12, class: 'mv-cell' + (c.z ? ' ' + c.z : '') }));
      var nm = T(296, y + 58, c.n, 'mv-name'); s.appendChild(at(nm, c.at));
      c.v.forEach(function (v, k) { var nx = c.v[k + 1], t = T(670, y + 60, v[1], 'mv-val', 'end'); s.appendChild(at(t, v[0], nx ? nx[0] - 1 : null)); });
      if (c.tag) s.appendChild(at(T(710, y + 56, c.tag.t, 't2 acc'), c.tag.at));
    });
    (cfg.hl || []).forEach(function (k) { var y = 14 + k.c * 104; s.appendChild(at(sv('rect', { x: 270, y: y, width: 420, height: 84, rx: 12, class: 'mv-hl' }), k.at, k.until)); });
    (cfg.arrows || []).forEach(function (a) {
      var y1 = 14 + a.f * 104 + 42, y2 = 14 + a.t * 104 + 42, d = Math.abs(y2 - y1) * 0.35 + 60, x = 690;
      var p = sv('path', { d: 'M' + x + ',' + y1 + ' C' + (x + d) + ',' + y1 + ' ' + (x + d) + ',' + y2 + ' ' + (x + 6) + ',' + y2, class: 'mv-arrow', fill: 'none' });
      var hd = sv('polygon', { points: (x + 6) + ',' + y2 + ' ' + (x + 26) + ',' + (y2 - 13) + ' ' + (x + 26) + ',' + (y2 + 13), class: 'mv-ah' });
      var g = sv('g', {}); g.appendChild(p); g.appendChild(hd); s.appendChild(at(g, a.at, a.until, 'draw'));
    });
    host.classList.add('mv'); host.appendChild(code); host.appendChild(s);
  };
})();

/* La PLL : un quartz précis mais lent, un oscillateur rapide mais imprécis, une boucle qui les accorde. */
(function () {
  var U = Sim._u, sv = U.sv, S = window.Scene = window.Scene || {};
  function T(x, y, t, cls, anchor) { var e = sv('text', { x: x, y: y, class: cls || 't2' }); if (anchor) e.setAttribute('text-anchor', anchor); e.textContent = t; return e; }
  function Rc(x, y, w, hh, cls, rx) { return sv('rect', { x: x, y: y, width: w, height: hh, rx: rx == null ? 14 : rx, class: cls }); }
  function Ln(x1, y1, x2, y2, cls) { return sv('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: cls || 'ln-pin' }); }
  function G(kids) { var g = sv('g', {}); kids.forEach(function (k) { g.appendChild(k); }); return g; }
  function at(e, n, until, fx) { e.setAttribute('data-at', n); if (until != null) e.setAttribute('data-until', until); if (fx) e.setAttribute('data-fx', fx); return e; }
  function wave(x, y, w, np, amp) { var per = w / np, p = []; for (var i = 0; i < np; i++) { var a = x + i * per; p.push(a + ',' + (y + amp), a + ',' + (y - amp), (a + per / 2) + ',' + (y - amp), (a + per / 2) + ',' + (y + amp)); } p.push((x + w) + ',' + (y + amp)); return sv('polyline', { points: p.join(' '), class: 'sigt', fill: 'none' }); }
  S.pll = function (host) {
    var s = sv('svg', { viewBox: '0 0 1600 560', class: 'bdsvg' }); host.appendChild(s);
    /* 0 : le quartz */
    s.appendChild(at(G([Rc(30, 60, 300, 120, 'i-per'), T(180, 112, 'Quartz', 't1', 'middle'), T(180, 152, 'précis, mais lent', 't2', 'middle'), wave(50, 235, 260, 2, 26), T(180, 300, '8 MHz', 't1 acc', 'middle')]), 0, null, 'zoom'));
    /* 1 : l'oscillateur rapide */
    s.appendChild(at(G([Rc(1000, 60, 300, 120, 'i-sram'), T(1150, 112, 'Oscillateur', 't1', 'middle'), T(1150, 152, 'rapide, mais dérive', 't2', 'middle'), wave(1020, 235, 260, 18, 26), T(1150, 300, 'très rapide', 't1 acc', 'middle')]), 1, null, 'zoom'));
    /* 2 : la boucle de retour */
    s.appendChild(at(G([Rc(1000, 380, 300, 100, 'badge'), T(1150, 440, '÷ 9', 't1', 'middle'), Ln(1300, 120, 1380, 120, 'ln-pin'), Ln(1380, 120, 1380, 430, 'ln-pin'), Ln(1380, 430, 1300, 430, 'ln-pin'), T(1400, 280, 'une copie', 't2'), T(1400, 312, 'de la sortie', 't2')]), 2, null, 'zoom'));
    s.appendChild(at(G([Rc(500, 60, 340, 120, 'i-flash'), T(670, 112, 'Comparateur', 't1', 'middle'), T(670, 152, 'qui bat plus vite ?', 't2', 'middle'), Ln(330, 120, 500, 120, 'ln-pin'), Ln(840, 120, 1000, 120, 'ln-pin')]), 2, null, 'zoom'));
    s.appendChild(at(G([Ln(1000, 430, 670, 430, 'ln-pin'), Ln(670, 430, 670, 180, 'ln-pin')]), 2, null, 'draw'));
    /* 3 : la correction */
    s.appendChild(at(G([T(700, 300, 'trop lent : on accélère', 't1 acc'), T(700, 345, 'trop rapide : on ralentit', 't1 acc')]), 3, 3));
    /* 4 : le résultat */
    s.appendChild(at(G([Rc(480, 300, 440, 90, 'i-core'), T(700, 358, '8 MHz × 9 = 72 MHz', 'tw1', 'middle')]), 4, null, 'zoom'));
    s.appendChild(at(sv('circle', { r: 11, class: 'pulse' }, sv('animateMotion', { dur: '2.2s', repeatCount: 'indefinite', path: 'M330,120 L1000,120' })), 2));
  };
})();

/* Les registres du cœur : cases de travail, PC, LR, xPSR. */
(function () {
  var U = Sim._u, sv = U.sv, S = window.Scene = window.Scene || {};
  function T(x, y, t, cls, anchor) { var e = sv('text', { x: x, y: y, class: cls || 't2' }); if (anchor) e.setAttribute('text-anchor', anchor); e.textContent = t; return e; }
  function Rc(x, y, w, hh, cls, rx) { return sv('rect', { x: x, y: y, width: w, height: hh, rx: rx == null ? 12 : rx, class: cls }); }
  function G(kids) { var g = sv('g', {}); kids.forEach(function (k) { g.appendChild(k); }); return g; }
  function at(e, n, until, fx) { e.setAttribute('data-at', n); if (until != null) e.setAttribute('data-until', until); if (fx) e.setAttribute('data-fx', fx); return e; }
  S.cpuregs = function (host) {
    var s = sv('svg', { viewBox: '0 0 1600 560', class: 'bdsvg' }); host.appendChild(s);
    s.appendChild(Rc(40, 20, 760, 520, 'i-core', 24)); s.appendChild(T(420, 76, 'Le cœur', 'tw1', 'middle'));
    var R = [['R0', 1], ['R1', 1], ['R2', 1], ['R3', 1], ['R12', 1], ['LR', 2], ['PC', 0], ['xPSR', 3]];
    R.forEach(function (r, i) {
      var col = i % 2, row = Math.floor(i / 2), x = 90 + col * 340, y = 110 + row * 100;
      s.appendChild(at(G([Rc(x, y, 300, 76, r[0] === 'PC' ? 'reg-pc' : 'reg-c', 12), T(x + 150, y + 50, r[0], 'mono-t2 mono-w', 'middle')]), 0, null, 'zoom'));
    });
    s.appendChild(T(420, 520, '… et d’autres : R4 à R11', 't2 tw2', 'middle'));
    s.appendChild(at(G([T(850, 120, 'R0 à R3, R12 : cases de travail', 't1'), T(850, 160, 'les valeurs que le cœur manipule en ce moment', 't2')]), 1, 1));
    s.appendChild(at(G([T(850, 270, 'PC : le numéro de l’instruction en cours', 't1 acc'), T(850, 310, 'comme un doigt posé sur la ligne du programme', 't2')]), 2, 2));
    s.appendChild(at(G([T(850, 380, 'LR : l’adresse où revenir', 't1'), T(850, 420, 'à la fin d’une fonction', 't2'), T(850, 480, 'xPSR : l’état du dernier calcul', 't1'), T(850, 520, '(résultat nul ? négatif ?)', 't2')]), 3, 3));
    s.appendChild(at(G([Rc(840, 190, 720, 150, 'badge', 20), T(1200, 250, 'ces 8 registres = le contexte', 't1', 'middle'), T(1200, 300, 'tout ce qu’il faut pour reprendre exactement', 't2', 'middle')]), 4, null, 'zoom'));
  };
})();

/* Trois verrous sur le chemin de l'interruption : front (RTSR), masque (IMR), autorisation (NVIC). */
(function () {
  var U = Sim._u, sv = U.sv, S = window.Scene = window.Scene || {};
  function T(x, y, t, cls, anchor) { var e = sv('text', { x: x, y: y, class: cls || 't2' }); if (anchor) e.setAttribute('text-anchor', anchor); e.textContent = t; return e; }
  function Rc(x, y, w, hh, cls, rx) { return sv('rect', { x: x, y: y, width: w, height: hh, rx: rx == null ? 14 : rx, class: cls }); }
  function Ln(x1, y1, x2, y2, cls) { return sv('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: cls || 'ln-pin' }); }
  function G(kids) { var g = sv('g', {}); kids.forEach(function (k) { g.appendChild(k); }); return g; }
  function at(e, n, until, fx) { e.setAttribute('data-at', n); if (until != null) e.setAttribute('data-until', until); if (fx) e.setAttribute('data-fx', fx); return e; }
  S.gates = function (host) {
    var s = sv('svg', { viewBox: '0 0 1600 440', class: 'bdsvg' }), y = 150; host.appendChild(s);
    s.appendChild(G([Rc(30, y - 70, 240, 140, 'i-per'), T(150, y - 6, 'Bouton', 't1', 'middle'), T(150, y + 36, 'broche PA0', 't2', 'middle')]));
    s.appendChild(G([Rc(1340, y - 70, 240, 140, 'i-core'), T(1460, y - 6, 'Cœur', 'tw1', 'middle'), T(1460, y + 36, 'exécute l’ISR', 'tw2', 'middle')]));
    s.appendChild(Ln(270, y, 1340, y, 'ln-pin'));
    var gx = [520, 860, 1200], names = [['EXTI', 'verrou 1 : le front', 'registre RTSR'], ['EXTI', 'verrou 2 : le masque', 'registre IMR'], ['NVIC', 'verrou 3 : l’autorisation', 'NVIC_EnableIRQ']];
    gx.forEach(function (x, i) {
      s.appendChild(G([Rc(x - 100, y - 100, 200, 200, 'gate-box', 20), T(x, y - 120, names[i][0], 't1', 'middle')]));
      s.appendChild(at(G([sv('rect', { x: x - 10, y: y - 80, width: 20, height: 160, rx: 6, class: 'gate-c' })]), 0, i));
      s.appendChild(at(G([sv('rect', { x: x - 10, y: y - 92, width: 20, height: 40, rx: 6, class: 'gate-o' })]), i + 1));
      s.appendChild(G([T(x, y + 140, names[i][1], 't1', 'middle'), T(x, y + 178, names[i][2], 't2 mono-s2', 'middle')]));
    });
    s.appendChild(at(G([sv('circle', { r: 14, class: 'pulse' }, sv('animateMotion', { dur: '2.2s', repeatCount: 'indefinite', path: 'M270,150 L1340,150' }))]), 4));
    s.appendChild(at(T(800, 420, 'verrous fermés : rien ne passe', 't1 bad-t', 'middle'), 0, 0));
    s.appendChild(at(T(800, 420, 'les trois ouverts : l’appui traverse jusqu’au cœur', 't1 ok-t', 'middle'), 4));
  };
})();
