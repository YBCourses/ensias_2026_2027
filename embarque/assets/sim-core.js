/* Bibliothèque de simulations, partie 1 : outils communs, quiz, carte mémoire, atelier de bits, volatile.
   Même contrat visuel partout : un état visible, des étapes que l'on peut jouer une par une, des transitions douces. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var Sim = window.Sim = window.Sim || {};

  function $(s, r) { return typeof s === 'string' ? (r || document).querySelector(s) : s; }
  function h(tag, attrs) {
    var e = document.createElement(tag), a = attrs || {};
    for (var k in a) {
      var v = a[k];
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(e, x); }); return; }
    e.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  function sv(tag, attrs) {
    var e = document.createElementNS(NS, tag), a = attrs || {};
    for (var k in a) e.setAttribute(k, a[k]);
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function hex(n, w) { return '0x' + (n >>> 0).toString(16).toUpperCase().padStart(w == null ? 8 : w, '0'); }
  function hexg(n) { var s = (n >>> 0).toString(16).toUpperCase().padStart(8, '0'); return '0x' + s.slice(0, 4) + ' ' + s.slice(4); }
  function btn(label, fn, cls) { return h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, label); }
  function fr(n, d) { return Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d == null ? 0 : d }); }
  function visible(el) { return !!(el && el.offsetParent !== null); }
  function loop(el, fn) {
    var last = performance.now();
    function f(t) {
      var dt = Math.min(0.1, (t - last) / 1000); last = t;
      if (visible(el)) fn(dt, t / 1000);
      requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }

  /* ---------- Coloration du C et de l'assembleur ---------- */
  var CKW = /\b(void|uint32_t|uint16_t|uint8_t|int|unsigned|volatile|static|const|while|for|if|else|return|define|include|struct|typedef|__IO)\b/g;
  function pc(t) {
    var i = t.indexOf('//'), code = i < 0 ? t : t.slice(0, i), cm = i < 0 ? '' : t.slice(i);
    var out = esc(code).replace(/\b(0x[0-9A-Fa-f]+u?)\b/g, '<span class="y">$1</span>').replace(CKW, '<span class="k">$1</span>');
    return out + (cm ? '<span class="cm">' + esc(cm) + '</span>' : '');
  }
  function asm(t) {
    var i = t.indexOf(';'), code = i < 0 ? t : t.slice(0, i), cm = i < 0 ? '' : t.slice(i);
    var out = esc(code).replace(/^(\s*)(\w+:)?(\s*)([A-Z]{2,6})\b/, function (m, a, lab, b, mn) {
      return a + (lab ? '<span class="y">' + lab + '</span>' : '') + b + '<span class="k">' + mn + '</span>';
    });
    return out + (cm ? '<span class="cm">' + esc(cm) + '</span>' : '');
  }
  function codeBlock(lines, fmt) {
    var f = fmt || pc, el = h('div', { class: 'code' });
    var els = lines.map(function (t, i) {
      var l = h('div', { class: 'ln' }, h('span', { class: 'no' }, i + 1), h('span', { class: 'tx', html: f(t) }));
      el.appendChild(l); return l;
    });
    return { el: el, lines: els };
  }
  function codeFree(lines, fmt) {
    var f = fmt || pc;
    return h('div', { class: 'code free', html: lines.map(f).join('\n') });
  }

  /* ---------- Lecteur d'étapes ---------- */
  function stepper(total, render, o) {
    o = o || {};
    var idx = 0, timer = null, delay = o.delay || 1000, T = typeof total === 'function' ? total : function () { return total; };
    var play = btn('▶ Lecture', toggle, 'pri'), pos = h('span', { class: 'small' });
    var sel = o.noSpeed ? null : h('select', { 'aria-label': 'Vitesse', onchange: function () { delay = +sel.value; if (timer) { stop(); start(); } } },
      h('option', { value: Math.round(delay * 1.6) }, 'Lent'), h('option', { value: delay, selected: true }, 'Normal'), h('option', { value: Math.round(delay * .5) }, 'Rapide'));
    var el = h('div', { class: 'ctl' },
      btn('⏮ Début', function () { stop(); go(0); }), btn('◀ Précédent', function () { stop(); go(idx - 1); }),
      play, btn('Suivant ▶', function () { stop(); go(idx + 1); }), sel, pos);
    function go(i) { idx = Math.max(0, Math.min(T() - 1, i)); render(idx); pos.textContent = 'étape ' + (idx + 1) + ' / ' + T(); }
    function start() { play.textContent = '❚❚ Pause'; go(idx + 1); timer = setInterval(function () { if (idx >= T() - 1) stop(); else go(idx + 1); }, delay); }
    function stop() { if (timer) clearInterval(timer); timer = null; play.textContent = '▶ Lecture'; }
    function toggle() { if (timer) stop(); else { if (idx >= T() - 1) go(0); start(); } }
    go(0);
    return { el: el, go: go, stop: stop, idx: function () { return idx; }, refresh: function () { go(idx); }, reset: function () { stop(); go(0); } };
  }

  /* ---------- Quiz ---------- */
  function quiz(sel, c) {
    var root = $(sel); root.classList.add('quiz'); root.innerHTML = '';
    var why = h('div', { class: 'why', html: '<b class="ok">Explication.</b> ' + c.why });
    var opts = h('div', { class: 'opts' });
    var done = false;
    c.opts.forEach(function (t, i) {
      var b = h('button', { class: 'opt', type: 'button' }, h('span', { class: 'l' }, 'ABCD'[i]), h('span', { html: t }));
      b.addEventListener('click', function () {
        if (done) return;
        if (i === c.ans) { done = true; b.classList.add('good'); why.classList.add('open'); }
        else { b.classList.add('wrong'); b.disabled = true; }
      });
      opts.appendChild(b);
    });
    root.append(h('div', { class: 'q', html: c.q }), opts, why);
  }

  /* ======================================================================
     1. Carte mémoire du STM32F103 et accès à un registre
     ====================================================================== */
  var REGIONS = [
    { id: 'ppb', name: 'Cœur Cortex-M3', a: 0xE0000000, b: 0xE00FFFFF, col: '--c-core', info: 'Les registres du cœur lui-même : SysTick à 0xE000 E010, NVIC à 0xE000 E100.' },
    { id: 'per', name: 'Périphériques', a: 0x40000000, b: 0x40023FFF, col: '--c-per', info: 'Chaque périphérique est un petit bloc de registres : une rangée de cases mémoire.' },
    { id: 'sram', name: 'SRAM (20 Ko)', a: 0x20000000, b: 0x20004FFF, col: '--c-ram', info: 'Variables, tas et pile. La pile démarre tout en haut : SP = 0x2000 5000 au reset, puis elle descend.' },
    { id: 'sys', name: 'Mémoire système', a: 0x1FFFF000, b: 0x1FFFF7FF, col: '--muted', info: 'Le bootloader écrit par ST en usine (il permet de programmer la puce par UART).' },
    { id: 'flash', name: 'Flash (64 Ko)', a: 0x08000000, b: 0x0800FFFF, col: '--c-flash', info: 'Votre programme, la table des vecteurs et les constantes. Au démarrage, le cœur lit le premier mot (valeur initiale de SP) à 0x0800 0000.' },
    { id: 'alias', name: 'Alias de boot', a: 0x00000000, b: 0x0007FFFF, col: '--muted', info: 'Selon les broches BOOT0 et BOOT1, cette zone est un miroir de la Flash, de la mémoire système ou de la SRAM. C’est là que le cœur cherche la table des vecteurs au démarrage.' }
  ];
  var GPIO_REGS = [['CRL', 0x00], ['CRH', 0x04], ['IDR', 0x08], ['ODR', 0x0C], ['BSRR', 0x10], ['BRR', 0x14]];
  var PERIPHS = [
    { n: 'TIM2', b: 0x40000000, bus: 'APB1', r: [['CR1', 0x00], ['DIER', 0x0C], ['SR', 0x10], ['CNT', 0x24], ['PSC', 0x28], ['ARR', 0x2C], ['CCR1', 0x34]] },
    { n: 'USART2', b: 0x40004400, bus: 'APB1', r: [['SR', 0x00], ['DR', 0x04], ['BRR', 0x08], ['CR1', 0x0C]] },
    { n: 'EXTI', b: 0x40010400, bus: 'APB2', r: [['IMR', 0x00], ['RTSR', 0x08], ['PR', 0x14]] },
    { n: 'GPIOA', b: 0x40010800, bus: 'APB2', r: GPIO_REGS },
    { n: 'GPIOB', b: 0x40010C00, bus: 'APB2', r: GPIO_REGS },
    { n: 'GPIOC', b: 0x40011000, bus: 'APB2', r: GPIO_REGS },
    { n: 'ADC1', b: 0x40012400, bus: 'APB2', r: [['SR', 0x00], ['CR1', 0x04], ['CR2', 0x08], ['DR', 0x4C]] },
    { n: 'TIM1', b: 0x40012C00, bus: 'APB2', r: [['CR1', 0x00], ['CNT', 0x24], ['PSC', 0x28], ['ARR', 0x2C]] },
    { n: 'USART1', b: 0x40013800, bus: 'APB2', r: [['SR', 0x00], ['DR', 0x04], ['BRR', 0x08], ['CR1', 0x0C]] },
    { n: 'DMA1', b: 0x40020000, bus: 'AHB', r: [['ISR', 0x00], ['IFCR', 0x04]] },
    { n: 'RCC', b: 0x40021000, bus: 'AHB', r: [['CR', 0x00], ['CFGR', 0x04], ['APB2ENR', 0x18], ['APB1ENR', 0x1C]] }
  ];
  function regionOf(a) {
    for (var i = 0; i < REGIONS.length; i++) if (a >= REGIONS[i].a && a <= REGIONS[i].b) return REGIONS[i];
    return null;
  }

  Sim.memmap = function (sel) {
    var root = $(sel); root.classList.add('sim', 'mm'); root.innerHTML = '';
    var MEM = {};
    PERIPHS.forEach(function (p) { p.r.forEach(function (r) { MEM[p.b + r[1]] = (p.n.indexOf('GPIO') === 0 && r[0].indexOf('CR') === 0) ? 0x44444444 : 0; }); });
    var selRegion = 'per', selPer = 'GPIOC', selReg = 'ODR', busy = false, lastVal = null;

    var left = h('div', { class: 'mm-left' }), right = h('div', { class: 'mm-right' });
    root.append(left, right);

    function drawLeft() {
      left.innerHTML = '';
      left.appendChild(h('div', { class: 'small mm-axis' }, 'Adresses hautes'));
      REGIONS.forEach(function (r) {
        var b = h('button', { class: 'reg' + (r.id === selRegion ? ' sel' : ''), type: 'button', style: '--rc: var(' + r.col + ')', onclick: function () { selRegion = r.id; draw(); } },
          h('b', null, r.name), h('span', { class: 'mono' }, hexg(r.a)));
        left.appendChild(b);
      });
      left.appendChild(h('div', { class: 'small mm-axis' }, 'Adresses basses (blocs pas à l’échelle)'));
      left.appendChild(drawDecode());
    }
    function curPer() { return PERIPHS.filter(function (p) { return p.n === selPer; })[0]; }
    function curRegDef() { var p = curPer(); return p.r.filter(function (r) { return r[0] === selReg; })[0] || p.r[0]; }

    function fly(dir, label, then) {
      if (busy) return; busy = true;
      var dot = $('.mm-dot', right), lab = $('.mm-pk', right);
      if (!dot) { busy = false; then(); return; }
      lab.textContent = label;
      dot.style.transition = 'none'; dot.style.left = dir === 'w' ? '0%' : '100%'; dot.style.opacity = 1;
      void dot.offsetWidth;
      dot.style.transition = 'left .95s cubic-bezier(.4,.1,.3,1)'; dot.style.left = dir === 'w' ? '100%' : '0%';
      setTimeout(function () { dot.style.opacity = 0; busy = false; then(); }, 1000);
    }

    function drawRight() {
      right.innerHTML = '';
      var r = REGIONS.filter(function (x) { return x.id === selRegion; })[0];
      right.appendChild(h('div', { class: 'mm-head' }, h('h4', null, r.name), h('div', { class: 'mono small' }, hexg(r.a) + '  →  ' + hexg(r.b))));
      right.appendChild(h('div', { class: 'txt2' }, r.info));
      if (selRegion !== 'per') {
        right.appendChild(h('div', { class: 'callout', style: 'margin-top:14px;font-size:28px' }, 'Pour piloter une LED, ce sont les registres des périphériques qui comptent. Cliquez sur « Périphériques ».'));
        return;
      }
      var chips = h('div', { class: 'chips' });
      PERIPHS.forEach(function (p) {
        chips.appendChild(h('button', { class: 'chip' + (p.n === selPer ? ' sel' : ''), type: 'button', onclick: function () { selPer = p.n; selReg = p.r[0][0]; if (p.n === 'GPIOC') selReg = 'ODR'; drawRight(); } },
          h('b', null, p.n), h('small', null, hexg(p.b))));
      });
      right.appendChild(chips);
      var p = curPer(), rd = curRegDef();
      var tbl = h('table', { class: 'tbl regs' }, h('tr', null, h('th', null, 'Registre'), h('th', null, 'Décalage'), h('th', null, 'Adresse = base + décalage'), h('th', { class: 'num' }, 'Valeur')));
      p.r.forEach(function (x) {
        var a = p.b + x[1];
        tbl.appendChild(h('tr', { class: x[0] === rd[0] ? 'me' : '', onclick: function () { selReg = x[0]; drawRight(); } },
          h('td', { class: 'mono' }, p.n + '_' + x[0]), h('td', { class: 'mono' }, '+' + hex(x[1], 2)), h('td', { class: 'mono' }, hexg(a)), h('td', { class: 'mono num' }, hex(MEM[a]))));
      });
      right.appendChild(tbl);

      var addr = p.b + rd[1];
      var inp = h('input', { type: 'text', value: lastVal == null ? '0x00002000' : lastVal, size: 12, 'aria-label': 'Valeur hexadécimale', class: 'mono' });
      var acc = h('div', { class: 'acc-panel' });
      var track = h('div', { class: 'mm-track' }, h('div', { class: 'mm-end' }, 'CPU'), h('div', { class: 'mm-line' }, h('div', { class: 'mm-dot' }, h('span', { class: 'mm-pk' }, ''))), h('div', { class: 'mm-end tgt' }, p.n + '_' + rd[0], h('small', null, hexg(addr))));
      var cline = h('div', { class: 'code free sm', html: '' });
      function setCode(kind, v) {
        var L = ['#define ' + p.n + '_' + rd[0] + '  (*(volatile uint32_t *)' + hex(addr) + ')'];
        if (kind === 'w') L.push(p.n + '_' + rd[0] + ' = ' + v + ';   // STR : écrire');
        else if (kind === 'r') L.push('x = ' + p.n + '_' + rd[0] + ';   // LDR : lire');
        else L.push('// choisissez Écrire ou Lire');
        L.push('// même case, vue en structure :  ' + p.n + '->' + rd[0]);
        cline.innerHTML = L.map(pc).join('\n');
      }
      setCode('n');
      function parse() { var v = parseInt(inp.value.replace(/\s|_/g, ''), 16); return isNaN(v) ? null : (v >>> 0); }
      var wb = btn('Écrire (STR)', function () {
        var v = parse(); if (v == null) return; lastVal = inp.value;
        setCode('w', hex(v)); fly('w', hex(v), function () { MEM[addr] = v; drawRight(); setCode('w', hex(v)); });
      }, 'pri');
      var rb = btn('Lire (LDR)', function () {
        setCode('r'); fly('r', hex(MEM[addr]), function () { $('.mm-got', right).textContent = 'valeur lue : ' + hex(MEM[addr]); });
      });
      acc.append(track, h('div', { class: 'ctl' }, h('label', null, 'valeur ', inp), wb, rb, h('span', { class: 'mono mm-got' }, '')), cline);
      right.appendChild(acc);
    }
    function drawDecode() {
      var inp = h('input', { type: 'text', value: root._dec || '0x40011000', size: 14, class: 'mono', 'aria-label': 'Adresse à décoder' });
      var out = h('span', { class: 'dec-out' });
      function upd() {
        root._dec = inp.value;
        var a = parseInt(inp.value.replace(/\s|_/g, ''), 16);
        if (isNaN(a)) { out.textContent = 'adresse invalide'; return; }
        a >>>= 0;
        var pp = PERIPHS.filter(function (p) { return a >= p.b && a < p.b + 0x400; })[0];
        var rg = regionOf(a);
        if (pp) {
          var off = a - pp.b, rr = pp.r.filter(function (x) { return x[1] === off; })[0];
          out.innerHTML = '→ <b>' + pp.n + '</b>' + (rr ? ' , registre <b>' + rr[0] + '</b>' : ' , décalage +' + hex(off, 2)) + ' (bus ' + pp.bus + ')';
        } else if (rg) out.innerHTML = '→ zone <b>' + rg.name + '</b>';
        else out.innerHTML = '→ <b class="bad">zone non utilisée</b>';
      }
      inp.addEventListener('input', upd); upd();
      return h('div', { class: 'decode' }, h('span', { class: 'small' }, 'Qui répond à l’adresse ?'), inp, out);
    }
    function draw() { drawLeft(); drawRight(); }
    draw();
  };

  /* ======================================================================
     2a. Atelier de bits
     ====================================================================== */
  function bitsRow(val, o) {
    o = o || {};
    var wrap = h('div', { class: 'bitrow' });
    for (var g = 7; g >= 0; g--) {
      var grp = h('div', { class: 'nib' });
      for (var k = 3; k >= 0; k--) {
        (function (n) {
          var b = (val >>> n) & 1, ch = o.chg ? ((o.chg >>> n) & 1) : 0, mk = o.mask ? ((o.mask >>> n) & 1) : 0;
          var c = h('div', { class: 'bit b' + b + (ch ? ' chg' : '') + (mk && o.showMask ? ' m' : ''), title: 'bit ' + n }, String(b));
          if (o.click) c.addEventListener('click', function () { o.click(n); });
          grp.appendChild(c);
        })(g * 4 + k);
      }
      wrap.appendChild(grp);
    }
    return wrap;
  }
  function bitIdx() {
    var wrap = h('div', { class: 'bitrow idx' });
    for (var g = 7; g >= 0; g--) {
      var grp = h('div', { class: 'nib' });
      for (var k = 3; k >= 0; k--) grp.appendChild(h('div', { class: 'bi' }, g * 4 + k));
      wrap.appendChild(grp);
    }
    return wrap;
  }
  Sim.bitRow = bitsRow; Sim.bitIdx = bitIdx;

  Sim.bits = function (sel, o) {
    o = o || {};
    var root = $(sel); root.classList.add('sim', 'bw'); root.innerHTML = '';
    var R = o.R != null ? o.R >>> 0 : 0x44444444, n = o.n != null ? o.n : 20, v = o.v != null ? o.v : 2, op = o.op || 'field', wrong = false;
    var rname = o.name || 'R';
    var OPS = [['set', 'Mettre à 1'], ['clear', 'Mettre à 0'], ['toggle', 'Inverser'], ['test', 'Tester'], ['field', 'Écrire un champ']];
    if (o.noField) OPS.pop();
    var view = h('div', { class: 'bw-view' }), ctl = h('div', { class: 'bw-ctl' });
    root.append(ctl, view);

    function calc() {
      var m = (1 << n) >>> 0, nn = n, r = { mask: m, name: '' };
      if (op === 'set') { r.after = (R | m) >>> 0; r.expr = rname + ' |= (1u << ' + n + ');'; r.bad = rname + ' = (1u << ' + n + ');'; r.badv = m; r.say = 'OU avec un masque : seul le bit ' + n + ' passe à 1, les autres ne bougent pas.'; r.mname = '1 << ' + n; }
      else if (op === 'clear') { r.mask = (~m) >>> 0; r.after = (R & r.mask) >>> 0; r.expr = rname + ' &= ~(1u << ' + n + ');'; r.bad = rname + ' = ~(1u << ' + n + ');'; r.badv = r.mask; r.say = 'ET avec le masque inversé : seul le bit ' + n + ' passe à 0.'; r.mname = '~(1 << ' + n + ')'; }
      else if (op === 'toggle') { r.after = (R ^ m) >>> 0; r.expr = rname + ' ^= (1u << ' + n + ');'; r.bad = rname + ' = (1u << ' + n + ');'; r.badv = m; r.say = 'OU exclusif : le bit ' + n + ' change d’état à chaque exécution.'; r.mname = '1 << ' + n; }
      else if (op === 'test') { r.after = R; r.expr = 'if (' + rname + ' & (1u << ' + n + ')) { … }'; r.bad = ''; r.badv = R; r.say = 'ET avec le masque : le résultat est non nul si le bit ' + n + ' vaut 1. Le registre n’est pas modifié.'; r.mname = '1 << ' + n; r.bit = (R >>> n) & 1; }
      else { nn = Math.min(n, 28); var fm = (0xF << nn) >>> 0; r.mask = fm; r.after = (((R & ~fm) | ((v & 0xF) << nn)) >>> 0); r.expr = rname + ' = (' + rname + ' & ~(0xFu << ' + nn + ')) | (0x' + v.toString(16).toUpperCase() + 'u << ' + nn + ');'; r.bad = rname + ' = (0x' + v.toString(16).toUpperCase() + 'u << ' + nn + ');'; r.badv = ((v & 0xF) << nn) >>> 0; r.say = 'On efface d’abord le champ de 4 bits (ET avec ~masque), puis on y écrit la valeur (OU). Les 28 autres bits sont intacts.'; r.mname = '0xF << ' + nn; }
      return r;
    }
    function render(applied) {
      var c = calc(), shown = wrong ? c.badv : c.after, before = R;
      var chg = (before ^ shown) >>> 0;
      view.innerHTML = '';
      view.appendChild(h('div', { class: 'bw-line' }, h('span', { class: 'bw-lab' }, ''), bitIdx()));
      view.appendChild(h('div', { class: 'bw-line' }, h('span', { class: 'bw-lab' }, rname + ' avant'), bitsRow(before, { click: function (k) { R = (R ^ (1 << k)) >>> 0; render(); } }), h('span', { class: 'mono bw-hex' }, hex(before))));
      if (op !== 'test' || true) view.appendChild(h('div', { class: 'bw-line' }, h('span', { class: 'bw-lab' }, 'masque'), bitsRow(c.mask, { showMask: true, mask: op === 'field' || op === 'clear' ? 0 : c.mask }), h('span', { class: 'mono bw-hex' }, hex(c.mask))));
      view.appendChild(h('div', { class: 'bw-line' }, h('span', { class: 'bw-lab' }, rname + ' après'), bitsRow(shown, { chg: applied ? 0 : chg }), h('span', { class: 'mono bw-hex' }, hex(shown))));
      var msg = h('div', { class: 'bw-msg' });
      if (op === 'test') msg.innerHTML = '<b>Résultat du test :</b> le bit ' + n + ' vaut <b class="' + (c.bit ? 'ok' : 'bad') + '">' + c.bit + '</b>. ' + c.say;
      else if (wrong) msg.innerHTML = '<b class="bad">Mauvaise méthode.</b> Écrire <span class="mono">' + esc(c.bad) + '</span> écrase tous les autres bits : <b>' + (before ^ shown ? 'des bits voisins changent aussi</b> (en couleur).' : 'ici rien ne change, mais c’est le hasard.</b>');
      else msg.innerHTML = c.say;
      view.appendChild(msg);
      view.appendChild(h('div', { class: 'code free', html: pc(wrong && c.bad ? c.bad : c.expr) }));
      var row = h('div', { class: 'ctl' });
      if (op !== 'test') row.appendChild(btn('Appliquer', function () { R = shown; render(true); }, 'pri'));
      row.appendChild(btn('Remettre ' + (o.rstName || 'la valeur initiale'), function () { R = o.R != null ? o.R >>> 0 : 0x44444444; render(); }));
      view.appendChild(row);
    }
    function drawCtl() {
      ctl.innerHTML = '';
      var ops = h('div', { class: 'row' });
      OPS.forEach(function (x) { ops.appendChild(btn(x[1], function () { op = x[0]; drawCtl(); render(); }, op === x[0] ? 'on' : '')); });
      var s1 = h('input', { type: 'range', min: 0, max: 31, value: n, 'aria-label': 'Numéro du bit', oninput: function () { n = +s1.value; $('.nv', ctl).textContent = n; render(); } });
      var line = h('div', { class: 'row' }, h('label', null, 'bit n = ', h('b', { class: 'nv mono' }, n), s1));
      if (op === 'field') {
        var s2 = h('input', { type: 'range', min: 0, max: 15, value: v, 'aria-label': 'Valeur du champ', oninput: function () { v = +s2.value; $('.vv', ctl).textContent = '0x' + v.toString(16).toUpperCase(); render(); } });
        line.appendChild(h('label', null, 'valeur = ', h('b', { class: 'vv mono' }, '0x' + v.toString(16).toUpperCase()), s2));
      }
      var cb = h('input', { type: 'checkbox', onchange: function () { wrong = cb.checked; render(); } }); cb.checked = wrong;
      line.appendChild(h('label', null, cb, ' essayer la mauvaise méthode « ' + rname + ' = … »'));
      ctl.append(ops, line);
    }
    drawCtl(); render();
  };

  /* ======================================================================
     2b. La course volatile : sans, le compilateur relit une copie
     ====================================================================== */
  Sim.volatileRace = function (sel) {
    var root = $(sel); root.classList.add('sim', 'vr'); root.innerHTML = '';
    var vol = true, mem = 0, r3 = null, pc_ = 0, steps = 0, exited = false, timer = null, ledOn = false, passes = 0;
    var CSRC_V = ['volatile uint8_t flag;   // écrit par l’ISR', '', 'while (flag == 0) { }   // attendre', 'LED_ON();'];
    var CSRC_N = ['uint8_t flag;            // écrit par l’ISR', '', 'while (flag == 0) { }   // attendre', 'LED_ON();'];
    var ASM_V = ['loop:  LDRB r3, [r2]    ; relire flag', '       CMP   r3, #0', '       BEQ   loop       ; flag = 0 ?', '       BL    LED_ON'];
    var ASM_N = ['       LDRB r3, [r2]    ; lu 1 seule fois', 'loop:  CMP   r3, #0    ; copie r3', '       BEQ   loop       ; r3 inchangé', '       BL    LED_ON'];
    var ctl = h('div', { class: 'ctl' });
    var cbox = h('div'), abox = h('div'), stateBox = h('div', { class: 'vr-state' }), msg = h('div', { class: 'note' });
    var play = btn('▶ Lecture', function () { if (timer) stop(); else start(); }, 'pri');
    var vcb = h('input', { type: 'checkbox', checked: 'checked', onchange: function () { vol = vcb.checked; reset(); } });
    var irq = btn('⚡ L’ISR met flag = 1', function () { mem = 1; draw(true); });
    ctl.append(h('label', null, vcb, ' déclaré ', h('b', { class: 'mono' }, 'volatile')), play, irq, btn('↺ Recommencer', function () { reset(); }));
    root.append(h('div', { class: 'vr-grid' }, h('div', null, h('h4', null, 'Le C écrit'), cbox), h('div', null, h('h4', null, 'Ce que le processeur exécute (simplifié)'), abox), stateBox), msg, ctl);

    function reset() { stop(); mem = 0; r3 = null; pc_ = 0; steps = 0; exited = false; ledOn = false; passes = 0; draw(); }
    function stop() { if (timer) clearInterval(timer); timer = null; play.textContent = '▶ Lecture'; }
    function start() { play.textContent = '❚❚ Pause'; timer = setInterval(step, 620); }
    function step() {
      if (exited) { stop(); return; }
      steps++;
      var a = ASM_V; // même taille
      if (vol) {
        if (pc_ === 0) { r3 = mem; pc_ = 1; }
        else if (pc_ === 1) { pc_ = 2; }
        else if (pc_ === 2) { if (r3 === 0) { pc_ = 0; passes++; } else pc_ = 3; }
        else if (pc_ === 3) { exited = true; ledOn = true; stop(); }
      } else {
        if (pc_ === 0) { r3 = mem; pc_ = 1; }
        else if (pc_ === 1) { pc_ = 2; }
        else if (pc_ === 2) { if (r3 === 0) { pc_ = 1; passes++; } else pc_ = 3; }
        else if (pc_ === 3) { exited = true; ledOn = true; stop(); }
      }
      draw(); void a;
    }
    function draw(flash) {
      cbox.innerHTML = ''; abox.innerHTML = '';
      cbox.appendChild(codeBlock(vol ? CSRC_V : CSRC_N, pc).el);
      var cb = codeBlock(vol ? ASM_V : ASM_N, asm);
      cb.lines.forEach(function (l, i) { l.classList.toggle('hl', i === pc_ && !exited); });
      abox.appendChild(cb.el);
      stateBox.innerHTML = '';
      var memCell = h('div', { class: 'cellbox ram' + (flash ? ' flash' : '') }, h('small', null, 'flag en SRAM'), h('b', { class: 'mono' }, mem));
      var regCell = h('div', { class: 'cellbox reg' + (!vol && r3 !== null && r3 !== mem ? ' stale' : '') }, h('small', null, 'registre r3 (copie)'), h('b', { class: 'mono' }, r3 === null ? '—' : r3));
      var led = h('div', { class: 'cellbox led' + (ledOn ? ' on' : '') }, h('small', null, 'LED'), h('b', null, ledOn ? 'allumée' : 'éteinte'));
      stateBox.append(memCell, h('div', { class: 'vr-arrow' }, (vol ? (pc_ === 0 && steps ? '◂ relit' : '') : (steps === 1 ? '◂ copie une fois' : ''))), regCell, led);
      if (exited) msg.innerHTML = '<b class="ok">Sortie de boucle.</b> Le processeur a revu flag = 1, la LED s’allume.';
      else if (!vol && mem === 1 && r3 === 0) msg.innerHTML = '<b class="bad">Bloqué.</b> flag vaut 1 en mémoire, mais la boucle ne relit jamais la mémoire : elle compare toujours r3 = 0. Le compilateur a le droit de le faire, car rien dans la boucle ne modifie flag.';
      else if (mem === 1 && vol) msg.innerHTML = 'flag = 1 est en mémoire. Au prochain tour, <b>LDRB relit la mémoire</b> et voit le 1.';
      else msg.innerHTML = vol ? 'Chaque tour de boucle commence par <b>LDRB</b> : la valeur est relue en mémoire. Lancez la lecture, puis déclenchez l’ISR.' : 'Sans <b>volatile</b>, le compilateur lit flag une fois et réutilise r3. Lancez la lecture, puis déclenchez l’ISR.';
    }
    draw();
  };

  Sim.pc = pc; Sim.asm = asm; Sim.codeBlock = codeBlock; Sim.codeFree = codeFree; Sim.stepper = stepper; Sim.quiz = quiz;
  Sim._u = { $: $, h: h, sv: sv, esc: esc, hex: hex, hexg: hexg, btn: btn, fr: fr, loop: loop, visible: visible, bitsRow: bitsRow, bitIdx: bitIdx };
})();
