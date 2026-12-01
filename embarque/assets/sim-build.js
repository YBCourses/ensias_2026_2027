/* Composants de construction progressive : le même schéma se complète d'une diapositive à l'autre.
   Chaque fonction reçoit un niveau : le niveau n ajoute un élément au niveau n-1 (mis en évidence). */
(function () {
  var Sim = window.Sim, U = Sim._u;
  var $ = U.$, h = U.h, sv = U.sv, hex = U.hex, btn = U.btn, visible = U.visible, esc = U.esc;

  function T(x, y, t, cls, anchor) { var e = sv('text', { x: x, y: y, class: cls || 't2' }); if (anchor) e.setAttribute('text-anchor', anchor); e.textContent = t; return e; }
  function Rc(x, y, w, hh, cls, rx) { return sv('rect', { x: x, y: y, width: w, height: hh, rx: rx == null ? 14 : rx, class: cls }); }
  function L(x1, y1, x2, y2, cls) { return sv('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: cls || 'ln1' }); }
  function Gp(cls, kids) { var g = sv('g', { class: cls || '' }); (kids || []).forEach(function (k) { if (k) g.appendChild(k); }); return g; }
  function svgRoot(root, vb, cls) { root.innerHTML = ''; var s = sv('svg', { viewBox: vb, class: cls || 'bdsvg', role: 'img' }); root.appendChild(s); return s; }

  /* ---------------- La carte et l'intérieur de la puce ---------------- */
  function drawBoard() {
    var g = Gp('brd');
    g.appendChild(Rc(150, 120, 1300, 460, 'b-pcb', 36));
    g.appendChild(Rc(60, 300, 110, 120, 'b-usb', 12));
    for (var i = 0; i < 20; i++) { g.appendChild(Rc(240 + i * 58, 145, 28, 28, 'b-pin', 4)); g.appendChild(Rc(240 + i * 58, 527, 28, 28, 'b-pin', 4)); }
    g.appendChild(Rc(640, 250, 320, 200, 'b-chip', 16));
    g.appendChild(T(800, 342, 'STM32F103', 'tw1', 'middle')); g.appendChild(T(800, 382, 'C8T6', 'tw1', 'middle'));
    g.appendChild(Rc(1040, 300, 80, 40, 'b-xtal', 8));
    g.appendChild(sv('circle', { cx: 1250, cy: 350, r: 28, class: 'b-led' }));
    return g;
  }
  Sim.board = function (sel, level) {
    var root = $(sel); root.classList.add('sim', 'flat'); var s = svgRoot(root, '0 0 1600 640');
    if (level <= 1) {
      s.appendChild(drawBoard());
      s.appendChild(T(800, 222, 'La puce : le microcontrôleur', 't1', 'middle')); s.appendChild(L(800, 232, 800, 248, 'ln1'));
      s.appendChild(T(800, 100, 'Les broches : le contact avec l’extérieur', 't1', 'middle')); s.appendChild(L(800, 110, 800, 142, 'ln1'));
      s.appendChild(T(1250, 436, 'LED de la carte', 't1', 'middle'));
      s.appendChild(T(115, 456, 'USB', 't1', 'middle'));
      s.appendChild(T(1080, 288, 'quartz 8 MHz', 't2', 'middle'));
      return;
    }
    // vignette de la carte
    var th = sv('g', { transform: 'translate(10,40) scale(.2)' }); th.appendChild(drawBoard());
    th.appendChild(Rc(630, 240, 340, 220, 'thumb-hi', 20)); s.appendChild(th);
    s.appendChild(T(20, 190, 'La carte', 't2')); s.appendChild(T(20, 222, 'Vous êtes ici :', 't2')); s.appendChild(T(20, 254, 'dans la puce', 't1'));
    function lv(n, g) { g.setAttribute('class', (g.getAttribute('class') || '') + (level === n ? ' new' : '')); if (level >= n) s.appendChild(g); }
    s.appendChild(Rc(330, 10, 880, 620, 'i-frame', 26));
    s.appendChild(T(360, 56, 'La puce STM32F103C8T6 : un ordinateur complet', 't1'));
    // 3 : cœur
    lv(3, Gp('el', [Rc(360, 90, 270, 120, 'i-core', 16), T(495, 138, 'Cœur Cortex-M3', 'tw1', 'middle'), T(495, 172, 'exécute le programme', 'tw2', 'middle'), T(495, 198, '72 MHz', 'tw2', 'middle')]));
    // 4 : mémoires
    lv(4, Gp('el', [Rc(360, 250, 270, 110, 'i-flash', 16), T(495, 298, 'Flash · 64 Ko', 't1', 'middle'), T(495, 332, 'le programme', 't2', 'middle'),
      Rc(360, 400, 270, 110, 'i-sram', 16), T(495, 448, 'SRAM · 20 Ko', 't1', 'middle'), T(495, 482, 'les variables', 't2', 'middle')]));
    // 5 : bus
    lv(5, Gp('el', [Rc(690, 90, 22, 420, 'i-bus', 8), T(701, 550, 'bus', 't1', 'middle'), L(630, 150, 690, 150, 'ln-bus'), L(630, 305, 690, 305, 'ln-bus'), L(630, 455, 690, 455, 'ln-bus')]));
    // 6 : périphériques
    lv(6, Gp('el', [
      Rc(780, 90, 240, 100, 'i-per', 16), T(900, 128, 'GPIO', 't1', 'middle'), T(900, 160, 'ports A, B, C', 't2', 'middle'), L(712, 140, 780, 140, 'ln-bus'),
      Rc(780, 205, 240, 80, 'i-per', 16), T(900, 255, 'Timers', 't1', 'middle'), L(712, 245, 780, 245, 'ln-bus'),
      Rc(780, 315, 240, 80, 'i-per', 16), T(900, 365, 'UART', 't1', 'middle'), L(712, 355, 780, 355, 'ln-bus'),
      Rc(780, 425, 240, 80, 'i-per', 16), T(900, 475, 'ADC', 't1', 'middle'), L(712, 465, 780, 465, 'ln-bus')]));
    // 7 : broches
    var pins = Gp('el', []);
    [[112, 'PC13'], [170, 'PA0'], [245, 'PA6'], [355, ''], [465, '']].forEach(function (p) {
      pins.appendChild(L(1020, p[0], 1210, p[0], 'ln-pin')); pins.appendChild(sv('circle', { cx: 1210, cy: p[0], r: 9, class: 'pin-dot' }));
      if (p[1]) pins.appendChild(T(1040, p[0] - 10, p[1], 't2'));
    });
    pins.appendChild(T(1100, 598, 'broches', 't1', 'middle'));
    lv(7, pins);
    // 8 : monde extérieur + chemin
    var out = Gp('el', []);
    out.appendChild(L(1210, 112, 1346, 112, 'ln-pin')); out.appendChild(sv('circle', { cx: 1370, cy: 112, r: 24, class: 'b-led' })); out.appendChild(T(1410, 120, 'LED', 't1'));
    out.appendChild(L(1210, 170, 1346, 170, 'ln-pin')); out.appendChild(Rc(1346, 148, 48, 44, 'b-btn', 8)); out.appendChild(T(1410, 178, 'Bouton', 't1'));
    out.appendChild(L(1210, 245, 1346, 245, 'ln-pin')); out.appendChild(sv('circle', { cx: 1370, cy: 245, r: 24, class: 'b-led' })); out.appendChild(T(1410, 253, 'LED réglable', 't1'));
    if (level >= 8) {
      out.appendChild(sv('polyline', { points: '630,150 701,150 701,140 780,140', class: 'hot' }));
      out.appendChild(sv('polyline', { points: '1020,112 1346,112', class: 'hot' }));
    }
    lv(8, out);
  };

  /* ---------------- La rue des adresses ---------------- */
  Sim.street = function (sel, level) {
    var root = $(sel); root.classList.add('sim', 'flat');
    if (level <= 1) {
      var s = svgRoot(root, '0 0 1600 560');
      var vals = ['0x48', '0x65', '0x6C', '0x6C', '0x6F', '0x20', '0x41', '0x00'];
      s.appendChild(T(800, 60, 'La mémoire : une longue rue de cases numérotées', 't1', 'middle'));
      for (var i = 0; i < 8; i++) {
        var x = 40 + i * 190;
        s.appendChild(sv('polygon', { points: (x) + ',250 ' + (x + 80) + ',180 ' + (x + 160) + ',250', class: 'hs-roof' }));
        s.appendChild(Rc(x, 250, 160, 130, 'hs-body', 6));
        s.appendChild(T(x + 80, 330, vals[i], 'mono-t', 'middle'));
        s.appendChild(T(x + 80, 430, '0x2000 000' + i, 'mono-s', 'middle'));
      }
      s.appendChild(L(60, 470, 1540, 470, 'ln1')); s.appendChild(T(800, 520, 'adresse = le numéro de la case', 't1', 'middle'));
      s.appendChild(T(120, 160, 'contenu = 1 octet', 't1'));
      return;
    }
    var s2 = svgRoot(root, '0 0 1600 640');
    function lv(n, g) { g.setAttribute('class', (g.getAttribute('class') || '') + (level === n ? ' new' : '')); if (level >= n) s2.appendChild(g); }
    s2.appendChild(L(350, 10, 350, 625, 'ln1')); s2.appendChild(T(330, 610, '0x0000 0000', 'mono-s', 'end'));
    s2.appendChild(T(1500, 40, 'adresses', 't2', 'end')); s2.appendChild(T(1500, 70, 'croissantes ↑', 't2', 'end'));
    var Z = [
      { n: 2, y: 430, hh: 100, cls: 'z-flash', a: '0x0800 0000', t: 'Flash · 64 Ko', d: 'le programme' },
      { n: 3, y: 290, hh: 100, cls: 'z-sram', a: '0x2000 0000', t: 'SRAM · 20 Ko', d: 'les variables' },
      { n: 4, y: 130, hh: 120, cls: 'z-per', a: '0x4000 0000', t: 'Périphériques', d: 'les registres du matériel' },
      { n: 5, y: 20, hh: 70, cls: 'z-core', a: '0xE000 0000', t: 'Cœur', d: 'ses propres registres' }
    ];
    Z.forEach(function (z) {
      lv(z.n, Gp('el', [Rc(360, z.y, 420, z.hh, z.cls, 12), T(330, z.y + 28, z.a, 'mono-s', 'end'), T(810, z.y + z.hh / 2 - 4, z.t, 't1'), T(810, z.y + z.hh / 2 + 28, z.d, 't2')]));
    });
    if (level === 4) {
      s2.appendChild(Gp('', [Rc(1130, 140, 400, 100, 'badge', 16), T(1330, 180, 'Ici, écrire agit', 't1', 'middle'), T(1330, 214, 'sur le matériel', 't1', 'middle')]));
    }
    if (level >= 2 && level < 5) s2.appendChild(T(570, 590, 'blocs pas à l’échelle', 't2', 'middle'));
  };

  /* ---------------- Les blocs de registres ---------------- */
  Sim.regblock = function (sel, level) {
    var root = $(sel); root.classList.add('sim', 'flat', 'rb'); root.innerHTML = '';
    function card(name, base, on) { return h('div', { class: 'rb-card' + (on ? ' on' : '') }, h('b', null, name), h('span', { class: 'mono' }, base)); }
    if (level === 1) {
      root.appendChild(h('div', { class: 'rb-row' }, card('RCC', '0x4002 1000'), card('GPIOC', '0x4001 1000', true), card('TIM2', '0x4000 0000')));
      root.appendChild(h('div', { class: 'rb-cap' }, 'Adresse de base : l’adresse de la première case du bloc.'));
      return;
    }
    if (level >= 4) {
      root.appendChild(h('div', { class: 'rb-head' }, h('div', { class: 'rb-card on' }, h('b', null, 'GPIOC_ODR'), h('span', { class: 'mono c-base' }, '0x4001 100C')), h('div', { class: 'rb-small' }, 'Le registre qui impose le niveau des 16 broches du port C')));
      var bx = h('div', { class: 'rb-bits' }); Sim.bitRows(bx, [{ value: 0x2000, mask: 0x2000, hexLabel: '' }], { size: 'xl' });
      root.appendChild(h('div', { class: 'rb-small', style: 'margin:14px 0 6px' }, 'Ses 32 bits : un bit par broche (les 16 bits hauts ne servent pas).'));
      root.appendChild(bx);
      root.appendChild(h('div', { class: 'rb-arrow', style: 'margin-top:14px;font-size:44px' }, '↑ le bit 13 commande la broche PC13'));
      return;
    }
    var rows = [['CRL', '+0x00', 'configure les broches 0 à 7'], ['CRH', '+0x04', 'configure les broches 8 à 15'], ['IDR', '+0x08', 'lit le niveau des broches'], ['ODR', '+0x0C', 'impose le niveau des broches']];
    var tbl = h('table', { class: 'tbl rb-tbl' }, h('tr', null, h('th', null, 'Registre'), h('th', null, 'Décalage'), h('th', null, 'Adresse'), h('th', null, 'Rôle')));
    rows.forEach(function (r) {
      var off = parseInt(r[1].slice(1), 16), ad = 0x40011000 + off, me = level >= 3 && r[0] === 'ODR';
      tbl.appendChild(h('tr', { class: me ? 'me' : '' }, h('td', { class: 'mono' }, 'GPIOC_' + r[0]), h('td', { class: 'mono' + (me ? ' c-off' : '') }, r[1]), h('td', { class: 'mono' }, level >= 3 || me ? hex(ad).replace(/^0x(....)(....)$/, '0x$1 $2') : '…'), h('td', null, r[2])));
    });
    root.appendChild(h('div', { class: 'rb-head' }, h('div', { class: 'rb-card on' }, h('b', null, 'GPIOC'), h('span', { class: 'mono c-base' }, '0x4001 1000')), h('div', { class: 'rb-small' }, 'Le bloc de registres du port C')));
    root.appendChild(tbl);
    if (level >= 3) root.appendChild(h('div', { class: 'rb-formula' }, h('span', { class: 'c-base mono' }, '0x4001 1000'), ' + ', h('span', { class: 'c-off mono' }, '0x0C'), ' = ', h('b', { class: 'mono' }, '0x4001 100C'), h('span', { class: 'rb-note' }, '  adresse de GPIOC_ODR')));
    if (level >= 4) {
      var bitsEl = h('div', { class: 'rb-bits' }); bitsEl.appendChild(U.bitIdx()); bitsEl.appendChild(U.bitsRow(0x2000, { mask: 0x2000, showMask: true }));
      root.appendChild(h('div', { class: 'rb-link' }, h('div', { class: 'rb-small' }, 'Les 32 bits de GPIOC_ODR : un bit par broche'), bitsEl, h('div', { class: 'rb-arrow' }, '↓ le bit 13 commande la broche PC13')));
    }
  };

  /* ---------------- Registre interactif : écrire dans ODR ---------------- */
  Sim.reg1 = function (sel) {
    var root = $(sel); root.classList.add('sim', 'r1'); root.innerHTML = '';
    var val = 0, busy = false;
    var track = h('div', { class: 'mm-track' }, h('div', { class: 'mm-end' }, 'Cœur'), h('div', { class: 'mm-line' }, h('div', { class: 'mm-dot' }, h('span', { class: 'mm-pk' }, ''))),
      h('div', { class: 'mm-end tgt' }, 'GPIOC_ODR', h('small', null, '0x4001 100C')));
    var bitsBox = h('div', { class: 'r1-bits' }), pinBox = h('div', { class: 'r1-pin' }), msg = h('div', { class: 'r1-msg' }), hexBox = h('span', { class: 'mono r1-hex' });
    function fly(dir, label, then) {
      if (busy) return; busy = true;
      var dot = $('.mm-dot', root), lab = $('.mm-pk', root); lab.textContent = label;
      dot.style.transition = 'none'; dot.style.left = dir === 'w' ? '0%' : '100%'; dot.style.opacity = 1; void dot.offsetWidth;
      dot.style.transition = 'left .95s cubic-bezier(.4,.1,.3,1)'; dot.style.left = dir === 'w' ? '100%' : '0%';
      setTimeout(function () { dot.style.opacity = 0; busy = false; then(); }, 1000);
    }
    function draw(note) {
      bitsBox.innerHTML = ''; bitsBox.appendChild(U.bitIdx()); bitsBox.appendChild(U.bitsRow(val, { mask: 0x2000, showMask: true }));
      hexBox.textContent = hex(val);
      var hi = ((val >>> 13) & 1) === 1;
      pinBox.className = 'r1-pin ' + (hi ? 'hi' : 'lo');
      pinBox.innerHTML = '<b>Broche PC13</b> : ' + (hi ? '3,3 V (niveau haut)' : '0 V (niveau bas)');
      msg.innerHTML = note || 'Choisissez une action. Le point montre le trajet de l’ordre du cœur vers le registre.';
    }
    function write(v) { fly('w', 'écrire ' + hex(v), function () { val = v >>> 0; draw('Le cœur a écrit <b>' + hex(val) + '</b> dans la case. ' + (((val >>> 13) & 1) ? 'Le bit 13 vaut 1 : la broche PC13 passe au niveau haut.' : 'Le bit 13 vaut 0 : la broche PC13 est au niveau bas.')); }); }
    var pend = 0, pbits = h('div', { class: 'r1-pb' }), inp = h('input', { type: 'text', class: 'r1-in', value: '0x00000000', spellcheck: 'false' });
    function drawP() { pbits.innerHTML = ''; for (var n = 31; n >= 0; n--) (function (n) { var on = (pend >>> n) & 1, b = h('button', { class: 'r1-b b' + on, title: 'bit ' + n, onclick: function () { pend = (pend ^ (1 << n)) >>> 0; drawP(); } }, h('i', null, n), String(on)); pbits.appendChild(b); if (n % 8 === 0 && n) pbits.appendChild(h('span', { class: 'r1-gap' })); })(n); inp.value = '0x' + ('00000000' + pend.toString(16).toUpperCase()).slice(-8); }
    inp.addEventListener('change', function () { var t = inp.value.trim().replace(/s+/g, ''), v = /^0x/i.test(t) ? parseInt(t.slice(2), 16) : parseInt(t, 10); if (!isNaN(v)) pend = v >>> 0; drawP(); });
    drawP();
    root.append(track, h('div', { class: 'r1-line' }, h('span', { class: 'r1-lab' }, 'Contenu du registre'), hexBox), bitsBox, pinBox, msg,
      h('div', { class: 'r1-edit' }, h('div', { class: 'r1-lab' }, 'Valeur à écrire : cliquez sur les bits, ou tapez un nombre en hexadécimal'), pbits, h('div', { class: 'ctl' }, inp, btn('Écrire cette valeur', function () { write(pend); }, 'pri'), btn('Tout à 0', function () { pend = 0; drawP(); }), btn('Tout à 1', function () { pend = 0xFFFFFFFF; drawP(); }))),
      h('div', { class: 'ctl' }, btn('Écrire 0x00002000', function () { write(0x2000); }), btn('Écrire 0x00000000', function () { write(0); }),
        btn('Lire le registre', function () { fly('r', 'lire', function () { draw('Le cœur a lu <b>' + hex(val) + '</b>. Lire ne change rien.'); }); })));
    draw();
  };

  /* ---------------- Lignes de bits fixes (explications) ---------------- */
  function bitRowW(val, w, o) {
    o = o || {};
    var wrap = h('div', { class: 'bitrow' });
    var groups = w / 4;
    for (var g = groups - 1; g >= 0; g--) {
      var grp = h('div', { class: 'nib' });
      for (var k = 3; k >= 0; k--) {
        (function (n) {
          var b = (val >>> n) & 1, mk = o.mask ? ((o.mask >>> n) & 1) : 0, ch = o.chg ? ((o.chg >>> n) & 1) : 0;
          grp.appendChild(h('div', { class: 'bit b' + b + (mk ? ' m' : '') + (ch ? ' chg' : ''), title: 'bit ' + n }, String(b)));
        })(g * 4 + k);
      }
      wrap.appendChild(grp);
    }
    return wrap;
  }
  function idxRowW(w) {
    var wrap = h('div', { class: 'bitrow idx' });
    for (var g = w / 4 - 1; g >= 0; g--) { var grp = h('div', { class: 'nib' }); for (var k = 3; k >= 0; k--) grp.appendChild(h('div', { class: 'bi' }, g * 4 + k)); wrap.appendChild(grp); }
    return wrap;
  }
  /* rows : [{label, value, mask, chg, hexLabel, cls}] */
  Sim.bitRows = function (sel, rows, o) {
    o = o || {}; var w = o.width || 32;
    var root = $(sel); root.classList.add('sim', 'flat', 'bw', o.size === 'xl' ? 'bwxl' : 'bwbig'); if (o.lab) root.classList.add('withlab'); root.innerHTML = '';
    if (o.idx !== false) root.appendChild(h('div', { class: 'bw-line' }, h('span', { class: 'bw-lab' }, ''), idxRowW(w)));
    rows.forEach(function (r) {
      root.appendChild(h('div', { class: 'bw-line ' + (r.cls || '') }, h('span', { class: 'bw-lab' }, r.label || ''), bitRowW(r.value >>> 0, w, { mask: r.mask, chg: r.chg }),
        h('span', { class: 'mono bw-hex' }, r.hexLabel != null ? r.hexLabel : hex(r.value >>> 0, w / 4))));
    });
  };
  /* demonstration d'une opération : R avant, masque, R après */
  Sim.bitDemo = function (sel, o) {
    var R = o.R >>> 0, n = o.n, m = (1 << n) >>> 0, op = o.op, mask = m, after, name = o.name || 'R', code, truth, verb;
    if (op === 'set') { after = (R | m) >>> 0; code = name + ' |= (1u << ' + n + ');'; truth = 'OU : un bit du masque à 1 force le résultat à 1, un bit du masque à 0 ne change rien.'; verb = 'Mettre le bit ' + n + ' à 1'; }
    else if (op === 'clear') { mask = (~m) >>> 0; after = (R & mask) >>> 0; code = name + ' &= ~(1u << ' + n + ');'; truth = 'ET : un bit du masque à 0 force le résultat à 0, un bit du masque à 1 ne change rien.'; verb = 'Mettre le bit ' + n + ' à 0'; }
    else if (op === 'toggle') { after = (R ^ m) >>> 0; code = name + ' ^= (1u << ' + n + ');'; truth = 'OU exclusif : un bit du masque à 1 inverse le bit, un bit du masque à 0 ne change rien.'; verb = 'Inverser le bit ' + n; }
    else if (op === 'test') { after = R; code = 'if (' + name + ' & (1u << ' + n + ')) { … }'; truth = 'ET : le résultat n’est non nul que si le bit ' + n + ' vaut 1. Le registre n’est pas modifié.'; verb = 'Tester le bit ' + n; }
    else { after = m; code = name + ' = (1u << ' + n + ');'; truth = 'Écrire toute la valeur : les 31 autres bits sont écrasés.'; verb = 'Écrire directement le masque'; }
    var chg = (R ^ after) >>> 0;
    var rows = [{ label: name + ' avant', value: R }, { label: 'masque', value: mask, mask: op === 'clear' ? 0 : mask }, { label: name + ' après', value: after, chg: op === 'test' ? 0 : chg }];
    Sim.bitRows(sel, rows, { size: 'xl', lab: true });
    var root = $(sel);
    root.appendChild(h('div', { class: 'bd-vals' }, 'valeurs : ' + name + ' avant ', h('b', { class: 'mono' }, hex(R)), '  ·  masque ', h('b', { class: 'mono' }, hex(mask)), '  ·  ' + name + ' après ', h('b', { class: 'mono' }, hex(after))));
    root.appendChild(h('div', { class: 'bd-code' }, h('b', null, verb + ' : '), h('span', { class: 'code-inl', html: Sim.pc(code) })));
    root.appendChild(h('div', { class: 'bd-truth' }, truth));
    if (op === 'test') root.appendChild(h('div', { class: 'bd-truth' }, 'Ici le bit ' + n + ' vaut ' + ((R >>> n) & 1) + ' : ' + (((R >>> n) & 1) ? 'le test réussit.' : 'le test échoue.')));
  };

  /* hexagrid : les 16 chiffres hexadécimaux */
  Sim.hexgrid = function (sel) {
    var root = $(sel); root.classList.add('sim', 'flat', 'hg'); root.innerHTML = '';
    for (var i = 0; i < 16; i++) {
      var b = ('0000' + i.toString(2)).slice(-4);
      root.appendChild(h('div', { class: 'hg-c' }, h('b', { class: 'mono' }, i.toString(16).toUpperCase()), h('span', { class: 'mono' }, b), h('small', null, String(i))));
    }
  };
  /* un quartet géant : poids 8-4-2-1 */
  Sim.nibble = function (sel, v) {
    var root = $(sel); root.classList.add('sim', 'flat', 'nb'); root.innerHTML = '';
    var w = [8, 4, 2, 1], row = h('div', { class: 'nb-row' });
    w.forEach(function (p) { var b = (v & p) ? 1 : 0; row.appendChild(h('div', { class: 'nb-c' }, h('small', null, 'poids ' + p), h('div', { class: 'bit b' + b }, String(b)))); });
    root.appendChild(row);
    root.appendChild(h('div', { class: 'nb-res' }, '8×' + ((v >> 3) & 1) + ' + 4×' + ((v >> 2) & 1) + ' + 2×' + ((v >> 1) & 1) + ' + 1×' + (v & 1) + ' = ', h('b', null, String(v)), '  →  chiffre hexadécimal ', h('b', { class: 'mono' }, v.toString(16).toUpperCase())));
  };

  /* ---------------- Le compteur du timer, pas à pas ---------------- */
  Sim.counter = function (sel, stage) {
    var root = $(sel); root.classList.add('sim', 'ct'); root.innerHTML = '';
    var psc = 0, arr = 7, pulses = 0, sub = 0, cnt = 0, uevAt = -99, timer = null, running = true;
    var lane = h('div', { class: 'ct-lane' }), cells = h('div', { class: 'ct-cells' }), big = h('div', { class: 'ct-big' }), info = h('div', { class: 'ct-info' });
    var ctl = h('div', { class: 'ctl' });
    var bPause = btn('❚❚ Pause', function () { running = !running; bPause.textContent = running ? '❚❚ Pause' : '▶ Reprendre'; });
    ctl.appendChild(bPause);
    if (stage >= 2) {
      var sa = h('select', { 'aria-label': 'ARR', onchange: function () { arr = +sa.value; cnt = 0; draw(); } });
      [3, 5, 7, 11].forEach(function (v) { var o = h('option', { value: v }, 'ARR = ' + v); if (v === arr) o.selected = true; sa.appendChild(o); });
      ctl.appendChild(h('label', null, 'valeur max du compteur ', sa));
    }
    if (stage >= 3) {
      var sp = h('select', { 'aria-label': 'PSC', onchange: function () { psc = +sp.value; sub = 0; draw(); } });
      [0, 1, 3].forEach(function (v) { var o = h('option', { value: v }, 'PSC = ' + v + ' (÷' + (v + 1) + ')'); sp.appendChild(o); });
      psc = 1; sp.value = 1;
      ctl.appendChild(h('label', null, 'diviseur ', sp));
    }
    root.append(lane, cells, big, info, ctl);
    var hist = [];
    function step() {
      if (!running || !visible(root)) return;
      pulses++; sub++;
      var counted = sub >= psc + 1;
      if (counted) { sub = 0; cnt++; if (cnt > arr) { cnt = 0; uevAt = pulses; } }
      hist.push({ n: pulses, counted: counted }); if (hist.length > 14) hist.shift();
      draw();
    }
    function draw() {
      lane.innerHTML = '';
      lane.appendChild(h('div', { class: 'ct-lane-t' }, stage >= 3 ? 'Battements de l’horloge (un sur ' + (psc + 1) + ' est compté)' : 'Battements de l’horloge'));
      var row = h('div', { class: 'ct-pulses' });
      hist.forEach(function (p, i) { row.appendChild(h('div', { class: 'ct-p' + (p.counted ? ' on' : '') + (i === hist.length - 1 ? ' last' : '') }, p.counted ? '↑' : '·')); });
      lane.appendChild(row);
      cells.innerHTML = '';
      var size = arr > 7 ? 'sm' : '';
      for (var i = 0; i <= arr; i++) cells.appendChild(h('div', { class: 'ct-c ' + size + (i === cnt ? ' cur' : '') }, String(i)));
      var wrapped = pulses - uevAt <= 1 && uevAt > 0;
      big.innerHTML = 'Compteur = <b>' + cnt + '</b>' + (wrapped ? '  <span class="ct-uev">retour à 0 : événement UEV</span>' : '');
      info.textContent = stage === 1 ? 'À chaque battement, le compteur avance de 1. Quand il dépasse la dernière case, il revient à 0.' : (stage === 2 ? 'ARR est la dernière valeur : après ARR, le compteur revient à 0. Changez-la.' : 'Le prescaler ne laisse passer qu’un battement sur ' + (psc + 1) + ' : le compteur avance plus lentement.');
    }
    draw();
    timer = setInterval(step, 520);
  };

  /* ---------------- Signaux carrés (PWM) ---------------- */
  Sim.wave = function (sel, o) {
    var root = $(sel); root.classList.add('sim', 'flat'); var d = o.duty, np = o.periods || 3, W = 1600, H = o.h || 380;
    var s = svgRoot(root, '0 0 ' + W + ' ' + H); var x0 = 190, x1 = 1560, pw = (x1 - x0) / np, yH = 110, yL = H - 80;
    s.appendChild(L(x0 - 20, yH, x1, yH, 'gl-h')); s.appendChild(L(x0 - 20, yL, x1, yL, 'gl-h'));
    s.appendChild(T(x0 - 30, yH + 8, '3,3 V', 't2', 'end')); s.appendChild(T(x0 - 30, yL + 8, '0 V', 't2', 'end'));
    var pts = [];
    for (var k = 0; k < np; k++) { var xs = x0 + k * pw; pts.push(xs + ',' + yL, xs + ',' + yH, (xs + d * pw) + ',' + yH, (xs + d * pw) + ',' + yL); }
    pts.push(x1 + ',' + yL);
    s.appendChild(sv('polyline', { points: pts.join(' '), class: 'sig ' + (o.cls || '') }));
    if (o.showPeriod) {
      var ya = yH - 52; s.appendChild(L(x0, ya, x0 + pw, ya, 'ln-arrow')); s.appendChild(L(x0, ya - 14, x0, ya + 14, 'ln-arrow')); s.appendChild(L(x0 + pw, ya - 14, x0 + pw, ya + 14, 'ln-arrow'));
      s.appendChild(T(x0 + pw / 2, ya - 14, 'une période T', 't1', 'middle'));
    }
    if (o.showHigh) {
      var yb = yL + 46; s.appendChild(L(x0, yb, x0 + d * pw, yb, 'ln-ok')); s.appendChild(L(x0, yb - 12, x0, yb + 12, 'ln-ok')); s.appendChild(L(x0 + d * pw, yb - 12, x0 + d * pw, yb + 12, 'ln-ok'));
      s.appendChild(T(x0 + d * pw / 2, yb + 38, 'à 1', 't1 ok-t', 'middle'));
    }
    if (o.showAvg) {
      var ym = yL - d * (yL - yH); s.appendChild(L(x0 - 20, ym, x1, ym, 'ln-avg'));
      if (!o.noAvgLabel) s.appendChild(T(x1 - 4, ym - 12, 'moyenne = ' + String(Math.round(d * 330) / 100).replace('.', ',') + ' V', 't1 avg-t', 'end'));
    }
    if (o.title) s.appendChild(T(x0 - 30, 40, o.title, 't1'));
  };

  /* ---------------- La chaîne d'une interruption ---------------- */
  Sim.chain = function (sel, level) {
    var root = $(sel); root.classList.add('sim', 'flat', 'chn'); root.innerHTML = '';
    var parts = [
      ['Bouton', 'relié à la broche PA0', 'appui : le niveau change'],
      ['EXTI', 'surveille la broche', 'lève un drapeau'],
      ['NVIC', 'trie les demandes', 'autorise, classe par priorité'],
      ['Cœur', 'exécute l’ISR', 'puis reprend son travail']
    ];
    var row = h('div', { class: 'chn-row' });
    parts.forEach(function (p, i) {
      if (i + 1 > level) return;
      if (i > 0) row.appendChild(h('div', { class: 'chn-ar' + (i + 1 === level ? ' new' : '') }, '▶'));
      row.appendChild(h('div', { class: 'chn-b' + (i + 1 === level ? ' new' : '') + (i === 3 ? ' hot' : '') }, h('b', null, p[0]), h('span', null, p[1]), h('small', null, p[2])));
    });
    root.appendChild(row);
  };

  /* ---------------- Programme qui grandit ---------------- */
  /* texte : une ligne par ligne de code ; préfixe '+ ' nouveau, '~ ' modifié, '  ' inchangé, '… ' résumé */
  Sim.prog = function (el) {
    var lines = el.textContent.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n');
    el.textContent = ''; el.classList.add('prog');
    lines.forEach(function (ln) {
      var m = ln.slice(0, 2), body = ln.slice(2), cls = m === '+ ' ? 'n' : (m === '~ ' ? 'm' : (m === '… ' ? 'e' : ''));
      var d = document.createElement('div'); d.className = 'pl ' + cls; d.innerHTML = (cls === 'e' ? '<span class="cm">' + esc(body) + '</span>' : Sim.pc(body)) || '&nbsp;';
      el.appendChild(d);
    });
  };

  /* ---------------- Figure PWM : compteur, CCR, sortie ---------------- */
  Sim.pwmfig = function (sel) {
    var root = $(sel); root.classList.add('sim', 'flat'); var s = svgRoot(root, '0 0 1600 480');
    var x0 = 200, x1 = 1560, per = (x1 - x0) / 3, top = 50, bot = 230, arr = 10, ccr = 2.5, yH = 330, yL = 440;
    function y(v) { return bot - v / arr * (bot - top); }
    s.appendChild(T(x0, 28, 'compteur CNT', 't1'));
    var pts = [];
    for (var k = 0; k < 3; k++) { var xs = x0 + k * per; pts.push(xs + ',' + bot, (xs + per) + ',' + y(arr), (xs + per) + ',' + bot); }
    s.appendChild(L(x0 - 10, y(arr), x1, y(arr), 'gl-h')); s.appendChild(L(x0 - 10, bot, x1, bot, 'gl-h'));
    s.appendChild(sv('polyline', { points: pts.join(' '), class: 'sig' }));
    s.appendChild(T(x0 - 20, y(arr) + 8, 'ARR', 't2', 'end')); s.appendChild(T(x0 - 20, bot + 8, '0', 't2', 'end'));
    s.appendChild(L(x0 - 10, y(ccr), x1, y(ccr), 'ln-ccr')); s.appendChild(T(x1 - 6, y(ccr) - 14, 'CCR', 't1 ccr-t', 'end'));
    s.appendChild(T(x0, 300, 'sortie', 't1'));
    var op = [];
    for (var j = 0; j < 3; j++) {
      var a = x0 + j * per, c = a + per * ccr / arr;
      op.push(a + ',' + yL, a + ',' + yH, c + ',' + yH, c + ',' + yL, (a + per) + ',' + yL);
      s.appendChild(L(c, y(ccr), c, yL, 'gl-h'));
    }
    s.appendChild(sv('polyline', { points: op.join(' '), class: 'sig ok' }));
    s.appendChild(T(x0 - 20, yH + 8, '1', 't2', 'end')); s.appendChild(T(x0 - 20, yL + 8, '0', 't2', 'end'));
  };
})();

/* Décodeur de quartet de configuration : CNF (2 bits) + MODE (2 bits). */
(function () {
  var U = Sim._u, h = U.h, $ = U.$, btn = U.btn;
  var IN = ['entrée analogique', 'entrée flottante', 'entrée avec pull-up ou pull-down', 'réservé (inutilisable)'];
  var OUT = ['sortie normale (push-pull)', 'sortie à drain ouvert (open-drain)', 'sortie pilotée par un périphérique, push-pull', 'sortie pilotée par un périphérique, drain ouvert'];
  var SPD = ['', '10 MHz', '2 MHz', '50 MHz'];
  Sim.cnfpick = function (sel) {
    var root = $(sel); root.classList.add('sim', 'cnfp'); root.innerHTML = '';
    var v = 4, row = h('div', { class: 'cp-row' }), out = h('div', { class: 'cp-out' }), hx = h('div', { class: 'cp-hex' });
    function draw() {
      row.innerHTML = '';
      var names = ['CNF1', 'CNF0', 'MODE1', 'MODE0'];
      for (var k = 3; k >= 0; k--) (function (k) {
        var on = (v >> k) & 1, c = h('button', { class: 'cp-b b' + on + (k >= 2 ? ' cnf' : ' mode'), onclick: function () { v ^= 1 << k; draw(); } }, h('i', null, names[3 - k]), String(on));
        row.appendChild(c); if (k === 2) row.appendChild(h('span', { class: 'cp-gap' }));
      })(k);
      var mode = v & 3, cnf = v >> 2;
      var txt = mode === 0 ? ('MODE = 00 : <b>entrée</b>.<br>CNF = ' + (cnf >> 1) + (cnf & 1) + ' : <b>' + IN[cnf] + '</b>.') : ('MODE = ' + (mode >> 1) + (mode & 1) + ' : <b>sortie</b>, vitesse maximale <b>' + SPD[mode] + '</b>.<br>CNF = ' + (cnf >> 1) + (cnf & 1) + ' : <b>' + OUT[cnf] + '</b>.');
      out.innerHTML = txt;
      hx.innerHTML = 'Quartet <span class="mono">' + ((v >> 3) & 1) + ((v >> 2) & 1) + ((v >> 1) & 1) + (v & 1) + '</span> = chiffre hexadécimal <b class="mono acc">0x' + v.toString(16).toUpperCase() + '</b>';
    }
    var pre = h('div', { class: 'ctl' },
      btn('LED en sortie', function () { v = 0x2; draw(); }, 'pri'), btn('Bouton en entrée (pull)', function () { v = 0x8; draw(); }),
      btn('Sortie PWM (timer)', function () { v = 0xB; draw(); }), btn('Après le démarrage', function () { v = 0x4; draw(); }));
    root.append(h('div', { class: 'cp-help' }, 'Cliquez sur les bits du quartet, ou choisissez un cas :'), row, hx, out, pre);
    draw();
  };
})();
