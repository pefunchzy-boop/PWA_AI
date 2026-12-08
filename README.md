#  [VisionPoche](https://pefunchzy-boop.github.io/PWA_AI/app/)

Une IA de poche qui reconnaît des objets avec la caméra du téléphone. Elle s'installe comme une appli et **fonctionne hors ligne**.

Projet de stage de troisième (stage d'observation) sur une semaine : l'IA a été entrainerpar le stagiaire et construit l'appli (Dev), la fait tester et priorise les améliorations (Produit), la met en ligne (Sysadmin), automatise les livraisons (DevOps), puis livre la version finale (Dev).

| Lundi | Mardi | Mercredi | Jeudi | Vendredi |
|---|---|---|---|---|
| Dev | Dev | Produit · Sysadmin | DevOps · Dev | Dev + démo |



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
