/* Registre des onglets de la page d'accueil. Chaque cours vit dans son dossier et reste indépendant.
   Pour activer un onglet : statut "disponible" et dossier valide (une page index.html dans ce dossier).
   L'identifiant (id) d'un onglet sert aussi de nom de thème : la page prend data-course="<id>", et le fichier
   assets/theme-<id>.css peut redéfinir les couleurs pour cet onglet (ici : theme-cv.css). */
window.ONGLETS = [
  { id: "embarque", titre: "Programmation des systèmes embarqués", court: "Systèmes embarqués", dossier: "embarque/", statut: "disponible",
    resume: "Module M232, élément M2322 : Interfaces avancées et communication. Diaporamas animés et simulations." },
  { id: "cv", titre: "Computer Vision", court: "Computer Vision", dossier: "computer-vision/", statut: "disponible",
    resume: "Module M235 : Vision par ordinateur et intelligence artificielle. Diaporamas animés et simulations." }
];
window.ECOLE = { nom: "ENSIAS · Université Mohammed V de Rabat", annee: "2026–2027", enseignant: "Prof. Yassine Ben-Aboud" };
