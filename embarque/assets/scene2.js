/* Constructeurs de scènes, suite : bits, horloge, broches, frises temporelles, pile, compteur, PWM, servo, programme.
   S'appuie sur le moteur de scene.js (data-at, data-until, data-hot, data-dim). À charger AVANT scene.js. */
(function () {
  var U = Sim._u, h = U.h, sv = U.sv;
  var S = window.Scene = window.Scene || {};
  function T(x, y, t, cls, anchor) { var e = sv('text', { x: x, y: y, class: cls || 't2' }); if (anchor) e.setAttribute('text-anchor', anchor); e.textContent = t; return e; }
  function Rc(x, y, w, hh, cls, rx) { return sv('rect', { x: x, y: y, width: w, height: hh, rx: rx == null ? 12 : rx, class: cls }); }
  function Ln(x1, y1, x2, y2, cls) { return sv('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: cls || 'ln1', pathLength: 1 }); }
  function G(attrs, kids) { var g = sv('g', attrs || {}); (kids || []).forEach(function (k) { if (k) g.appendChild(k); }); return g; }
  function at(e, n, fx, until, delay) { e.setAttribute('data-at', n); if (fx) e.setAttribute('data-fx', fx); if (until != null) e.setAttribute('data-until', until); if (delay) e.style.transitionDelay = delay + 'ms'; return e; }
  function svg(host, vb) { var s = sv('svg', { viewBox: vb, class: 'bdsvg' }); host.appendChild(s); return s; }

  /* ---------- lignes de bits qui apparaissent une à une ---------- */
  S.bitscene = function (host) {
    var cfg = JSON.parse(host.getAttribute('data-cfg')), box = h('div', { class: 'bsx' + (cfg.width === 8 ? ' w8' : '') }); host.appendChild(box);
    Sim.bitRows(box, cfg.rows.map(function (r) { return { label: r.label, value: r.value, mask: r.mask, chg: r.chg, hexLabel: '' }; }), { size: 'xl', lab: true, width: cfg.width || 32 });
    var lines = [].slice.call(box.querySelectorAll('.bw-line')).slice(1);
    cfg.rows.forEach(function (r, i) { var l = lines[i]; l.setAttribute('data-at', r.at || 0); if (r.until != null) l.setAttribute('data-until', r.until); });
    (cfg.notes || []).forEach(function (n) { var d = h('div', { class: 'bs-note' }); d.innerHTML = n.t; d.setAttribute('data-at', n.at); if (n.until != null) d.setAttribute('data-until', n.until); box.appendChild(d); });
  };
  /* ---------- les quatre gestes sur un registre ---------- */
  S.gestures = function (host) {
    host.classList.add('gsx');
    [['set', 0x41], ['clear', 0x2041], ['toggle', 0x41], ['test', 0x2041]].forEach(function (o, i) {
      var d = h('div', { class: 'gs' }); at(d, i + 1, null, i + 1); host.appendChild(d); Sim.bitDemo(d, { R: o[1], op: o[0], n: 13 });
    });
    var intro = h('div', { class: 'gs gs-intro' }, h('ul', { class: 'lst' }, h('li', null, 'mettre un bit à 1'), h('li', null, 'mettre un bit à 0'), h('li', null, 'inverser un bit'), h('li', null, 'tester un bit'))); at(intro, 0, null, 0); host.appendChild(intro);
    var t = h('table', { class: 'tbl gs-tbl' }, h('tr', null, h('th', null, 'Je veux…'), h('th', null, 'J’écris'), h('th', null, 'Opérateur')));
    [['mettre le bit n à 1', 'R |= (1u << n);', 'OU'], ['mettre le bit n à 0', 'R &= ~(1u << n);', 'ET et NON'], ['inverser le bit n', 'R ^= (1u << n);', 'OU exclusif'], ['tester le bit n', 'if (R & (1u << n))', 'ET']].forEach(function (r) { t.appendChild(h('tr', null, h('td', null, r[0]), h('td', { class: 'mono' }, r[1]), h('td', null, r[2]))); });
    var w = h('div', { class: 'gs gs-sum' }, t, h('div', { class: 'keep', style: 'margin-top:14px;font-size:32px' }, 'Pour les trois premiers : les autres bits ne bougent pas. C’est la seule façon sûre de modifier un registre.')); at(w, 5);
    host.appendChild(w);
  };

  /* ---------- l'horloge : battement, circuits, chaîne ---------- */
  S.clock = function (host) {
    var s = svg(host, '0 0 1600 520');
    var cp = sv('clipPath', { id: 'clkclip' }, sv('rect', { x: 100, y: 30, width: 1400, height: 120 })); s.appendChild(sv('defs', {}, cp));
    var pts = []; for (var i = 0; i < 34; i++) { var x = 20 + i * 80; pts.push(x + ',130', x + ',50', (x + 40) + ',50', (x + 40) + ',130'); }
    var wave = G({ 'clip-path': 'url(#clkclip)' }, [G({ class: 'clk-wave' }, [sv('polyline', { points: pts.join(' '), class: 'sig', fill: 'none' })])]);
    s.appendChild(wave); s.appendChild(T(100, 24, 'l’horloge : un signal qui bat régulièrement', 't1'));
    var names = ['Cœur', 'Timer', 'Port GPIO'];
    names.forEach(function (n, i) { s.appendChild(at(G({}, [G({ class: 'clk-box' }, [Rc(280 + i * 360, 190, 260, 80, 'i-per', 16), T(410 + i * 360, 240, n, 't1', 'middle')])]), 1, 'zoom', null, i * 150)); });
    s.appendChild(at(T(800, 312, 'À chaque battement, les circuits font un petit pas.', 't1', 'middle'), 1));
    var chain = G({}, []); var xs = [140, 520, 900, 1280], lab = [['Quartz', '8 MHz'], ['× 9', 'PLL'], ['72 MHz', 'horloge système'], ['Bus', 'vers les circuits']];
    lab.forEach(function (l, i) { chain.appendChild(Rc(xs[i], 360, 240, 90, i === 2 ? 'i-core' : 'i-per', 16)); chain.appendChild(T(xs[i] + 120, 400, l[0], i === 2 ? 'tw1' : 't1', 'middle')); chain.appendChild(T(xs[i] + 120, 432, l[1], i === 2 ? 'tw2' : 't2', 'middle')); if (i < 3) chain.appendChild(Ln(xs[i] + 240, 405, xs[i + 1], 405, 'ln-pin')); });
    s.appendChild(at(chain, 3, 'draw'));
    s.appendChild(at(T(800, 500, '72 MHz = 72 millions de battements par seconde', 't1 acc', 'middle'), 2));
  };

  /* ---------- 16 broches, 4 bits chacune : le registre CRH ---------- */
  S.pinq = function (host) {
    var wrap = h('div', { class: 'pq' });
    var pins = h('div', { class: 'pins16' }); for (var p = 0; p < 16; p++) pins.appendChild(h('div', { class: p === 13 ? 'on' : '' }, 'PC' + p));
    wrap.appendChild(at(h('div', { class: 'pq-pins' }, pins), 0, null, 1));
    var row = h('div', { class: 'hx-row spread' });
    for (var q = 7; q >= 0; q--) {
      var pin = 8 + q, col = h('div', { class: 'hx-q' + (pin === 13 ? ' pq13' : '') });
      col.appendChild(h('div', { class: 'pq-pin' }, 'PC' + pin));
      col.appendChild(at(h('div', { class: 'hx-d nz' }, '4'), 3));
      var bits = h('div', { class: 'hx-bits' }), idx = h('div', { class: 'hx-i' });
      for (var b = 3; b >= 0; b--) { var n = q * 4 + b, on = (0x44444444 >>> n) & 1; bits.appendChild(h('div', { class: 'bit b' + on }, on)); idx.appendChild(h('span', null, n)); }
      col.appendChild(bits); col.appendChild(idx);
      if (pin === 13) col.setAttribute('data-hot', 4);
      row.appendChild(col);
    }
    wrap.appendChild(at(h('div', { class: 'pq-reg' }, h('div', { class: 'rb-small' }, 'Registre CRH : les broches 8 à 15, un quartet par broche'), row), 2));
    host.appendChild(wrap);
  };

  /* ---------- frise : scrutation contre interruption ---------- */
  S.poll = function (host) {
    var s = svg(host, '0 0 1600 560');
    s.appendChild(T(40, 60, 'Scrutation', 't1')); s.appendChild(Ln(220, 60, 1560, 60, 'gl-h'));
    var lane1 = G({}, []);
    for (var i = 0; i < 4; i++) { var x = 220 + i * 340; lane1.appendChild(Rc(x, 90, 300, 70, 'i-sram', 8)); lane1.appendChild(T(x + 150, 135, 'travail', 't2', 'middle')); lane1.appendChild(Rc(x + 300, 90, 40, 70, 'i-flash', 8)); lane1.appendChild(T(x + 320, 175, 'ça ?', 't2', 'middle')); }
    s.appendChild(at(lane1, 0));
    s.appendChild(at(G({}, [Rc(420, 220, 90, 40, 'badge', 10), T(465, 248, 'appui', 't1', 'middle'), Ln(465, 160, 465, 218, 'ln-pin')]), 1));
    s.appendChild(at(T(1100, 260, '← l’appui est passé entre deux regards : raté', 't1 bad-t', 'middle'), 1));
    s.appendChild(T(40, 340, 'Interruption', 't1')); s.appendChild(Ln(220, 340, 1560, 340, 'gl-h'));
    var lane2 = G({}, [Rc(220, 370, 240, 70, 'i-sram', 8), T(340, 415, 'travail', 't2', 'middle'), Rc(460, 370, 90, 70, 'i-core', 8), T(505, 415, 'ISR', 'tw1', 'middle'), Rc(550, 370, 600, 70, 'i-sram', 8), T(850, 415, 'travail, repris là où il en était', 't2', 'middle')]);
    s.appendChild(at(lane2, 2));
    s.appendChild(at(G({}, [Rc(420, 480, 90, 40, 'badge', 10), T(465, 508, 'appui', 't1', 'middle'), Ln(465, 440, 465, 478, 'ln-pin')]), 2));
    s.appendChild(at(T(1100, 520, 'réaction immédiate, aucun regard inutile', 't1 ok-t', 'middle'), 2));
  };

  /* ---------- la chaîne de l'interruption ---------- */
  S.chain4 = function (host) {
    var s = svg(host, '0 0 1600 420'); var xs = [40, 440, 840, 1240], st = [0, 2, 3, 4], N = [['Bouton', 'relié à la broche PA0'], ['EXTI', 'surveille la broche'], ['NVIC', 'trie les demandes'], ['Cœur', 'exécute l’ISR']];
    N.forEach(function (n, i) {
      s.appendChild(at(G({}, [Rc(xs[i], 50, 320, 150, i === 3 ? 'i-core' : 'i-per', 18), T(xs[i] + 160, 110, n[0], i === 3 ? 'tw1' : 't1', 'middle'), T(xs[i] + 160, 160, n[1], i === 3 ? 'tw2' : 't2', 'middle')]), st[i], 'zoom'));
      if (i > 0) {
        var x1 = xs[i - 1] + 320, x2 = xs[i], p = 'M' + x1 + ',125 L' + x2 + ',125';
        s.appendChild(at(G({}, [Ln(x1, 125, x2, 125, 'ln-pin'), sv('circle', { r: 11, class: 'pulse' }, sv('animateMotion', { dur: '1.4s', repeatCount: 'indefinite', path: p }))]), st[i]));
      }
    });
    /* le signal de la broche : un front montant */
    s.appendChild(at(G({}, [sv('polyline', { points: '90,350 190,350 190,270 340,270', class: 'sigt', fill: 'none' }), T(80, 358, '0 V', 't2', 'end'), T(350, 278, '3,3 V', 't2'), T(190, 400, 'front montant', 't1 acc', 'middle')]), 1));
    s.appendChild(at(T(600, 250, 'drapeau levé', 't1 acc', 'middle'), 2, 2));
    s.appendChild(at(T(1000, 250, 'la plus urgente d’abord', 't1 acc', 'middle'), 3, 3));
    s.appendChild(at(T(1400, 250, 'puis reprend', 't1 acc', 'middle'), 4));
  };

  /* ---------- la pile : un tas d'assiettes ---------- */
  S.plates = function (host) {
    var s = svg(host, '0 0 1600 420'); s.appendChild(Ln(300, 380, 1300, 380, 'ln-pin'));
    [['A', 'i-sram', 330, 1, 99], ['B', 'i-per', 270, 2, 4], ['C', 'i-flash', 210, 3, 3]].forEach(function (p) {
      var g = G({}, [Rc(500, p[2], 600, 52, p[1], 16), T(800, p[2] + 36, p[0], 't1', 'middle')]); s.appendChild(at(g, p[3], 'zoom', p[4]));
    });
    s.appendChild(at(G({}, [Ln(1150, 120, 1150, 200, 'hot'), T(1180, 110, 'on reprend le dessus : C', 't1 acc')]), 3, null, 3));
    s.appendChild(at(G({}, [Ln(1150, 180, 1150, 260, 'hot'), T(1180, 170, 'puis B…', 't1 acc')]), 4, null, 4));
    s.appendChild(at(G({}, [T(1180, 230, 'puis A', 't1 acc')]), 5));
  };

  /* ---------- ce que fait le cœur quand l'interruption arrive ---------- */
  S.irqflow = function (host) {
    var s = svg(host, '0 0 1600 560');
    s.appendChild(T(40, 50, 'Programme principal', 't1'));
    var L = ['i++;', 'if (flag) { … }', 'traitement();'];
    L.forEach(function (l, i) { s.appendChild(Rc(40, 80 + i * 62, 420, 54, 'ln-box', 8)); s.appendChild(T(60, 116 + i * 62, l, 'mono-t2')); });
    var ptr = function (y, txt) { return G({}, [sv('polygon', { points: '470,' + (y - 14) + ' 500,' + y + ' 470,' + (y + 14), class: 'pl-tri' }), T(512, y + 8, txt, 't2 acc')]); };
    s.appendChild(at(ptr(168, 'ici'), 0, null, 1)); s.appendChild(at(ptr(168, 'reprise ici'), 5));
    s.appendChild(at(G({}, [Rc(40, 300, 420, 70, 'badge', 14), T(250, 345, 'bouton : interruption !', 't1', 'middle')]), 1, 'zoom'));
    s.appendChild(T(1000, 50, 'Pile (SRAM)', 't1'));
    var reg = ['xPSR', 'PC (retour)', 'LR', 'R12', 'R3', 'R2', 'R1', 'R0'];
    reg.forEach(function (r, i) { s.appendChild(at(G({}, [Rc(1000, 80 + i * 50, 300, 44, i === 1 ? 'st-ret' : 'st-reg', 8), T(1150, 111 + i * 50, r, 'mono-t2', 'middle')]), 2, 'left', 4, i * 110)); });
    s.appendChild(at(T(1330, 100, 'contexte sauvegardé', 't2 acc'), 2, null, 4));
    s.appendChild(at(G({}, [T(560, 300, 'Table des vecteurs', 't1'), Rc(560, 320, 360, 56, 'vt-row', 8), T(580, 356, 'EXTI0 → 0x0800 0158', 'mono-t2'), Ln(740, 376, 740, 420, 'hot')]), 3, null, 4));
    s.appendChild(at(G({}, [Rc(560, 420, 360, 90, 'i-core', 14), T(740, 462, 'ISR du bouton', 'tw1', 'middle'), T(740, 494, 'flag = 1;', 'tw2', 'middle')]), 4, 'zoom', 4));
    s.appendChild(at(ptr(466, 'on exécute l’ISR'), 4, null, 4));
    s.appendChild(at(T(1000, 520, 'retour : les 8 registres sont rendus', 't1 ok-t'), 5));
  };

  /* ---------- priorités et préemption ---------- */
  S.preempt = function (host) {
    var s = svg(host, '0 0 1600 560'); var y0 = 40, dy = 150;
    function lane(y, label) { s.appendChild(T(20, y + 40, label, 't2')); s.appendChild(Ln(300, y + 64, 1580, y + 64, 'gl-h')); }
    lane(y0, 'programme'); lane(y0 + dy, 'ISR A'); lane(y0 + 2 * dy, 'ISR B');
    function blk(x, w, y, cls, txt) { return G({}, [Rc(x, y, w, 60, cls, 10), T(x + w / 2, y + 40, txt, cls === 'i-core' ? 'tw1' : 't2', 'middle')]); }
    /* étape 0 : A s'exécute normalement */
    s.appendChild(at(G({}, [blk(310, 200, y0, 'i-sram', 'programme'), blk(510, 520, y0 + dy, 'i-flash', 'ISR A'), blk(1030, 400, y0, 'i-sram', 'programme')]), 0, null, 0));
    /* étape 1 : même priorité, B attend */
    s.appendChild(at(G({}, [blk(310, 200, y0, 'i-sram', 'programme'), blk(510, 400, y0 + dy, 'i-flash', 'ISR A'), blk(910, 200, y0 + 2 * dy, 'i-core', 'ISR B'), blk(1110, 320, y0, 'i-sram', 'programme'), T(700, y0 + 2 * dy + 40, 'B attend…', 't2 acc', 'middle'), Ln(700, y0 + dy + 64, 700, y0 + 2 * dy, 'hot')]), 1, null, 1));
    s.appendChild(at(T(960, y0 + 2 * dy + 110, 'même priorité : B attend la fin de A', 't1 bad-t', 'middle'), 1, null, 1));
    /* étape 2 : B plus urgente interrompt A */
    s.appendChild(at(G({}, [blk(310, 200, y0, 'i-sram', 'programme'), blk(510, 200, y0 + dy, 'i-flash', 'ISR A'), blk(710, 300, y0 + 2 * dy, 'i-core', 'ISR B (urgente)'), blk(1010, 300, y0 + dy, 'i-flash', 'A reprend'), blk(1310, 200, y0, 'i-sram', 'programme'), Ln(710, y0 + dy + 64, 710, y0 + 2 * dy, 'hot'), T(610, y0 + dy - 14, 'A suspendu', 't2 acc', 'middle')]), 2));
    s.appendChild(at(T(960, y0 + 2 * dy + 110, 'priorité plus urgente : B interrompt A', 't1 ok-t', 'middle'), 2));
  };

  /* ---------- le compteur du timer ---------- */
  S.counter = function (host) {
    var wrap = h('div', { class: 'ct' }), lane = h('div', { class: 'ct-pulses' }), cells = h('div', { class: 'ct-cells' }), big = h('div', { class: 'ct-big' });
    wrap.appendChild(h('div', { class: 'ct-lane-t' }, h('span', { 'data-at': 3 }, 'Battements de l’horloge : un sur 2 est compté (PSC = 1)'), h('span', { 'data-at': 0, 'data-until': 2 }, 'Battements de l’horloge')));
    wrap.appendChild(lane); wrap.appendChild(cells); wrap.appendChild(big);
    var arrTag = at(h('div', { class: 'ct-tag' }, 'ARR : valeur maximale'), 1); wrap.appendChild(arrTag);
    var uev = at(h('div', { class: 'ct-uev2' }, 'retour à 0 : événement UEV'), 2); wrap.appendChild(uev);
    host.appendChild(wrap);
    var st = { pulses: 0, sub: 0, cnt: 0, hist: [], psc: 0, uevAt: -9 };
    function draw() {
      lane.innerHTML = ''; st.hist.forEach(function (p, i) { lane.appendChild(h('div', { class: 'ct-p' + (p.c ? ' on' : '') + (i === st.hist.length - 1 ? ' last' : '') }, p.c ? '↑' : '·')); });
      cells.innerHTML = ''; for (var i = 0; i <= 7; i++) cells.appendChild(h('div', { class: 'ct-c' + (i === st.cnt ? ' cur' : '') + (i === 7 ? ' last-c' : '') }, i));
      big.innerHTML = 'Compteur = <b>' + st.cnt + '</b>';
      uev.style.opacity = ''; uev.classList.toggle('flash', st.pulses - st.uevAt <= 1);
    }
    function tick() {
      if (!U.visible(host)) return; st.pulses++; st.sub++;
      var c = st.sub >= st.psc + 1; if (c) { st.sub = 0; st.cnt++; if (st.cnt > 7) { st.cnt = 0; st.uevAt = st.pulses; } }
      st.hist.push({ c: c }); if (st.hist.length > 14) st.hist.shift(); draw();
    }
    draw(); setInterval(tick, 480);
    host._ctState = st;
    S._hooks = S._hooks || {};
    window.SceneHooks = window.SceneHooks || {};
    window.SceneHooks.counter = { step: function (n) { st.psc = n >= 3 ? 1 : 0; st.sub = 0; } };
  };

  /* ---------- PWM : compteur, CCR, sortie, qui se construisent ---------- */
  S.pwmfig2 = function (host) {
    var s = svg(host, '0 0 1600 560'); var x0 = 200, x1 = 1560, per = (x1 - x0) / 3, top = 60, bot = 230, arr = 10, ccr = 2.5, yH = 360, yL = 490;
    function y(v) { return bot - v / arr * (bot - top); }
    s.appendChild(T(x0, 32, 'compteur CNT', 't1'));
    var pts = []; for (var k = 0; k < 3; k++) { var xs = x0 + k * per; pts.push(xs + ',' + bot, (xs + per) + ',' + y(arr), (xs + per) + ',' + bot); }
    s.appendChild(Ln(x0 - 10, y(arr), x1, y(arr), 'gl-h')); s.appendChild(Ln(x0 - 10, bot, x1, bot, 'gl-h'));
    s.appendChild(at(G({}, [sv('polyline', { points: pts.join(' '), class: 'sig', fill: 'none' }), T(x0 - 20, y(arr) + 8, 'ARR', 't2', 'end'), T(x0 - 20, bot + 8, '0', 't2', 'end')]), 0));
    s.appendChild(at(G({}, [Ln(x0 - 10, y(ccr), x1, y(ccr), 'ln-ccr'), T(x1 - 6, y(ccr) - 14, 'CCR', 't1 ccr-t', 'end')]), 1, 'draw'));
    var op = []; for (var j = 0; j < 3; j++) { var a = x0 + j * per, c = a + per * ccr / arr; op.push(a + ',' + yL, a + ',' + yH, c + ',' + yH, c + ',' + yL, (a + per) + ',' + yL); }
    var guides = G({}, []); for (var m = 0; m < 3; m++) { var cx = x0 + m * per + per * ccr / arr; guides.appendChild(Ln(cx, y(ccr), cx, yL, 'gl-h')); }
    s.appendChild(at(G({}, [guides, T(x0, 330, 'sortie', 't1'), sv('polyline', { points: op.join(' '), class: 'sig ok', fill: 'none' }), T(x0 - 20, yH + 8, '1', 't2', 'end'), T(x0 - 20, yL + 8, '0', 't2', 'end')]), 2));
    s.appendChild(at(G({}, [Rc(1000, 300, 560, 56, 'badge', 14), T(1280, 338, 'sortie = 1 tant que CNT < CCR', 't1', 'middle')]), 3, 'zoom'));
  };

  /* ---------- signal PWM qui évolue : lent, rapide, moyenne, rapport cyclique ---------- */
  S.pwmwave = function (host) {
    var s = svg(host, '0 0 1600 560'); var x0 = 200, x1 = 1560, yH = 90, yL = 220;
    function wave(np, d, y1, y2, id, extra) {
      var per = (x1 - x0) / np, pts = []; for (var k = 0; k < np; k++) { var xs = x0 + k * per; pts.push(xs + ',' + y2, xs + ',' + y1, (xs + d * per) + ',' + y1, (xs + d * per) + ',' + y2); } pts.push(x1 + ',' + y2);
      var g = G({}, [Ln(x0 - 20, y1, x1, y1, 'gl-h'), Ln(x0 - 20, y2, x1, y2, 'gl-h'), T(x0 - 30, y1 + 8, '3,3 V', 't2', 'end'), T(x0 - 30, y2 + 8, '0 V', 't2', 'end'), sv('polyline', { points: pts.join(' '), class: 'sig', fill: 'none' })]);
      (extra || []).forEach(function (e) { g.appendChild(e); }); return g;
    }
    // 0 : lent  ; 1 : rapide + moyenne ; 2 : rapport cyclique
    s.appendChild(at(G({}, [T(x0, 40, 'Une broche qui alterne 1 fois par seconde', 't1'), wave(3, 0.5, yH, yL), G({ class: 'led-blink' }, [sv('circle', { cx: 800, cy: 360, r: 34, class: 'b-led' })]), T(800, 430, 'LED', 't2', 'middle')]), 0, null, 0));
    var avg = Ln(x0 - 20, yL - 0.5 * (yL - yH), x1, yL - 0.5 * (yL - yH), 'ln-avg');
    s.appendChild(at(G({}, [T(x0, 40, 'Une broche qui alterne 1 000 fois par seconde', 't1'), wave(12, 0.5, yH, yL, 'f', [avg]), sv('circle', { cx: 800, cy: 360, r: 34, class: 'b-led half' }), T(800, 430, 'LED à moitié allumée', 't2', 'middle'), T(x0, 290, '— moyenne : 1,65 V', 't1 avg-t')]), 1, null, 1));
    var yH2 = 120, yL2 = 240;
    s.appendChild(at(G({}, [T(x0, 40, 'Rapport cyclique = temps à 1 / période', 't1'), wave(3, 0.25, yH2, yL2), Ln(x0, yH2 - 30, x0 + (x1 - x0) / 3, yH2 - 30, 'ln-arrow'), T(x0 + (x1 - x0) / 6, yH2 - 40, 'période', 't2', 'middle'), Ln(x0, yL2 + 40, x0 + (x1 - x0) / 12, yL2 + 40, 'ln-ok'), T(x0 + (x1 - x0) / 24, yL2 + 76, 'à 1', 't2 ok-t', 'middle'), T(1540, yH2 + 30, '25 %', 't1 acc', 'end')]), 2));
  };

  /* ---------- servo : impulsion et angle ---------- */
  S.servo = function (host) {
    var s = svg(host, '0 0 1600 520'); var cx = 1200, cy = 400;
    s.appendChild(sv('path', { d: 'M' + (cx - 260) + ',' + cy + ' A260,260 0 0 1 ' + (cx + 260) + ',' + cy, class: 'ln1', fill: 'none' }));
    [[0, '0°'], [90, '90°'], [180, '180°']].forEach(function (a) { var r = (180 - a[0]) * Math.PI / 180; s.appendChild(T(cx + 300 * Math.cos(r), cy - 300 * Math.sin(r) + 8, a[1], 't2', 'middle')); });
    var needles = [[0, 1, 1], [90, 2, 2], [180, 3, 3]];
    needles.forEach(function (n) { var r = (180 - n[0]) * Math.PI / 180; s.appendChild(at(Ln(cx, cy, cx + 240 * Math.cos(r), cy - 240 * Math.sin(r), 'hot'), n[1], null, n[2])); });
    s.appendChild(sv('circle', { cx: cx, cy: cy, r: 16, class: 'pin-dot' }));
    var x0 = 60, x1 = 840, per = x1 - x0;
    function pulse(w, id) { var pts = [x0 + ',140', x0 + ',60', (x0 + w) + ',60', (x0 + w) + ',140', x1 + ',140']; return sv('polyline', { points: pts.join(' '), class: 'sig', fill: 'none' }); }
    s.appendChild(T(x0, 36, 'une impulsion toutes les 20 ms', 't1'));
    [[1, 'impulsion de 1 ms → 0°', 39], [2, 'impulsion de 1,5 ms → 90°', 58], [3, 'impulsion de 2 ms → 180°', 78]].forEach(function (p) {
      s.appendChild(at(G({}, [pulse(p[2]), T(x0, 200, p[1], 't1 acc')]), p[0], null, p[0]));
    });
  };

  /* ---------- programme qui grandit, ligne par ligne ---------- */
  S.progl = function (host) {
    var spec = JSON.parse(host.getAttribute('data-cfg')), cols = h('div', { class: 'pg-cols' });
    spec.cols.forEach(function (c) {
      var box = h('div', { class: 'code free prog pg' });
      c.lines.forEach(function (l) {
        var d = h('div', { class: 'pl ' + (l[0] === 'n' ? 'n' : (l[0] === 'm' ? 'm' : (l[0] === 'e' ? 'e' : ''))) }); d.innerHTML = (l[0] === 'e' ? '<span class="cm">' + U.esc(l[2]) + '</span>' : Sim.pc(l[2])) || '&nbsp;';
        d.setAttribute('data-at', l[1]); d.setAttribute('data-ln', l[0]); if (l[3] != null) d.setAttribute('data-until', l[3]); box.appendChild(d);
      });
      cols.appendChild(box);
    });
    if (spec.cols.length === 1) cols.classList.add('pg1');
    host.appendChild(cols);
  };

  /* ---------- code construit morceau par morceau avec explications ---------- */
  S.codeexp = function (host) {
    [].forEach.call(host.querySelectorAll('.cl'), function (e) { e.innerHTML = Sim.pc(e.textContent); });
  };
})();
