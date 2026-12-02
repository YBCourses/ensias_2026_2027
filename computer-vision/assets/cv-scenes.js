/* Scènes animées du cours de vision par ordinateur, et moteur qui les pilote.
   Principe : une diapositive = une scène ; chaque clic (→) avance d'une étape, (←) recule.
   Tout élément portant data-at="k" apparaît à l'étape k (et reste) ; data-until="m" le fait disparaître après l'étape m.
   data-hot="k" : mis en évidence dès l'étape k.  data-dim="k" / data-dimuntil="m" : estompé entre k et m.
   data-fx : grow | zoom | left | right | draw (type d'entrée).  data-hook="nom" : fonction appelée à chaque étape.
   À charger avant scene-start (qui appelle Scene.init). */
(function () {
  var U = Sim._u, h = U.h, sv = U.sv, I = Sim.img;
  var Scene = window.Scene = window.Scene || {};
  window.SceneHooks = window.SceneHooks || {};

  function T(x, y, t, cls, anchor) { var e = sv('text', { x: x, y: y, class: cls || 't2' }); if (anchor) e.setAttribute('text-anchor', anchor); e.textContent = t; return e; }
  function Rc(x, y, w, hh, cls, rx) { return sv('rect', { x: x, y: y, width: w, height: hh, rx: rx == null ? 12 : rx, class: cls }); }
  function Ln(x1, y1, x2, y2, cls) { return sv('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: cls || 'ln1', pathLength: 1 }); }
  function G(attrs, kids) { var g = sv('g', attrs || {}); (kids || []).forEach(function (k) { if (k) g.appendChild(k); }); return g; }
  function at(e, n, fx, until, delay) { e.setAttribute('data-at', n); if (fx) e.setAttribute('data-fx', fx); if (until != null) e.setAttribute('data-until', until); if (delay) e.style.transitionDelay = delay + 'ms'; return e; }
  function svg(host, vb) { var s = sv('svg', { viewBox: vb, class: 'bdsvg' }); host.appendChild(s); return s; }
  function gray(v) { return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  function ink(v) { return v < 130 ? '#fff' : '#12242B'; }

  /* ---------- la chaîne : du monde réel à la décision ---------- */
  Scene.pipeline = function (host) {
    var s = svg(host, '0 0 1600 430'), xs = [10, 330, 650, 970, 1290];
    var N = [['Scène', 'la lumière du réel', 'i-flash'], ['Caméra', 'mesure la lumière', 'i-flash'], ['Image', 'grille de nombres', 'i-sram'], ['Algorithme', 'le programme', 'i-core'], ['Décision', 'objet, contour, alerte', 'i-per']];
    N.forEach(function (n, i) {
      var dark = i === 3, kids = [Rc(xs[i], 100, 300, 190, n[2], 20), T(xs[i] + 150, 175, n[0], dark ? 'tw1' : 't1', 'middle'), T(xs[i] + 150, 215, n[1], dark ? 'tw2' : 't2', 'middle')];
      if (i === 2) {
        for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) {
          var m = Rc(xs[i] + 60 + c * 30, 238 + r * 14, 28, 12, 'px-mini', 2), gv = 60 + ((r * 6 + c) * 37) % 170;
          m.setAttribute('fill', gray(gv)); kids.push(m);
        }
      }
      s.appendChild(at(G({}, kids), i, 'zoom'));
      if (i > 0) {
        var x1 = xs[i - 1] + 300, x2 = xs[i], p = 'M' + x1 + ',195 L' + x2 + ',195';
        s.appendChild(at(G({}, [Ln(x1, 195, x2, 195, 'ln-pin'), sv('circle', { r: 11, class: 'pulse' }, sv('animateMotion', { dur: '1.3s', repeatCount: 'indefinite', path: p }))]), i));
      }
    });
    s.appendChild(at(G({}, [sv('path', { d: 'M650,320 V340 H1590 V320', class: 'brk', fill: 'none', pathLength: 1 }), T(1120, 385, 'Ce cours : tout ce qui se passe après la caméra', 't1 acc', 'middle')]), 5, 'draw'));
  };

  /* ---------- de la photo aux pixels, puis aux nombres ---------- */
  Scene.pixzoom = function (host) {
    var SW = 96, SH = 60, src = I.scene(SW, SH), g = src.getContext('2d'), d = g.getImageData(0, 0, SW, SH).data;
    var X0 = 18, Y0 = 22, CW = 12, CH = 8, sc = 5;
    var wrap = h('div', { class: 'pz' });
    var main = h('div', { class: 'pz-main' }); src.className = 'pz-img'; src.style.width = SW * sc + 'px'; src.style.height = SH * sc + 'px';
    main.appendChild(src);
    var box = h('div', { class: 'pz-box' }); box.style.left = X0 * sc + 'px'; box.style.top = Y0 * sc + 'px'; box.style.width = CW * sc + 'px'; box.style.height = CH * sc + 'px';
    at(box, 1); main.appendChild(box);
    main.appendChild(h('div', { class: 'pz-cap' }, 'l’image'));
    wrap.appendChild(main);
    wrap.appendChild(at(h('div', { class: 'pz-arrow' }, '→'), 2));
    var zoom = h('div', { class: 'pz-zoom' });
    for (var y = 0; y < CH; y++) for (var x = 0; x < CW; x++) {
      var p = ((Y0 + y) * SW + (X0 + x)) * 4, v = I.lum(d[p], d[p + 1], d[p + 2]);
      var c = h('div', { class: 'pz-c' }); c.style.background = 'rgb(' + d[p] + ',' + d[p + 1] + ',' + d[p + 2] + ')';
      var n = h('span', null, v); n.setAttribute('data-at', 3); c.appendChild(n); c.setAttribute('data-gray', v);
      zoom.appendChild(c);
    }
    var zwrap = at(h('div', { class: 'pz-zw' }, zoom, h('div', { class: 'pz-cap' }, '12 × 8 pixels, agrandis')), 2);
    wrap.appendChild(zwrap);
    host.appendChild(wrap);
    /* mémorise la couleur d'origine pour pouvoir revenir en arrière ; au dernier pas, les pixels passent en gris avec leur valeur */
    [].forEach.call(zoom.children, function (c) { c._col = c.style.background; });
    SceneHooks.pixzoom = { step: function (n) {
      [].forEach.call(zoom.children, function (c) {
        var v = +c.getAttribute('data-gray');
        c.style.background = n >= 3 ? gray(v) : c._col;
        c.firstChild.style.color = n >= 3 ? ink(v) : '';
      });
    } };
  };

  /* ---------- un pixel est un nombre : 0 à 255 ---------- */
  Scene.graybar = function (host) {
    var wrap = h('div', { class: 'gb' });
    var px = h('div', { class: 'gb-px', style: 'background:' + gray(173) }, h('b', null, '173'));
    wrap.appendChild(h('div', { class: 'gb-left' }, px, h('div', { class: 'gb-lab' }, 'un pixel gris')));
    var right = h('div', { class: 'gb-right' });
    var bar = h('div', { class: 'gb-bar' });
    for (var i = 0; i < 16; i++) { var v = Math.round(i * 255 / 15); var c = h('div', { class: 'gb-sw', style: 'background:' + gray(v) }, h('span', { style: 'color:' + ink(v) }, v)); bar.appendChild(c); }
    right.appendChild(at(h('div', { class: 'gb-block' }, bar, h('div', { class: 'gb-ends' }, h('span', null, '0 : noir'), h('span', null, '255 : blanc'))), 1));
    var bits = h('div', { class: 'gb-bits' });
    '10101101'.split('').forEach(function (b) { bits.appendChild(h('div', { class: 'bit b' + b }, b)); });
    right.appendChild(at(h('div', { class: 'gb-block' }, h('div', { class: 'gb-lab' }, '173 en binaire : 8 bits (un octet)'), bits, at(h('div', { class: 'gb-lab acc' }, '2⁸ = 256 niveaux possibles : de 0 à 255'), 3)), 2));
    wrap.appendChild(right);
    host.appendChild(wrap);
  };

  /* ---------- coordonnées : (ligne, colonne), origine en haut à gauche ---------- */
  Scene.coords = function (host) {
    var s = svg(host, '0 0 1600 560'), COLS = 8, ROWS = 5, cw = 120, ch = 84, x0 = 200, y0 = 90;
    var rows = [[38, 52, 70, 95, 120, 150, 180, 205], [42, 58, 80, 110, 140, 172, 198, 220], [48, 66, 92, 126, 160, 192, 214, 232], [55, 76, 104, 142, 178, 208, 226, 240], [62, 86, 118, 158, 196, 222, 238, 248]];
    rows[2][5] = 192;
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
      var v = rows[r][c];
      s.appendChild(sv('rect', { x: x0 + c * cw, y: y0 + r * ch, width: cw, height: ch, fill: gray(v), stroke: 'var(--line)', 'stroke-width': 3 }));
      s.appendChild(T(x0 + c * cw + cw / 2, y0 + r * ch + ch / 2 + 9, v, 'px-num', 'middle')).style.fill = ink(v);
    }
    for (var c2 = 0; c2 < COLS; c2++) s.appendChild(T(x0 + c2 * cw + cw / 2, y0 - 16, c2, 'mono-s', 'middle'));
    for (var r2 = 0; r2 < ROWS; r2++) s.appendChild(T(x0 - 18, y0 + r2 * ch + ch / 2 + 8, r2, 'mono-s', 'end'));
    s.appendChild(at(G({}, [Ln(x0, 40, x0 + COLS * cw, 40, 'ln-arrow'), T(x0 + COLS * cw / 2, 28, 'colonnes →', 't1', 'middle'), Ln(70, y0, 70, y0 + ROWS * ch, 'ln-arrow'), T(60, y0 + ROWS * ch + 40, 'lignes ↓', 't1', 'start'), sv('circle', { cx: x0, cy: y0, r: 12, class: 'pin-dot' })]), 0, 'draw'));
    s.appendChild(at(G({}, [Rc(x0 + 5 * cw, y0 + 2 * ch, cw, ch, 'cell-hl', 4), Ln(x0 + 6 * cw, y0 + 2.5 * ch, 1190, y0 + 2.5 * ch, 'ln-pin'), T(1200, y0 + 2.5 * ch - 6, 'I(2, 5) = 192', 'mono-t'), T(1200, y0 + 2.5 * ch + 32, 'ligne 2, colonne 5', 't2')]), 1, 'zoom'));
    s.appendChild(at(G({}, [Rc(1190, 372, 400, 172, 'badge', 18), T(1390, 418, 'On écrit (ligne, colonne)', 't1', 'middle'), T(1390, 456, 'et non (x, y)', 't1', 'middle'), T(1390, 497, 'ligne = y,  colonne = x', 't2', 'middle'), T(1390, 528, 'I(ligne, colonne)', 'mono-s', 'middle')]), 2, 'zoom'));
  };

  /* ---------- une image est un tableau NumPy : (H, L) en gris, (H, L, 3) en couleur ---------- */
  Scene.array3d = function (host) {
    var s = svg(host, '0 0 1600 560'), cols = 6, rows = 4, cw = 88, chh = 64;
    var gv = [[34, 40, 52, 120, 190, 204], [30, 44, 60, 130, 196, 210], [36, 48, 72, 150, 200, 214], [42, 56, 88, 168, 206, 220]];
    function layer(x, y, fill, nums, stroke) {
      var g = G({}, [Rc(x, y, cols * cw, rows * chh, fill, 4)]);
      for (var i = 1; i < cols; i++) g.appendChild(sv('line', { x1: x + i * cw, y1: y, x2: x + i * cw, y2: y + rows * chh, class: 'lay-ln' }));
      for (var j = 1; j < rows; j++) g.appendChild(sv('line', { x1: x, y1: y + j * chh, x2: x + cols * cw, y2: y + j * chh, class: 'lay-ln' }));
      if (nums) for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) g.appendChild(T(x + c * cw + cw / 2, y + r * chh + chh / 2 + 8, nums[r][c], 'mono-t2', 'middle'));
      return g;
    }
    var xg = 160, yg = 150;
    s.appendChild(at(G({}, [layer(xg, yg, 'lay-gray', gv), T(xg, yg - 30, 'Image en niveaux de gris', 't1'), T(xg + cols * cw / 2, yg + rows * chh + 52, 'shape = (4, 6)', 'mono-t', 'middle'), T(xg + cols * cw / 2, yg + rows * chh + 90, 'hauteur × largeur', 't2', 'middle')]), 0, null, 0));
    var bx = 130, by = 230, off = 46;
    var L = [[2, 'lay-r', 'canal 2 : rouge'], [1, 'lay-g', 'canal 1 : vert'], [0, 'lay-b', 'canal 0 : bleu']];
    var nb = [[30, 34, 40, 52, 70, 80], [28, 34, 42, 56, 74, 86], [30, 36, 44, 60, 80, 90], [32, 40, 50, 66, 88, 96]];
    var colG = G({}, [T(bx, 60, 'Image en couleur : trois matrices empilées', 't1')]);
    L.forEach(function (l) {
      var k = l[0], ly = by - k * 40; colG.appendChild(layer(bx + k * off, ly, l[1], k === 0 ? nb : null));
      colG.appendChild(sv('line', { x1: bx + k * off + cols * cw, y1: ly + 26, x2: 790, y2: ly + 26, class: 'lay-lead' })); colG.appendChild(T(800, ly + 36, l[2], 't2'));
    });
    colG.appendChild(T(bx + 3 * cw, by + rows * chh + 54, 'shape = (4, 6, 3)', 'mono-t', 'middle'));
    s.appendChild(at(colG, 1, null, 2));
    s.appendChild(at(G({}, [T(bx, 60, 'Image en couleur : trois matrices empilées', 't1'), T(bx + 3 * cw, by + rows * chh + 54, 'shape = (4, 6, 3)', 'mono-t', 'middle')]), 2));
    var hx = 5, hy = 2;
    var hl = G({}, []);
    [0, 1, 2].forEach(function (k) { hl.appendChild(Rc(bx + k * off + hx * cw, by - k * 40 + hy * chh, cw, chh, 'cell-hl', 3)); });
    hl.appendChild(Rc(1010, 330, 560, 190, 'badge', 18));
    hl.appendChild(T(1290, 380, 'img[2, 5]', 'mono-t', 'middle'));
    hl.appendChild(T(1290, 428, '= [ 40 , 120 , 220 ]', 'mono-t', 'middle'));
    hl.appendChild(T(1290, 474, 'bleu , vert , rouge : un orange', 't2', 'middle'));
    hl.appendChild(sv('rect', { x: 1500, y: 350, width: 56, height: 56, rx: 10, fill: 'rgb(220,120,40)', stroke: 'var(--head)', 'stroke-width': 3 }));
    s.appendChild(at(hl, 2, 'zoom'));
  };

  /* ---------- le débordement : 250 + 10 = 4 sur 8 bits ---------- */
  Scene.overflow = function (host) {
    var wrap = h('div', { class: 'ovf' });
    function row(label, bits, dec, cls, step) {
      var r = h('div', { class: 'ovf-r ' + (cls || '') }, h('div', { class: 'ovf-l' }, label));
      bits.split('').forEach(function (b, i) { r.appendChild(h('div', { class: 'bit b' + b + (i === 0 ? ' carry' : '') }, b)); });
      r.appendChild(h('div', { class: 'ovf-d' }, dec)); r.setAttribute('data-at', step); return r;
    }
    wrap.appendChild(h('div', { class: 'ovf-head' }, h('span', null, ''), h('span', { class: 'ovf-c' }, 'bit 8'), h('span', { class: 'ovf-w' }, 'les 8 bits d’un octet'), h('span', null, '')));
    wrap.appendChild(row('un pixel', '011111010', '250', '', 0));
    wrap.appendChild(row('on ajoute', '000001010', '+ 10', '', 1));
    wrap.appendChild(row('résultat', '100000100', '= 260', 'res', 2));
    wrap.appendChild(row('stocké', '000000100', '= 4', 'out', 3));
    var note = at(h('div', { class: 'ovf-note' }, 'Un octet ne contient que 8 bits : le bit en trop est perdu.'), 2, null, 2);
    var note2 = at(h('div', { class: 'ovf-note bad' }, 'Le pixel presque blanc devient presque noir !'), 3);
    wrap.appendChild(h('div', { class: 'ovf-notes' }, note, note2));
    host.appendChild(wrap);
  };

  /* ---------- la moyenne de neuf voisins ---------- */
  Scene.avg3 = function (host) {
    var V = [52, 55, 61, 49, 200, 58, 50, 53, 57], wrap = h('div', { class: 'av' }), grid = h('div', { class: 'av-grid' });
    V.forEach(function (v, i) {
      var c = h('div', { class: 'av-c' + (i === 4 ? ' mid' : '') });
      if (i === 4) {
        var a = at(h('span', { class: 'av-v' }, 200), 0, null, 1), b = at(h('span', { class: 'av-v new' }, 71), 2);
        c.appendChild(a); c.appendChild(b); c.style.background = gray(200);
        c._a = a; c._b = b;
      } else { c.style.background = gray(Math.round(v * 1.6)); c.appendChild(h('span', { class: 'av-v', style: 'color:#12242B' }, v)); }
      grid.appendChild(c);
    });
    wrap.appendChild(h('div', { class: 'av-gw' }, grid, at(h('div', { class: 'av-tag' }, '← un pixel trop clair : du bruit'), 0, null, 1)));
    var side = h('div', { class: 'av-side' });
    side.appendChild(at(h('div', { class: 'av-f' }, h('div', { class: 'av-t' }, 'on additionne les 9 valeurs, puis on divise par 9'), h('div', { class: 'av-eq mono' }, '(52+55+61+49+200+58+50+53+57) ÷ 9'), h('div', { class: 'av-eq mono' }, '= 635 ÷ 9 ≈ ', h('b', null, '71'))), 1));
    side.appendChild(at(h('div', { class: 'av-n' }, 'On remplace le pixel central par 71 : le bruit est atténué. On recommence pour chaque pixel de l’image : c’est un ', h('b', null, 'flou'), '.'), 3));
    wrap.appendChild(side);
    host.appendChild(wrap);
    SceneHooks.avg3 = { step: function (n, sl) {
      var mid = sl.querySelector('.av-c.mid'); if (!mid) return;
      mid.style.background = n >= 2 ? gray(71) : gray(200);
      mid.firstChild.style.color = '#12242B'; mid.lastChild.style.color = '#fff';
      mid.classList.toggle('done', n >= 2);
    } };
  };

  /* ---------- le noyau qui glisse : convolution 3 × 3 ---------- */
  Scene.conv = function (host) {
    var IN = [[40, 42, 38, 41, 200, 198, 202], [41, 39, 43, 40, 197, 201, 199], [38, 44, 40, 42, 203, 196, 200], [40, 41, 39, 43, 199, 202, 198], [42, 38, 41, 40, 200, 197, 201], [39, 43, 40, 42, 198, 203, 199], [41, 40, 42, 39, 201, 199, 200]];
    var cell = 58, gap = 4, step_ = cell + gap, N = 7, M = 5;
    var out = [];
    for (var r = 0; r < M; r++) { out.push([]); for (var c = 0; c < M; c++) { var sum = 0; for (var j = 0; j < 3; j++) for (var i = 0; i < 3; i++) sum += IN[r + j][c + i]; out[r].push(Math.round(sum / 9)); } }
    var wrap = h('div', { class: 'cvw' });
    var inb = h('div', { class: 'cv-box' }, h('div', { class: 'cv-t' }, 'image (7 × 7)'));
    var ig = h('div', { class: 'cv-grid in' }); ig.style.gridTemplateColumns = 'repeat(' + N + ',' + cell + 'px)'; ig.style.gridAutoRows = cell + 'px';
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { var v = IN[y][x]; ig.appendChild(h('div', { class: 'cv-c', style: 'background:' + gray(v) + ';color:' + ink(v) }, v)); }
    var win = h('div', { class: 'cv-win' }); win.style.width = (3 * cell + 2 * gap + 8) + 'px'; win.style.height = (3 * cell + 2 * gap + 8) + 'px';
    var igw = h('div', { class: 'cv-gw' }, ig, win); inb.appendChild(igw);
    var kb = h('div', { class: 'cv-box k' }, h('div', { class: 'cv-t' }, 'noyau 3 × 3'));
    var kg = h('div', { class: 'cv-grid k' }); kg.style.gridTemplateColumns = 'repeat(3,78px)'; kg.style.gridAutoRows = '58px';
    for (var q = 0; q < 9; q++) kg.appendChild(h('div', { class: 'cv-k' }, '1/9'));
    kb.appendChild(kg);
    var ob = h('div', { class: 'cv-box' }, h('div', { class: 'cv-t' }, 'résultat (5 × 5)'));
    var og = h('div', { class: 'cv-grid out' }); og.style.gridTemplateColumns = 'repeat(' + M + ',' + cell + 'px)'; og.style.gridAutoRows = cell + 'px';
    var ocs = [];
    for (var y2 = 0; y2 < M; y2++) for (var x2 = 0; x2 < M; x2++) { var o = out[y2][x2], oc = h('div', { class: 'cv-c oc', style: 'background:' + gray(o) + ';color:' + ink(o) }, o); oc._r = y2; oc._c = x2; ocs.push(oc); og.appendChild(oc); }
    ob.appendChild(og);
    wrap.appendChild(inb); wrap.appendChild(kb); wrap.appendChild(ob);
    var calc = h('div', { class: 'cv-calc mono' });
    host.appendChild(wrap); host.appendChild(calc);
    var POS = [null, [0, 0], [0, 1], [0, 2], null], FILL = { 1: 1, 2: 2, 3: 3, 4: 25 };
    SceneHooks.conv = { step: function (n) {
      var p = POS[Math.min(n, 4)];
      win.style.opacity = p ? 1 : 0;
      if (p) { win.style.left = (p[1] * step_ - 4) + 'px'; win.style.top = (p[0] * step_ - 4) + 'px'; }
      ocs.forEach(function (oc) { var idx = oc._r * M + oc._c, on = n >= 4 ? true : (n >= 1 && oc._r === 0 && oc._c < FILL[n]); oc.classList.toggle('on', on); });
      if (p) {
        var vals = []; for (var j = 0; j < 3; j++) for (var i = 0; i < 3; i++) vals.push(IN[p[0] + j][p[1] + i]);
        var s_ = vals.reduce(function (a, b) { return a + b; }, 0);
        var ex = s_ / 9, eq = Math.abs(ex - Math.round(ex)) < 1e-9 ? '=' : '≈';
        calc.innerHTML = '<div>' + vals.map(function (v) { return v + ' × 1/9'; }).join(' + ') + '</div>' +
          '<div>= (' + vals.join(' + ') + ') × 1/9 = ' + s_ + ' × 1/9 ' + eq + ' <b>' + out[p[0]][p[1]] + '</b></div>';
      } else if (n >= 4) calc.innerHTML = 'Le bord net <b>40 → 200</b> est devenu une transition douce : <b>' + out[0].slice(1).join(' → ') + '</b>';
      else calc.innerHTML = '';
    } };
  };

  /* ---------- le bruit : image idéale, image mesurée, et un petit carré de valeurs ---------- */
  Scene.noise = function (host) {
    var W = 120, H = 75, src = I.scene(W, H), clean = I.pixels(src), nz = I.noisy(clean, 55, 5);
    var a = h('canvas', { class: 'pz-img nzc' }), b = h('canvas', { class: 'pz-img nzc' });
    I.paint(a, clean); I.paint(b, nz);
    var PX = 4, PY = 3, PW = 6, PH = 3, k = 400 / W;
    function box() { var d = h('div', { class: 'nz-box' }); d.style.left = PX * k + 'px'; d.style.top = PY * k + 'px'; d.style.width = PW * k + 'px'; d.style.height = PH * k + 'px'; return at(d, 2); }
    var f1 = h('figure', { class: 'nz-f' }, a, box(), h('figcaption', null, 'image idéale'));
    var f2 = at(h('figure', { class: 'nz-f' }, b, box(), h('figcaption', null, 'image mesurée par la caméra')), 1);
    function table(img, title) {
      var tb = h('div', { class: 'nz-tb' });
      for (var y = 0; y < PH; y++) for (var x = 0; x < PW; x++) {
        var p = ((PY + y) * W + PX + x) * 4, v = I.lum(img.data[p], img.data[p + 1], img.data[p + 2]);
        tb.appendChild(h('div', { style: 'background:' + gray(v) + ';color:' + ink(v) }, v));
      }
      return h('div', null, h('div', { class: 'nz-tt' }, title), tb);
    }
    var pt = at(h('div', { class: 'nz-pt' }, table(clean, 'carré encadré, sans bruit'), table(nz, 'le même carré, avec bruit')), 2);
    host.appendChild(h('div', { class: 'nz' }, f1, f2, pt));
  };

  /* ---------- le voisinage 3 × 3 d'un pixel (i, j) ---------- */
  Scene.neigh = function (host) {
    function o(a, d) { return d === 0 ? a : a + (d < 0 ? '−' : '+') + Math.abs(d); }
    var g = h('div', { class: 'ng' }), D = [-1, 0, 1];
    g.appendChild(h('div'));
    D.forEach(function (v) { g.appendChild(at(h('div', { class: 'ng-h' }, 'v = ' + (v > 0 ? '+' : '') + v), 2)); });
    D.forEach(function (u) {
      g.appendChild(at(h('div', { class: 'ng-h' }, 'u = ' + (u > 0 ? '+' : '') + u), 2));
      D.forEach(function (v) {
        var mid = u === 0 && v === 0, c = h('div', { class: 'ng-c' + (mid ? ' mid' : '') }, 'I(' + o('i', u) + ', ' + o('j', v) + ')');
        g.appendChild(mid ? c : at(c, 1));
      });
    });
    host.appendChild(g);
  };

  /* ---------- deux exemples de noyaux 3 × 3 ---------- */
  Scene.kern = function (host) {
    function box(title, vals, step) {
      var g = h('div', { class: 'kn-g' });
      vals.forEach(function (v, i) { g.appendChild(h('div', { class: 'kn-c' + (i === 4 ? ' mid' : '') }, v)); });
      return at(h('div', { class: 'kn-b' }, h('div', { class: 'kn-t' }, title), g), step);
    }
    host.appendChild(h('div', { class: 'kn' },
      box('poids égaux : la moyenne', ['1/9', '1/9', '1/9', '1/9', '1/9', '1/9', '1/9', '1/9', '1/9'], 0),
      box('d’autres poids : le centre compte plus', ['1/16', '2/16', '1/16', '2/16', '4/16', '2/16', '1/16', '2/16', '1/16'], 1)));
  };

  /* ---------- une convolution pas à pas : voisinage × noyau = produits, puis somme et facteur commun ---------- */
  Scene.cstep = function (host) {
    var P = [52, 55, 61, 49, 200, 58, 50, 53, 57], K = [1, 2, 1, 2, 4, 2, 1, 2, 1], F = 16;
    var prod = P.map(function (v, i) { return v * K[i]; }), sum = prod.reduce(function (a, b) { return a + b; }, 0), res = sum / F;
    var cells = { p: [], k: [], r: [] };
    function grid(cls, vals, paint) {
      var g = h('div', { class: 'cs-g ' + cls });
      vals.forEach(function (v, i) {
        var c = h('div', { class: 'cs-c' + (i === 4 ? ' mid' : '') }, v);
        if (paint) { var gv = Math.min(255, Math.round(paint(v))); c.style.background = gray(gv); c.style.color = ink(gv); }
        cells[cls].push(c); g.appendChild(c);
      });
      return g;
    }
    function box(title, g, step) { return at(h('div', { class: 'cs-b' }, h('div', { class: 'cs-t' }, title), g), step); }
    function op(t, step) { return at(h('div', { class: 'cs-op' }, t), step); }
    var live = at(h('div', { class: 'cs-live mono' }), 2, null, 10);
    host.appendChild(h('div', { class: 'cs' },
      box('voisinage de (i, j)', grid('p', P, function (v) { return v; }), 0),
      op('×', 1), box('noyau (× 1/' + F + ')', grid('k', K), 1),
      op('=', 2), box('produits', grid('r', prod, function (v) { return Math.min(255, v / 3.5); }), 2)));
    host.appendChild(live);
    host.appendChild(at(h('div', { class: 'cs-sum mono' }, 'somme des 9 produits : ' + prod.join(' + ') + ' = ', h('b', null, sum)), 11));
    host.appendChild(at(h('div', { class: 'cs-sum mono' }, 'I′(i, j) = ' + sum + ' × 1/' + F + ' ' + (sum % F ? '≈' : '=') + ' ', h('b', null, Math.round(res))), 12));
    /* étapes 2 à 10 : une case après l'autre, le pixel, son poids et leur produit s'allument ensemble, avec la somme partielle */
    SceneHooks.cstep = { step: function (n) {
      var k = n - 2, run = n >= 2 && n <= 10;
      cells.r.forEach(function (c, i) { c.style.opacity = (n >= 11 || (run && i <= k)) ? 1 : .15; });
      ['p', 'k', 'r'].forEach(function (key) { cells[key].forEach(function (c, i) { c.classList.toggle('act', run && i === k); }); });
      if (run) {
        var part = prod.slice(0, k + 1);
        live.innerHTML = 'case ' + (k + 1) + ' sur 9 : <b>' + P[k] + ' × ' + K[k] + ' = ' + prod[k] + '</b><br>somme partielle : ' + part.join(' + ') + (k ? ' = <b>' + part.reduce(function (a, b) { return a + b; }, 0) + '</b>' : '');
      }
    } };
  };

  /* ---------- le noyau : la grille K(u, v), puis deux exemples de nombres ---------- */
  Scene.kdef = function (host) {
    var D = [-1, 0, 1], M = ['1/9', '1/9', '1/9', '1/9', '1/9', '1/9', '1/9', '1/9', '1/9'], P = ['1/16', '2/16', '1/16', '2/16', '4/16', '2/16', '1/16', '2/16', '1/16'];
    function sg(d) { return d < 0 ? '−' + Math.abs(d) : (d > 0 ? '+' + d : '0'); }
    var g = h('div', { class: 'ng' });
    g.appendChild(h('div'));
    D.forEach(function (v) { g.appendChild(h('div', { class: 'ng-h' }, 'v = ' + sg(v))); });
    D.forEach(function (u, ui) {
      g.appendChild(h('div', { class: 'ng-h' }, 'u = ' + sg(u)));
      D.forEach(function (v, vi) {
        var k = ui * 3 + vi, mid = k === 4;
        g.appendChild(h('div', { class: 'ng-c kd' + (mid ? ' mid' : '') },
          at(h('span', null, 'K(' + sg(u) + ', ' + sg(v) + ')'), 0, null, 1), at(h('span', null, M[k]), 2, null, 2), at(h('span', null, P[k]), 3)));
      });
    });
    host.appendChild(g);
  };

  /* ---------- code construit morceau par morceau, avec explications ---------- */
  Scene.codeexp = function (host) {
    [].forEach.call(host.querySelectorAll('.cl'), function (e) { e.innerHTML = Sim.pc(e.textContent); });
  };

  /* ---------- programme qui grandit, ligne par ligne ---------- */
  Scene.progl = function (host) {
    var spec = JSON.parse(host.getAttribute('data-cfg')), cols = h('div', { class: 'pg-cols' });
    spec.cols.forEach(function (c) {
      var box = h('div', { class: 'code free prog pg' });
      c.lines.forEach(function (l) {
        var d = h('div', { class: 'pl ' + (l[0] === 'n' ? 'n' : (l[0] === 'm' ? 'm' : '')) }); d.innerHTML = Sim.pc(l[2]) || '&nbsp;';
        d.setAttribute('data-at', l[1]); d.setAttribute('data-ln', l[0]); if (l[3] != null) d.setAttribute('data-until', l[3]); box.appendChild(d);
      });
      cols.appendChild(box);
    });
    if (spec.cols.length === 1) cols.classList.add('pg1');
    host.appendChild(cols);
  };

  /* ---------- moteur ---------- */
  Scene.init = function () {
    [].forEach.call(document.querySelectorAll('[data-build]'), function (e) { var b = Scene[e.getAttribute('data-build')]; if (b) b(e); });
    [].forEach.call(document.querySelectorAll('.slide[data-scene]'), function (sl) {
      var max = +sl.getAttribute('data-scene'), hook = SceneHooks[sl.getAttribute('data-hook')];
      var els = [].slice.call(sl.querySelectorAll('[data-at], [data-hot], [data-dim]'));
      sl.classList.add('sc');
      var dots = document.createElement('div'); dots.className = 'sc-dots';
      for (var i = 0; i <= max; i++) { var d = document.createElement('i'); dots.appendChild(d); }
      sl.appendChild(dots);
      var o = { cur: 0, max: max, set: function (n) {
        o.cur = Math.max(0, Math.min(max, n));
        els.forEach(function (e) {
          if (e.hasAttribute('data-at')) { var a = +e.getAttribute('data-at'), u = e.hasAttribute('data-until') ? +e.getAttribute('data-until') : 1e9; e.classList.toggle('on', o.cur >= a && o.cur <= u); e.classList.toggle('now', o.cur === a); }
          if (e.hasAttribute('data-hot')) e.classList.toggle('hot', o.cur >= +e.getAttribute('data-hot'));
          if (e.hasAttribute('data-dim')) { var du = e.hasAttribute('data-dimuntil') ? +e.getAttribute('data-dimuntil') : 1e9; e.classList.toggle('dim', o.cur >= +e.getAttribute('data-dim') && o.cur <= du); }
        });
        [].forEach.call(dots.children, function (d, k) { d.className = k < o.cur ? 'done' : (k === o.cur ? 'cur' : ''); });
        if (hook && hook.step) hook.step(o.cur, sl);
      } };
      sl._scene = o; o.set(0);
    });
  };
})();
