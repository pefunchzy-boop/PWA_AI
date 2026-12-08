# Poste du stagiaire — Installation et nettoyage (Linux Mint)

Le stagiaire travaille toute la semaine sur **son propre portable sous Linux Mint**. C'est un vrai plus : il est administrateur de sa machine et repart avec un environnement de développement complet. Mais c'est le **matériel personnel d'un mineur**, ce qui impose quelques règles.

---

## Récapitulatif des installations

**Déjà présent sur Linux Mint, rien à faire :** Firefox, Python 3 (serveur local), `wget`, le terminal.

| Quand | Quoi | Commande | Obligatoire ? |
|---|---|---|---|
| **Avant le stage** (à la maison) | Mises à jour du système | `sudo apt update && sudo apt upgrade -y` | ✅ (souvent plus de 1 Go) |
| | Vérifier la webcam | application *Cheese* | ✅ |
| **Lundi après-midi** (Dev) | Git | `sudo apt install -y git` | ✅ |
| | VS Code | paquet `.deb` de code.visualstudio.com | ✅ (ou VSCodium) |
| | Petits outils | `sudo apt install -y curl htop qrencode` | Recommandé |
| | Chromium | `sudo apt install -y chromium` | Facultatif |
| **Mercredi après-midi** (Sysadmin) | nginx | `sudo apt install -y nginx` | ✅ |
| | cloudflared (tunnel HTTPS) | paquet `.deb` depuis GitHub | ✅ |
| **Jeudi matin** (DevOps) | Docker | `sudo apt install -y docker.io` | ✅ |
| | GitHub CLI (`gh`) | `sudo apt install -y gh` | ✅ |
| **Vendredi** (nettoyage) | Désinstaller nginx, cloudflared, Docker | voir section 5 | ✅ |

**Pas besoin de :** Node.js, ni de logiciel ou compte de l'ESN (VPN, agent de supervision…).
**Compte :** un compte **GitHub personnel** (à partir de 13 ans, avec l'accord des parents), **créé avant le stage**. La connexion depuis le terminal se fait jeudi avec `gh`, via le navigateur : aucun mot de passe ni jeton à manipuler.

---

## 1. Règles du jeu (à rappeler lundi matin)

- 🔌 **Réseau :** le portable se connecte au **Wi-Fi invité** de l'ESN, **jamais au réseau interne**. En secours, il utilise le **point d'accès mobile** fourni par l'ESN.
- 🚫 **Rien de l'ESN sur sa machine :** pas de VPN, pas d'agent de supervision, pas de compte ni de mot de passe de l'entreprise, pas de données client.
- 🧾 **Tout ce qu'on installe est listé ici**, et désinstallé vendredi si le stagiaire le souhaite (section 5).
- 👨‍👩‍👦 **Compte GitHub :** c'est son compte personnel (à partir de 13 ans). Il le crée **avant le stage, avec ses parents**, qui sont ainsi au courant. GitHub peut demander d'activer la double authentification : prévoir une application d'authentification sur son téléphone. Le dépôt `VisionPoche` est **public** et lui appartient : il le garde après le stage.

---

## 2. Avant le stage (idéalement le week-end précédent, à la maison)

Un Mint fraîchement installé télécharge souvent **plus de 1 Go de mises à jour**. Mieux vaut les faire chez soi que sur le Wi-Fi invité ou, pire, sur le point d'accès mobile.

```bash
sudo apt update && sudo apt upgrade -y
```
Ou via le **Gestionnaire de mises à jour** de Mint.

À vérifier aussi :
- [ ] La **webcam** fonctionne (application *Cheese*, ou `sudo apt install cheese`)
- [ ] Le **chargeur** est dans le sac 🙂
- [ ] **Son iPhone** (chargé) : il sert de téléphone de test toute la semaine, avec une application de double authentification pour GitHub

---

## 3. Lundi après-midi — Installations du service Dev (≈ 30 min)

**Navigateur : Firefox, déjà présent sur Mint, est le navigateur principal de la semaine.** Teachable Machine, la caméra, l'IA, le service worker et le mode hors ligne y fonctionnent, et ses outils de développement (F12) ont tout ce qu'il faut. Le lundi matin ne demande donc aucune installation. Les installations se font au début de l'après-midi, et c'est déjà une première découverte du terminal.

```bash
# Git (versionner le code, utilisé jeudi)
sudo apt install -y git
git config --global user.name "Prénom Nom"
git config --global user.email "adresse@exemple.fr"

# Petits outils pratiques
sudo apt install -y curl htop qrencode
```

**Facultatif, Chromium :** Firefox sous Linux ne sait pas encore *installer* une PWA comme une appli. Chromium ne sert qu'à faire cette démonstration sur le portable mardi après-midi. Sans lui, l'installation se fait mercredi sur un téléphone, ce qui est de toute façon l'usage réel d'une PWA.
```bash
sudo apt install -y chromium
```

**VS Code** : télécharger le paquet `.deb` sur https://code.visualstudio.com, puis :
```bash
sudo apt install ~/Téléchargements/code_*.deb
```
*(Alternative : le Gestionnaire de logiciels de Mint propose VS Code et VSCodium.)*

**Le projet :** copier le dossier `VisionPoche` dans le dossier personnel, pour obtenir `~/VisionPoche`. Toutes les fiches utilisent ce chemin.
```bash
cp -r /media/$USER/<nom-de-la-clé>/VisionPoche ~/
# Si la clé a été préparée sur un Mac, supprimer ses fichiers cachés :
find ~/VisionPoche \( -name '._*' -o -name '.DS_Store' \) -delete
```
*(Le fichier `.gitignore` du projet empêche de toute façon ces fichiers de partir sur GitHub.)*

**Serveur local de développement :** Python est déjà installé, Node.js n'est pas nécessaire.
```bash
cd ~/VisionPoche
python3 -m http.server 8000 -d app
```
→ Ouvrir http://localhost:8000 dans Firefox.

---

## 4. Installations faites pendant les séances (elles font partie de l'apprentissage)

| Quand | Quoi | Commande | Détail |
|---|---|---|---|
| Mercredi après-midi (Sysadmin) | nginx | `sudo apt install -y nginx` | `sysadmin/FICHE_SYSADMIN.md` |
| Mercredi après-midi (Sysadmin) | cloudflared | paquet `.deb` depuis GitHub | `sysadmin/FICHE_SYSADMIN.md` |
| Jeudi matin (DevOps) | Docker | `sudo apt install -y docker.io` | `devops/FICHE_DEVOPS.md` |
| Jeudi matin (DevOps) | GitHub CLI | `sudo apt install -y gh` | `devops/FICHE_DEVOPS.md` |

> 💡 Si le réseau invité est lent ou filtrant, ces paquets peuvent être installés à l'avance, lundi après-midi, en même temps que les autres.

### Le point d'accès mobile de secours
- Un **appareil dédié** (routeur 4G ou vieux téléphone) avec une **carte SIM de l'ESN**, et non le forfait personnel du stagiaire ni celui d'un tuteur.
- Un mot de passe **WPA2 solide**, et le point d'accès **éteint en dehors des séances**.
- **Quand l'utiliser :** si le Wi-Fi invité bloque quelque chose dont on a besoin (dépôts de paquets, GitHub, Teachable Machine, tunnel Cloudflare).
- **Consommation pendant la semaine :** faible (quelques centaines de Mo), à condition que les mises à jour de Mint aient été faites avant.

### Pendant que le portable sert de serveur (mercredi après-midi)
- **Désactiver la mise en veille :** *Paramètres → Gestion de l'alimentation → « Mettre en veille si inactif » → Jamais*, au moins pendant la séance.
- **Le brancher sur secteur.**

---

## 5. Vendredi — Nettoyage du poste (≈ 15 min, avec le tuteur Dev)

À faire avec le stagiaire. C'est aussi une bonne leçon : *un bon sysadmin laisse les lieux propres.* Le stagiaire peut choisir de **garder** les outils de développement (VS Code, Git, et Chromium s'il a été installé) pour continuer à coder chez lui.

**À désinstaller (serveur et services) :**
```bash
# Serveur web
sudo systemctl stop nginx
sudo apt purge -y nginx nginx-common
sudo rm -rf /var/www/visionpoche /var/log/nginx

# Tunnel
sudo apt purge -y cloudflared
rm -rf ~/.cloudflared

# Docker (images, conteneurs et service)
docker rm -f $(docker ps -aq) 2>/dev/null
sudo apt purge -y docker.io
sudo rm -rf /var/lib/docker
sudo gpasswd -d $USER docker 2>/dev/null

# Paquets devenus inutiles
sudo apt autoremove -y
```

**À révoquer côté comptes :**
- [ ] **Retirer le tuteur des collaborateurs** du dépôt (*Settings → Collaborators*).
- [ ] **Son compte GitHub et son dépôt lui appartiennent** : il les garde, avec le site en ligne, pour les montrer à sa famille ou à l'oral du brevet. Il peut aussi supprimer le dépôt s'il le souhaite.
- [ ] S'il ne veut **pas** garder la connexion GitHub sur son portable : `gh auth logout`, puis sur GitHub *Settings → Applications → Authorized OAuth Apps* → révoquer « GitHub CLI ».

**À vérifier :**
```bash
sudo ss -tlnp        # plus aucun service ne doit écouter, à part ceux du système
```

- [ ] Remettre la mise en veille automatique.
- [ ] Oublier le réseau Wi-Fi invité et le point d'accès mobile dans les paramètres réseau.
