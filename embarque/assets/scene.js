/* Moteur de scènes : une diapositive = une scène animée, pilotée par les clics (→ avance, ← recule).
   Tout élément portant data-at="k" apparaît à l'étape k (et reste) ; data-until="m" le fait disparaître après l'étape m.
   data-hot="k" : mis en évidence dès l'étape k.   data-dim="k" / data-dimuntil="m" : estompé entre k et m.
   data-fx : grow | zoom | left | right | draw   (type d'entrée).   Les constructeurs Scene.* fabriquent les schémas. */
(function () {
  var U = Sim._u, h = U.h, sv = U.sv;
  var Scene = window.Scene = window.Scene || {};
  window.SceneHooks = window.SceneHooks || {};

  function T(x, y, t, cls, anchor) { var e = sv('text', { x: x, y: y, class: cls || 't2' }); if (anchor) e.setAttribute('text-anchor', anchor); e.textContent = t; return e; }
  function Rc(x, y, w, hh, cls, rx) { return sv('rect', { x: x, y: y, width: w, height: hh, rx: rx == null ? 14 : rx, class: cls }); }
  function Ln(x1, y1, x2, y2, cls) { return sv('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: cls || 'ln1', pathLength: 1 }); }
  function G(attrs, kids) { var g = sv('g', attrs || {}); (kids || []).forEach(function (k) { if (k) g.appendChild(k); }); return g; }
  function at(g, n, fx, until, delay) { g.setAttribute('data-at', n); if (fx) g.setAttribute('data-fx', fx); if (until != null) g.setAttribute('data-until', until); if (delay) g.style.transitionDelay = delay + 'ms'; return g; }

  /* ---------------- la carte et la puce ---------------- */
  function board() {
    var g = G({ class: 'sc-boardart' });
    g.appendChild(Rc(150, 120, 1300, 460, 'b-pcb', 36)); g.appendChild(Rc(60, 300, 110, 120, 'b-usb', 12));
    for (var i = 0; i < 20; i++) { g.appendChild(Rc(240 + i * 58, 145, 28, 28, 'b-pin', 4)); g.appendChild(Rc(240 + i * 58, 527, 28, 28, 'b-pin', 4)); }
    g.appendChild(Rc(640, 250, 320, 200, 'b-chip', 16)); g.appendChild(T(800, 342, 'STM32F103', 'tw1', 'middle')); g.appendChild(T(800, 382, 'C8T6', 'tw1', 'middle'));
    g.appendChild(Rc(1040, 300, 80, 40, 'b-xtal', 8)); g.appendChild(sv('circle', { cx: 1250, cy: 350, r: 28, class: 'b-led' }));
    g.appendChild(Rc(630, 240, 340, 220, 'thumb-hi', 20));
    return g;
  }
  Scene.board = function (host) {
    var s = sv('svg', { viewBox: '0 0 1600 640', class: 'bdsvg' }); host.appendChild(s);
    var bd = G({ class: 'sc-board' }, [board()]); s.appendChild(bd); host._board = bd;
    var lab = G({ class: 'sc-lab' }, [T(800, 222, 'La puce : le microcontrôleur', 't1', 'middle'), Ln(800, 232, 800, 248), T(800, 100, 'Les broches : le contact avec l’extérieur', 't1', 'middle'), Ln(800, 110, 800, 142),
      T(1250, 436, 'LED de la carte', 't1', 'middle'), T(115, 456, 'USB', 't1', 'middle'), T(1080, 288, 'quartz 8 MHz', 't2', 'middle')]);
    s.appendChild(at(lab, 0, null, 0));
    s.appendChild(at(G({}, [T(20, 190, 'La carte', 't2'), T(20, 222, 'Vous êtes ici :', 't2'), T(20, 254, 'dans la puce', 't1')]), 1));
    s.appendChild(at(G({}, [Rc(330, 10, 880, 620, 'i-frame', 26), T(360, 56, 'La puce STM32F103C8T6 : un ordinateur complet', 't1')]), 1, 'zoom'));
    s.appendChild(at(G({}, [Rc(360, 90, 270, 120, 'i-core', 16), T(495, 138, 'Cœur Cortex-M3', 'tw1', 'middle'), T(495, 172, 'exécute le programme', 'tw2', 'middle'), T(495, 198, '72 MHz', 'tw2', 'middle')]), 2, 'left'));
    s.appendChild(at(G({}, [Rc(360, 250, 270, 110, 'i-flash', 16), T(495, 298, 'Flash · 64 Ko', 't1', 'middle'), T(495, 332, 'le programme', 't2', 'middle')]), 3, 'left'));
    s.appendChild(at(G({}, [Rc(360, 400, 270, 110, 'i-sram', 16), T(495, 448, 'SRAM · 20 Ko', 't1', 'middle'), T(495, 482, 'les variables', 't2', 'middle')]), 3, 'left', null, 200));
    var bus = G({}, [Rc(690, 90, 22, 420, 'i-bus', 8), T(701, 550, 'bus', 't1', 'middle'), Ln(630, 150, 690, 150, 'ln-bus'), Ln(630, 305, 690, 305, 'ln-bus'), Ln(630, 455, 690, 455, 'ln-bus')]);
    s.appendChild(at(bus, 4, 'grow'));
    [[90, 100, 'GPIO', 'ports A, B, C', 140], [205, 80, 'Timers', '', 245], [315, 80, 'UART', '', 355], [425, 80, 'ADC', '', 465]].forEach(function (p, i) {
      var g = G({}, [Rc(780, p[0], 240, p[1], 'i-per', 16), T(900, p[0] + (p[3] ? 38 : 50), p[2], 't1', 'middle'), p[3] ? T(900, p[0] + 70, p[3], 't2', 'middle') : null, Ln(712, p[4], 780, p[4], 'ln-bus')]);
      s.appendChild(at(g, 5, 'right', null, i * 150));
    });
    var pins = G({}, []);
    [[112, 'PC13'], [170, 'PA0'], [245, 'PA6'], [355, ''], [465, '']].forEach(function (p) {
      pins.appendChild(Ln(1020, p[0], 1210, p[0], 'ln-pin')); pins.appendChild(sv('circle', { cx: 1210, cy: p[0], r: 9, class: 'pin-dot' })); if (p[1]) pins.appendChild(T(1040, p[0] - 10, p[1], 't2'));
    });
    pins.appendChild(T(1100, 598, 'broches', 't1', 'middle'));
    s.appendChild(at(pins, 6, 'draw'));
    var out = G({}, [Ln(1210, 112, 1346, 112, 'ln-pin'), sv('circle', { cx: 1370, cy: 112, r: 24, class: 'b-led' }), T(1410, 120, 'LED', 't1'),
      Ln(1210, 170, 1346, 170, 'ln-pin'), Rc(1346, 148, 48, 44, 'b-btn', 8), T(1410, 178, 'Bouton', 't1'),
      Ln(1210, 245, 1346, 245, 'ln-pin'), sv('circle', { cx: 1370, cy: 245, r: 24, class: 'b-led' }), T(1410, 253, 'LED réglable', 't1')]);
    s.appendChild(at(out, 7, 'right'));
    var path = 'M630,150 L701,150 L701,140 L1000,140 L1000,112 L1370,112';
    var hot = G({}, [sv('path', { d: path, class: 'hot-path', fill: 'none' }), sv('circle', { r: 14, class: 'pulse' }, sv('animateMotion', { dur: '2.2s', repeatCount: 'indefinite', path: path }))]);
    s.appendChild(at(hot, 8));
    SceneHooks.board = { step: function (n, sl) { var b = sl.querySelector('.sc-board'); if (b) b.classList.toggle('mini', n >= 1); } };
  };

  /* ---------------- la rue des adresses ---------------- */
  Scene.houses = function (host) {
    var s = sv('svg', { viewBox: '0 0 1600 560', class: 'bdsvg' }); host.appendChild(s);
    var vals = ['0x48', '0x65', '0x6C', '0x6C', '0x6F', '0x20', '0x41', '0x00'];
    s.appendChild(T(800, 50, 'La mémoire : une longue rue de cases', 't1', 'middle'));
    for (var i = 0; i < 8; i++) {
      var x = 40 + i * 190;
      s.appendChild(at(G({}, [sv('polygon', { points: x + ',280 ' + (x + 80) + ',210 ' + (x + 160) + ',280', class: 'hs-roof' }), Rc(x, 280, 160, 130, 'hs-body', 6)]), 0, 'zoom', null, i * 90));
      s.appendChild(at(T(x + 80, 460, '0x2000 000' + i, 'mono-s', 'middle'), 1, null, null, i * 70));
      var v = T(x + 80, 360, vals[i], 'mono-t', 'middle');
      if (i === 5) { at(v, 2, null, 3, 0); s.appendChild(v); s.appendChild(at(T(x + 80, 360, '0x7F', 'mono-t hotv', 'middle'), 4)); }
      else s.appendChild(at(v, 2, 'zoom', null, i * 70));
    }
    s.appendChild(at(G({}, [Ln(60, 490, 1540, 490, 'ln1'), T(800, 535, 'adresse = le numéro de la case', 't1', 'middle')]), 1, 'draw'));
    s.appendChild(at(T(120, 180, 'contenu = 1 octet', 't1'), 2));
    var cpu = G({ class: 'cpu' }, [Rc(570, 60, 140, 60, 'b-chip', 12), T(640, 100, 'Cœur', 'tw1', 'middle')]);
    s.appendChild(at(cpu, 3));
    s.appendChild(at(G({}, [sv('path', { d: 'M640,120 L640,170 L' + (40 + 3 * 190 + 80) + ',170 L' + (40 + 3 * 190 + 80) + ',205', class: 'hot-path', fill: 'none' }), T(900, 160, 'je lis la case 0x2000 0003 → 0x6C', 't1 acc')]), 3, null, 3));
    s.appendChild(at(G({}, [sv('path', { d: 'M640,120 L640,170 L' + (40 + 5 * 190 + 80) + ',170 L' + (40 + 5 * 190 + 80) + ',205', class: 'hot-path', fill: 'none' }), T(1000, 160, 'j’écris 0x7F dans la case 0x2000 0005', 't1 acc')]), 4, null, 4));
  };

  /* ---------------- la carte mémoire ---------------- */
  Scene.zones = function (host) {
    var s = sv('svg', { viewBox: '0 0 1600 640', class: 'bdsvg' }); host.appendChild(s);
    s.appendChild(Ln(350, 10, 350, 625, 'ln1')); s.appendChild(T(330, 610, '0x0000 0000', 'mono-s', 'end'));
    s.appendChild(T(1500, 40, 'adresses croissantes ↑', 't2', 'end'));
    var Z = [[1, 430, 100, 'z-flash', '0x0800 0000', 'Flash · 64 Ko', 'le programme'], [2, 290, 100, 'z-sram', '0x2000 0000', 'SRAM · 20 Ko', 'les variables'], [3, 130, 120, 'z-per', '0x4000 0000', 'Périphériques', 'les registres du matériel'], [4, 20, 70, 'z-core', '0xE000 0000', 'Cœur', 'ses propres registres']];
    Z.forEach(function (z) { s.appendChild(at(G({}, [Rc(360, z[1], 420, z[2], z[3], 12), T(330, z[1] + 28, z[4], 'mono-s', 'end'), T(810, z[1] + z[2] / 2 - 4, z[5], 't1'), T(810, z[1] + z[2] / 2 + 28, z[6], 't2')]), z[0], 'grow')); });
    s.appendChild(at(G({}, [Rc(1130, 140, 400, 100, 'badge', 16), T(1330, 180, 'Ici, écrire agit', 't1', 'middle'), T(1330, 214, 'sur le matériel', 't1', 'middle')]), 3, 'zoom', null, 500));
    s.appendChild(at(G({}, [Rc(1130, 300, 400, 100, 'badge2', 16), T(1330, 340, 'Un seul espace', 't1', 'middle'), T(1330, 374, 'd’adresses pour tout', 't1', 'middle')]), 5, 'zoom'));
    s.appendChild(at(T(570, 590, 'blocs pas à l’échelle', 't2', 'middle'), 1));
  };

  /* ---------------- bits → quartets → hexadécimal ---------------- */
  Scene.hex = function (host) {
    var v = 0x00002000, row = h('div', { class: 'hx-row' });
    for (var q = 7; q >= 0; q--) {
      var d = (v >>> (q * 4)) & 0xF, col = h('div', { class: 'hx-q', 'data-q': q });
      if (q !== 3) { col.setAttribute('data-dim', 3); col.setAttribute('data-dimuntil', 3); }
      col.appendChild(at(h('div', { class: 'hx-d' + (d ? ' nz' : '') }, d.toString(16).toUpperCase()), 2));
      var w = h('div', { class: 'hx-w' }); [8, 4, 2, 1].forEach(function (p) { w.appendChild(h('span', null, p)); });
      col.appendChild(at(w, q === 3 ? 3 : 99));
      var bits = h('div', { class: 'hx-bits' }), idx = h('div', { class: 'hx-i' });
      for (var b = 3; b >= 0; b--) { var n = q * 4 + b, on = (v >>> n) & 1; bits.appendChild(h('div', { class: 'bit b' + on + (n === 13 ? ' b13' : '') }, on)); idx.appendChild(h('span', null, n)); }
      col.appendChild(bits); col.appendChild(idx);
      col.appendChild(at(h('div', { class: 'hx-l' }, 'quartet ' + q), 1));
      row.appendChild(col);
    }
    host.appendChild(row);
    SceneHooks.hex = { step: function (n, sl) { var r = sl.querySelector('.hx-row'); if (r) { r.classList.toggle('spread', n >= 1); r.classList.toggle('b13on', n >= 4); } } };
  };
  /* ---------------- les 16 chiffres ---------------- */
  Scene.hexgrid = function (host) {
    var g = h('div', { class: 'hg' });
    for (var i = 0; i < 16; i++) { var b = ('0000' + i.toString(2)).slice(-4); g.appendChild(at(h('div', { class: 'hg-c' }, h('b', { class: 'mono' }, i.toString(16).toUpperCase()), h('span', { class: 'mono' }, b), h('small', null, String(i))), 0, 'zoom', null, i * 90)); }
    host.appendChild(g);
  };

  /* ---------------- périphérique, registres, adresse, bit 13 ---------------- */
  Scene.regs = function (host) {
    var wrap = h('div', { class: 'rg' });
    var cards = h('div', { class: 'rg-cards' });
    [['RCC', '0x4002 1000', 0], ['GPIOC', '0x4001 1000', 1], ['TIM2', '0x4000 0000', 0]].forEach(function (c) {
      var d = h('div', { class: 'rb-card' + (c[2] ? ' on' : '') }, h('b', null, c[0]), h('span', { class: 'mono' }, c[1]));
      if (!c[2]) { d.setAttribute('data-dim', 1); }
      cards.appendChild(d);
    });
    wrap.appendChild(cards);
    var tbl = h('table', { class: 'tbl rg-tbl' }, h('tr', null, h('th', null, 'Registre'), h('th', null, 'Décalage'), h('th', null, 'Adresse'), h('th', null, 'Rôle')));
    [['CRL', 0x00, 'configure les broches 0 à 7'], ['CRH', 0x04, 'configure les broches 8 à 15'], ['IDR', 0x08, 'lit le niveau des broches'], ['ODR', 0x0C, 'impose le niveau des broches']].forEach(function (r, i) {
      var tr = h('tr', null, h('td', { class: 'mono' }, 'GPIOC_' + r[0]), h('td', { class: 'mono c-off' }, '+0x' + ('0' + r[1].toString(16).toUpperCase()).slice(-2)),
        h('td', { class: 'mono rg-ad' }, '0x4001 10' + ('0' + (r[1]).toString(16).toUpperCase()).slice(-2)), h('td', null, r[2]));
      tr.setAttribute('data-at', 1); tr.style.transitionDelay = (i * 120) + 'ms';
      if (r[0] === 'ODR') tr.setAttribute('data-hot', 2);
      tbl.appendChild(tr);
    });
    wrap.appendChild(tbl);
    wrap.appendChild(at(h('div', { class: 'rb-formula' }, h('span', { class: 'c-base mono' }, '0x4001 1000'), ' + ', h('span', { class: 'c-off mono' }, '0x0C'), ' = ', h('b', { class: 'mono' }, '0x4001 100C'), h('span', { class: 'rb-note' }, '   l’adresse de GPIOC_ODR')), 2, 'zoom'));
    var bx = h('div', { class: 'rg-bits' }); Sim.bitRows(bx, [{ value: 0x2000, mask: 0, hexLabel: '' }], { size: 'xl' }); bx.classList.add('rgb');
    wrap.appendChild(at(h('div', { class: 'rg-bitwrap' }, h('div', { class: 'rb-small' }, 'Les 32 bits de GPIOC_ODR : un bit par broche'), bx), 3));
    wrap.appendChild(h('div', { class: 'rg-pinwrap' }, at(h('div', { class: 'rg-pin lo' }, h('b', null, 'Broche PC13'), ' : 0 V'), 3, null, 3), at(h('div', { class: 'rg-pin hi' }, h('b', null, 'Broche PC13'), ' : 3,3 V  ← le bit 13 vaut 1'), 4, 'zoom')));
    host.appendChild(wrap);
  };

  /* ---------------- le bit, l'octet, le mot ---------------- */
  Scene.bits = function (host) {
    var wrap = h('div', { class: 'bt' });
    wrap.appendChild(h('div', { class: 'bt-sw' }, h('span', { class: 'switch auto' }), h('span', { class: 'bt-val' }, '0 / 1')));
    var o8 = h('div', { class: 'bt-o8' }); for (var i = 0; i < 8; i++) o8.appendChild(at(h('div', { class: 'bit b' + (0x5A >> (7 - i) & 1) }, (0x5A >> (7 - i)) & 1), 1, 'zoom', null, i * 70));
    wrap.appendChild(at(h('div', { class: 'bt-blk' }, o8, h('div', { class: 'bt-cap' }, '8 bits = 1 octet : une case de la mémoire')), 1));
    var w32 = h('div', { class: 'bt-w32' }); for (var k = 0; k < 4; k++) { var oc = h('div', { class: 'bt-oct' }); for (var j = 0; j < 8; j++) oc.appendChild(h('div', { class: 'bit b' + ((0x2000A5C3 >>> (31 - (k * 8 + j))) & 1) }, (0x2000A5C3 >>> (31 - (k * 8 + j))) & 1)); w32.appendChild(at(oc, 2, 'zoom', null, k * 220)); }
    wrap.appendChild(at(h('div', { class: 'bt-blk' }, w32, h('div', { class: 'bt-cap' }, '4 octets = 32 bits = 1 mot : la taille d’un registre')), 2));
    host.appendChild(wrap);
  };

  /* ---------------- un périphérique = un tableau de commande ---------------- */
  Scene.panel = function (host) {
    var sv_ = sv('svg', { viewBox: '0 0 1600 520', class: 'bdsvg' }); host.appendChild(sv_);
    sv_.appendChild(at(G({}, [Rc(60, 40, 560, 440, 'panel-box', 24), T(340, 90, 'GPIOC', 't1', 'middle'), T(340, 124, 'le périphérique : un port de 16 broches', 't2', 'middle')]), 0, 'zoom'));
    var names = ['CRL', 'CRH', 'IDR', 'ODR'], roles = ['configure PC0–PC7', 'configure PC8–PC15', 'lit les broches', 'écrit les broches'];
    names.forEach(function (n, i) {
      var y = 190 + i * 70;
      sv_.appendChild(at(G({}, [sv('circle', { cx: 130, cy: y, r: 26, class: 'knob' }), sv('line', { x1: 130, y1: y, x2: 130 + 16 * Math.cos((i - 1) * 0.9), y2: y - 16 * Math.sin((i + 1) * 0.9 + 1), class: 'knob-l' }), T(180, y + 8, n, 'mono-t')]), 1, 'left', null, i * 140));
      sv_.appendChild(at(T(300, y + 8, roles[i], 't2'), i < 2 ? 2 : 3));
      var cell = G({}, [Ln(620, y, 880, y, 'ln-pin'), Rc(880, y - 30, 330, 60, 'cell-q', 10), T(1045, y + 10, 'case n° ?', 'mono-t', 'middle'), T(1230, y + 8, '0x… ?', 'mono-s')]);
      sv_.appendChild(at(cell, 4, 'right', null, i * 140));
    });
    sv_.appendChild(at(T(1045, 120, 'la mémoire', 't1', 'middle'), 4));
    sv_.appendChild(at(G({}, [sv('circle', { cx: 1480, cy: 330, r: 60, class: 'badge' }), T(1480, 352, '?', 'mono-t', 'middle')]), 5, 'zoom'));
  };

  /* ---------------- moteur ---------------- */
  Scene.init = function () {
    [].forEach.call(document.querySelectorAll('[data-build]'), function (e) { var b = Scene[e.getAttribute('data-build')]; if (b) b(e); });
    [].forEach.call(document.querySelectorAll('.slide[data-scene]'), function (sl) {
      var intro = sl.hasAttribute('data-intro') ? 1 : 0, max = +sl.getAttribute('data-scene'), hook = SceneHooks[sl.getAttribute('data-hook')];
      var els = [].slice.call(sl.querySelectorAll('[data-at], [data-hot], [data-dim]'));
      sl.classList.add('sc');
      var dots = document.createElement('div'); dots.className = 'sc-dots';
      for (var i = 0; i <= max; i++) { var d = document.createElement('i'); dots.appendChild(d); }
      sl.appendChild(dots);
      var o = { cur: 0, max: max, set: function (n) {
        o.cur = Math.max(0, Math.min(max, n));
        els.forEach(function (e) {
          var cc = (intro && !e.classList.contains('goal')) ? o.cur - intro : o.cur;
          if (e.hasAttribute('data-at')) { var a = +e.getAttribute('data-at'), u = e.hasAttribute('data-until') ? +e.getAttribute('data-until') : 1e9; e.classList.toggle('on', cc >= a && cc <= u); e.classList.toggle('now', cc === a); }
          if (e.hasAttribute('data-hot')) e.classList.toggle('hot', cc >= +e.getAttribute('data-hot'));
          if (e.hasAttribute('data-dim')) { var du = e.hasAttribute('data-dimuntil') ? +e.getAttribute('data-dimuntil') : 1e9; e.classList.toggle('dim', cc >= +e.getAttribute('data-dim') && cc <= du); }
        });
        [].forEach.call(dots.children, function (d, k) { d.className = k < o.cur ? 'done' : (k === o.cur ? 'cur' : ''); });
        if (hook && hook.step) hook.step(o.cur - intro, sl);
      } };
      sl._scene = o; o.set(0);
    });
  };
})();
