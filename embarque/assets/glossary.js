/* Glossaire du cours : touche G (ou bouton Aa), ou clic sur un mot souligné en pointillés.
   Chaque définition tient en une ou deux phrases. Les mots de la diapositive en cours passent en premier. */
(function () {
  var G = {
    variable: ['Variable', 'Une case de la mémoire à laquelle le programme donne un nom. Elle a un nom, une valeur et une adresse.'],
    adresse: ['Adresse', 'Le numéro d’une case de la mémoire. Le cœur l’utilise pour dire où lire ou où écrire.'],
    octet: ['Octet', 'Un groupe de 8 bits. C’est la taille d’une case de la mémoire.'],
    bit: ['Bit', 'La plus petite information : 0 ou 1, comme un interrupteur éteint ou allumé.'],
    mot: ['Mot (32 bits)', 'Quatre octets, soit 32 bits. C’est la taille d’un registre du Cortex-M3.'],
    quartet: ['Quartet', 'Un groupe de 4 bits. Il s’écrit avec exactement un chiffre hexadécimal.'],
    hexa: ['Hexadécimal', 'Une écriture des nombres en base 16 : les chiffres 0 à 9, puis A à F. On la repère au préfixe 0x. Un chiffre hexadécimal vaut 4 bits.'],
    registre: ['Registre', 'Une case mémoire de 32 bits dont chaque bit commande ou reflète une partie du matériel.'],
    peripherique: ['Périphérique', 'Un circuit de la puce (port d’entrées-sorties, timer, UART, convertisseur…) que le cœur commande à travers ses registres.'],
    coeur: ['Cœur (CPU)', 'La partie de la puce qui exécute les instructions du programme, une par une.'],
    cortexm3: ['Cortex-M3', 'Le modèle de cœur conçu par ARM et utilisé dans le STM32F103.'],
    micro: ['Microcontrôleur', 'Une puce qui contient un cœur, des mémoires et des périphériques : un petit ordinateur complet.'],
    flash: ['Flash', 'La mémoire qui contient le programme. Elle garde son contenu quand on coupe l’alimentation.'],
    sram: ['SRAM', 'La mémoire des variables. Elle est rapide, mais elle s’efface quand on coupe l’alimentation.'],
    broche: ['Broche', 'Une patte métallique de la puce, reliée au monde extérieur (LED, bouton, capteur).'],
    port: ['Port', 'Un groupe de 16 broches commandées ensemble : GPIOA, GPIOB, GPIOC.'],
    gpio: ['GPIO', 'General Purpose Input/Output : le périphérique qui gère les broches d’entrée et de sortie numériques.'],
    pc13: ['PC13', 'La broche numéro 13 du port C. Sur la Blue Pill, la LED de la carte y est reliée.'],
    bus: ['Bus', 'L’ensemble des fils par lesquels le cœur envoie les adresses et échange les données avec la mémoire et les périphériques.'],
    horloge: ['Horloge', 'Un signal qui bat régulièrement et qui cadence les circuits. Sans horloge, un circuit ne travaille pas.'],
    rcc: ['RCC', 'Reset and Clock Control : le périphérique qui distribue l’horloge aux autres périphériques.'],
    pll: ['PLL', 'Un circuit qui multiplie une fréquence. Ici : 8 MHz × 9 = 72 MHz.'],
    hse: ['HSE', 'L’oscillateur à quartz externe : 8 MHz sur la Blue Pill.'],
    mhz: ['MHz', 'Un million de battements par seconde. 72 MHz = 72 millions de cycles chaque seconde.'],
    cycle: ['Cycle', 'Un battement de l’horloge. À 72 MHz, un cycle dure environ 14 ns.'],
    masque: ['Masque', 'Un nombre dont les bits à 1 désignent les bits que l’on veut modifier.'],
    decalage: ['Décalage <<', 'Pousse les bits vers la gauche. 1u << 13 donne un nombre dont seul le bit 13 vaut 1.'],
    et: ['ET ( & )', 'Le résultat vaut 1 seulement si les deux bits valent 1. Sert à mettre un bit à 0 ou à le tester.'],
    ou: ['OU ( | )', 'Le résultat vaut 1 si au moins un des deux bits vaut 1. Sert à mettre un bit à 1.'],
    xor: ['OU exclusif ( ^ )', 'Le résultat vaut 1 si les deux bits sont différents. Sert à inverser un bit.'],
    non: ['NON ( ~ )', 'Inverse tous les bits : les 0 deviennent des 1 et les 1 deviennent des 0.'],
    pointeur: ['Pointeur', 'Une valeur qui est une adresse. En C, l’étoile * permet d’aller lire ou écrire à cette adresse.'],
    uint32: ['uint32_t', 'Un entier sans signe sur 32 bits (de 0 à 4 294 967 295). Un registre en est un.'],
    volatile: ['volatile', 'Mot-clé C qui dit au compilateur : cette variable peut changer sans prévenir, relis-la toujours en mémoire.'],
    compilateur: ['Compilateur', 'Le programme qui traduit votre code C en instructions du processeur.'],
    optimisation: ['Optimisation', 'Ce que fait le compilateur pour que le programme aille plus vite ou prenne moins de place, parfois en supprimant des lectures qu’il juge inutiles.'],
    struct: ['Structure', 'Un regroupement de variables sous un seul nom. On s’en sert pour décrire tous les registres d’un périphérique.'],
    cmsis: ['CMSIS', 'Les fichiers d’en-tête fournis par ARM et ST qui donnent un nom à chaque registre (GPIOC->ODR, RCC->APB2ENR…).'],
    asm: ['Assembleur', 'Le langage le plus proche du processeur, une instruction par ligne. Vu dans la première partie du module.'],
    ldrstr: ['LDR et STR', 'Deux instructions assembleur : LDR lit une case mémoire, STR y écrit (Load et Store Register).'],
    crl: ['CRL et CRH', 'Registres de configuration d’un port : CRL pour les broches 0 à 7, CRH pour les broches 8 à 15, avec 4 bits par broche.'],
    odr: ['ODR', 'Output Data Register : le niveau que l’on veut sur les broches du port (0 ou 1).'],
    idr: ['IDR', 'Input Data Register : le niveau lu sur les broches du port.'],
    bsrr: ['BSRR', 'Registre qui met à 1 ou à 0 des bits d’ODR en une seule écriture, sans toucher aux autres.'],
    atomique: ['Atomique', 'Qui ne peut pas être coupé en deux : une interruption ne peut pas arriver au milieu.'],
    cnfmode: ['CNF et MODE', 'Les deux moitiés du quartet de configuration d’une broche. MODE (2 bits) : entrée ou sortie et vitesse. CNF (2 bits) : le type précis.'],
    opendrain: ['Drain ouvert (open-drain)', 'Une sortie qui sait imposer le niveau 0, mais pas le niveau 1 : pour le niveau 1, elle se déconnecte et laisse un composant extérieur tirer la broche vers le haut.'],
    apb: ['Bus APB1 / APB2', 'Les deux « routes » secondaires qui relient le cœur aux périphériques. Chaque périphérique est sur l’une des deux : le manuel l’indique. Les ports GPIO sont sur APB2, TIM2 et TIM3 sur APB1.'],
    dier: ['DIER', 'Registre du timer qui décide quels événements ont le droit de déclencher une interruption (DMA/Interrupt Enable Register). Le bit 0, UIE, autorise celle de l’UEV.'],
    cen: ['CEN et CR1', 'CR1 est le registre de contrôle principal du timer. Son bit 0, CEN (Counter ENable), démarre le compteur quand il vaut 1 et l’arrête quand il vaut 0.'],
    canal: ['Canal (channel)', 'Un timer a plusieurs canaux (CH1 à CH4). Chaque canal a son propre seuil CCR et peut piloter une broche. TIM3_CH1 est le canal 1 du timer 3, relié à PA6.'],
    ccmr: ['CCMR1', 'Capture/Compare Mode Register 1 : décide ce que fait le canal 1. Le champ OC1M (bits 6 à 4) choisit son mode de sortie : la valeur 6 est le mode PWM 1.'],
    ccer: ['CCER', 'Capture/Compare Enable Register : le bit 0 (CC1E) relie la sortie du canal 1 à la broche. Sans lui, la PWM est calculée mais n’atteint pas la broche.'],
    pushpull: ['Push-pull', 'Une sortie qui sait imposer elle-même le niveau 1 (3,3 V) comme le niveau 0 (0 V).'],
    altfn: ['Fonction alternative', 'La broche est pilotée par un autre périphérique (timer, UART…) au lieu du registre ODR.'],
    niveau: ['Niveau haut / bas', 'Niveau haut : 3,3 V (bit à 1). Niveau bas : 0 V (bit à 0).'],
    interruption: ['Interruption', 'Un signal qui demande au cœur de s’occuper tout de suite d’un événement, puis de reprendre là où il en était.'],
    isr: ['ISR', 'Interrupt Service Routine : la fonction exécutée automatiquement quand l’interruption arrive.'],
    nvic: ['NVIC', 'Le contrôleur d’interruptions du cœur : il autorise, classe par priorité et déclenche les interruptions.'],
    exti: ['EXTI', 'Le contrôleur d’interruptions externes : il surveille les broches (boutons) et prévient le NVIC.'],
    drapeau: ['Drapeau (flag)', 'Un bit qui signale qu’un événement a eu lieu.'],
    acquitter: ['Acquitter', 'Effacer le drapeau pour dire « j’ai traité l’événement ».'],
    vecteur: ['Vecteur', 'L’adresse de l’ISR, rangée dans la table des vecteurs.'],
    tablevect: ['Table des vecteurs', 'Un tableau d’adresses d’ISR placé au début de la Flash. Le cœur y lit où aller.'],
    pile: ['Pile (stack)', 'Une zone de la SRAM où le cœur empile des données temporaires, comme une pile d’assiettes : la dernière posée est la première reprise.'],
    contexte: ['Contexte', 'L’état du cœur à un instant : le contenu de ses registres. Il faut le sauvegarder pour reprendre plus tard.'],
    trame: ['Trame d’exception', 'Les 8 registres que le cœur empile tout seul à l’arrivée d’une interruption.'],
    priorite: ['Priorité', 'L’urgence d’une interruption. Plus le nombre est petit, plus elle est urgente.'],
    preemption: ['Préemption', 'Une interruption plus urgente suspend l’ISR en cours.'],
    polling: ['Scrutation (polling)', 'Une boucle qui regarde régulièrement l’état d’une entrée.'],
    front: ['Front montant', 'Le passage du signal de 0 à 1 (le front descendant est le passage de 1 à 0).'],
    timer: ['Timer', 'Un compteur matériel qui compte les battements de l’horloge tout seul, sans le cœur.'],
    cnt: ['Compteur (CNT)', 'Le registre du timer qui contient la valeur courante.'],
    psc: ['PSC (prescaler, prédiviseur)', 'Un diviseur placé entre l’horloge et le compteur : il ne laisse passer qu’un battement sur PSC + 1. Il sert à ralentir le comptage.'],
    arr: ['ARR (auto-reload)', 'La valeur maximale du compteur. Arrivé à ARR, il revient à 0 au battement suivant, et recommence : c’est un tour.'],
    uev: ['UEV (update event)', 'Événement de mise à jour : le signal que le timer émet chaque fois que le compteur revient à 0, c’est-à-dire à chaque tour. Il lève le drapeau UIF et peut déclencher une interruption.'],
    uif: ['UIF', 'Le drapeau qui signale cet événement. Il faut l’acquitter dans l’ISR.'],
    frequence: ['Fréquence', 'Le nombre de répétitions par seconde, en hertz (Hz). 1 kHz = 1 000 fois par seconde.'],
    periode: ['Période', 'La durée d’une répétition. Période = 1 / fréquence.'],
    pwm: ['PWM', 'Modulation de largeur d’impulsion : un signal qui alterne 0 et 1 très vite, en réglant la part du temps passée à 1.'],
    duty: ['Rapport cyclique', 'La part de la période passée à 1, en pourcentage. 25 % : à 1 le quart du temps.'],
    ccr: ['CCR', 'La valeur à laquelle le timer compare son compteur pour fabriquer la PWM.'],
    resolution: ['Résolution', 'Le nombre de réglages possibles du rapport cyclique.'],
    servo: ['Servomoteur', 'Un petit moteur dont l’angle dépend de la durée d’une impulsion reçue toutes les 20 ms.'],
    bluepill: ['Blue Pill', 'La carte de développement bon marché construite autour du STM32F103C8T6.']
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
