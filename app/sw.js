/* =================================================================
   Service worker de VisionPoche
   -----------------------------------------------------------------
   Le service worker est un "portier" qui se place entre l'appli
   et Internet. Il garde une copie des fichiers (le cache) pour
   que l'appli fonctionne même sans réseau.

   ⚠️ IMPORTANT : à chaque modification de l'appli, augmente
   VERSION_CACHE (v1 → v2 → v3…). Sinon le téléphone garde
   l'ancienne version en mémoire !
   ================================================================= */

<<<<<<< Updated upstream
const VERSION_CACHE = "visionpoche-v5";
=======
const VERSION_CACHE = "visionpoche-v6";
>>>>>>> Stashed changes

// Tous les fichiers à garder pour le mode hors ligne
const FICHIERS_A_METTRE_EN_CACHE = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./lib/tf.min.js",
  "./lib/mobilenet.min.js",
  "./models/mobilenet/model.json",
  "./models/mobilenet/group1-shard1of4",
  "./models/mobilenet/group1-shard2of4",
  "./models/mobilenet/group1-shard3of4",
  "./models/mobilenet/group1-shard4of4",
];


// 1. INSTALLATION : on télécharge et on range tous les fichiers dans le cache
self.addEventListener("install", (evenement) => {
  evenement.waitUntil(
    caches.open(VERSION_CACHE).then((cache) =>
      // On ajoute les fichiers un par un : si l'un manque (le modèle par exemple),
      // les autres sont quand même mis en cache.
      Promise.all(
        FICHIERS_A_METTRE_EN_CACHE.map((fichier) =>
          cache.add(fichier).catch(() => console.warn("Fichier non mis en cache :", fichier))
        )
      )
    )
  );
  // La nouvelle version prend la place de l'ancienne sans attendre
  self.skipWaiting();
});


// 2. ACTIVATION : on supprime les anciens caches (anciennes versions)
self.addEventListener("activate", (evenement) => {
  evenement.waitUntil(
    caches.keys().then((noms) =>
      Promise.all(
        noms
          .filter((nom) => nom !== VERSION_CACHE)
          .map((nom) => caches.delete(nom))
      )
    )
  );
  self.clients.claim();
});


// 3. À CHAQUE DEMANDE DE FICHIER : on regarde d'abord dans le cache,
//    sinon on va le chercher sur Internet (et on le garde pour la prochaine fois)
self.addEventListener("fetch", (evenement) => {
  if (evenement.request.method !== "GET") return;

  evenement.respondWith(
    caches.match(evenement.request).then((reponseEnCache) => {
      if (reponseEnCache) {
        return reponseEnCache; // trouvé dans le cache : réponse immédiate, même hors ligne
      }
      return fetch(evenement.request).then((reponseReseau) => {
        if (reponseReseau.ok && new URL(evenement.request.url).origin === self.location.origin) {
          const copie = reponseReseau.clone();
          caches.open(VERSION_CACHE).then((cache) => cache.put(evenement.request, copie));
        }
        return reponseReseau;
      });
    })
  );
});
