/* Registre du cours. Pour ajouter une séance : modifier uniquement ce fichier, puis republier.
   Les chemins sont relatifs à la racine du site.
   - diaporama : page du diaporama de la séance
   - statut    : "disponible" | "bientot"
   Ce cours est donné sous forme de diaporamas seulement : ni support HTML, ni sujet de TP, ni fichiers à télécharger. */
window.COURSE = {
  titre: "Programmation et interfaces des systèmes embarqués",
  module: "Module M232 · Élément M2322 : Interfaces avancées et communication",
  ecole: "ENSIAS · Université Mohammed V de Rabat",
  annee: "2026–2027",
  enseignant: "Prof. Yassine Ben-Aboud",
  seances: [
    {
      n: 1, titre: "Du registre au signal", duree: "4 h · cours magistral, démonstrations et simulations", statut: "disponible",
      resume: "Rappel de la carte, adresses et registres, commande d’un registre en C et gestes sur les bits, horloge et GPIO, interruptions, timers et PWM.",
      diaporama: "s1/seance1.html"
    },
    { n: 2, titre: "À venir", duree: "4 h", statut: "bientot", resume: "", diaporama: null },
    { n: 3, titre: "À venir", duree: "4 h", statut: "bientot", resume: "", diaporama: null },
    { n: 4, titre: "À venir", duree: "4 h", statut: "bientot", resume: "", diaporama: null },
    { n: 5, titre: "À venir", duree: "4 h", statut: "bientot", resume: "", diaporama: null },
    { n: 6, titre: "À venir", duree: "4 h", statut: "bientot", resume: "", diaporama: null },
    { n: 7, titre: "À venir", duree: "4 h", statut: "bientot", resume: "", diaporama: null }
  ]
};
