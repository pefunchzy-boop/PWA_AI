# 👁️ VisionPoche

Une IA de poche qui reconnaît des objets avec la caméra du téléphone. Elle s'installe comme une appli et **fonctionne hors ligne**.
Projet de stage de troisième (stage d'observation) sur une semaine : le stagiaire entraîne lui-même l'IA et construit l'appli (Dev), la fait tester et priorise les améliorations (Produit), la met en ligne (Sysadmin), automatise les livraisons (DevOps), puis livre la version finale (Dev).

| Lundi | Mardi | Mercredi | Jeudi | Vendredi |
|---|---|---|---|---|
| Dev | Dev | Produit · Sysadmin | DevOps · Dev | Dev + démo |

👉 **Tuteurs : commencez par `PLAN_DU_STAGE.md`.**

---

## Contenu du dossier

```
VisionPoche/
├── PLAN_DU_STAGE.md          ← le projet complet : objectifs, planning de la semaine, déroulé, préparation
├── JOURNAL_DE_BORD.md        ← à remplir par le stagiaire chaque jour
├── README.md                 ← ce fichier
├── INSTALLATION_POSTE.md     ← le portable Linux Mint du stagiaire : installations, réseau, nettoyage
├── .gitignore                ← les fichiers que Git ne doit pas envoyer sur GitHub (fichier caché)
│
├── app/                      ← L'APPLI (service Dev : lundi, mardi, jeudi après-midi, vendredi)
│   ├── index.html            ← la structure de la page
│   ├── style.css             ← les couleurs et la mise en forme
│   ├── app.js                ← le cerveau : caméra + IA + affichage + mode défi
│   ├── manifest.json         ← la "carte d'identité" de la PWA (nom, icône, couleurs)
│   ├── sw.js                 ← le service worker : mode hors ligne
│   ├── icons/                ← les icônes de l'appli (à personnaliser)
│   ├── lib/                  ← TensorFlow.js + Teachable Machine, en local pour le hors ligne
│   └── model/                ← ⚠️ vide : le modèle entraîné par le stagiaire va ici
│
├── produit/                  ← SERVICE PRODUIT (mercredi matin)
│   ├── FICHE_PRODUIT.md      ← déroulé pas à pas : persona, tests utilisateurs, user stories, MoSCoW
│   └── BACKLOG.md            ← à remplir : sert de feuille de route jeudi et vendredi
│
├── sysadmin/                 ← SERVICE SYSADMIN (mercredi après-midi)
│   ├── FICHE_SYSADMIN.md     ← déroulé pas à pas
│   └── nginx-visionpoche.conf
│
├── devops/                   ← SERVICE DEVOPS (jeudi matin)
│   ├── FICHE_DEVOPS.md       ← déroulé pas à pas (Git, Docker, GitHub Actions)
│   ├── deploy.yml            ← pipeline CI/CD : vérifier puis déployer sur GitHub Pages
│   └── nginx-docker.conf
└── Dockerfile                ← empaqueter l'appli dans un conteneur
```

> Le pipeline `devops/deploy.yml` doit être déplacé dans `.github/workflows/` pour que GitHub l'exécute. C'est la première étape du pipeline dans la fiche DevOps.

## Démarrage rapide

1. **Entraîner le modèle** : suivre `app/model/A_LIRE.md`, puis copier `model.json`, `metadata.json` et `weights.bin` dans `app/model/`.
2. **Adapter les noms de classes** dans `app/app.js` (objet `INFOS_CLASSES`).
3. **Lancer en local** depuis le dossier `VisionPoche/` :
   ```bash
   python3 -m http.server 8000 -d app
   ```
   puis ouvrir http://localhost:8000 dans Firefox (ou un autre navigateur).
4. **Tester sur téléphone** : il faut du HTTPS, avec un tunnel Cloudflare (fiche Sysadmin) ou le pipeline vers GitHub Pages (fiche DevOps).

> ⚠️ Ouvrir `index.html` en double-cliquant dessus (`file://`) **ne fonctionne pas** : l'IA et le service worker ont besoin d'un serveur.

## Ce qui marche dès le départ
- ✅ Chargement du modèle Teachable Machine, avec un message clair s'il manque
- ✅ Caméra arrière ou selfie, et reconnaissance en direct avec une barre de confiance par classe
- ✅ Seuil de confiance réglable (« Je ne suis pas sûr… »)
- ✅ Mode défi (trouver un objet en 10 s, avec un score)
- ✅ PWA installable, fonctionnement hors ligne, indicateur en ligne / hors ligne

## Idées d'améliorations (souvent proposées par les testeurs mercredi)
- 🔊 Faire prononcer le nom de l'objet (`speechSynthesis`)
- 📜 Historique des 10 dernières détections (`localStorage`)
- 📳 Faire vibrer le téléphone en cas de réussite au défi (`navigator.vibrate`, Android uniquement : sur iPhone, jouer un son)
- 🏆 Meilleur score sauvegardé
