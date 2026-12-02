/* Outils communs du cours : éléments DOM/SVG, coloration de Python, quiz, image de démonstration, convolution.
   Même contrat que le cours précédent : window.Sim._u (outils), Sim.quiz, Sim.pc. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var Sim = window.Sim = window.Sim || {};

  function $(s, r) { return typeof s === 'string' ? (r || document).querySelector(s) : s; }
  function add(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(e, x); }); return; }
    e.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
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
  function sv(tag, attrs) {
    var e = document.createElementNS(NS, tag), a = attrs || {};
    for (var k in a) e.setAttribute(k, a[k]);
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function btn(label, fn, cls) { return h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, label); }
  function fr(n, d) { return Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d == null ? 0 : d }); }
  function visible(el) { return !!(el && el.offsetParent !== null); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- Coloration de Python ---------- */
  var PYKW = /\b(import|from|as|def|return|for|in|if|else|elif|while|and|or|not|None|True|False|print)\b/g;
  function pc(t) {
    var i = t.indexOf('#'), code = i < 0 ? t : t.slice(0, i), cm = i < 0 ? '' : t.slice(i);
    var out = esc(code).replace(/(&quot;[^&]*&quot;|"[^"]*"|'[^']*')/g, '<span class="y">$1</span>')
      .replace(PYKW, '<span class="k">$1</span>');
    return out + (cm ? '<span class="cm">' + esc(cm) + '</span>' : '');
  }

  /* ---------- Quiz ---------- */
  function quiz(sel, c) {
    var root = $(sel); root.classList.add('quiz'); root.innerHTML = '';
    var why = h('div', { class: 'why', html: '<b class="ok">Explication.</b> ' + c.why });
    var opts = h('div', { class: 'opts' }), done = false;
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

  /* ---------- Image de démonstration, dessinée par programme ----------
     Une petite maison, un soleil, un arbre : des bords nets, des aplats, un dégradé.
     La graine rend le bruit reproductible d'une exécution à l'autre. */
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function makeScene(w, hh) {
    var c = document.createElement('canvas'); c.width = w; c.height = hh;
    var g = c.getContext('2d'), s = w / 240;
    var sky = g.createLinearGradient(0, 0, 0, hh * .72); sky.addColorStop(0, '#5D9BE0'); sky.addColorStop(1, '#CDE6F7');
    g.fillStyle = sky; g.fillRect(0, 0, w, hh);
    g.fillStyle = '#FFD84D'; g.beginPath(); g.arc(195 * s, 32 * s, 15 * s, 0, 7); g.fill();
    g.fillStyle = '#5BAA55'; g.fillRect(0, hh * .72, w, hh * .28);
    g.fillStyle = '#4A9446'; g.beginPath(); g.moveTo(0, hh * .72); g.quadraticCurveTo(60 * s, 88 * s, 130 * s, hh * .72); g.fill();
    g.fillStyle = '#C9473B'; g.fillRect(62 * s, 70 * s, 84 * s, 60 * s);
    g.fillStyle = '#3B2A2A'; g.beginPath(); g.moveTo(54 * s, 72 * s); g.lineTo(104 * s, 36 * s); g.lineTo(154 * s, 72 * s); g.closePath(); g.fill();
    g.fillStyle = '#F6E7B8'; g.fillRect(72 * s, 84 * s, 22 * s, 20 * s); g.fillRect(114 * s, 84 * s, 22 * s, 20 * s);
    g.fillStyle = '#6A4426'; g.fillRect(96 * s, 100 * s, 16 * s, 30 * s);
    g.fillStyle = '#6A4426'; g.fillRect(180 * s, 96 * s, 7 * s, 34 * s);
    g.fillStyle = '#2F7D3A'; g.beginPath(); g.arc(183.5 * s, 86 * s, 20 * s, 0, 7); g.fill();
    return c;
  }
  function pixels(canvas) { var g = canvas.getContext('2d'); return g.getImageData(0, 0, canvas.width, canvas.height); }
  function lum(r, gg, b) { return Math.round(0.299 * r + 0.587 * gg + 0.114 * b); }
  function noisy(img, amount, seed) {
    var r = rng(seed || 7), d = img.data, out = new ImageData(img.width, img.height);
    for (var i = 0; i < d.length; i += 4) {
      var n = (r() + r() + r() - 1.5) * 2 * amount;
      out.data[i] = clamp(d[i] + n, 0, 255); out.data[i + 1] = clamp(d[i + 1] + n, 0, 255); out.data[i + 2] = clamp(d[i + 2] + n, 0, 255); out.data[i + 3] = 255;
    }
    return out;
  }
  /* Convolution d'un noyau carré (tableau de n×n coefficients) sur les trois canaux ; les bords sont répliqués. */
  function convolve(img, k, n) {
    var w = img.width, hh = img.height, d = img.data, out = new ImageData(w, hh), o = out.data, m = (n - 1) / 2;
    for (var y = 0; y < hh; y++) for (var x = 0; x < w; x++) {
      var r = 0, g = 0, b = 0;
      for (var j = 0; j < n; j++) {
        var yy = clamp(y + j - m, 0, hh - 1);
        for (var i = 0; i < n; i++) {
          var xx = clamp(x + i - m, 0, w - 1), p = (yy * w + xx) * 4, c = k[j * n + i];
          r += d[p] * c; g += d[p + 1] * c; b += d[p + 2] * c;
        }
      }
      var q = (y * w + x) * 4; o[q] = clamp(r, 0, 255); o[q + 1] = clamp(g, 0, 255); o[q + 2] = clamp(b, 0, 255); o[q + 3] = 255;
    }
    return out;
  }
  function paint(canvas, imageData) { canvas.width = imageData.width; canvas.height = imageData.height; canvas.getContext('2d').putImageData(imageData, 0, 0); }

  Sim.quiz = quiz; Sim.pc = pc;
  Sim.img = { scene: makeScene, pixels: pixels, lum: lum, noisy: noisy, convolve: convolve, paint: paint, rng: rng };
  Sim._u = { $: $, h: h, sv: sv, esc: esc, btn: btn, fr: fr, visible: visible, clamp: clamp };
})();
