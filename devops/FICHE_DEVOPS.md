# Fiche DevOps — Jeudi matin (½ journée, ≈ 3 h)

**Question de départ :** *« Hier, avec le Sysadmin, on a tout mis en ligne à la main. Cet après-midi et demain, tu vas modifier l'appli plein de fois pour livrer ton backlog. On refait tout à la main à chaque fois ? Et pour 50 applis ? »*
**Résultat attendu :** un `git push` vérifie et déploie VisionPoche automatiquement.

> ⚠️ **À préparer par le tuteur :**
> - le **compte GitHub** du stagiaire, créé avant le stage avec l'accord de ses parents (à partir de 13 ans) ;
> - le dépôt `VisionPoche`, **public, sur son compte personnel**. GitHub Pages n'est gratuit que pour les dépôts publics, et il garde ainsi son projet après le stage, par exemple pour l'oral du brevet. Le tuteur est ajouté comme **collaborateur** pour relire son code ;
> - Docker et l'outil GitHub en ligne de commande (`gh`) sont installés pendant la séance sur son portable.
>
> **Dépôt public = tout est visible :** pas de nom de client, pas de photo de personne ni d'écran dans le dépôt. Le modèle d'IA, entraîné sur des objets de bureau, ne pose pas de problème.
>
> *Variante, si l'ESN préfère héberger le dépôt dans son organisation GitHub :* le dépôt peut être privé si l'organisation a un abonnement payant (Team ou Enterprise), sinon il doit être public pour que GitHub Pages fonctionne. Le stagiaire y est invité comme collaborateur, et la connexion avec `gh` (ci-dessous) fonctionne de la même façon.

---

## Étape 1 — C'est quoi, le DevOps ? (20 min)

- Avant, les développeurs écrivaient le code puis le « lançaient par-dessus le mur » aux ops, qui devaient le faire tourner. Résultat : lenteurs, erreurs, conflits.
- Le DevOps rapproche les deux et **automatise** tout ce qui se répète : tester, empaqueter, déployer.
- Dessiner la boucle au tableau : **coder → tester → empaqueter → déployer → surveiller → coder…**
- Faire le lien avec la veille : *« Tout ce que tu as fait à la main hier avec le Sysadmin, on va le faire faire à une machine. »*

## Étape 2 — Git, la machine à remonter le temps du code (50 min)

*(Si le stagiaire n'a jamais utilisé Git, commencer par 10 min de **Learn Git Branching** : https://learngitbranching.js.org/?locale=fr_FR)*

Avant de commencer, ouvrir le fichier caché **`.gitignore`** (`cat .gitignore`, ou Ctrl + H dans le gestionnaire de fichiers pour voir les fichiers cachés). Il liste ce que Git doit **ignorer**. Le dépôt sera public : on n'y envoie ni fichiers inutiles ni fichiers personnels.

```bash
cd ~/VisionPoche
git init
git status                    # ce que Git va suivre : pas de .DS_Store, pas de PDF/
git add .
git commit -m "Première version de VisionPoche"
git log --oneline
```

**Mini-défi :**
1. Modifier le titre dans `app/index.html`.
2. `git diff` pour voir la différence.
3. `git commit -am "Nouveau titre"`.
4. `git log --oneline` : deux versions dans l'historique.
5. *Bonus :* revenir en arrière avec `git revert HEAD`.

**Se connecter à GitHub depuis le terminal**, une seule fois, avec l'outil officiel `gh` :
```bash
sudo apt install -y gh
gh auth login --hostname github.com --git-protocol https --web --scopes workflow
gh auth setup-git              # Git utilisera cette connexion pour push/pull
gh auth status                 # vérifier : "Logged in to github.com"
```
`gh` affiche un code à 8 caractères et ouvre Firefox : le stagiaire se connecte à GitHub, colle le code et autorise l'accès. **Aucun mot de passe ni jeton ne passe dans le terminal.**
- `--git-protocol https` : Git passe par le port 443, comme le web. Le port SSH (22) est souvent bloqué sur les Wi-Fi invités.
- `--scopes workflow` : **indispensable**, sinon GitHub refusera l'envoi du fichier de pipeline (`.github/workflows/deploy.yml`) à l'étape 4.

**Envoyer le code sur GitHub :**
```bash
git remote add origin https://github.com/<son-pseudo>/VisionPoche.git
git branch -M main
git push -u origin main
```
*(Si le dépôt n'existe pas encore, `gh repo create VisionPoche --public --source . --push` le crée et envoie le code en une seule commande.)*
→ Montrer le dépôt dans l'interface web : fichiers, historique, auteur de chaque commit.

**Notion clé, les branches et la revue de code :** dans une ESN, on ne pousse pas directement sur `main`. On crée une branche, puis une *pull request*, et un collègue relit avant de fusionner. Le tuteur, ajouté comme collaborateur, peut faire cette relecture en direct sur GitHub.

## Étape 3 — Docker : « ça marche sur ma machine… et partout » (50 min)

- Problème : hier, on a installé et configuré nginx à la main sur le portable. Sur un autre serveur, il faudrait tout refaire, et la configuration ne serait peut-être pas exactement la même.
- Solution : on met l'appli **et** son serveur web dans une boîte standard, le **conteneur**.
- Analogie : le conteneur maritime, qui passe du bateau au camion puis au train sans qu'on touche à son contenu.

**Installer Docker sur le portable :**
```bash
sudo apt install -y docker.io
sudo usermod -aG docker $USER   # pour utiliser docker sans sudo
newgrp docker                   # applique le changement dans ce terminal
docker run hello-world          # test
```
> ⚠️ Être membre du groupe `docker` revient presque à être administrateur de la machine. C'est acceptable ici parce que c'est **sa** machine, mais on en parle : c'est un vrai sujet de sécurité en entreprise.

Lire le `Dockerfile` fourni ensemble (4 lignes commentées), puis :
```bash
cd ~/VisionPoche
docker build -t visionpoche .
docker images                         # l'image est créée
docker run -d -p 8081:80 --name vp visionpoche
docker ps                             # le conteneur tourne
```
*(Port 8081, car le nginx installé hier avec le Sysadmin utilise déjà le 8080.)*

→ Ouvrir `http://localhost:8081` : l'appli tourne, servie par un nginx **à l'intérieur** du conteneur. Elle cohabite avec celui d'hier sans conflit.

```bash
docker logs vp                        # les logs, comme hier avec le Sysadmin
docker stop vp && docker rm vp        # on jette, on recommence quand on veut
```

**Question :** *quelle différence avec ce qu'on a fait hier ?* Réponse attendue : tout est décrit dans un fichier, donc reproductible à l'identique et en une seule commande.

## Étape 4 — Le pipeline CI/CD (60 min)

- **CI (intégration continue) :** à chaque push, une machine vérifie automatiquement que le code n'est pas cassé.
- **CD (déploiement continu) :** si tout est OK, elle déploie automatiquement.

Le pipeline est fourni dans `devops/deploy.yml`. GitHub ne le reconnaît que s'il est rangé dans `.github/workflows/` : c'est au stagiaire de l'y placer.
```bash
mkdir -p .github/workflows
git mv devops/deploy.yml .github/workflows/deploy.yml
git commit -m "Ajout du pipeline CI/CD"
```

Lire ensuite `deploy.yml` ensemble. Il contient deux étapes :
1. **verifier** : le manifeste est-il un JSON valide ? Le modèle d'IA est-il bien présent ?
2. **deployer** : publication de l'appli sur GitHub Pages (en HTTPS, gratuit).

**Démo en direct :**
1. Activer GitHub Pages : sur le dépôt, *Settings → Pages → Build and deployment → Source : GitHub Actions*.
2. Modifier un texte dans l'appli, puis `git commit` et `git push`.
3. Onglet **Actions** : regarder le pipeline tourner en direct (vert ✅ ou rouge ❌).
4. L'appli est en ligne sur `https://<son-pseudo>.github.io/VisionPoche/`. Faire un QR code de cette adresse (`qrencode -t ansiutf8 https://…`) et recharger l'appli sur le téléphone : la modification est en ligne.

**Casser volontairement le pipeline** (le moment le plus parlant) :
- Ajouter une virgule en trop dans `manifest.json`, puis pousser.
- Le pipeline passe au rouge ❌ et **rien n'est déployé** : le téléphone garde la version qui marche.
- Corriger, pousser : le pipeline repasse au vert ✅.
- 💡 *C'est tout l'intérêt : une erreur est bloquée avant d'arriver chez l'utilisateur.*

### Pourquoi ne pas déployer sur le portable, comme hier ?
Un serveur doit être allumé et connecté en permanence, ce qui n'est pas le cas d'un portable qu'on met dans son sac. GitHub Pages héberge l'appli pour nous, en HTTPS et gratuitement : l'appli reste en ligne même quand le portable est éteint, et le tunnel d'hier ne sert plus qu'en secours.

### Variante : déployer sur un serveur de l'ESN
Si l'équipe dispose d'un serveur de test, ajouter une étape qui fait un `rsync` vers `/var/www/visionpoche` avec une clé SSH stockée dans les *secrets* du dépôt. C'est l'occasion d'expliquer qu'**on ne met jamais un mot de passe ou une clé dans le code.**

---

## À retenir (à noter dans le journal de bord)
- **Git** garde l'historique de chaque modification et permet de travailler à plusieurs.
- **Docker** empaquette l'appli pour qu'elle tourne pareil partout.
- **CI/CD** : un push déclenche les vérifications puis le déploiement, sans intervention humaine.
- Une erreur détectée par le pipeline **n'arrive pas** jusqu'à l'utilisateur.

## Transition vers l'après-midi
*« Cet après-midi, tu retournes en Dev pour livrer ton backlog. Pour chaque story : une branche, un commit, un `git push`… et le pipeline met en ligne tout seul. »*
