/* Registre du cours de vision par ordinateur. Pour ajouter une séance : modifier uniquement ce fichier, puis republier.
   Les chemins sont relatifs au dossier du cours.
   - diaporama : page du diaporama de la séance
   - statut    : "disponible" | "bientot" */
window.COURSE = {
  titre: "Vision par ordinateur",
  module: "Module M235 : Vision par ordinateur et intelligence artificielle",
  ecole: "ENSIAS · Université Mohammed V de Rabat",
  annee: "2026–2027",
  enseignant: "Prof. Yassine Ben-Aboud",
  seances: [
    {
      n: 1, titre: "Une image, ce sont des nombres", duree: "3 h de cours interactif et de simulations, puis un TP d’environ 1 h 30", statut: "disponible",
      resume: "Pixels et niveaux de gris, couleur, rappel de Python et de NumPy, lire et modifier une image avec OpenCV, le piège du débordement, le bruit et un premier filtre : le flou.",
      diaporama: "s1/seance1.html",
      tp: "s1/tp.html"
    },
    { n: 2, titre: "À venir", duree: "", statut: "bientot", resume: "", diaporama: null },
    { n: 3, titre: "À venir", duree: "", statut: "bientot", resume: "", diaporama: null },
    { n: 4, titre: "À venir", duree: "", statut: "bientot", resume: "", diaporama: null },
    { n: 5, titre: "À venir", duree: "", statut: "bientot", resume: "", diaporama: null },
    { n: 6, titre: "À venir", duree: "", statut: "bientot", resume: "", diaporama: null },
    { n: 7, titre: "À venir", duree: "", statut: "bientot", resume: "", diaporama: null }
  ]
};
