/* Glossaire du cours : touche G (ou bouton Aa), ou clic sur un mot souligné en pointillés.
   Chaque définition tient en une ou deux phrases. Les mots de la diapositive en cours passent en premier. */
(function () {
  var G = {
    capteur: ['Capteur', 'La puce d’une caméra, sensible à la lumière. Elle mesure la lumière reçue en chaque point et la transforme en nombres.'],
    luminosite: ['Luminosité', 'À quel point un pixel est clair. Pour un pixel gris, c’est son nombre de 0 (noir) à 255 (blanc).'],
    moyenne: ['Moyenne', 'La somme de plusieurs nombres divisée par leur quantité. La moyenne de 2, 4 et 9 est (2 + 4 + 9) ÷ 3 = 5.'],
    somme: ['Somme Σ', 'Le symbole Σ (sigma) se lit « somme de ». Il demande d’additionner des termes quand un indice parcourt une série de valeurs.'],
    modulo: ['Modulo', 'a mod 256 est le reste de la division de a par 256. Par exemple 260 mod 256 = 4. C’est ce qui se passe quand un nombre dépasse 8 bits.'],
    poids: ['Poids (coefficient)', 'L’importance donnée à un voisin dans le calcul d’un nouveau pixel : on multiplie le voisin par son poids avant d’additionner. Les poids d’un noyau s’appellent aussi coefficients.'],
    variable: ['Variable', 'Un nom qui désigne une valeur gardée en mémoire. x = 5 range 5 dans x.'],
    fonction: ['Fonction', 'Un petit programme qui a un nom. On l’appelle avec des parenthèses : print(x), cv2.imread("photo.jpg").'],
    argument: ['Argument', 'Une valeur donnée à une fonction, entre parenthèses. Plusieurs arguments se séparent par des virgules.'],
    bibliotheque: ['Bibliothèque', 'Un ensemble de fonctions déjà écrites, que l’on charge avec import : math, numpy, cv2…'],
    tuple: ['Tuple', 'Un petit groupe de valeurs entre parenthèses, par exemple (0, 0, 255). On ne le modifie pas une fois créé.'],
    liste: ['Liste', 'Un groupe de valeurs entre crochets, par exemple [10, 20, 30]. On lit un élément avec son indice, à partir de 0.'],
    vision: ['Vision par ordinateur', 'Faire analyser des images par un programme : trouver des contours, reconnaître des objets, mesurer des distances.'],
    pixel: ['Pixel', 'Un petit carré de l’image, avec une seule couleur. Une image est une grille de pixels. Mot venu de « picture element ».'],
    image: ['Image numérique', 'Une grille de nombres : chaque nombre donne la luminosité ou la couleur d’un pixel.'],
    niveaugris: ['Niveau de gris', 'La luminosité d’un pixel, de 0 (noir) à 255 (blanc). Une image en niveaux de gris a un seul nombre par pixel.'],
    canal: ['Canal', 'Une des couches d’une image couleur. Une image couleur a trois canaux : rouge, vert et bleu, chacun de 0 à 255.'],
    bvr: ['BVR (BGR)', 'L’ordre des canaux dans OpenCV : Bleu, Vert, Rouge. C’est l’inverse de l’habitude (RVB). Source classique d’erreurs de couleurs.'],
    bit: ['Bit', 'La plus petite information : 0 ou 1, comme un interrupteur éteint ou allumé.'],
    octet: ['Octet', 'Un groupe de 8 bits. Il peut prendre 256 valeurs, de 0 à 255 : la taille d’un canal de pixel.'],
    uint8: ['uint8', 'Un entier sans signe sur 8 bits : de 0 à 255. C’est le type des pixels d’une image OpenCV. Il ne peut rien contenir de plus grand.'],
    debordement: ['Débordement', 'Quand un résultat dépasse ce que le type peut contenir. Avec uint8, 250 + 10 donne 4, car 260 ne tient pas sur 8 bits.'],
    saturation: ['Saturation', 'Bloquer le résultat à la valeur maximale au lieu de déborder : 250 + 10 donne 255. Plus naturel pour des pixels.'],
    resolution: ['Résolution', 'Le nombre de pixels d’une image : largeur × hauteur. 640 × 480, c’est 307 200 pixels.'],
    opencv: ['OpenCV', 'La bibliothèque de vision par ordinateur la plus utilisée. En Python, on l’importe avec import cv2.'],
    numpy: ['NumPy', 'La bibliothèque Python des tableaux de nombres. Une image OpenCV est un tableau NumPy.'],
    tableau: ['Tableau (array)', 'Une grille de nombres de même type. En 2D, c’est une matrice : lignes et colonnes.'],
    shape: ['Forme (shape)', 'Les tailles d’un tableau NumPy, écrites dans un tuple : (lignes, colonnes) pour une image grise, (lignes, colonnes, 3) pour une image couleur.'],
    indice: ['Indice', 'Le numéro d’une ligne ou d’une colonne. On compte à partir de 0 : la première ligne est la ligne 0.'],
    tranche: ['Tranche (slice)', 'Une zone d’un tableau, écrite début:fin. La fin est exclue : img[10:20] va des lignes 10 à 19.'],
    seuillage: ['Seuillage', 'Transformer une image grise en noir et blanc : blanc si le pixel dépasse un seuil, noir sinon.'],
    bruit: ['Bruit', 'Des variations parasites des pixels, dues au capteur ou à la faible lumière : des points trop clairs ou trop sombres.'],
    voisinage: ['Voisinage', 'Les pixels autour d’un pixel donné. Un voisinage 3 × 3 contient le pixel et ses 8 voisins.'],
    noyau: ['Noyau (kernel)', 'Une petite grille de poids (3 × 3, 5 × 5…), une case par voisin. Le poids K(u, v) donne l’importance du voisin de décalage (u, v). Le choix des poids décide de l’effet du filtre : flou, décalage…'],
    convolution: ['Convolution', 'L’opération qui fait glisser un noyau sur l’image : on multiplie chaque pixel du voisinage par la case du noyau, puis on additionne.'],
    flou: ['Flou moyenneur', 'Un filtre où chaque pixel devient la moyenne de son voisinage. Plus le noyau est grand, plus le flou est fort.'],
    filtre: ['Filtre', 'Un calcul appliqué à tous les pixels d’une image pour la transformer : flou, netteté, contours…']
  };
  window.GLOSS = G;
  var stage = document.getElementById('stage');
  if (!stage) return;
  var ov = document.createElement('div'); ov.id = 'glos'; ov.className = 'ov';
  ov.innerHTML = '<h4>Glossaire</h4><div class="gl-top"></div><div class="gl-bar"><input id="gl-q" type="text" placeholder="Chercher un mot…" aria-label="Chercher un mot"></div><div class="gl-grid"></div>';
  stage.appendChild(ov);
  var top = ov.querySelector('.gl-top'), grid = ov.querySelector('.gl-grid'), q = ov.querySelector('#gl-q');
  function card(k, hot) {
    var e = G[k]; if (!e) return null;
    var d = document.createElement('div'); d.className = 'gl-card' + (hot ? ' hot' : '');
    var b = document.createElement('b'); b.textContent = e[0];
    var p = document.createElement('div'); p.textContent = e[1];
    d.appendChild(b); d.appendChild(p); return d;
  }
  function slideKeys() {
    var s = document.querySelector('.slide.active'), out = [];
    if (!s) return out;
    [].forEach.call(s.querySelectorAll('.term[data-k]'), function (t) { var k = t.getAttribute('data-k'); if (G[k] && out.indexOf(k) < 0) out.push(k); });
    return out;
  }
  function render(focus) {
    var keys = focus ? [focus].concat(slideKeys().filter(function (k) { return k !== focus; })) : slideKeys();
    top.innerHTML = '';
    if (keys.length) {
      var h = document.createElement('div'); h.className = 'gl-h'; h.textContent = focus ? 'Le mot demandé' : 'Dans cette diapositive'; top.appendChild(h);
      var g2 = document.createElement('div'); g2.className = 'gl-grid1';
      keys.forEach(function (k, i) { var c = card(k, i === 0 && !!focus); if (c) g2.appendChild(c); });
      top.appendChild(g2);
    }
    var qq = q.value.trim().toLowerCase();
    grid.innerHTML = '';
    Object.keys(G).sort(function (a, b) { return G[a][0].localeCompare(G[b][0], 'fr'); }).forEach(function (k) {
      if (qq && (G[k][0] + ' ' + G[k][1]).toLowerCase().indexOf(qq) < 0) return;
      grid.appendChild(card(k, false));
    });
  }
  function open(focus) { q.value = ''; render(focus); ov.classList.add('open'); ov.scrollTop = 0; }
  function close() { ov.classList.remove('open'); }
  function toggle() { if (ov.classList.contains('open')) close(); else open(); }
  q.addEventListener('input', function () { render(); });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var tg = e.target, tag = tg && tg.tagName;
    if (tg === q) { if (e.key === 'Escape') { close(); q.blur(); } return; }
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.key === 'g' || e.key === 'G') { e.preventDefault(); toggle(); }
    else if (e.key === 'Escape') close();
  });
  stage.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.term');
    if (t) { open(t.getAttribute('data-k')); return; }
    if (e.target === ov) close();
  });
  var nav = document.getElementById('nav');
  if (nav) { var b = document.createElement('button'); b.id = 'b-glos'; b.type = 'button'; b.textContent = 'Aa'; b.title = 'Glossaire (G)'; b.setAttribute('aria-label', 'Glossaire'); b.addEventListener('click', toggle); nav.insertBefore(b, nav.firstChild); }
})();
