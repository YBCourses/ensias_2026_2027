/* Simulateurs interactifs de la séance 1 : inspecteur de pixels, mélangeur RVB, opérations sur pixels, noyau de convolution.
   Contrat visuel : un état visible, des réglages simples, un résultat immédiat. */
(function () {
  var U = Sim._u, h = U.h, btn = U.btn, clamp = U.clamp, I = Sim.img;

  function gray(v) { return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  function ink(v) { return v < 130 ? '#fff' : '#12242B'; }
  function slider(min, max, val, on) { var s = h('input', { type: 'range', min: min, max: max, value: val }); s.addEventListener('input', function () { on(+s.value); }); return s; }

  /* ---------- 1. Inspecteur de pixels ---------- */
  Sim.pixgrid = function (sel) {
    var root = U.$(sel); root.classList.add('sim', 'pxs'); root.innerHTML = '';
    var W = 16, H = 10, src = I.scene(240, 150), tiny = document.createElement('canvas'); tiny.width = W; tiny.height = H;
    tiny.getContext('2d').drawImage(src, 0, 0, W, H);
    var d = tiny.getContext('2d').getImageData(0, 0, W, H).data, init = [], vals = [];
    for (var i = 0; i < W * H; i++) { init.push(I.lum(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])); }
    vals = init.slice();
    var sel_ = 0, showNum = true, cells = [];
    var grid = h('div', { class: 'pxs-grid' }); grid.style.gridTemplateColumns = 'repeat(' + W + ', 1fr)';
    for (var k = 0; k < W * H; k++) (function (k) {
      var c = h('div', { class: 'pxs-c', role: 'button', tabindex: 0 }, h('span', null, ''));
      c.addEventListener('click', function () { sel_ = k; draw(); });
      cells.push(c); grid.appendChild(c);
    })(k);
    var read = h('div', { class: 'pxs-read' }), range = slider(0, 255, 0, function (v) { vals[sel_] = v; draw(); });
    var tog = btn('Masquer les nombres', function () { showNum = !showNum; tog.textContent = showNum ? 'Masquer les nombres' : 'Afficher les nombres'; draw(); }, 'sm');
    var side = h('div', { class: 'pxs-side' },
      h('h4', null, 'Pixel sélectionné'), read,
      h('label', null, 'Valeur : ', range),
      h('div', { class: 'ctl' }, tog, btn('Tout remettre', function () { vals = init.slice(); draw(); }, 'sm')),
      h('div', { class: 'small' }, 'Cliquez sur un pixel, puis déplacez le curseur. Masquez les nombres : que voit-on ?'));
    root.appendChild(h('div', { class: 'pxs-wrap' }, grid, side));
    function draw() {
      cells.forEach(function (c, k) {
        var v = vals[k]; c.style.background = gray(v); c.classList.toggle('sel', k === sel_);
        c.firstChild.textContent = showNum ? v : ''; c.firstChild.style.color = ink(v);
      });
      var r = Math.floor(sel_ / W), cc = sel_ % W; range.value = vals[sel_];
      read.innerHTML = '<span class="mono">img[' + r + ', ' + cc + '] = <b>' + vals[sel_] + '</b></span><br><small>ligne ' + r + ', colonne ' + cc + ' · ' + (vals[sel_] < 64 ? 'très sombre' : vals[sel_] < 128 ? 'sombre' : vals[sel_] < 192 ? 'clair' : 'très clair') + '</small>';
    }
    draw();
  };

  /* ---------- 2. Mélangeur rouge, vert, bleu ---------- */
  Sim.rgb = function (sel) {
    var root = U.$(sel); root.classList.add('sim', 'rgbs'); root.innerHTML = '';
    var v = { r: 220, g: 120, b: 40 }, rows = {}, sw = h('div', { class: 'rgbs-sw' }), out = h('div', { class: 'rgbs-out' });
    function line(key, name, col) {
      var val = h('b', { class: 'mono' }, ''), s = slider(0, 255, v[key], function (x) { v[key] = x; draw(); });
      s.style.accentColor = col; rows[key] = { val: val, s: s };
      return h('div', { class: 'rgbs-row' }, h('span', { class: 'rgbs-n', style: 'color:' + col }, name), s, val);
    }
    var pre = h('div', { class: 'ctl' });
    [['noir', 0, 0, 0], ['blanc', 255, 255, 255], ['rouge', 255, 0, 0], ['vert', 0, 255, 0], ['bleu', 0, 0, 255], ['jaune', 255, 255, 0], ['gris', 128, 128, 128]].forEach(function (p) {
      pre.appendChild(btn(p[0], function () { v.r = p[1]; v.g = p[2]; v.b = p[3]; draw(); }, 'sm'));
    });
    root.appendChild(h('div', { class: 'rgbs-wrap' }, h('div', { class: 'rgbs-ctl' }, line('r', 'Rouge', 'var(--c-r)'), line('g', 'Vert', 'var(--c-g)'), line('b', 'Bleu', 'var(--c-b)'), pre), h('div', { class: 'rgbs-view' }, sw, out)));
    function draw() {
      rows.r.val.textContent = v.r; rows.g.val.textContent = v.g; rows.b.val.textContent = v.b;
      ['r', 'g', 'b'].forEach(function (k) { rows[k].s.value = v[k]; });
      sw.style.background = 'rgb(' + v.r + ',' + v.g + ',' + v.b + ')';
      out.innerHTML = '<div>Écrit en RVB : <b class="mono">(' + v.r + ', ' + v.g + ', ' + v.b + ')</b></div><div class="rgbs-cv">Chaque nombre est un octet : de 0 à 255.</div>';
    }
    draw();
  };

  /* ---------- 3. Opérations sur pixels : éclaircir (et le débordement), inverser, seuiller ---------- */
  Sim.pixops = function (sel) {
    var root = U.$(sel); root.classList.add('sim', 'pxo'); root.innerHTML = '';
    var base = I.scene(240, 150), orig = I.pixels(base);
    var c1 = h('canvas', { class: 'pxo-cv' }), c2 = h('canvas', { class: 'pxo-cv' });
    I.paint(c1, orig); I.paint(c2, orig);
    var op = 'bright', val = 60, sat = false;
    var info = h('div', { class: 'pxo-info' }), code = h('div', { class: 'code free pxo-code' }), lab = h('label', null, ''), range = slider(0, 255, val, function (x) { val = x; run(); });
    var satBox = h('input', { type: 'checkbox' }), satLab = h('label', { class: 'pxo-sat' }, satBox, 'protéger du débordement');
    satBox.addEventListener('change', function () { sat = satBox.checked; run(); });
    var sel1 = h('select', { 'aria-label': 'Opération' }, h('option', { value: 'bright' }, 'Éclaircir (ajouter une valeur)'), h('option', { value: 'invert' }, 'Inverser (négatif)'), h('option', { value: 'thresh' }, 'Seuiller (noir ou blanc)'));
    sel1.addEventListener('change', function () { op = sel1.value; val = op === 'thresh' ? 128 : 60; range.max = op === 'bright' ? 120 : 255; range.value = val; run(); });
    root.appendChild(h('div', { class: 'pxo-wrap' },
      h('div', { class: 'pxo-pair' }, h('figure', null, c1, h('figcaption', null, 'avant')), h('figure', null, c2, h('figcaption', null, 'après'))),
      h('div', { class: 'ctl pxo-ctl' }, sel1, lab, range, satLab), code, info));
    function run() {
      var d = orig.data, out = new ImageData(orig.width, orig.height), o = out.data, v = val;
      for (var i = 0; i < d.length; i += 4) {
        if (op === 'bright') { for (var k = 0; k < 3; k++) o[i + k] = sat ? Math.min(255, d[i + k] + v) : (d[i + k] + v) & 255; }
        else if (op === 'invert') { for (var k2 = 0; k2 < 3; k2++) o[i + k2] = 255 - d[i + k2]; }
        else { var g = I.lum(d[i], d[i + 1], d[i + 2]), b = g > v ? 255 : 0; o[i] = o[i + 1] = o[i + 2] = b; }
        o[i + 3] = 255;
      }
      I.paint(c2, out);
      satLab.style.display = op === 'bright' ? '' : 'none';
      lab.firstChild && (lab.textContent = '');
      lab.textContent = op === 'thresh' ? 'seuil : ' + v + ' ' : op === 'bright' ? 'valeur ajoutée : ' + v + ' ' : '';
      range.style.display = op === 'invert' ? 'none' : '';
      range.max = op === 'bright' ? 120 : 255;
      var lines;
      if (op === 'bright') lines = sat ? ['res = cv2.convertScaleAbs(img, alpha=1, beta=' + v + ')   # sature à 255'] : ['res = img + ' + v + '   # img est en uint8 : ça déborde'];
      else if (op === 'invert') lines = ['res = 255 - img'];
      else lines = ['gris = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)', 'res = (gris > ' + v + ') * 255'];
      code.innerHTML = lines.map(Sim.pc).join('\n');
      if (op === 'bright') {
        var raw = 250 + v, shown = sat ? Math.min(255, raw) : raw & 255;
        info.innerHTML = 'Exemple : un pixel à <b>250</b> reçoit +' + v + ' → <b class="' + (shown < 250 ? 'bad' : 'ok') + '">' + shown + '</b>' + (!sat && raw > 255 ? ' <span class="bad">(250 + ' + v + ' = ' + raw + ' ne tient pas sur 8 bits)</span>' : '');
      } else if (op === 'invert') info.innerHTML = 'Chaque valeur <b>p</b> devient <b>255 − p</b> : 0 ↔ 255, 100 ↔ 155.';
      else info.innerHTML = 'Pixel plus clair que <b>' + v + '</b> → <b>255</b> (blanc) ; sinon <b>0</b> (noir).';
    }
    run();
  };

  /* ---------- 4. Noyau de convolution ---------- */
  Sim.kernel = function (sel) {
    var root = U.$(sel); root.classList.add('sim', 'knl'); root.innerHTML = '';
    var base = I.scene(240, 150), clean = I.pixels(base), noisyImg = I.noisy(clean, 60, 11);
    var c1 = h('canvas', { class: 'pxo-cv' }), c2 = h('canvas', { class: 'pxo-cv' });
    var withNoise = false, n = 3, K = [0, 0, 0, 0, 1, 0, 0, 0, 0], preset = 'id';
    var PRE = {
      id: { n: 'Identité', k: [0, 0, 0, 0, 1, 0, 0, 0, 0], t: 'Le noyau « ne fait rien » : chaque pixel reste lui-même.' },
      box3: { n: 'Flou 3 × 3', k: new Array(9).fill(1 / 9), t: 'Moyenne des 9 voisins : un flou léger.' },
      box9: { n: 'Flou 9 × 9', k: new Array(81).fill(1 / 81), n9: 9, t: 'Moyenne de 81 voisins : un flou fort. Plus le noyau est grand, plus l’image est floue.' },
      shift: { n: 'Décalage', k: [1, 0, 0, 0, 0, 0, 0, 0, 0], t: 'Un seul 1, dans un coin : chaque pixel prend la valeur de son voisin en haut à gauche. L’image glisse.' },
      custom: { n: 'À vous', k: null, t: 'Modifiez les coefficients et regardez ce que devient l’image. Observez la somme des coefficients.' }
    };
    var inputs = [], kgrid = h('div', { class: 'knl-k' }), note = h('div', { class: 'knl-note' }), sumEl = h('div', { class: 'knl-sum mono' }), btns = {};
    for (var i = 0; i < 9; i++) (function (i) {
      var inp = h('input', { type: 'number', step: '0.05', value: 0 });
      inp.addEventListener('input', function () { K[i] = parseFloat(inp.value) || 0; set('custom', true); });
      inputs.push(inp); kgrid.appendChild(inp);
    })(i);
    var pre = h('div', { class: 'ctl' });
    Object.keys(PRE).forEach(function (key) { btns[key] = btn(PRE[key].n, function () { set(key); }, 'sm'); pre.appendChild(btns[key]); });
    var nz = h('input', { type: 'checkbox' }); nz.addEventListener('change', function () { withNoise = nz.checked; run(); });
    var nzLab = h('label', null, nz, 'ajouter du bruit à l’image');
    root.appendChild(h('div', { class: 'knl-wrap' },
      h('div', { class: 'pxo-pair' }, h('figure', null, c1, h('figcaption', null, 'avant')), h('figure', null, c2, h('figcaption', null, 'après'))),
      h('div', { class: 'knl-side' }, h('h4', null, 'Noyau (coefficients)'), kgrid, sumEl),
      h('div', { class: 'knl-bot' }, pre, nzLab, note)));
    function set(key, keep) {
      preset = key; var p = PRE[key];
      if (!keep) { if (key === 'custom') K = K.length === 9 ? K : [0, 0, 0, 0, 1, 0, 0, 0, 0]; else { K = p.k.slice(); } }
      n = Math.round(Math.sqrt(K.length));
      Object.keys(btns).forEach(function (k) { btns[k].classList.toggle('on', k === key); });
      note.textContent = p.t; run();
    }
    function run() {
      var src = withNoise ? noisyImg : clean;
      I.paint(c1, src);
      I.paint(c2, I.convolve(src, K, n));
      kgrid.classList.toggle('big', n > 3);
      if (n === 3) {
        kgrid.style.display = ''; inputs.forEach(function (inp, i) { if (document.activeElement !== inp) inp.value = +K[i].toFixed(3); });
        var s = K.reduce(function (a, b) { return a + b; }, 0); sumEl.innerHTML = 'somme des coefficients = <b>' + (+s.toFixed(3)) + '</b>';
      } else { kgrid.style.display = 'none'; sumEl.innerHTML = n + ' × ' + n + ' = ' + (n * n) + ' coefficients, tous égaux à <b>1/' + (n * n) + '</b>'; }
    }
    set('id');
  };
})();
