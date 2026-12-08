# VisionPoche — Projet de stage de troisième

> Une IA de reconnaissance d'objets, entraînée par le stagiaire, qui tourne dans le navigateur du téléphone, s'installe comme une appli et fonctionne hors ligne.

**Durée :** 1 semaine, du lundi au vendredi
**Répartition :** 2 jours Dev → ½ journée Produit → ½ journée Sysadmin → ½ journée DevOps → 1,5 jour Dev
**Niveau :** troisième (stage d'observation), stagiaire à l'aise avec le numérique. Aucune connaissance en code n'est exigée, et des défis bonus sont prévus pour aller plus loin (section 7).
**Fil rouge :** le stagiaire construit **un seul produit**, et chaque service lui fait vivre l'étape du cycle de vie qui le concerne : on **développe une première version** → on **écoute les utilisateurs et on décide quoi améliorer** → on **héberge** → on **automatise la livraison** → on **livre la version finale**.

---

## 1. Objectifs

### Ce que le stagiaire doit savoir faire à la fin
1. Expliquer avec ses mots comment une IA « apprend » à partir d'exemples (données d'entraînement, classes, score de confiance, erreurs).
2. Lire et modifier une page web simple (HTML, CSS, JavaScript).
3. Dire ce qui distingue une PWA d'un site classique (installable, hors ligne, HTTPS obligatoire).
4. Transformer un retour d'utilisateur en tâche concrète et choisir quoi faire en priorité.
5. Décrire le chemin d'une application, du poste du développeur jusqu'au téléphone de l'utilisateur.
6. Présenter son travail en 5 minutes devant l'équipe.

### Ce qu'il doit découvrir de l'ESN
- Les métiers : développeur, product owner / chef de produit, administrateur système, ingénieur DevOps, et comment ils travaillent ensemble.
- Les outils du quotidien : Git, backlog et tickets, terminal Linux, conteneurs, pipelines CI/CD.
- La relation client : un projet part d'un besoin, a des contraintes, des priorités et une démo finale.

---

## 2. Planning de la semaine

| Jour | Matin | Après-midi |
|---|---|---|
| **Lundi** | 💻 **Dev** — Accueil, découverte de l'IA, entraînement du modèle | 💻 **Dev** — Installation du poste, le modèle tourne dans l'appli |
| **Mardi** | 💻 **Dev** — Personnalisation (nom, couleurs, icône, textes) | 💻 **Dev** — PWA : installable et hors ligne → **version 1 prête** |
| **Mercredi** | 🎯 **Produit** — Tests utilisateurs, user stories, priorisation du backlog | 🖥️ **Sysadmin** — Mettre l'appli sur un serveur Linux en HTTPS |
| **Jeudi** | ⚙️ **DevOps** — Git, Docker, pipeline de déploiement automatique | 💻 **Dev** — Développer les priorités du backlog (sprint, partie 1) |
| **Vendredi** | 💻 **Dev** — Fin du sprint, tests sur téléphones, mise en ligne via le pipeline | 💻 **Dev** — Démo devant l'équipe, bilan |

**Pourquoi cet ordre ?**
- Le **Produit** passe en premier le mercredi : il s'appuie sur la version 1 réalisée lundi et mardi, et ses décisions (le backlog priorisé) organisent la dernière journée et demie de développement.
- Le **Sysadmin** met en ligne à la main ce qui existe, puis le **DevOps** automatise ce que le Sysadmin a fait la veille. Le contraste « à la main / automatique » est le message clé de ces deux demi-journées.
- Le **retour en Dev** jeudi après-midi et vendredi boucle le cycle : le stagiaire développe ce que le Produit a priorisé, et chaque `git push` part en ligne grâce au pipeline du DevOps.

> **Plan B, si un service ne peut accueillir le stagiaire qu'à un autre créneau mercredi ou jeudi :** les trois demi-journées peuvent être permutées. Seule contrainte : le DevOps passe de préférence **après** le Sysadmin. Dans le cas contraire, il travaille à partir de la version de l'appli fournie dans `app/` et la fiche DevOps reste valable telle quelle.

---

## 3. Service Dev — Lundi et mardi (2 jours)

**Tuteur :** un développeur front ou full-stack.
**Poste :** **le portable Linux Mint du stagiaire**, connecté au Wi-Fi invité, avec **Firefox** (déjà présent) et VS Code (installé lundi après-midi, voir `INSTALLATION_POSTE.md`), plus **son iPhone** pour tester.

### Lundi — L'IA et la première version

**Matin : comprendre et entraîner (≈ 3 h)**
1. *(30 min)* Accueil, présentation de l'ESN, de la semaine et du projet. Montrer une démo d'IA de vision (Google Lens, par exemple).
2. *(30 min)* Discussion : *comment une machine peut-elle reconnaître un mug ?* On introduit les notions d'exemples, de classes, d'entraînement et de prédiction, sans maths.
3. *(1 h 30)* Sur **Teachable Machine** (teachablemachine.withgoogle.com) → *Projet d'image* → *Modèle d'image standard* :
   - Créer 3 ou 4 classes d'objets du bureau (ex. `Mug`, `Badge`, `Clavier`), **plus une classe `Rien`** (fond vide). C'est indispensable, sinon l'IA « voit » toujours un objet.
   - Prendre 50 à 100 images par classe, sous des angles, des distances et des éclairages variés.
   - Entraîner, puis tester dans l'aperçu.
4. *(30 min)* **Expérience guidée :** l'entraîner volontairement mal (10 photos, toujours le même angle) et observer les erreurs. Conclusion à faire formuler par le stagiaire : *la qualité de l'IA dépend de la qualité des données.*
5. Exporter : *Exporter le modèle* → onglet *TensorFlow.js* → *Télécharger*. On obtient un zip contenant `model.json`, `metadata.json` et `weights.bin`.

**Après-midi : le poste et le code (≈ 3 h)**
1. *(30 min)* **Installer son poste** : Git, VS Code, et Chromium en option (`INSTALLATION_POSTE.md`, section 3). C'est sa première utilisation du terminal et de `sudo`.
2. *(30 min)* Copier le projet dans `~/VisionPoche`, puis visite guidée du dossier `app/` : rôle de chaque fichier (voir le `README.md`). On lit `index.html` ensemble.
3. *(15 min)* Copier les 3 fichiers du modèle dans `app/model/`.
4. *(15 min)* Lancer un serveur local avec `python3 -m http.server 8000 -d app` et ouvrir `http://localhost:8000` dans Firefox. La caméra fonctionne en `localhost` même sans HTTPS.
5. *(1 h)* Lire `app.js` avec le tuteur, en suivant les commentaires. Petits défis :
   - Modifier le **seuil de confiance** (`SEUIL_CONFIANCE`) et observer l'effet.
   - Ajouter un `console.log` des prédictions et les regarder dans la console des outils de développement de Firefox (F12).

✅ *Fin lundi : l'appli reconnaît ses objets sur son portable.*

### Mardi — Personnaliser et transformer en PWA

**Matin : en faire son appli (≈ 3 h)**
- Changer le nom, les couleurs et les textes (`style.css`, `index.html`).
- Associer un emoji et une phrase à chaque classe (objet `INFOS_CLASSES` dans `app.js`).
- Créer son icône (Canva, Figma ou dessin) et l'exporter en 192×192 et 512×512 px dans `app/icons/`.

**Après-midi : la PWA (≈ 3 h)**
1. *(30 min)* Expliquer ce qu'est une PWA : comparer un site, une appli native et une PWA.
2. *(45 min)* Lire `manifest.json` et modifier `name`, `short_name` et `theme_color`.
3. *(1 h)* Lire `sw.js` (le service worker), qui fonctionne comme un « portier » entre l'appli et Internet :
   - Outils de développement de Firefox (F12) → *Application* → *Service Workers* : voir le service worker actif.
   - F12 → *Stockage* → *Stockage du cache* : voir les fichiers mis en cache.
   - F12 → *Réseau* → menu de limitation du débit (« Pas de limitation ») → *Hors ligne* : recharger, **l'appli fonctionne toujours**.
4. *(30 min)* **Installer l'appli comme une vraie appli.** Firefox sous Linux ne le permet pas encore. Deux possibilités :
   - si Chromium a été installé lundi : l'ouvrir sur `http://localhost:8000` et cliquer sur l'icône « Installer » dans la barre d'adresse ;
   - sinon : expliquer le principe maintenant et le faire mercredi après-midi sur un téléphone, une fois l'appli en HTTPS. *(Une PWA est d'abord faite pour le téléphone.)*
5. *(15 min)* Préparer le passage au Produit : noter dans le journal de bord 3 choses qu'il aimerait améliorer. Elles seront confrontées le lendemain aux avis des utilisateurs.

✅ *Fin mardi : la **version 1** est installable et fonctionne hors ligne sur son portable.*

> 💡 **Piège classique :** après une modification, l'ancienne version reste en cache. Il faut **incrémenter `VERSION_CACHE` dans `sw.js`** à chaque changement. C'est une bonne occasion de parler de la gestion des versions.

---

## 4. Service Produit — Mercredi matin (½ journée)

Détail complet : **`produit/FICHE_PRODUIT.md`** · Support à remplir : **`produit/BACKLOG.md`**

**Question de départ :** *« Ton appli marche. Mais est-ce qu'elle plaît ? Et qu'est-ce qu'on fait ensuite, sachant qu'il ne reste qu'un jour et demi de développement ? »*

| Durée | Activité |
|---|---|
| 20 min | Le métier de product owner / chef de produit : le lien entre le client, les utilisateurs et l'équipe technique |
| 25 min | Pour qui est l'appli ? Construire un persona |
| 60 min | Tests utilisateurs : 3 ou 4 collègues testent la V1, le stagiaire observe et note |
| 45 min | Transformer les retours en user stories |
| 30 min | Prioriser (méthode MoSCoW) et choisir le contenu du sprint de jeudi-vendredi |

✅ *Résultat : un `BACKLOG.md` priorisé, qui sert de feuille de route pour la fin de semaine.*

---

## 5. Service Sysadmin — Mercredi après-midi (½ journée)

Détail complet : **`sysadmin/FICHE_SYSADMIN.md`**

**Question de départ :** *« Mon appli marche sur mon portable. Comment les testeurs de ce matin peuvent-ils l'utiliser sur leur propre téléphone ? »*

**Particularité :** pas de VM. **Le portable Linux Mint du stagiaire devient le serveur.** Il est connecté au Wi-Fi invité, avec un point d'accès mobile en secours, et le HTTPS passe par un tunnel Cloudflare.

| Durée | Activité |
|---|---|
| 20 min | Visite (salle serveur ou console cloud), ce qu'est un serveur, la différence entre le métier de sysadmin et celui de développeur |
| 30 min | Le terminal sur sa propre machine : commandes de base, droits, `sudo` |
| 30 min | Le réseau : adresse locale et adresse publique (NAT), isolation du Wi-Fi invité, *pourquoi personne ne peut entrer* |
| 45 min | Installer nginx, limité à la machine elle-même (`127.0.0.1`), et y déposer l'appli |
| 40 min | HTTPS avec un tunnel Cloudflare : une adresse `https://…` valide, sans rien ouvrir (bascule sur le point d'accès mobile si le Wi-Fi invité bloque le tunnel) |
| 15 min | Lire les logs : *qui visite mon appli ?* |

✅ *Résultat : l'appli, servie par le portable du stagiaire, est accessible en HTTPS depuis n'importe quel téléphone.*

---

## 6. Service DevOps — Jeudi matin (½ journée)

Détail complet : **`devops/FICHE_DEVOPS.md`**

**Question de départ :** *« Hier, on a tout mis en ligne à la main. Cet après-midi et demain, tu vas modifier l'appli plein de fois. On refait tout à la main à chaque fois ? »*

| Durée | Activité |
|---|---|
| 20 min | Ce qu'est le DevOps : le « mur » entre les devs et les ops, et pourquoi on automatise |
| 50 min | Git : dépôt, commit, historique, branche |
| 50 min | Docker : empaqueter l'appli dans une image et la lancer en une commande |
| 60 min | Pipeline CI/CD : un `git push` vérifie et déploie automatiquement |

✅ *Résultat : modifier un texte et faire un `git push` met à jour l'appli sur le téléphone en quelques minutes, sans intervention manuelle.*

---

## 7. Retour au service Dev — Jeudi après-midi et vendredi (1,5 jour)

Le stagiaire revient avec **un backlog priorisé** (Produit) et **un pipeline qui déploie tout seul** (DevOps). Il travaille désormais comme dans une vraie équipe agile, en **mini-sprint**.

### Jeudi après-midi — Sprint, partie 1 (≈ 3 h)
1. *(15 min)* **Mini sprint planning** avec le tuteur Dev : relire `BACKLOG.md`, estimer chaque story (S / M / L) et confirmer ce qui est réaliste d'ici vendredi midi.
2. *(2 h 30)* Développer les stories **« Must »** une par une. Pour chacune :
   - créer une branche Git (`git checkout -b story-1-historique`) ;
   - coder, tester en local ;
   - faire un commit, puis fusionner dans `main` ;
   - `git push` : le pipeline déploie, puis on vérifie sur le téléphone.
3. *(15 min)* Mettre à jour le backlog (✅ fait / 🔄 en cours) et le journal de bord.

**Exemples de stories fréquentes et pistes techniques :**

| Story probable | Piste technique |
|---|---|
| « Je veux savoir quand l'IA hésite » | Déjà géré par `SEUIL_CONFIANCE` : ajuster la valeur et le message |
| « Je veux jouer » | Le **mode défi** est déjà codé : l'améliorer (meilleur score, niveaux, vibration avec `navigator.vibrate`, **qui ne fonctionne pas sur iPhone** : préférer un son) |
| « Je veux entendre le nom de l'objet » | Synthèse vocale avec `speechSynthesis.speak(new SpeechSynthesisUtterance("Mug"))` |
| « Je veux revoir ce que j'ai scanné » | Historique des 10 dernières détections dans `localStorage` |
| « L'IA confond le mug et la gourde » | **Réentraîner** le modèle : plus de photos, plus variées, ou une nouvelle classe |
| « Je ne comprends pas à quoi sert l'appli » | Écran d'accueil ou petit texte d'explication dans `index.html` |

**🚀 Défis bonus, s'il avance vite** (à piocher pendant le sprint, une fois les « Must » livrés) :
- **Améliorer l'IA avec des données** : réentraîner le modèle avec une classe piège (un objet qui ressemble à un autre) et mesurer le progrès sur 20 essais.
- **Lire le code d'une bibliothèque** : ouvrir la documentation de Teachable Machine et afficher les 3 meilleures prédictions au lieu d'une seule.
- **Mesurer la performance** : afficher le nombre de prédictions par seconde et comparer un PC avec un téléphone.
- **Ajouter un test au pipeline** : une nouvelle étape dans `deploy.yml` qui vérifie que toutes les icônes existent.
- **Accessibilité** : rendre l'appli utilisable au lecteur d'écran (attributs `aria-live` sur le résultat).

> 💡 **À faire vivre :** si une story s'avère plus longue que prévu, le stagiaire en discute avec le tuteur et la déplace en « Should ». C'est exactement ce qui se passe dans les vrais projets.

### Vendredi matin — Fin du sprint et recette (≈ 3 h)
- Terminer les stories en cours, puis attaquer les « Should » si le temps le permet.
- **Recette :** tester la version finale sur l'iPhone du stagiaire et, si possible, sur le téléphone Android d'un collègue, idéalement avec un ou deux testeurs de mercredi. *Leurs remarques ont-elles été prises en compte ?*
- Corriger les derniers bugs, faire le dernier `git push` et **figer la version** avant la démo (on ne touche plus au code après 11 h 30).

### Vendredi après-midi — Démo et bilan (≈ 3 h)
- *(1 h 30)* Préparer une démo de 5 minutes, idéalement sans slides, en montrant l'appli en direct :
  1. Le problème : apprendre à un téléphone à reconnaître des objets.
  2. Comment l'IA a été entraînée, avec l'expérience du « mauvais modèle ».
  3. Ce que les utilisateurs ont dit mercredi, et ce qui a été amélioré grâce à eux.
  4. Démo en direct, y compris en mode avion.
  5. Le chemin de l'appli : portable → Git → pipeline → serveur → téléphone.
  6. Ce qu'il a appris et quel métier l'a le plus intéressé.
- *(45 min)* Démo devant l'équipe, en invitant si possible un membre de chaque service, puis questions.
- *(15 min)* **Nettoyage du poste** avec le stagiaire (`INSTALLATION_POSTE.md`, section 5).
- *(30 min)* Bilan avec le tuteur et finalisation du journal de bord.

---

## 8. Livrables et critères de réussite

| Livrable | Où | Quand | Critère |
|---|---|---|---|
| Modèle d'IA entraîné | `app/model/` | Lundi | Reconnaît ses objets avec plus de 80 % de confiance dans de bonnes conditions |
| PWA version 1 | `app/` | Mardi | Installable, fonctionne en mode avion |
| Backlog priorisé | `produit/BACKLOG.md` | Mercredi matin | Au moins 5 user stories, classées en MoSCoW |
| Appli en ligne | URL HTTPS (tunnel Cloudflare) | Mercredi après-midi | Accessible depuis un téléphone de l'équipe |
| Pipeline | `.github/workflows/deploy.yml` (fourni dans `devops/`) | Jeudi matin | Un push déploie sans action manuelle |
| Version finale | URL HTTPS | Vendredi midi | Toutes les stories « Must » sont faites |
| Démo | Réunion d'équipe | Vendredi après-midi | 5 min, appli en direct |
| Journal de bord | `JOURNAL_DE_BORD.md` | Chaque jour | Quelques lignes suffisent |

**Pour le rapport de stage de troisième :** le journal de bord, le backlog, les captures d'écran et le schéma « portable → Git → pipeline → serveur → téléphone » lui fournissent presque toute la matière. Le projet peut aussi lui servir de support s'il choisit de présenter son stage à l'oral du brevet.

---

## 9. Préparation côté tuteurs (avant lundi)

**Dev**
- [ ] Le stagiaire prévenu : venir avec son **portable Linux Mint mis à jour** et son chargeur (`INSTALLATION_POSTE.md`, section 2)
- [ ] Un **poste de secours** de l'ESN, au cas où le portable poserait problème
- [ ] Le dossier `VisionPoche/` sur une clé USB, à copier dans `~/VisionPoche`
- [ ] 3 ou 4 objets du bureau mis de côté pour l'entraînement
- [ ] Un créneau de 45 min vendredi après-midi pour la démo, avec l'équipe invitée

**Produit**
- [ ] 3 ou 4 collègues volontaires pour tester l'appli 10 min chacun mercredi matin (idéalement des non-développeurs)
- [ ] Un tableau blanc ou un outil de backlog (Jira, Trello, Notion… ou simplement des post-it)

**Sysadmin**
- [ ] L'accès du portable au **Wi-Fi invité**, testé si possible avant lundi (dépôts de paquets, GitHub et Teachable Machine accessibles)
- [ ] Le **point d'accès mobile de secours** (carte SIM de l'ESN), chargé et testé
- [ ] L'accord de l'équipe sécurité pour un **tunnel Cloudflare temporaire** depuis le réseau invité
- [ ] **L'iPhone du stagiaire**, chargé, comme téléphone de test : rien à installer dessus, le tunnel fournit un certificat que Safari reconnaît

**DevOps**
- [ ] Le stagiaire a créé son **compte GitHub** avant le stage, avec ses parents
- [ ] Le dépôt `VisionPoche` est **public, sur son compte** (GitHub Pages n'est gratuit que pour les dépôts publics), et le tuteur y est ajouté comme collaborateur
- [ ] Docker et l'outil GitHub en ligne de commande (`gh`) : installés pendant la séance sur le portable du stagiaire. La connexion passe par le navigateur et en HTTPS, ce qui convient au Wi-Fi invité, où le port SSH est souvent bloqué
- [ ] Les droits pour faire tourner un pipeline sur ce dépôt

**Points de vigilance**
- 🧒 **Stage d'observation de troisième :** le stagiaire est mineur. Il réalise les activités sous la responsabilité de son tuteur, dans le cadre de sa convention de stage, et uniquement sur des ressources de test.
- 💻 **Matériel personnel :** le portable du stagiaire va sur le Wi-Fi invité uniquement, jamais sur le réseau interne. Rien de l'ESN n'y est installé (VPN, agent, compte), et on le nettoie le vendredi (`INSTALLATION_POSTE.md`).
- 🔒 **Aucun accès à un environnement client ni de production.** Tout se fait sur des ressources dédiées et jetables.
- 📷 Les photos d'entraînement doivent montrer des **objets uniquement**, sans visage de collègue ni écran affichant des données clients. C'est d'autant plus important que **le dépôt GitHub est public**.
- 🔑 Le stagiaire n'a besoin d'aucun mot de passe de l'ESN. Son seul compte est son compte GitHub personnel, qu'il garde.

---

## 10. Ressources

- Teachable Machine : https://teachablemachine.withgoogle.com
- MDN — Progressive Web Apps (en français) : https://developer.mozilla.org/fr/docs/Web/Progressive_web_apps
- web.dev — Learn PWA : https://web.dev/learn/pwa
- Learn Git Branching (jeu en français) : https://learngitbranching.js.org/?locale=fr_FR
- Play with Docker (Docker en ligne, sans installation) : https://labs.play-with-docker.com
