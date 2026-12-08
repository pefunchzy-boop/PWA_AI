# Fiche Sysadmin — Mercredi après-midi (½ journée, ≈ 3 h)

**Question de départ :** *« Mon appli marche sur mon portable. Ce matin, les testeurs du service Produit ont dû venir l'essayer sur mon portable. Comment peuvent-ils l'utiliser sur leur propre téléphone ? »*
**Résultat attendu :** le portable Linux Mint du stagiaire devient un vrai serveur web (nginx). L'appli est accessible en HTTPS depuis n'importe quel téléphone grâce à un tunnel Cloudflare.

> ⚠️ **À préparer par le tuteur :**
> - le portable Linux Mint du stagiaire, connecté au **réseau invité** de l'ESN, avec le **point d'accès mobile de secours** à portée de main (voir `INSTALLATION_POSTE.md`) ;
> - **l'iPhone du stagiaire**, chargé, qui sert de téléphone de test ;
> - l'accord de l'équipe sécurité pour ouvrir un tunnel Cloudflare temporaire depuis le réseau invité. Seule l'appli est exposée, pendant la séance uniquement.

**Le principe de la séance :**
```
Téléphone ──HTTPS──▶ Cloudflare ◀──tunnel sortant── cloudflared ──▶ nginx (127.0.0.1:8080) ──▶ l'appli
 (n'importe quel réseau)  (certificat valide)          (sur le portable du stagiaire)
```

---

## Étape 1 — C'est quoi, un serveur ? (20 min)

- Visite de la salle serveur ou de la console cloud (VMware, Proxmox, AWS, Azure…).
- Un serveur est un ordinateur, souvent sans écran et allumé en permanence, qui répond aux demandes des autres machines. **N'importe quel ordinateur peut devenir un serveur**, y compris le portable du stagiaire, et c'est ce qu'on va faire.
- Le rôle du sysadmin : installer, sécuriser, surveiller, sauvegarder et réparer les serveurs. *« Quand tout marche, on ne le voit pas. »*

## Étape 2 — Le terminal sur sa propre machine (30 min)

Ouvrir un terminal (Ctrl + Alt + T) :
```bash
whoami            # qui suis-je ?
hostname          # comment s'appelle ma machine ?
pwd               # où suis-je ?
ls -la            # qu'y a-t-il ici ?
uptime            # depuis quand la machine tourne ?
df -h             # place disque
free -h           # mémoire
htop              # processus en cours (q pour quitter ; sinon : top)
cat /etc/os-release   # quelle version de Linux ?
```

**Notion clé, les droits :** essayer `cat /etc/shadow`, qui est refusé. Puis `sudo cat /etc/shadow`, qui fonctionne. *Sur ta machine, c'est toi l'administrateur. Avec `sudo`, tu peux tout faire, y compris tout casser.* On parle de responsabilité : en entreprise, très peu de personnes ont ce pouvoir sur les serveurs.

## Étape 3 — Le réseau : pourquoi les téléphones ne voient pas mon portable ? (30 min)

```bash
ip a                     # mon adresse IP sur le réseau local (ex. 10.x.x.x ou 192.168.x.x)
ip route                 # par où je sors vers Internet (la "passerelle")
curl -s ifconfig.me      # mon adresse IP vue depuis Internet
```

**Constat 1 :** les deux adresses sont différentes. C'est le **NAT** : toutes les machines du réseau sortent sur Internet avec la même adresse publique. On le dessine au tableau.

**Constat 2 :** on lance un petit serveur et on essaie d'y accéder depuis l'iPhone du stagiaire, connecté au même Wi-Fi invité :
```bash
python3 -m http.server 8000 -d ~/VisionPoche/app
```
→ Dans Safari, sur l'iPhone : `http://<adresse-ip-locale>:8000`. **Ça ne marche pas.** Le réseau invité **isole les appareils** les uns des autres, par sécurité, pour qu'un visiteur ne puisse pas atteindre l'ordinateur d'un autre visiteur.

> Si par hasard la page s'affiche, c'est que ce réseau n'isole pas les appareils. On le constate, puis on remarque que **la caméra refuse quand même de démarrer** : l'adresse est en `http://`, pas en `https://`. Le tunnel de l'étape 5 règle les deux problèmes d'un coup.

**Conclusion à faire formuler :** *« Personne ne peut entrer chez moi. Par contre, moi, je peux sortir. »* Si l'on ne peut pas entrer, c'est le serveur qui doit ouvrir une connexion vers l'extérieur : c'est le principe du **tunnel** (étape 5).

(Ctrl + C pour arrêter le petit serveur.)

## Étape 4 — Installer un vrai serveur web : nginx (45 min)

```bash
sudo apt update
sudo apt install -y nginx
systemctl status nginx         # le service tourne-t-il ? (q pour quitter)
```
→ Ouvrir `http://localhost` dans Firefox : la page « Welcome to nginx » s'affiche.

**Réduire la surface d'attaque :** le site par défaut écoute sur **toutes** les interfaces réseau. On le désactive : notre appli n'écoutera **que** sur la machine elle-même, et le tunnel sera la seule porte d'entrée.
```bash
sudo rm /etc/nginx/sites-enabled/default
```

**Déposer l'appli et la configuration :**
```bash
sudo mkdir -p /var/www/visionpoche
sudo cp -r ~/VisionPoche/app/* /var/www/visionpoche/
sudo cp ~/VisionPoche/sysadmin/nginx-visionpoche.conf /etc/nginx/sites-available/visionpoche
sudo ln -s /etc/nginx/sites-available/visionpoche /etc/nginx/sites-enabled/
sudo nginx -t                  # toujours vérifier la configuration avant de recharger
sudo systemctl reload nginx
```

Lire `nginx-visionpoche.conf` ensemble : chaque ligne est commentée. Insister sur `listen 127.0.0.1:8080` (accessible depuis la machine uniquement).

**Vérifier :**
```bash
curl -I http://127.0.0.1:8080          # réponse "200 OK"
sudo ss -tlnp | grep nginx             # nginx n'écoute que sur 127.0.0.1
```
→ Ouvrir `http://localhost:8080` dans Firefox : l'appli s'affiche.

## Étape 5 — HTTPS avec un tunnel Cloudflare (40 min)

**Pourquoi HTTPS ?** Le navigateur n'autorise la caméra et le mode hors ligne (service worker) **qu'en HTTPS** (ou en `localhost`). Sans chiffrement, n'importe qui sur le Wi-Fi pourrait espionner le flux de la caméra.

**Installer cloudflared** (s'il n'a pas été installé lundi, voir `INSTALLATION_POSTE.md`) :
```bash
cd ~/Téléchargements
wget https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
sudo apt install ./cloudflared-linux-amd64.deb
cloudflared --version
```

**Ouvrir le tunnel :**
```bash
cloudflared tunnel --url http://127.0.0.1:8080
```
Au bout de quelques secondes, une adresse s'affiche, du type `https://mots-au-hasard.trycloudflare.com`. **Laisser ce terminal ouvert :** fermer le terminal ferme le tunnel.

→ Ouvrir l'adresse dans Safari sur l'iPhone (en 4G ou en Wi-Fi, peu importe), puis appuyer sur « Démarrer la caméra » et **autoriser l'accès** : **la caméra fonctionne.** 🎉
→ **Installer l'appli sur l'iPhone** : dans Safari, bouton **Partager** → *Sur l'écran d'accueil* (vérifier que l'option pour l'ouvrir comme une app web est activée, si elle est proposée). *(Sur Android : menu de Chrome → Installer l'application.)* L'icône apparaît comme une vraie appli, qui marche même en mode avion.
→ Générer un QR code de l'adresse (`sudo apt install qrencode`, puis `qrencode -t ansiutf8 https://…`) et le montrer aux testeurs du matin.

**Ce qui se passe :**
- `cloudflared` ouvre une connexion **sortante** vers Cloudflare, ce qui est autorisé comme toute navigation web.
- Cloudflare fournit le **certificat** : cliquer sur le cadenas du navigateur et regarder qui l'a délivré.
- Les visiteurs passent par Cloudflare, puis par le tunnel, pour arriver à nginx, sans que le portable soit jamais « ouvert » sur Internet.
- L'adresse est aléatoire et **disparaît** dès qu'on arrête le tunnel (Ctrl + C).

> 🛟 **Si le tunnel ne se connecte pas** (le réseau invité peut bloquer la connexion vers Cloudflare, sur le port 7844) :
> 1. essayer d'abord `cloudflared tunnel --protocol http2 --url http://127.0.0.1:8080` ;
> 2. sinon, **basculer le portable sur le point d'accès mobile de secours** et relancer la commande.
>
> Les téléphones des testeurs, eux, peuvent rester sur n'importe quel réseau. C'est d'ailleurs une bonne leçon de diagnostic réseau : *qu'est-ce qui est bloqué, où, et comment le contourner proprement ?*

## Étape 6 — Surveiller : qui visite mon appli ? (15 min)

Dans un **deuxième** terminal :
```bash
sudo tail -f /var/log/nginx/visionpoche.access.log
```
Le stagiaire recharge l'appli sur le téléphone et voit sa visite s'afficher en direct.

**Questions :**
- *Pourquoi toutes les visites semblent-elles venir de `127.0.0.1` ?* Parce qu'elles arrivent par le tunnel. La vraie adresse du visiteur est transmise par Cloudflare dans un en-tête : c'est la dernière colonne du log, grâce au format défini dans la configuration.
- *Que se passe-t-il si on demande une page qui n'existe pas ?* Le serveur répond avec le code 404.

---

## À retenir (à noter dans le journal de bord)
- N'importe quel ordinateur peut devenir un serveur. nginx sert les fichiers de l'appli.
- Le **NAT** et l'**isolation du Wi-Fi invité** empêchent d'entrer sur une machine depuis l'extérieur. Le **tunnel** contourne ce blocage par une connexion sortante.
- **HTTPS** chiffre les échanges, et il est **obligatoire** pour la caméra et les PWA.
- On n'ouvre que le strict nécessaire : nginx n'écoute que sur `127.0.0.1`, et le tunnel est la seule porte.
- Les logs permettent de savoir ce qui se passe sur le serveur.

## Fin de séance
- Arrêter le tunnel (Ctrl + C) : l'adresse publique disparaît immédiatement.
- nginx peut rester installé jusqu'à vendredi, il n'est accessible que depuis le portable. Le nettoyage complet est décrit dans `INSTALLATION_POSTE.md`.
- À partir de jeudi, l'appli est en ligne via le pipeline DevOps (GitHub Pages). Le tunnel ne sert plus qu'en secours.
