/* Bibliothèque de simulations, partie 2 : horloge et GPIO, interruptions, timer, PWM.
   Dépend de sim-core.js. */
(function () {
  var Sim = window.Sim, U = Sim._u;
  var $ = U.$, h = U.h, esc = U.esc, hex = U.hex, btn = U.btn, fr = U.fr, loop = U.loop, visible = U.visible;
  var pc = Sim.pc, codeBlock = Sim.codeBlock;
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888'; }
  function setupCanvas(cv, w, hh) {
    var r = Math.min(2, window.devicePixelRatio || 1);
    cv.width = w * r; cv.height = hh * r; cv.style.aspectRatio = w + ' / ' + hh;
    var g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); return g;
  }
  function fmtF(f) {
    if (f >= 1e6) return fr(f / 1e6, 3) + ' MHz';
    if (f >= 1e3) return fr(f / 1e3, 3) + ' kHz';
    return fr(f, 3) + ' Hz';
  }
  function fmtT(t) {
    if (t >= 1) return fr(t, 3) + ' s';
    if (t >= 1e-3) return fr(t * 1e3, 3) + ' ms';
    if (t >= 1e-6) return fr(t * 1e6, 3) + ' µs';
    return fr(t * 1e9, 1) + ' ns';
  }

  /* ======================================================================
     3. Horloge, GPIO, broche, LED
     ====================================================================== */
  Sim.gpio = function (sel) {
    var root = $(sel); root.classList.add('sim', 'gp'); root.innerHTML = '';
    var S, blinkT = null;
    function init() { S = { apb2: 0, crh: 0x44444444, odr: 0, msg: '', msgCls: '', last: -1 }; }
    init();
    var LINES = [
      'RCC->APB2ENR |= (1u << 4);',
      'GPIOC->CRH = (GPIOC->CRH & ~(0xFu << 20))',
      '           | (0x2u << 20);',
      'GPIOC->ODR ^= (1u << 13);',
      'GPIOC->BSRR = (1u << 13);',
      'GPIOC->BSRR = (1u << (13 + 16));'
    ];
    var GROUP = [[0], [1, 2], [3], [4], [5]];
    var cb = codeBlock(LINES, pc);
    var chainBox = h('div', { class: 'gp-chain' }), low = h('div', { class: 'gp-low' });
    var left = h('div', { class: 'gp-left' }), right = h('div', { class: 'gp-right' });
    var bt = h('div', { class: 'gp-btns' });
    var labels = ['① Activer l’horloge', '② Configurer PC13', '③ Inverser (ODR)', '④ Mettre à 1', '⑤ Mettre à 0'];
    labels.forEach(function (l, i) { bt.appendChild(btn(l, function () { run(i); }, i === 0 ? 'pri' : '')); });
    var blinkBtn = btn('▶ Faire clignoter', function () { toggleBlink(); });
    var ctl = h('div', { class: 'ctl' }, btn('↺ Reset du microcontrôleur', function () { stopBlink(); init(); draw(); }), blinkBtn);
    left.append(cb.el, bt, ctl);
    low.append(left, right);
    root.append(chainBox, low);

    function clockOn() { return ((S.apb2 >>> 4) & 1) === 1; }
    function nib() { return (S.crh >>> 20) & 0xF; }
    function isOut() { var n = nib(); return (n & 3) !== 0 && ((n >> 2) & 3) === 0; }
    function run(i) {
      S.last = i; var base = 'Écriture ignorée : l’horloge du port C est coupée. Le registre ne réagit pas.';
      var inp = isOut() ? '' : ' Mais PC13 est encore une entrée : la broche ne bouge pas.';
      if (i === 0) { S.apb2 |= (1 << 4); S.msg = 'Le bit IOPCEN passe à 1 : l’horloge atteint GPIOC, ses registres deviennent accessibles.'; S.msgCls = 'ok'; }
      else if (!clockOn()) { S.msg = base; S.msgCls = 'bad'; }
      else if (i === 1) { S.crh = (((S.crh & ~(0xF << 20)) | (0x2 << 20)) >>> 0); S.msg = 'Le quartet de PC13 passe de 0x4 (entrée flottante) à 0x2 : sortie push-pull, 2 MHz. ODR13 vaut 0 depuis le reset : la broche est à 0 V, donc la LED s’allume.'; S.msgCls = 'ok'; }
      else if (i === 2) { S.odr ^= (1 << 13); S.msg = 'ODR bit 13 inversé : la LED change d’état.' + inp; S.msgCls = isOut() ? 'ok' : 'warn'; }
      else if (i === 3) { S.odr |= (1 << 13); S.msg = 'BSRR bit 13 : met ODR13 à 1 sans toucher aux autres bits, en une seule écriture.' + inp; S.msgCls = isOut() ? 'ok' : 'warn'; }
      else if (i === 4) { S.odr &= ~(1 << 13); S.msg = 'BSRR bit 29 (13 + 16) : remet ODR13 à 0, en une seule écriture.' + inp; S.msgCls = isOut() ? 'ok' : 'warn'; }
      draw();
    }
    function toggleBlink() {
      if (blinkT) { stopBlink(); return; }
      blinkBtn.textContent = '❚❚ Arrêter';
      blinkT = setInterval(function () { if (!visible(root)) return; run(2); }, 700);
    }
    function stopBlink() { if (blinkT) clearInterval(blinkT); blinkT = null; blinkBtn.textContent = '▶ Faire clignoter'; }

    function nibText() {
      var n = nib(), mode = n & 3, cnf = (n >> 2) & 3;
      if (mode === 0) return 'entrée ' + ['analogique', 'flottante', 'avec pull-up/down', '(réservé)'][cnf];
      return 'sortie ' + ['push-pull', 'drain ouvert', 'alternate push-pull', 'alternate drain ouvert'][cnf] + ', ' + ['', '10', '2', '50'][mode] + ' MHz';
    }
    function draw() {
      var act = S.last >= 0 ? GROUP[S.last] : [];
      cb.lines.forEach(function (l, i) { l.classList.toggle('hl', act.indexOf(i) >= 0); });
      var on = clockOn(), out = isOut(), odr13 = (S.odr >>> 13) & 1;
      var lit = on && out && odr13 === 0;
      var pinTxt = !on || !out ? 'flottante' : (odr13 ? '3,3 V (haut)' : '0 V (bas)');
      chainBox.innerHTML = '';
      chainBox.appendChild(h('div', { class: 'gp-card' + (S.last === 0 ? ' act' : '') }, h('div', { class: 'tag' }, 'RCC'), h('b', null, 'RCC_APB2ENR'), h('div', { class: 'mono sm' }, hex(S.apb2)),
        h('div', { class: 'gp-bit' + (on ? ' on' : '') }, 'IOPCEN (bit 4) = ' + (on ? 1 : 0))));
      chainBox.appendChild(h('div', { class: 'gp-wire gate ' + (on ? 'closed' : 'open') }, h('i'), h('span', null, on ? 'horloge' : 'coupée')));
      chainBox.appendChild(h('div', { class: 'gp-card' + (!on ? ' off' : '') + (S.last >= 1 ? ' act' : '') }, h('div', { class: 'tag' }, 'GPIOC'),
        h('b', null, 'CRH, quartet PC13 = 0x' + nib().toString(16).toUpperCase()), h('div', { class: 'sm' }, nibText()),
        h('b', { style: 'margin-top:6px;display:block' }, 'ODR bit 13 = ' + odr13)));
      chainBox.appendChild(h('div', { class: 'gp-wire ' + (on && out ? 'drive' : 'hiz') }, h('i'), h('span', null, pinTxt)));
      chainBox.appendChild(h('div', { class: 'gp-led-wrap' }, h('div', { class: 'tag' }, 'Broche PC13 et LED'),
        h('div', { class: 'gp-led' + (lit ? ' lit' : '') }), h('b', null, lit ? 'LED allumée' : 'LED éteinte')));
      right.innerHTML = '';
      right.appendChild(h('div', { class: 'gp-msg2 ' + S.msgCls, html: S.msg || 'Exécutez les étapes dans l’ordre, puis essayez de sauter l’étape ①.' }));
      right.appendChild(h('div', { class: 'small', style: 'margin-top:10px;font-size:22px' }, 'Blue Pill : la LED est reliée au +3,3 V, elle s’allume quand la broche est à 0.'));
    }
    draw();
  };

  /* ======================================================================
     4. Interruption : chaîne, pile, vecteur, préemption
     ====================================================================== */
  Sim.irq = function (sel, opts) {
    opts = opts || {};
    var root = $(sel); root.classList.add('sim', 'ir'); if (opts.simple) root.classList.add('ir-s'); root.innerHTML = '';
    var SRC = {
      exti0: { name: 'EXTI0', who: 'bouton PA0', irq: 6, vec: 0x58, isr: ['EXTI->PR = (1u << 0);        // acquitter', 'flag = 1;', 'return;                    // BX LR'] },
      tim2: { name: 'TIM2', who: 'débordement', irq: 28, vec: 0xB0, isr: ['TIM2->SR &= ~1u;           // acquitter', 'ticks++;', 'return;                    // BX LR'] }
    };
    var KEYS = opts.simple ? ['exti0'] : ['exti0', 'tim2'];
    var MAIN = ['i++;', 'if (flag) { led ^= 1; flag = 0; }', 'traitement();'];
    var S, timer = null, running = true, speed = 750;
    function init() { S = { mainPC: 0, i: 0, flag: 0, led: 0, ticks: 0, active: [], frames: [], flags: { exti0: false, tim2: false }, prio: { exti0: S ? S.prio.exti0 : 2, tim2: S ? S.prio.tim2 : 1 }, ack: S ? S.ack : true, log: [], tick: 0, scn: null, vec: null, lat: false }; }
    init();

    var chainBox = h('div', { class: 'ir-chain' }), cols = h('div', { class: 'ir-cols' }), logBox = h('div', { class: 'note ir-log' });
    var ctl = h('div', { class: 'ctl ir-ctl' });
    var bPause = btn('❚❚ Pause', function () { running = !running; bPause.textContent = running ? '❚❚ Pause' : '▶ Reprendre'; sched(); }, 'pri');
    var bStep = btn('Pas ▶', function () { running = false; bPause.textContent = '▶ Reprendre'; clearTimeout(timer); tick(); });
    var sp = h('select', { 'aria-label': 'Vitesse', onchange: function () { speed = +sp.value; } }, h('option', { value: 1200 }, 'Lent'), h('option', { value: 750, selected: true }, 'Normal'), h('option', { value: 350 }, 'Rapide'));
    var ack = h('input', { type: 'checkbox', checked: 'checked', onchange: function () { S.ack = ack.checked; if (!S.ack) log('⚠ Mode « oubli d’acquitter » : l’ISR n’efface plus le drapeau.'); draw(); } });
    if (opts.simple) ctl.append(btn('Appuyer sur le bouton', function () { raise('exti0'); }), h('label', null, ack, ' acquitter le drapeau'), bStep, bPause, sp, btn('↺', function () { init(); draw(); }));
    else ctl.append(btn('Bouton (EXTI0)', function () { raise('exti0'); }), btn('TIM2 déborde', function () { raise('tim2'); }),
      btn('Scénario préemption', function () { scenario(); }), h('label', null, ack, ' acquitter le drapeau'), bStep, bPause, sp, btn('↺', function () { init(); draw(); }));
    root.append(chainBox, cols, logBox, ctl);

    function log(t) { S.log.push(t); if (S.log.length > 3) S.log.shift(); }
    function raise(k) { if (!S.flags[k]) { S.flags[k] = true; log(SRC[k].name + ' : le périphérique lève sa requête (drapeau à 1).'); } draw(); }
    function scenario() {
      init(); S.prio.exti0 = 2; S.prio.tim2 = 1; ack.checked = true; S.ack = true;
      S.flags.exti0 = true; S.scn = { at: 4 }; log('Scénario : le bouton est appuyé ; 3 pas plus tard, TIM2 (priorité plus haute) déborde pendant l’ISR.'); draw();
    }
    function pend() {
      return KEYS.filter(function (k) { return S.flags[k] && !S.active.some(function (a) { return a.key === k; }); })
        .sort(function (a, b) { return S.prio[a] - S.prio[b] || SRC[a].irq - SRC[b].irq; })[0];
    }
    function tick() {
      S.tick++;
      if (S.scn && S.tick === S.scn.at) { S.flags.tim2 = true; log('TIM2 déborde pendant l’ISR en cours.'); S.scn = null; }
      var top = S.active[S.active.length - 1], cur = top ? S.prio[top.key] : 99, c = pend();
      if (c !== undefined && S.prio[c] < cur) {
        var ret = top ? 'ISR ' + SRC[top.key].name + ' L' + (top.pc + 1) : 'main L' + (S.mainPC + 1);
        S.frames.push({ ret: ret, key: c }); S.active.push({ key: c, pc: 0 }); S.vec = c;
        log(SRC[c].name + ' accepté (priorité ' + S.prio[c] + ') : 8 registres empilés, saut au vecteur ' + hex(SRC[c].vec, 4) + '.');
        draw(); return;
      }
      if (c !== undefined && top) log('Requête ' + SRC[c].name + ' en attente : priorité ' + S.prio[c] + ' pas plus haute que ' + cur + '.');
      if (top) {
        if (top.pc === 0) { if (S.ack) { S.flags[top.key] = false; } else log('⚠ Pas d’acquittement : le drapeau reste à 1.'); top.pc++; }
        else if (top.pc === 1) { if (top.key === 'exti0') S.flag = 1; else S.ticks++; top.pc++; }
        else { S.active.pop(); var f = S.frames.pop(); S.vec = null; log('Retour d’exception : 8 registres dépilés, reprise à ' + f.ret + '.'); }
      } else {
        var p = S.mainPC;
        if (p === 0) S.i++;
        else if (p === 1) { if (S.flag) { S.led ^= 1; S.flag = 0; log('main voit flag = 1 : la LED change.'); } }
        S.mainPC = (p + 1) % 3;
      }
      draw();
    }
    function sched() { clearTimeout(timer); if (running) timer = setTimeout(function () { if (visible(root)) tick(); sched(); }, speed); }

    function draw() {
      chainBox.innerHTML = '';
      KEYS.forEach(function (k) {
        var s = SRC[k], act = S.active.some(function (a) { return a.key === k; }), req = S.flags[k];
        var sel = h('select', { 'aria-label': 'Priorité ' + s.name, onchange: function () { S.prio[k] = +sel.value; draw(); } });
        [0, 1, 2, 3, 4, 5].forEach(function (p) { var o = h('option', { value: p }, 'priorité ' + p); if (p === S.prio[k]) o.selected = true; sel.appendChild(o); });
        chainBox.appendChild(h('div', { class: 'ir-row' },
          h('div', { class: 'ir-node' + (req ? ' hot' : '') }, h('b', null, s.name), h('small', null, s.who), h('span', { class: 'mono' }, 'requête = ' + (req ? 1 : 0))),
          h('div', { class: 'ir-arr' }, '▶'),
          h('div', { class: 'ir-node' + (req && !act ? ' pend' : '') }, h('b', null, 'NVIC'), h('small', null, opts.simple ? 'autorise et transmet' : 'IRQ ' + s.irq + ' · plus petit = plus urgent'), opts.simple ? h('span', { class: 'mono' }, 'IRQ ' + s.irq) : sel),
          h('div', { class: 'ir-arr' }, '▶'),
          h('div', { class: 'ir-node' + (act ? ' run' : '') }, h('b', null, 'CPU'), h('small', null, act ? 'exécute l’ISR' : (S.active.length ? 'occupé par une autre ISR' : 'mode Thread')), h('span', { class: 'mono' }, 'vecteur ' + hex(s.vec, 4)))));
      });
      cols.innerHTML = '';
      var top = S.active[S.active.length - 1];
      var mcb = codeBlock(MAIN, pc); mcb.lines.forEach(function (l, i) { l.classList.toggle('hl', i === S.mainPC && !top); });
      var mc = h('div', { class: 'ir-col' + (top ? ' dim' : '') }, h('h4', null, 'Programme principal' + (top ? '  ⏸ interrompu' : '')), mcb.el,
        h('table', { class: 'vars' }, (opts.simple ? ['i', 'flag', 'led'] : ['i', 'flag', 'led', 'ticks']).map(function (n) { return h('tr', null, h('td', { class: 'n' }, n), h('td', { class: 'v' }, S[n === 'i' ? 'i' : n])); })));
      var ic = h('div', { class: 'ir-col' }, h('h4', null, 'Routines d’interruption'));
      KEYS.forEach(function (k) {
        var a = S.active.filter(function (x) { return x.key === k; })[0];
        var lines = SRC[k].isr.slice(); if (!S.ack) lines[0] = '/* oubli d’acquitter */';
        var cb = codeBlock(['void ' + (k === 'exti0' ? 'EXTI0' : 'TIM2') + '_IRQHandler(void) {'].concat(lines.map(function (l) { return '  ' + l; }), ['}']), pc);
        cb.lines.forEach(function (l, i) { l.classList.toggle('hl', !!a && a === top && i === a.pc + 1); });
        ic.appendChild(cb.el);
      });
      var st = h('div', { class: 'ir-col' }, h('h4', null, 'Pile (SRAM)'));
      var sv = h('div', { class: 'stackv' });
      sv.appendChild(h('div', { class: 'base' }, 'sommet initial 0x2000 5000'));
      S.frames.forEach(function (f, i) {
        var base = 0x20005000 - 32 * (i + 1);
        var rows = [['xPSR', 28], ['PC', 24], ['LR', 20], ['R12', 16], ['R3', 12], ['R2', 8], ['R1', 4], ['R0', 0]];
        var fr_ = h('div', { class: 'frame' + (i === S.frames.length - 1 ? ' top' : '') }, h('div', { class: 'w' }, 'trame ' + (i + 1) + ' · interrompu : ' + f.ret));
        var gr = h('div', { class: 'fgrid' });
        rows.forEach(function (r) { gr.appendChild(h('div', { class: 'fi' }, h('span', { class: 'fa' }, hex(base + r[1], 8).replace('0x', '') + ' '), h('span', { class: r[0] === 'PC' ? 'fv rt' : 'fv' }, r[0] === 'PC' ? 'PC (retour)' : r[0]))); });
        fr_.appendChild(gr); sv.appendChild(fr_);
      });
      if (!S.frames.length) sv.appendChild(h('div', { style: 'padding:8px 0;font-size:21px;color:var(--muted)' }, 'Pile vide : aucune interruption en cours.'));
      sv.appendChild(h('div', { class: 'base' }, 'SP = ' + hex(0x20005000 - 32 * S.frames.length, 8)));
      st.appendChild(sv);
      var vt = h('table', { class: 'vt' }, h('tr', null, h('th', null, 'Table des vecteurs'), h('th', null, 'adresse')));
      KEYS.forEach(function (k) { vt.appendChild(h('tr', { class: S.vec === k ? 'me' : '' }, h('td', { class: 'mono' }, SRC[k].name + '_IRQHandler'), h('td', { class: 'mono' }, hex(SRC[k].vec, 4)))); });
      st.appendChild(vt);
      cols.append(mc, ic, st);
      logBox.innerHTML = S.log.length ? S.log.map(function (l) { return '• ' + esc(l); }).join('<br>') : 'Appuyez sur un bouton pour déclencher une interruption. Le programme principal tourne en continu.';
    }
    draw(); sched();
  };

  /* ======================================================================
     5. Timer : compteur, prescaler, auto-reload
     ====================================================================== */
  Sim.timer = function (sel) {
    var root = $(sel); root.classList.add('sim', 'tm'); root.innerHTML = '';
    var FCLK = 72e6, psc = 7199, arr = 9999, t = 0, paused = false, prevF = null;
    var cv = h('canvas'), g = setupCanvas(cv, 1060, 320);
    var rd = h('div', { class: 'tm-rd' }), pipe = h('div', { class: 'tm-pipe' });
    var cPSC = h('input', { type: 'number', min: 0, max: 65535, value: psc, 'aria-label': 'PSC' }), cARR = h('input', { type: 'number', min: 0, max: 65535, value: arr, 'aria-label': 'ARR' });
    var tgt = h('input', { type: 'number', min: 0.001, step: 'any', value: 1000, 'aria-label': 'Fréquence visée en Hz' });
    function clamp(x) { x = Math.round(+x); return isNaN(x) ? 0 : Math.max(0, Math.min(65535, x)); }
    function sync() { psc = clamp(cPSC.value); arr = clamp(cARR.value); }
    cPSC.addEventListener('input', function () { sync(); t = 0; refresh(); }); cARR.addEventListener('input', function () { sync(); t = 0; refresh(); });
    function setBoth(p, a) { prevF = freq(); psc = p; arr = a; cPSC.value = p; cARR.value = a; t = 0; refresh(); }
    function freq() { return FCLK / ((psc + 1) * (arr + 1)); }
    var presets = h('div', { class: 'row' }, h('span', { class: 'small' }, 'Cas types :'),
      btn('1 Hz', function () { setBoth(7199, 9999); }, 'sm'), btn('1 kHz', function () { setBoth(71, 999); }, 'sm'), btn('10 Hz', function () { setBoth(7199, 999); }, 'sm'), btn('50 Hz', function () { setBoth(71, 19999); }, 'sm'));
    var dbl = h('div', { class: 'row' }, h('span', { class: 'small' }, 'Test du doublement :'),
      btn('PSC + 1 × 2', function () { prevF = freq(); psc = Math.min(65535, (psc + 1) * 2 - 1); cPSC.value = psc; t = 0; refresh(); }, 'sm'),
      btn('ARR + 1 × 2', function () { prevF = freq(); arr = Math.min(65535, (arr + 1) * 2 - 1); cARR.value = arr; t = 0; refresh(); }, 'sm'),
      btn('PSC + 1 ÷ 2', function () { prevF = freq(); psc = Math.max(0, Math.round((psc + 1) / 2) - 1); cPSC.value = psc; t = 0; refresh(); }, 'sm'));
    var calc = h('div', { class: 'row' }, h('label', null, 'fréquence visée ', tgt, ' Hz'), btn('Calculer PSC et ARR', function () {
      var f = +tgt.value; if (!(f > 0)) return;
      var total = FCLK / f, best = null;
      for (var p = 0; p <= 65535; p++) { var q = total / (p + 1); if (q < 1) break; if (q <= 65536 && Math.abs(q - Math.round(q)) < 1e-9) { best = [p, Math.round(q) - 1]; break; } }
      if (!best) { for (var p2 = 0; p2 <= 65535; p2++) { var q2 = total / (p2 + 1); if (q2 <= 65536) { best = [p2, Math.max(0, Math.round(q2) - 1)]; break; } } }
      if (best) setBoth(best[0], best[1]);
    }, 'sm'));
    var ctrl = h('div', { class: 'tm-ctl' }, h('div', { class: 'row' }, h('label', null, 'PSC ', cPSC), h('label', null, 'ARR ', cARR), calc, btn('❚❚ Pause', function () { paused = !paused; this.textContent = paused ? '▶ Reprendre' : '❚❚ Pause'; })), h('div', { class: 'row' }, presets, dbl));
    root.append(h('div', { class: 'tm-top' }, h('div', { class: 'tm-cv' }, cv), rd), pipe, ctrl);

    function tvis() { var T = 1 / freq(); return T < 2 ? 2 : (T > 10 ? 10 : T); }
    function refresh() {
      var f = freq(), T = 1 / f, fcnt = FCLK / (psc + 1), v = tvis(), ratio = v / T;
      var note = ratio > 1.0001 ? 'ralenti × ' + fr(ratio, 0) : (ratio < 0.9999 ? 'accéléré × ' + fr(1 / ratio, 1) : 'temps réel');
      var dd = prevF != null ? '<div class="callout" style="font-size:26px;margin-top:10px">Avant : ' + fmtF(prevF) + ' → maintenant ' + fmtF(f) + ' (rapport ' + fr(f / prevF, 3) + ')</div>' : '';
      rd.innerHTML = '<h4>Formule</h4><div class="tm-f">f<sub>UEV</sub> = f<sub>horloge</sub> / ((PSC + 1) × (ARR + 1))</div>' +
        '<div class="tm-f2 mono">= ' + fr(FCLK) + ' / (' + fr(psc + 1) + ' × ' + fr(arr + 1) + ')</div>' +
        '<div class="tm-big">' + fmtF(f) + '</div><div class="small">période ' + fmtT(T) + ' · LED qui change à chaque débordement : cycle de ' + fmtT(2 * T) + '</div>' +
        '<table class="tbl tm-tbl"><tr><td>horloge du compteur</td><td class="mono num">' + fmtF(fcnt) + '</td></tr><tr><td>durée d’un pas du compteur</td><td class="mono num">' + fmtT(1 / fcnt) + '</td></tr><tr><td>animation</td><td class="mono num">' + note + '</td></tr></table>' + dd;
      pipe.innerHTML = '';
      ['72 MHz|horloge du timer', '÷ ' + fr(psc + 1) + '|prescaler (PSC + 1)', 'CNT : 0 → ' + fr(arr) + '|compteur 16 bits', 'CNT = ARR ?|comparaison', 'UEV|événement d’update', 'ISR : led ^= 1|interruption'].forEach(function (x, i) {
        var a = x.split('|'); pipe.appendChild(h('div', { class: 'tm-st st' + i }, h('b', { class: 'mono' }, a[0]), h('small', null, a[1])));
        if (i < 5) pipe.appendChild(h('div', { class: 'tm-ar' }, '▶'));
      });
    }
    function draw() {
      var W = 1060, H = 320, L = 128, R = 24, Tp = 34, B = 50, w = W - L - R, hh = H - Tp - B;
      var cAcc = css('--accent'), cLine = css('--line'), cMut = css('--muted'), cFg = css('--fg'), cOk = css('--ok');
      g.clearRect(0, 0, W, H);
      var V = tvis(), win = 3 * V;
      g.font = '600 22px Consolas, monospace'; g.fillStyle = cMut; g.textAlign = 'right';
      g.fillText('ARR = ' + fr(arr), L - 10, Tp + 6); g.fillText('0', L - 10, Tp + hh + 6);
      g.strokeStyle = cLine; g.lineWidth = 1.5; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(L, Tp); g.lineTo(W - R, Tp); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.moveTo(L, Tp + hh); g.lineTo(W - R, Tp + hh); g.stroke();
      // débordements
      var firstK = Math.max(1, Math.ceil((t - win) / V));
      for (var k = firstK; k * V <= t; k++) {
        var x = L + w - (t - k * V) / win * w;
        if (x < L) continue;
        g.strokeStyle = cOk; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(x, Tp - 6); g.lineTo(x, Tp + hh + 6); g.stroke(); g.setLineDash([]);
        g.fillStyle = cOk; g.textAlign = 'center'; g.font = '700 22px Consolas, monospace'; g.fillText('UEV', x, Tp - 12);
      }
      // dents de scie
      g.strokeStyle = cAcc; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); var started = false, prevPh = 0;
      for (var px = 0; px <= w; px += 2) {
        var tt = t - win + px / w * win; if (tt < 0) continue;
        var ph = ((tt / V) % 1 + 1) % 1, y = Tp + hh - ph * hh;
        if (!started || ph < prevPh) { if (started) { g.lineTo(L + px, Tp + hh); } g.moveTo(L + px, y); started = true; } else g.lineTo(L + px, y);
        prevPh = ph;
      }
      g.stroke();
      var ph0 = ((t / V) % 1), cnt = Math.min(arr, Math.floor(ph0 * (arr + 1)));
      g.fillStyle = cAcc; g.beginPath(); g.arc(L + w, Tp + hh - ph0 * hh, 9, 0, 7); g.fill();
      g.fillStyle = cFg; g.textAlign = 'right'; g.font = '700 22px Consolas, monospace'; g.fillText('CNT = ' + fr(cnt), L + w - 14, Tp + hh + 40);
      g.textAlign = 'left'; g.fillStyle = cMut; g.font = '600 22px "Open Sans", sans-serif'; g.fillText('temps →', L, Tp + hh + 40);
      // pipeline : flash de l'événement
      var since = t - Math.floor(t / V) * V, flash = since < 0.35 && t > 0.05;
      var sts = pipe.querySelectorAll('.tm-st'); if (sts.length === 6) { sts[3].classList.toggle('flash', flash); sts[4].classList.toggle('flash', flash); sts[5].classList.toggle('flash', flash && Math.floor(t / V) % 2 === 1); }
    }
    refresh();
    loop(root, function (dt) { if (!paused) t += dt; draw(); });
  };

  /* ======================================================================
     6. PWM : compteur, CCR, forme d'onde, LED et servo
     ====================================================================== */
  Sim.pwm = function (sel, opts) {
    opts = opts || {};
    var root = $(sel); root.classList.add('sim', 'pw'); if (opts.simple) root.classList.add('pw-s'); root.innerHTML = '';
    var FCLK = 72e6, P = { psc: 71, arr: 999, ccr: 250, mode: 1, center: false }, t = 0, paused = false;
    var cv = h('canvas'), g = setupCanvas(cv, 1060, 330);
    var inPSC = h('input', { type: 'number', min: 0, max: 65535, value: P.psc, 'aria-label': 'PSC' }), inARR = h('input', { type: 'number', min: 1, max: 65535, value: P.arr, 'aria-label': 'ARR' });
    var inCCR = h('input', { type: 'number', min: 0, max: 65535, value: P.ccr, 'aria-label': 'CCR' }), rngCCR = h('input', { type: 'range', min: 0, max: 1000, value: P.ccr, 'aria-label': 'CCR' });
    var rd = h('div', { class: 'pw-rd' });
    function cl(x, lo, hi) { x = Math.round(+x); if (isNaN(x)) x = lo; return Math.max(lo, Math.min(hi, x)); }
    function read() { P.psc = cl(inPSC.value, 0, 65535); P.arr = cl(inARR.value, 1, 65535); P.ccr = cl(inCCR.value, 0, 65535); rngCCR.max = P.arr + 1; rngCCR.value = P.ccr; t = 0; info(); }
    [inPSC, inARR, inCCR].forEach(function (e) { e.addEventListener('input', read); });
    rngCCR.addEventListener('input', function () { inCCR.value = rngCCR.value; read(); });
    function setP(o) { for (var k in o) P[k] = o[k]; inPSC.value = P.psc; inARR.value = P.arr; inCCR.value = P.ccr; rngCCR.max = P.arr + 1; rngCCR.value = P.ccr; t = 0; modeBtns(); info(); }
    var mb = h('div', { class: 'row' }), ab = h('div', { class: 'row' });
    function modeBtns() {
      mb.innerHTML = ''; ab.innerHTML = '';
      mb.append(h('span', { class: 'small' }, 'Mode :'), btn('PWM 1 (haut tant que CNT < CCR)', function () { setP({ mode: 1 }); }, 'sm' + (P.mode === 1 ? ' on' : '')), btn('PWM 2 (inversé)', function () { setP({ mode: 2 }); }, 'sm' + (P.mode === 2 ? ' on' : '')));
      ab.append(h('span', { class: 'small' }, 'Compteur :'), btn('alignement bord', function () { setP({ center: false }); }, 'sm' + (!P.center ? ' on' : '')), btn('alignement centré (monte et descend)', function () { setP({ center: true }); }, 'sm' + (P.center ? ' on' : '')));
    }
    var pres = h('div', { class: 'row' }, h('span', { class: 'small' }, 'Cas types :'),
      btn('LED 1 kHz · 25 %', function () { setP({ psc: 71, arr: 999, ccr: 250 }); }, 'sm'), btn('LED 1 kHz · 75 %', function () { setP({ psc: 71, arr: 999, ccr: 750 }); }, 'sm'),
      btn('Servo 0°', function () { setP({ psc: 71, arr: 19999, ccr: 1000, mode: 1, center: false }); }, 'sm'), btn('Servo 90°', function () { setP({ psc: 71, arr: 19999, ccr: 1500, mode: 1, center: false }); }, 'sm'), btn('Servo 180°', function () { setP({ psc: 71, arr: 19999, ccr: 2000, mode: 1, center: false }); }, 'sm'));
    var ctrl = opts.simple ? h('div', { class: 'tm-ctl' }, h('div', { class: 'row' }, h('label', null, 'ARR ', inARR), h('label', null, 'CCR ', inCCR, rngCCR), btn('❚❚ Pause', function () { paused = !paused; this.textContent = paused ? '▶ Reprendre' : '❚❚ Pause'; })),
      h('div', { class: 'row' }, h('span', { class: 'small' }, 'Essayer :'), btn('25 %', function () { setP({ arr: 999, ccr: 250 }); }, 'sm'), btn('50 %', function () { setP({ arr: 999, ccr: 500 }); }, 'sm'), btn('75 %', function () { setP({ arr: 999, ccr: 750 }); }, 'sm')))
      : h('div', { class: 'tm-ctl' }, h('div', { class: 'row' }, h('label', null, 'PSC ', inPSC), h('label', null, 'ARR ', inARR), h('label', null, 'CCR ', inCCR, rngCCR), btn('❚❚ Pause', function () { paused = !paused; this.textContent = paused ? '▶ Reprendre' : '❚❚ Pause'; })), h('div', { class: 'row' }, mb, ab), pres);
    root.append(h('div', { class: 'tm-top' }, h('div', { class: 'tm-cv' }, cv), rd), ctrl);

    function ticksPerPeriod() { return P.center ? 2 * P.arr : P.arr + 1; }
    function level(tau) {
      var cnt, N = ticksPerPeriod();
      if (P.center) cnt = tau <= P.arr ? tau : 2 * P.arr - tau; else cnt = Math.floor(tau);
      var hi = P.center ? cnt < P.ccr : cnt < P.ccr;
      if (P.mode === 2) hi = !hi;
      void N; return { cnt: cnt, hi: hi };
    }
    function duty() {
      var d = P.center ? Math.min(P.ccr, P.arr) / P.arr : Math.min(P.ccr, P.arr + 1) / (P.arr + 1);
      return P.mode === 1 ? d : 1 - d;
    }
    function info() {
      var Tc = (P.psc + 1) / FCLK, N = ticksPerPeriod(), T = N * Tc, f = 1 / T, d = duty(), bits = Math.log(P.arr + 1) / Math.LN2, pulse = d * T;
      var servo = f > 45 && f < 55 && pulse >= 0.0008 && pulse <= 0.0022 && P.mode === 1;
      var ang = servo ? Math.max(0, Math.min(180, (pulse - 0.001) / 0.001 * 180)) : null;
      rd.innerHTML = '<h4>Ce que fabrique le timer</h4><div class="tm-big">' + fmtF(f) + '</div><div class="small">période ' + fmtT(T) + '</div>' +
        '<div class="tm-big" style="color:var(--info)">' + fr(d * 100, 1) + ' %</div><div class="small">rapport cyclique' + (P.center ? ' = CCR / ARR' : ' = CCR / (ARR + 1)') + ' · impulsion ' + fmtT(pulse) + '</div>' +
        '<table class="tbl tm-tbl"><tr><td>niveaux de réglage</td><td class="mono num">' + fr(P.center ? P.arr : P.arr + 1) + '</td></tr><tr><td>résolution</td><td class="mono num">' + fr(bits, 1) + ' bits</td></tr></table>' +
        '<div class="pw-dev"><div class="pw-led" id="pwl-i"></div><small>LED à l’instant</small><div class="pw-led" id="pwl-a"></div><small>LED perçue (moyenne)</small>' +
        '<div class="pw-servo"><div class="pw-needle" style="transform:rotate(' + (ang == null ? -90 : ang - 90) + 'deg)"></div></div><small>' + (servo ? 'servo : ' + fr(ang, 0) + '°' : 'servo : hors plage (≈ 50 Hz, 1 à 2 ms)') + '</small></div>';
      if (opts.simple) { [].forEach.call(rd.querySelectorAll('.tm-tbl, .pw-servo'), function (e) { e.remove(); }); var dv = rd.querySelector('.pw-dev'); if (dv && dv.lastElementChild) dv.lastElementChild.remove(); }
    }
    function draw() {
      var W = 1060, H = 330, Lm = 100, Rm = 24, w = W - Lm - Rm;
      var cAcc = css('--accent'), cLine = css('--line'), cMut = css('--muted'), cInfo = css('--info'), cOk = css('--ok'), cFg = css('--fg');
      g.clearRect(0, 0, W, H);
      var N = ticksPerPeriod(), pers = 2, span = pers * N, topY = 24, topH = 120, botY = 196, botH = 70;
      g.font = '600 22px Consolas, monospace'; g.textAlign = 'right'; g.fillStyle = cMut;
      g.fillText('ARR', Lm - 10, topY + 6); g.fillText('0', Lm - 10, topY + topH + 6);
      g.strokeStyle = cLine; g.lineWidth = 1.5; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(Lm, topY); g.lineTo(W - Rm, topY); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.moveTo(Lm, topY + topH); g.lineTo(W - Rm, topY + topH); g.stroke();
      // compteur
      g.strokeStyle = cAcc; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath();
      for (var i = 0; i <= 400; i++) {
        var tau = (i / 400) * span, ph = tau % N, c = P.center ? (ph <= P.arr ? ph : 2 * P.arr - ph) : ph, x = Lm + i / 400 * w, y = topY + topH - Math.min(1, c / P.arr) * topH;
        if (!P.center && i > 0 && ph < ((i - 1) / 400 * span) % N) { g.lineTo(x, topY + topH); g.moveTo(x, y); } else if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
      // CCR
      var yc = topY + topH - Math.min(1, P.ccr / P.arr) * topH;
      g.strokeStyle = cInfo; g.lineWidth = 3; g.beginPath(); g.moveTo(Lm, yc); g.lineTo(W - Rm, yc); g.stroke();
      g.fillStyle = cInfo; g.textAlign = 'left'; g.font = '700 24px Consolas, monospace'; g.fillText('CCR = ' + fr(P.ccr), Lm + 8, Math.max(topY + 20, yc - 10));
      // sortie
      g.strokeStyle = cOk; g.lineWidth = 5; g.beginPath(); var prev = null;
      for (var j = 0; j <= 800; j++) {
        var tj = (j / 800) * span - 1e-9, lv = level(tj % N).hi, xx = Lm + j / 800 * w, yy = lv ? botY : botY + botH;
        if (prev === null) g.moveTo(xx, yy); else { if (lv !== prev) g.lineTo(xx, prev ? botY : botY + botH); g.lineTo(xx, yy); } prev = lv;
      }
      g.stroke();
      g.fillStyle = cMut; g.font = '600 22px "Open Sans", sans-serif'; g.textAlign = 'right'; g.fillText('sortie', Lm - 10, botY + botH / 2 + 6);
      g.fillText('1', Lm - 10, botY + 6); g.fillText('0', Lm - 10, botY + botH + 6);
      for (var p = 1; p < pers; p++) { var xp = Lm + p / pers * w; g.strokeStyle = cLine; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(xp, topY - 6); g.lineTo(xp, botY + botH + 14); g.stroke(); g.setLineDash([]); }
      // curseur
      var cyc = 6, frac = (t % cyc) / cyc, xcur = Lm + frac * w, tcur = frac * span, lc = level(tcur % N);
      g.strokeStyle = cFg; g.globalAlpha = .55; g.lineWidth = 2; g.beginPath(); g.moveTo(xcur, topY - 6); g.lineTo(xcur, botY + botH + 14); g.stroke(); g.globalAlpha = 1;
      var cy = P.center ? (tcur % N <= P.arr ? tcur % N : 2 * P.arr - tcur % N) : Math.floor(tcur % N);
      g.fillStyle = cAcc; g.beginPath(); g.arc(xcur, topY + topH - Math.min(1, cy / P.arr) * topH, 9, 0, 7); g.fill();
      g.fillStyle = lc.hi ? cOk : cMut; g.beginPath(); g.arc(xcur, lc.hi ? botY : botY + botH, 9, 0, 7); g.fill();
      g.fillStyle = cMut; g.textAlign = 'left'; g.font = '600 22px "Open Sans", sans-serif'; g.fillText('deux périodes affichées, en ralenti', Lm, H - 12);
      var li = $('#pwl-i', rd), la = $('#pwl-a', rd);
      if (li) li.classList.toggle('lit', lc.hi); if (la) la.style.opacity = (0.12 + 0.88 * duty()).toFixed(2);
    }
    modeBtns(); read(); setP({});
    loop(root, function (dt) { if (!paused) t += dt; draw(); });
  };
})();
