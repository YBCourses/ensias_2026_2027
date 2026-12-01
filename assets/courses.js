/* Registre des onglets de la page d'accueil. Chaque cours vit dans son dossier et reste indépendant.
   Pour activer un onglet : statut "disponible" et dossier valide (une page index.html dans ce dossier). */
window.ONGLETS = [
  { id: "embarque", titre: "Programmation des systèmes embarqués", court: "Systèmes embarqués", dossier: "embarque/", statut: "disponible",
    resume: "Module M232, élément M2322 : Interfaces avancées et communication. Diaporamas animés et simulations." },
  { id: "cv", titre: "Computer Vision", court: "Computer Vision", dossier: "computer-vision/", statut: "bientot",
    resume: "Bientôt disponible." }
];
window.ECOLE = { nom: "ENSIAS · Université Mohammed V de Rabat", annee: "2026–2027", enseignant: "Prof. Yassine Ben-Aboud" };
