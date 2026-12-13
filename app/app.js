/* =================================================================
   VisionPoche — le cerveau de l'appli
   -----------------------------------------------------------------
   Ce fichier fait 4 choses :
     1. charger le modèle d'IA entraîné sur Teachable Machine
     2. allumer la caméra
     3. demander à l'IA, plusieurs fois par seconde, ce qu'elle voit
     4. afficher le résultat (et gérer le mode défi en bonus)
   ================================================================= */


/* -----------------------------------------------------------------
   ⚙️ RÉGLAGES — c'est ici que tu peux expérimenter !
   ----------------------------------------------------------------- */

// [MODIFICATION] Support de plusieurs modèles d'IA (de 2 à 3 modèles configurables)
const MODELES_DISPONIBLES = [
  { id: "mobilenet", nom: "MobileNetV2 (Objets informatiques)", chemin: "./models/mobilenet/" },
];
let dossierModeleActuel = "./models/mobilenet/";

// [MODIFICATION] En dessous de ce score (0 = 0 %, 1 = 100 %), l'IA dit qu'elle n'est pas sûre.
// Essaie 0.5 puis 0.95 : que se passe-t-il ?
const SEUIL_CONFIANCE = 0.8;

// Combien de millisecondes entre deux prédictions (200 ms = 5 fois par seconde)
const INTERVALLE_PREDICTION = 200;

// Durée d'une manche du mode défi, en secondes
const DUREE_DEFI = 10;

// Nom de la classe "rien / fond vide".
const CLASSE_RIEN = "Rien";

// Configuration complète des classes (par défaut + personnalisées par l'utilisateur)
const CLASSES_CONFIG = {
  "mouse":            { keywords: ["mouse"], emoji: "🖱️", phrase: "L'outil indispensable pour cliquer partout !" },
  "keyboard":         { keywords: ["keyboard", "typewriter"], emoji: "⌨️", phrase: "Pour taper du code toute la journée." },
  "screen":           { keywords: ["screen", "monitor", "television", "tv", "display"], emoji: "📺", phrase: "Ça brille et ça affiche des pixels !" },
  "laptop":           { keywords: ["laptop", "notebook"], emoji: "💻", phrase: "Un ordinateur portable prêt à voyager." },
  "desktop computer": { keywords: ["desktop", "computer", "workstation", "pc"], emoji: "🖥️", phrase: "Une tour puissante pour le dev !" },
  "cell phone":       { keywords: ["cellular", "phone", "smartphone", "mobile"], emoji: "📱", phrase: "Un smartphone connecté !" },
  "pen":              { keywords: ["pen", "ballpoint", "pencil"], emoji: "🖊️", phrase: "Pour écrire de super idées !" },
  "cup":              { keywords: ["cup", "mug", "coffee"], emoji: "☕", phrase: "Une bonne boisson chaude !" },
  "book":             { keywords: ["book", "binder", "dictionary"], emoji: "📖", phrase: "Un livre rempli de savoir !" },
  "bottle":           { keywords: ["bottle", "flask"], emoji: "🍼", phrase: "De l'eau pour rester hydraté !" },
  "Rien":             { keywords: [], emoji: "🫥", phrase: "Montre un objet !" }
};
const INFOS_PAR_DEFAUT = { emoji: "🔍", phrase: "Objet reconnu." };

const TOUTES_CLASSES_DEFAUT = Object.keys(CLASSES_CONFIG).filter(c => c !== "Rien");
let classesSelectionnees = ["mouse", "keyboard", "screen", "laptop", "desktop computer", "pen", "cup"];

function devinerEmoji(nom) {
  const n = nom.toLowerCase();
  if (n.includes("cat") || n.includes("chat")) return "🐱";
  if (n.includes("dog") || n.includes("chien")) return "🐶";
  if (n.includes("banana") || n.includes("banane")) return "🍌";
  if (n.includes("apple") || n.includes("pomme")) return "🍎";
  if (n.includes("cup") || n.includes("mug") || n.includes("tasse") || n.includes("coffee")) return "☕";
  if (n.includes("bottle") || n.includes("bouteille") || n.includes("water")) return "🍼";
  if (n.includes("phone") || n.includes("mobile") || n.includes("smartphone")) return "📱";
  if (n.includes("book") || n.includes("livre") || n.includes("notebook")) return "📖";
  if (n.includes("pen") || n.includes("stylo") || n.includes("pencil")) return "🖊️";
  if (n.includes("glasses") || n.includes("sunglasses") || n.includes("lunettes")) return "🕶️";
  if (n.includes("car") || n.includes("voiture")) return "🚗";
  if (n.includes("shoes") || n.includes("chaussures") || n.includes("shoe")) return "👟";
  if (n.includes("guitar") || n.includes("guitare")) return "🎸";
  if (n.includes("ball") || n.includes("ballon")) return "⚽";
  if (n.includes("clock") || n.includes("montre") || n.includes("watch")) return "⏰";
  if (n.includes("chair") || n.includes("chaise")) return "🪑";
  if (n.includes("plant") || n.includes("plante") || n.includes("flower")) return "🌱";
  return "✨";
}


/* -----------------------------------------------------------------
   Variables internes (pas besoin d'y toucher)
   ----------------------------------------------------------------- */
let modele = null;              // le modèle d'IA une fois chargé
let classes = [];               // la liste des noms de classes
let fluxCamera = null;          // le flux vidéo de la caméra
let cameraArriere = true;       // true = caméra arrière, false = selfie
let derniereClasse = null;      // la dernière classe reconnue
const TAILLE_IMAGE = 224;       // le modèle Teachable Machine travaille sur des images 224×224

// Une "toile" (canvas) invisible où l'on recopie l'image de la caméra avant de la donner à l'IA
const toile = document.createElement("canvas");
toile.width = TAILLE_IMAGE;
toile.height = TAILLE_IMAGE;
const contexte = toile.getContext("2d");

// Raccourci pour récupérer un élément de la page par son id
const $ = (id) => document.getElementById(id);


/* -----------------------------------------------------------------
   1. Charger le modèle d'IA
   ----------------------------------------------------------------- */
async function chargerModele() {
  try {
    modele = await mobilenet.load({
      version: 2,
      alpha: 1.0,
      modelUrl: dossierModeleActuel + "model.json"
    });
    classes = [...classesSelectionnees, "Rien"];
    console.log("✅ MobileNetV2 chargé. Classes actives :", classes);

    creerBarres();
    initialiserSelecteurClassesFiltre();
    $("message-chargement").textContent = `IA prête ! MobileNetV2 actif (${classes.length - 1} objets informatiques).`;
    $("bouton-demarrer").disabled = false;
  } catch (erreur) {
    console.error("❌ Impossible de charger MobileNet :", erreur);
    $("message-chargement").innerHTML =
      "😕 Aucun modèle MobileNet trouvé.<br><small>Vérifie que les fichiers sont dans <code>app/models/mobilenet/</code>.</small>";
  }
}

function initialiserSelecteurClassesFiltre() {
  const conteneur = $("liste-classes-filtre");
  if (!conteneur) return;

  const toutesLesCles = Object.keys(CLASSES_CONFIG).filter(c => c !== "Rien");

  conteneur.innerHTML = toutesLesCles.map(nom => {
    const info = CLASSES_CONFIG[nom] || INFOS_PAR_DEFAUT;
    const estCoche = classesSelectionnees.includes(nom);
    return `
      <label class="classe-filtre-option" style="display: flex; align-items: center; justify-content: space-between;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <input type="checkbox" name="choix-classe" value="${nom}" ${estCoche ? "checked" : ""}>
          <span>${info.emoji} ${nom}</span>
        </div>
        ${!TOUTES_CLASSES_DEFAUT.includes(nom) ? `<button type="button" class="btn-supprimer-classe" data-classe="${nom}" style="background: none; border: none; color: #ef4444; cursor: pointer; font-size: 0.8rem; padding: 2px 6px;" title="Supprimer cette classe">❌</button>` : ""}
      </label>
    `;
  }).join("");

  conteneur.querySelectorAll("input[name='choix-classe']").forEach(input => {
    input.addEventListener("change", () => {
      const checkedBoxes = conteneur.querySelectorAll("input[name='choix-classe']:checked");
      if (checkedBoxes.length === 0) {
        alert("Tu dois sélectionner au moins une classe à rechercher !");
        input.checked = true;
        return;
      }
      classesSelectionnees = Array.from(checkedBoxes).map(cb => cb.value);
      classes = [...classesSelectionnees, "Rien"];
      creerBarres();
      if (typeof rafraichirInterfaceAdmin === "function") {
        rafraichirInterfaceAdmin();
      }
      console.log("🎯 Classes sélectionnées mises à jour :", classes);
    });
  });

  conteneur.querySelectorAll(".btn-supprimer-classe").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const nomClasse = btn.getAttribute("data-classe");
      delete CLASSES_CONFIG[nomClasse];
      classesSelectionnees = classesSelectionnees.filter(c => c !== nomClasse);
      if (classesSelectionnees.length === 0) {
        classesSelectionnees = ["mouse"];
      }
      classes = [...classesSelectionnees, "Rien"];
      creerBarres();
      initialiserSelecteurClassesFiltre();
    });
  });
}


/* -----------------------------------------------------------------
   2. Allumer la caméra & Gestion des modes (Live vs Image unique)
   ----------------------------------------------------------------- */
let modeActuel = "live"; // "live" ou "photo"
let boucleLancee = false;
let classeSimuleeAdmin = null;

async function demarrerCamera() {
  if (fluxCamera) {
    fluxCamera.getTracks().forEach((piste) => piste.stop());
  }

  try {
    fluxCamera = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: cameraArriere ? "environment" : "user" },
      audio: false,
    });
  } catch (erreur) {
    console.error("❌ Caméra refusée :", erreur);
    $("message-chargement").innerHTML =
      "📷 Accès à la caméra impossible.<br><small>Vérifie l'autorisation (HTTPS / localhost).</small>";
    return;
  }

  const video = $("video");
  video.srcObject = fluxCamera;
  video.style.transform = cameraArriere ? "none" : "scaleX(-1)";
  await video.play();

  $("ecran-accueil").classList.add("cache");
  video.classList.remove("cache");
  $("apercu-photo").classList.add("cache");
  $("bouton-camera").disabled = false;
  $("bouton-defi").disabled = false;

  if (modeActuel === "live") {
    $("bouton-arreter").classList.remove("cache");
    $("bouton-capturer").classList.add("cache");
    $("bouton-reprendre").classList.add("cache");
    if (!boucleLancee) {
      boucleLancee = true;
      boucleDePrediction();
    }
  } else {
    $("bouton-arreter").classList.add("cache");
    $("bouton-capturer").classList.remove("cache");
    $("bouton-reprendre").classList.add("cache");
    boucleLancee = false;
  }
}
async function boucleDePrediction() {
  if (modeActuel !== "live" || !boucleLancee) return;
  const video = $("video");
  if (video.readyState >= 2) {
    const cote = Math.min(video.videoWidth, video.videoHeight);
    const x = (video.videoWidth - cote) / 2;
    const y = (video.videoHeight - cote) / 2;
    contexte.drawImage(video, x, y, cote, cote, 0, 0, TAILLE_IMAGE, TAILLE_IMAGE);

    await analyserImage();
  }

  if (modeActuel === "live" && boucleLancee) {
    setTimeout(boucleDePrediction, INTERVALLE_PREDICTION);
  }
}

function capturerPhoto() {
  const video = $("video");
  if (video.readyState < 2) return;

  const cote = Math.min(video.videoWidth, video.videoHeight);
  const x = (video.videoWidth - cote) / 2;
  const y = (video.videoHeight - cote) / 2;
  contexte.drawImage(video, x, y, cote, cote, 0, 0, TAILLE_IMAGE, TAILLE_IMAGE);

  const apercu = $("apercu-photo");
  apercu.src = toile.toDataURL("image/jpeg");
  apercu.classList.remove("cache");
  video.classList.add("cache");

  if (fluxCamera) {
    fluxCamera.getTracks().forEach((piste) => piste.stop());
    fluxCamera = null;
  }

  $("bouton-capturer").classList.add("cache");
  $("bouton-arreter").classList.add("cache");
  $("bouton-reprendre").classList.remove("cache");

  analyserImage();
}

function chargerFichierImage(e) {
  const fichier = e.target.files[0];
  if (!fichier) return;

  const lecteur = new FileReader();
  lecteur.onload = (evenement) => {
    const img = new Image();
    img.onload = () => {
      const cote = Math.min(img.width, img.height);
      const x = (img.width - cote) / 2;
      const y = (img.height - cote) / 2;
      contexte.clearRect(0, 0, TAILLE_IMAGE, TAILLE_IMAGE);
      contexte.drawImage(img, x, y, cote, cote, 0, 0, TAILLE_IMAGE, TAILLE_IMAGE);

      const apercu = $("apercu-photo");
      apercu.src = toile.toDataURL("image/jpeg");
      apercu.classList.remove("cache");
      $("video").classList.add("cache");
      $("ecran-accueil").classList.add("cache");
      $("bouton-reprendre").classList.remove("cache");

      analyserImage();
    };
    img.src = evenement.target.result;
  };
  lecteur.readAsDataURL(fichier);
}

function reprendrePhoto() {
  const apercu = $("apercu-photo");
  apercu.classList.add("cache");
  apercu.src = "";
  $("bouton-reprendre").classList.add("cache");
  $("ecran-accueil").classList.remove("cache");
  $("message-chargement").textContent = "Prêt à capturer ou choisir une photo !";

  $("emoji").textContent = "🤔";
  $("nom-objet").textContent = "En attente…";
  $("phrase-objet").textContent = "";
}

async function analyserImage() {
  let predictions = [];

  if (classeSimuleeAdmin) {
    predictions = classes.map(c => ({
      className: c,
      probability: c === classeSimuleeAdmin ? 1.0 : 0.0
    }));
  } else {
    try {
      // 🧠 L'IA analyse l'image fixe avec MobileNet (Top 10 prédictions ImageNet)
      const rawPredictions = await modele.classify(toile, 10);

      const scores = {};
      classes.forEach(c => { if (c !== "Rien") scores[c] = 0; });

      rawPredictions.forEach(p => {
        const name = p.className.toLowerCase();
        const prob = p.probability;

        classesSelectionnees.forEach(classeNom => {
          const config = CLASSES_CONFIG[classeNom];
          if (config && config.keywords) {
            const match = config.keywords.some(kw => name.includes(kw));
            if (match) {
              scores[classeNom] += prob;
            }
          }
        });
      });

      let maxObjet = 0;
      classes.forEach(c => {
        if (c !== "Rien" && scores[c] > maxObjet) {
          maxObjet = scores[c];
        }
      });

      let rienProb = 0;

      if (maxObjet < 0.04) {
        rienProb = 0.90;
        classes.forEach(c => {
          if (c !== "Rien") scores[c] = 0;
        });
      } else {
        rienProb = 0;
        let sommeObjets = 0;
        classes.forEach(c => {
          if (c !== "Rien") sommeObjets += scores[c];
        });

        if (sommeObjets > 0) {
          classes.forEach(c => {
            if (c !== "Rien") {
              scores[c] = scores[c] / sommeObjets;
            }
          });
        }
      }

      predictions = classes.map(c => {
        if (c === "Rien") {
          return { className: "Rien", probability: rienProb };
        }
        return { className: c, probability: scores[c] || 0 };
      });

      const top5Debug = rawPredictions.slice(0, 5).map(p => `${p.className} (${(p.probability * 100).toFixed(1)}%)`).join(" | ");
      const finalDebug = predictions.map(p => `${p.className}: ${(p.probability * 100).toFixed(1)}%`).join(" | ");
      console.log(`🔍 [MobileNet Analyse Unique]\n  - Top 5 ImageNet: ${top5Debug}\n  - Scores finaux:  ${finalDebug}`);

    } catch (e) {
      console.error("Erreur de classification MobileNet :", e);
    }
  }

  afficherResultat(predictions);
}

function basculerMode(nouveauMode) {
  modeActuel = nouveauMode;
  boucleLancee = false;

  if (fluxCamera) {
    fluxCamera.getTracks().forEach((piste) => piste.stop());
    fluxCamera = null;
  }
  const video = $("video");
  if (video) video.srcObject = null;

  const apercu = $("apercu-photo");
  if (apercu) {
    apercu.classList.add("cache");
    apercu.src = "";
  }

  $("ecran-accueil").classList.remove("cache");
  $("bouton-capturer").classList.add("cache");
  $("bouton-reprendre").classList.add("cache");
  $("bouton-arreter").classList.add("cache");

  const btnLive = $("btn-mode-live");
  const btnPhoto = $("btn-mode-photo");
  if (btnLive && btnPhoto) {
    btnLive.classList.toggle("actif", modeActuel === "live");
    btnPhoto.classList.toggle("actif", modeActuel === "photo");
  }

  if (modeActuel === "live") {
    $("message-chargement").textContent = "Mode Live actif. Appuie pour démarrer !";
    $("bouton-demarrer").textContent = "🔴 Démarrer le Live";
  } else {
    $("message-chargement").textContent = "Mode Image unique actif. Choisis une option :";
    $("bouton-demarrer").textContent = "📷 Ouvrir la caméra";
  }

  $("emoji").textContent = "🤔";
  $("nom-objet").textContent = "En attente…";
  $("phrase-objet").textContent = "";
}


/* -----------------------------------------------------------------
   4. Afficher le résultat
   ----------------------------------------------------------------- */

// Crée une barre de progression par classe (appelé une seule fois)
function creerBarres() {
  $("barres").innerHTML = classes
    .map(
      (nom, i) => `
      <div class="barre" id="barre-${i}">
        <div class="barre-entete"><span>${nom}</span><span id="pourcent-${i}">0 %</span></div>
        <div class="barre-fond"><div class="barre-remplie" id="rempli-${i}"></div></div>
      </div>`
    )
    .join("");
}

function afficherResultat(predictions) {
  // On cherche la prédiction avec le plus gros score
  let meilleure = predictions[0];
  for (const p of predictions) {
    if (p.probability > meilleure.probability) meilleure = p;
  }

  // Mise à jour des barres
  predictions.forEach((p, i) => {
    const pourcent = Math.round(p.probability * 100);
    $(`pourcent-${i}`).textContent = `${pourcent} %`;
    $(`rempli-${i}`).style.width = `${pourcent}%`;
    $(`barre-${i}`).classList.toggle("gagnante", p === meilleure);
  });

  // Mise à jour du résultat principal
  if (meilleure.probability >= SEUIL_CONFIANCE) {
    const infos = CLASSES_CONFIG[meilleure.className] || INFOS_PAR_DEFAUT;
    $("emoji").textContent = infos.emoji;
    $("nom-objet").textContent = meilleure.className;
    $("phrase-objet").textContent = infos.phrase;
    derniereClasse = meilleure.className;
  } else {
    $("emoji").textContent = "🤔";
    $("nom-objet").textContent = "Je ne suis pas sûr…";
    $("phrase-objet").textContent = `Meilleure hypothèse : ${meilleure.className} (${Math.round(meilleure.probability * 100)} %)`;
    derniereClasse = null;
  }

  verifierDefi();
}


/* -----------------------------------------------------------------
   🎮 BONUS : le mode défi
   L'appli choisit un objet au hasard : il faut le montrer
   à la caméra avant la fin du chrono.
   ----------------------------------------------------------------- */
// [MODIFICATION] Configuration des difficultés et système de vies
const DIFFICULTES = {
  facile: { nom: "Facile", duree: 40, vies: 10 },
  moyen: { nom: "Moyen", duree: 20, vies: 5 },
  difficile: { nom: "Difficile", duree: 10, vies: 5 },
  hardcore: { nom: "Hardcore", duree: 7, vies: 1 }
};
let difficulteActuelle = "moyen";
let viesRestantes = 5;
let defiEnCours = false;
let cibleDefi = null;
let tempsRestant = 0;
let score = 0;
let minuteurDefi = null;

// [MODIFICATION] Clé de stockage unique par difficulté dans le localStorage
function getCleRecord(diff) {
  return `visionpoche_record_${diff}`;
}

// [MODIFICATION] Charger et afficher le meilleur score stocké dans le localStorage pour la difficulté active
function chargerMeilleurScore() {
  const cle = getCleRecord(difficulteActuelle);
  const record = localStorage.getItem(cle) || 0;
  const el = $("record-defi");
  if (el) el.textContent = record;
  return parseInt(record, 10);
}

// [MODIFICATION] Mettre à jour et sauvegarder le meilleur score dans le localStorage par difficulté
function verifierEtMettreAJourRecord(nouveauScore) {
  const cle = getCleRecord(difficulteActuelle);
  const recordActuel = chargerMeilleurScore();
  if (nouveauScore > recordActuel) {
    localStorage.setItem(cle, nouveauScore);
    const el = $("record-defi");
    if (el) el.textContent = nouveauScore;
  }
}

function lancerDefi() {
  // On ne garde que les vrais objets (pas la classe "Rien") parmi les classes sélectionnées
  const objets = classesSelectionnees.filter((c) => c !== CLASSE_RIEN);
  if (objets.length === 0) return;

  cibleDefi = objets[Math.floor(Math.random() * objets.length)];
  const cfg = DIFFICULTES[difficulteActuelle] || DIFFICULTES.moyen;
  tempsRestant = cfg.duree;
  defiEnCours = true;

  $("zone-defi").classList.remove("cache", "bravo");
  $("cible-defi").textContent = `${(CLASSES_CONFIG[cibleDefi] || INFOS_PAR_DEFAUT).emoji} ${cibleDefi}`;
  $("chrono-defi").textContent = tempsRestant;
  $("vies-defi").textContent = viesRestantes;
  $("badge-difficulte").textContent = cfg.nom;
  $("bouton-defi").textContent = "⏹️ Arrêter le défi";
  
  const sel = $("selection-difficulte");
  if (sel) sel.style.display = "none";

  clearInterval(minuteurDefi);
  minuteurDefi = setInterval(() => {
    tempsRestant--;
    $("chrono-defi").textContent = tempsRestant;
    if (tempsRestant <= 0) {
      // [MODIFICATION] Temps écoulé : perte d'une vie
      viesRestantes--;
      $("vies-defi").textContent = viesRestantes;
      if (viesRestantes <= 0) {
        arreterDefi();
        alert(`💥 Game Over ! Plus de vies.\nScore final (${cfg.nom}) : ${score}`);
      } else {
        // Enchaîner sur un autre objet avec le temps réinitialisé
        lancerDefi();
      }
    }
  }, 1000);
}

function arreterDefi() {
  defiEnCours = false;
  clearInterval(minuteurDefi);
  $("zone-defi").classList.add("cache");
  $("bouton-defi").textContent = "🎮 Mode défi";
  const sel = $("selection-difficulte");
  if (sel) sel.style.display = "flex";
}

function verifierDefi() {
  if (defiEnCours && derniereClasse === cibleDefi) {
    score++;
    $("score-defi").textContent = score;
    // [MODIFICATION] Vérification et mise à jour du record dans le localStorage à chaque point gagné
    verifierEtMettreAJourRecord(score);
    $("zone-defi").classList.add("bravo");
    defiEnCours = false;
    clearInterval(minuteurDefi);
    // Petite pause pour savourer, puis manche suivante
    setTimeout(lancerDefi, 1500);
  }
}


/* -----------------------------------------------------------------
   Indicateur en ligne / hors ligne
   ----------------------------------------------------------------- */
function majEtatReseau() {
  const pastille = $("etat-reseau");
  const enLigne = navigator.onLine;
  pastille.textContent = enLigne ? "En ligne" : "Hors ligne ✈️";
  pastille.classList.toggle("hors-ligne", !enLigne);
}
window.addEventListener("online", majEtatReseau);
window.addEventListener("offline", majEtatReseau);


/* -----------------------------------------------------------------
   PWA : on enregistre le service worker (fichier sw.js)
   C'est lui qui permet à l'appli de fonctionner hors ligne.
   ----------------------------------------------------------------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then(() => console.log("✅ Service worker enregistré"))
      .catch((e) => console.error("❌ Service worker :", e));
  });
}


/* -----------------------------------------------------------------
   C'est parti !
   ----------------------------------------------------------------- */
// [MODIFICATION] Gestion des écouteurs pour le menu et le changement de modèle (placé à la fin pour que le DOM et la fonction $ soient prêts)
document.addEventListener("DOMContentLoaded", () => {
  const btnMenu = $("bouton-menu");
  const panneauMenu = $("panneau-menu");
  const btnFermerMenu = $("bouton-fermer-menu");

  if (btnMenu && panneauMenu) {
    btnMenu.addEventListener("click", () => {
      panneauMenu.classList.remove("cache");
    });
  }

  if (btnFermerMenu && panneauMenu) {
    btnFermerMenu.addEventListener("click", () => {
      panneauMenu.classList.add("cache");
    });
  }

  if (panneauMenu) {
    panneauMenu.addEventListener("click", (e) => {
      if (e.target === panneauMenu) {
        panneauMenu.classList.add("cache");
      }
    });
  }

  // Génération dynamique des options de modèles dans le menu
  function initialiserSelecteurModeles() {
    const conteneur = $("liste-modeles");
    if (!conteneur) return;
    conteneur.innerHTML = MODELES_DISPONIBLES.map(m => `
      <label class="modele-option">
        <input type="radio" name="choix-modele" value="${m.chemin}" ${m.chemin === dossierModeleActuel ? "checked" : ""}>
        <span>${m.nom}</span>
      </label>
    `).join("");

    conteneur.querySelectorAll("input[name='choix-modele']").forEach(input => {
      input.addEventListener("change", async (e) => {
        dossierModeleActuel = e.target.value;
        $("message-chargement").textContent = "Chargement du nouveau modèle...";
        $("ecran-accueil").classList.remove("cache");
        await chargerModele();
        panneauMenu.classList.add("cache");
      });
    });
  }

  initialiserSelecteurModeles();
  initialiserSelecteurClassesFiltre();

  // Gestion de l'ajout de classes personnalisées
  const btnAjouterClasse = $("bouton-ajouter-classe");
  const inputNouvelleClasse = $("input-nouvelle-classe");
  if (btnAjouterClasse && inputNouvelleClasse) {
    const ajouterNouvelleClasseAction = () => {
      const val = inputNouvelleClasse.value.trim().toLowerCase();
      if (!val) return;
      if (!CLASSES_CONFIG[val]) {
        const emojiTrouve = devinerEmoji(val);
        CLASSES_CONFIG[val] = {
          keywords: [val],
          emoji: emojiTrouve,
          phrase: `Objet personnalisé détecté : ${val}`
        };
      }
      if (!classesSelectionnees.includes(val)) {
        classesSelectionnees.push(val);
      }
      classes = [...classesSelectionnees, "Rien"];
      creerBarres();
      initialiserSelecteurClassesFiltre();
      inputNouvelleClasse.value = "";
    };

    btnAjouterClasse.addEventListener("click", ajouterNouvelleClasseAction);
    inputNouvelleClasse.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        ajouterNouvelleClasseAction();
      }
    });
  }
  
  // [MODIFICATION] Charger le meilleur score enregistré au démarrage de l'appli
  chargerMeilleurScore();

  // [MODIFICATION] Rattachement de tous les écouteurs de boutons de l'application
  const btnDemarrer = $("bouton-demarrer");
  if (btnDemarrer) {
    btnDemarrer.addEventListener("click", demarrerCamera);
  }

  const btnCamera = $("bouton-camera");
  if (btnCamera) {
    btnCamera.addEventListener("click", () => {
      cameraArriere = !cameraArriere;
      demarrerCamera();
    });
  }

  const selectDiff = $("select-difficulte");
  if (selectDiff) {
    selectDiff.addEventListener("change", (e) => {
      difficulteActuelle = e.target.value;
      chargerMeilleurScore();
    });
  }

  const btnDefi = $("bouton-defi");
  if (btnDefi) {
    btnDefi.addEventListener("click", () => {
      if ($("zone-defi").classList.contains("cache")) {
        const selectEl = $("select-difficulte");
        if (selectEl) {
          difficulteActuelle = selectEl.value;
        }
        score = 0;
        const cfg = DIFFICULTES[difficulteActuelle] || DIFFICULTES.moyen;
        viesRestantes = cfg.vies;
        $("score-defi").textContent = score;
        $("vies-defi").textContent = viesRestantes;
        $("badge-difficulte").textContent = cfg.nom;
        chargerMeilleurScore();
        lancerDefi();
      } else {
        arreterDefi();
      }
    });
  }

  const btnArreter = $("bouton-arreter");
  if (btnArreter) {
    btnArreter.addEventListener("click", () => {
      if (fluxCamera) {
        fluxCamera.getTracks().forEach((piste) => piste.stop());
        fluxCamera = null;
      }
      const video = $("video");
      if (video) video.srcObject = null;
      $("ecran-accueil").classList.remove("cache");
      btnArreter.classList.add("cache");
      boucleLancee = false;
      $("message-chargement").textContent = "Caméra arrêtée. Appuie pour redémarrer.";
    });
  }

  const btnCapturer = $("bouton-capturer");
  if (btnCapturer) {
    btnCapturer.addEventListener("click", capturerPhoto);
  }

  const btnReprendre = $("bouton-reprendre");
  if (btnReprendre) {
    btnReprendre.addEventListener("click", reprendrePhoto);
  }

  const btnChoisirFichier = $("bouton-choisir-fichier");
  const inputFichier = $("input-fichier");
  if (btnChoisirFichier && inputFichier) {
    btnChoisirFichier.addEventListener("click", () => {
      inputFichier.click();
    });
    inputFichier.addEventListener("change", chargerFichierImage);
  }

  const btnModeLive = $("btn-mode-live");
  const btnModePhoto = $("btn-mode-photo");
  if (btnModeLive && btnModePhoto) {
    btnModeLive.addEventListener("click", () => basculerMode("live"));
    btnModePhoto.addEventListener("click", () => basculerMode("photo"));
  }

  // [MODIFICATION] Konami Code pour ouvrir le Panneau Admin secret (↑ ↑ ↓ ↓ ← → ← → B A)
  const konamiCode = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konamiIndex = 0;

  window.addEventListener("keydown", (e) => {
    const touche = e.key.toLowerCase();
    const attendu = konamiCode[konamiIndex].toLowerCase();
    
    if (touche === attendu) {
      konamiIndex++;
      if (konamiIndex === konamiCode.length) {
        ouvrirPanneauAdmin();
        konamiIndex = 0;
      }
    } else {
      konamiIndex = 0;
      if (touche === konamiCode[0].toLowerCase()) konamiIndex = 1;
    }
  });

  function ouvrirPanneauAdmin() {
    const panneau = $("panneau-admin");
    if (!panneau) return;
    panneau.classList.remove("cache");

    // Remplir l'input du record actuel avec les differentes difficulter
    const inputRecordFacile     = $("input-admin-record-facile");
    const inputRecordMoyen      = $("input-admin-record-moyen");
    const inputRecordDifficile  = $("input-admin-record-difficile");
    const inputRecordHardcore   = $("input-admin-record-hardcore");
    if (inputRecordFacile) {
      inputRecordFacile.value = localStorage.getItem("visionpoche_record_facile") || 0;
    }
    if (inputRecordMoyen) {
      inputRecordMoyen.value = localStorage.getItem("visionpoche_record_moyen") || 0;
    }
    if (inputRecordDifficile) {
      inputRecordDifficile.value = localStorage.getItem("visionpoche_record_difficile") || 0;
    }
    if (inputRecordHardcore) {
      inputRecordHardcore.value = localStorage.getItem("visionpoche_record_hardcore") || 0;
    }
    
    rafraichirInterfaceAdmin();
  }

  function rafraichirInterfaceAdmin() {
    // Remplir la liste des classes pour simuler des prédictions en continu / duper l'IA
    const listeClassesDiv = $("admin-liste-classes");
    if (!listeClassesDiv) return;

    if (!classes || classes.length === 0) {
      listeClassesDiv.innerHTML = "<p class='admin-desc'>Aucun modèle chargé ou aucune classe disponible.</p>";
    } else {
      listeClassesDiv.innerHTML = classes.map(nom => {
        const info = CLASSES_CONFIG[nom] || INFOS_PAR_DEFAUT;
        const estActif = (classeSimuleeAdmin === nom);
        return `
          <button type="button" class="admin-classe-btn ${estActif ? 'actif' : ''}" data-classe="${nom}">
            <span>${info.emoji} ${nom}</span>
            <small style="color: ${estActif ? '#ffed4a' : 'var(--couleur-principale)'};">${estActif ? 'Actif ⚡ (Cliquer pour couper)' : 'Simuler 100% ⚡'}</small>
          </button>
        `;
      }).join("");

      // Écouter les clics sur chaque classe pour basculer la simulation en continu
      listeClassesDiv.querySelectorAll(".admin-classe-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const nomClasse = btn.getAttribute("data-classe");
          simulerPredictionAdmin(nomClasse);
        });
      });
    }
  }

  // [MODIFICATION] Fonction pour basculer (toggle) la simulation continue sur une classe
  function simulerPredictionAdmin(nomClasse) {
    if (!classes || classes.length === 0) return;
    
    if (classeSimuleeAdmin === nomClasse) {
      // Si on reclique sur la même classe active, on désactive la simulation
      classeSimuleeAdmin = null;
    } else {
      // Sinon, on active la simulation en continu pour cette classe
      classeSimuleeAdmin = nomClasse;
    }

    rafraichirInterfaceAdmin();
  }

  // Bouton fermer admin
  const btnFermerAdmin = $("bouton-fermer-admin");
  if (btnFermerAdmin) {
    btnFermerAdmin.addEventListener("click", () => {
      $("panneau-admin").classList.add("cache");
    });
  }

  const panneauAdmin = $("panneau-admin");
  if (panneauAdmin) {
    panneauAdmin.addEventListener("click", (e) => {
      if (e.target === panneauAdmin) {
        panneauAdmin.classList.add("cache");
      }
    });
  }

  // [MODIFICATION] Validation des records admin par difficulté
  const attacherValidationRecord = (btnId, inputId, diffKey) => {
    const btn = $(btnId);
    if (btn) {
      btn.addEventListener("click", () => {
        const input = $(inputId);
        if (input) {
          const val = parseInt(input.value, 10);
          if (!isNaN(val) && val >= 0) {
            localStorage.setItem(getCleRecord(diffKey), val);
            if (difficulteActuelle === diffKey) {
              const el = $("record-defi");
              if (el) el.textContent = val;
            }
            alert(`✅ Record (${diffKey}) mis à jour à ${val} avec succès !`);
            $("panneau-admin").classList.add("cache");
          }
        }
      });
    }
  };

  attacherValidationRecord("bouton-admin-valider-facile", "input-admin-record-facile", "facile");
  attacherValidationRecord("bouton-admin-valider-moyen", "input-admin-record-moyen", "moyen");
  attacherValidationRecord("bouton-admin-valider-difficile", "input-admin-record-difficile", "difficile");
  attacherValidationRecord("bouton-admin-valider-hardcore", "input-admin-record-hardcore", "hardcore");
});

majEtatReseau();
chargerModele();
