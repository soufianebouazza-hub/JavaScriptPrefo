"use strict";

// 1. CLASSE FILM : un objet représente un seul film.
class Film {
  constructor(titre, duree, prix, genre) {
    this.titre = titre;
    this.duree = duree;
    this.prix = prix;
    this.genre = genre;
  }

  // return renvoie une valeur ; il ne l'affiche pas lui-même dans la console.
  afficher() {
    return `${this.titre} - ${this.duree} min - ${this.prix}€ - ${this.genre}`;
  }
}

// 2. CLASSE CINEMA : cet objet rassemble les films dans un tableau.
class Cinema {
  constructor() {
    this.films = [];
  }

  ajouterFilm(film) {
    this.films.push(film); // push ajoute à la fin du tableau.
  }

  supprimerFilm(index) {
    // On vérifie l'index pour éviter qu'un index -1 supprime le dernier film.
    if (Number.isInteger(index) && index >= 0 && index < this.films.length) {
      this.films.splice(index, 1); // Retirer une seule case à partir de l'index.
    }
  }

  afficherFilms() {
    return this.films;
  }

  nombreFilms() {
    return this.films.length;
  }
}

// 3. FONCTIONS PERSONNALISEES : chaque fonction effectue une tâche précise.
function calculerPromo(prix) {
  if (prix > 10) {
    // Une réduction de 15 % revient à multiplier par 0.85.
    return Math.round(prix * 0.85 * 100) / 100;
  }
  return prix;
}

function verifierDuree(duree) {
  if (duree > 150) {
    return "Film long";
  }
  return "Durée normale";
}

function formaterPrix(prix) {
  // Le prix reste un nombre pour les calculs ; seul l'affichage est formaté.
  return prix.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
}

function normaliserTitre(titre) {
  // Les espaces en trop et les majuscules ne doivent pas créer de doublons.
  return titre.trim().replace(/\s+/g, " ").toLocaleLowerCase("fr");
}

// 4. TABLEAU D'OBJETS : les données de départ ne dépendent pas du HTML.
const filmsDepart = [
  { titre: "Inception", duree: 148, prix: 12, genre: "Action" },
  { titre: "Shrek", duree: 90, prix: 8, genre: "Animation" },
  { titre: "Intouchables", duree: 112, prix: 10, genre: "Comédie" },
  { titre: "Conjuring", duree: 112, prix: 11, genre: "Horreur" },
  { titre: "Interstellar", duree: 169, prix: 14, genre: "Drame" }
];

const cinema = new Cinema();
// forEach parcourt le tableau, construit chaque Film et affiche sa description.
filmsDepart.forEach((donnees) => {
  const film = new Film(donnees.titre, donnees.duree, donnees.prix, donnees.genre);
  cinema.ajouterFilm(film);
  console.log(film.afficher());
});

// find retourne le premier objet correspondant, ou undefined si aucun ne convient.
const filmRecherche = cinema.afficherFilms().find((film) => film.titre === "Inception");
console.log("Film trouvé avec find() :", filmRecherche);

// 5. DOM : on conserve les éléments HTML dont on a besoin dans des constantes.
const formulaire = document.getElementById("formulaire-film");
const listeFilms = document.getElementById("liste-films");
const compteur = document.getElementById("compteur");
const message = document.getElementById("message");
const champTitre = document.querySelector("#titre");
const champDuree = document.querySelector("#duree");
const champPrix = document.querySelector("#prix");
const champGenre = document.querySelector("#genre");
const recherche = document.querySelector("#recherche");
const filtreGenre = document.querySelector("#filtre-genre");
const prixMaximum = document.querySelector("#prix-maximum");
const filmsCourts = document.querySelector("#films-courts");
const boutonLongs = document.querySelector("#films-longs");
const boutonReset = document.querySelector("#reinitialiser");
const resultats = document.querySelector("#resultats");
const genresAutorises = ["Action", "Comédie", "Horreur", "Animation", "Drame"];

// let convient ici car le booléen change à chaque clic sur le bouton.
let surlignerFilmsLongs = false;

function afficherMessage(texte, erreur = false) {
  message.textContent = texte;
  message.classList.toggle("erreur", erreur);
}

function actualiserAffichage() {
  // On vide l'ancien affichage avant de reconstruire les cartes.
  listeFilms.innerHTML = "";
  const titreCherche = normaliserTitre(recherche.value);
  const limitePrix = prixMaximum.value === "" ? Infinity : Number(prixMaximum.value);

  // filter renvoie un NOUVEAU tableau. Les objets Film restent les mêmes objets.
  const filmsVisibles = cinema.afficherFilms().filter((film) => {
    const bonTitre = normaliserTitre(film.titre).includes(titreCherche);
    const bonGenre = filtreGenre.value === "" || film.genre === filtreGenre.value;
    const bonneDuree = !filmsCourts.checked || film.duree < 120;
    // Le filtre compare le prix initial, et inclut la valeur maximale saisie.
    const bonPrix = film.prix <= limitePrix;
    return bonTitre && bonGenre && bonneDuree && bonPrix;
  });

  // Le compteur total reste distinct du nombre de résultats filtrés.
  compteur.textContent = `Nombre de films : ${cinema.nombreFilms()}`;
  resultats.textContent = `${filmsVisibles.length} film(s) affiché(s) sur ${cinema.nombreFilms()}`;

  filmsVisibles.forEach((film) => {
    // IMPORTANT : retrouver l'index ORIGINAL, pas celui du tableau filtré.
    const indexOriginal = cinema.afficherFilms().indexOf(film);
    const carte = document.createElement("article");
    carte.classList.add("carte-film");

    // innerHTML crée la structure demandée. Les saisies sont ajoutées ensuite
    // avec textContent : un titre contenant du HTML reste du texte inoffensif.
    carte.innerHTML = `
      <span class="genre"></span>
      <h3></h3>
      <p class="duree"></p>
      <p class="prix"></p>
      <p class="statut-duree"></p>
      <button class="supprimer" type="button">Supprimer</button>
    `;
    carte.querySelector(".genre").textContent = `Genre : ${film.genre}`;
    carte.querySelector("h3").textContent = film.titre;
    carte.querySelector(".duree").textContent = `Durée : ${film.duree} min`;
    carte.querySelector(".statut-duree").textContent = verifierDuree(film.duree);

    const zonePrix = carte.querySelector(".prix");
    if (film.prix > 10) {
      zonePrix.innerHTML = 'Prix : <del class="ancien-prix"></del> → <span class="prix-promo"></span>';
      zonePrix.querySelector("del").textContent = formaterPrix(film.prix);
      zonePrix.querySelector("span").textContent = formaterPrix(calculerPromo(film.prix));
    } else {
      zonePrix.textContent = `Prix : ${formaterPrix(film.prix)}`;
    }

    if (surlignerFilmsLongs && film.duree > 150) {
      carte.classList.add("film-long"); // Bordure orange définie dans le CSS.
    }

    const boutonSupprimer = carte.querySelector(".supprimer");
    boutonSupprimer.dataset.index = indexOriginal;
    boutonSupprimer.setAttribute("aria-label", `Supprimer ${film.titre}`);
    listeFilms.appendChild(carte);
  });

  if (filmsVisibles.length === 0) {
    const vide = document.createElement("p");
    vide.classList.add("vide");
    vide.textContent = cinema.nombreFilms() === 0
      ? "Le catalogue est vide. Ajoutez votre premier film !"
      : "Aucun film ne correspond à ces filtres.";
    listeFilms.appendChild(vide);
  }
}

// 6. EVENEMENT submit : fonctionne au clic sur Ajouter et avec la touche Entrée.
formulaire.addEventListener("submit", (evenement) => {
  evenement.preventDefault(); // Empêche le navigateur de recharger la page.
  const titre = champTitre.value.trim().replace(/\s+/g, " ");
  const duree = Number(champDuree.value);
  const prix = Number(champPrix.value);
  const genre = champGenre.value;

  // Validation JavaScript, en complément de required, min et step dans le HTML.
  if (!titre || champDuree.value.trim() === "" || champPrix.value.trim() === "" || !genre) {
    afficherMessage("Remplissez tous les champs.", true);
    return; // Sort de cette fonction : aucun film n'est ajouté.
  }
  if (!Number.isInteger(duree) || duree <= 0 || !Number.isFinite(prix) || prix < 0 ||
      !genresAutorises.includes(genre) || titre.length > 120 || !formulaire.checkValidity()) {
    afficherMessage("Vérifiez la durée entière positive et le prix positif ou nul (2 décimales maximum).", true);
    return;
  }

  const doublon = cinema.afficherFilms().find((film) => normaliserTitre(film.titre) === normaliserTitre(titre));
  if (doublon) {
    afficherMessage("Ce film existe déjà dans le catalogue.", true);
    champTitre.focus();
    return;
  }

  cinema.ajouterFilm(new Film(titre, duree, prix, genre));
  formulaire.reset(); // Vide uniquement le formulaire d'ajout.
  actualiserAffichage();
  afficherMessage(`« ${titre} » ajouté. Les filtres actuels restent appliqués.`);
  champTitre.focus();
});

// 7. EVENEMENT click : délégation d'événement sur le parent des cartes.
// Le gestionnaire reste actif même après une reconstruction avec innerHTML.
listeFilms.addEventListener("click", (evenement) => {
  const bouton = evenement.target.closest(".supprimer");
  if (!bouton || !listeFilms.contains(bouton)) return;
  const index = Number(bouton.dataset.index);
  const film = cinema.afficherFilms()[index];
  if (!film) return;
  cinema.supprimerFilm(index);
  actualiserAffichage();
  afficherMessage(`« ${film.titre} » supprimé.`);
  // Le bouton vient de disparaître : restaurer un point de focus utilisable.
  const prochainBouton = listeFilms.querySelector(".supprimer");
  if (prochainBouton) prochainBouton.focus();
  else recherche.focus();
});

// 8. EVENEMENTS input et change : recherche immédiate et filtres cumulables.
recherche.addEventListener("input", actualiserAffichage);
prixMaximum.addEventListener("input", actualiserAffichage);
filtreGenre.addEventListener("change", actualiserAffichage);
filmsCourts.addEventListener("change", actualiserAffichage);

// Ce bouton met en évidence les films longs sans masquer les autres films.
boutonLongs.addEventListener("click", () => {
  surlignerFilmsLongs = !surlignerFilmsLongs;
  boutonLongs.setAttribute("aria-pressed", String(surlignerFilmsLongs));
  boutonLongs.textContent = surlignerFilmsLongs
    ? "Retirer le surlignage des films longs" : "Afficher les films longs";
  actualiserAffichage();
});

// Réinitialiser remet les filtres à zéro, sans effacer les ajouts/suppressions.
boutonReset.addEventListener("click", () => {
  recherche.value = "";
  filtreGenre.value = "";
  prixMaximum.value = "";
  filmsCourts.checked = false;
  surlignerFilmsLongs = false;
  boutonLongs.setAttribute("aria-pressed", "false");
  boutonLongs.textContent = "Afficher les films longs";
  actualiserAffichage();
  afficherMessage("Filtres réinitialisés.");
});

// 9. DEMARRAGE : construire immédiatement les cinq cartes initiales.
actualiserAffichage();
