# Fiche Produit — Mercredi matin (½ journée, ≈ 3 h)

**Question de départ :** *« Ton appli marche. Mais est-ce qu'elle plaît ? Et qu'est-ce qu'on fait ensuite, sachant qu'il ne reste qu'un jour et demi de développement ? »*
**Résultat attendu :** un `BACKLOG.md` priorisé, qui sert de feuille de route pour le sprint de jeudi après-midi et vendredi.

> ⚠️ **À préparer par le tuteur :**
> - 3 ou 4 collègues volontaires pour 10 min de test chacun, entre 9 h 45 et 10 h 45, idéalement des non-développeurs (RH, commercial, assistant·e…) ;
> - le portable du stagiaire avec la version 1 qui tourne en local. L'appli n'est pas encore en ligne, c'est le service Sysadmin qui s'en charge l'après-midi, donc les testeurs l'utilisent sur le portable avec sa webcam ;
> - des post-it ou un outil de backlog (Jira, Trello, Notion…).

---

## Étape 1 — C'est quoi, le métier « produit » ? (20 min)

- Dans une ESN, le **product owner** (PO) ou **chef de produit** fait le lien entre :
  - le **client**, qui paie et a un besoin ;
  - les **utilisateurs**, qui se servent de l'appli tous les jours ;
  - l'**équipe technique**, qui construit l'appli.
- Son travail : **décider quoi construire, et dans quel ordre**. Le temps et le budget sont toujours limités, on ne peut pas tout faire.
- Il ne code pas, mais il doit comprendre assez la technique pour discuter avec les développeurs.
- **Question au stagiaire :** *tu as 1,5 jour de dev et 20 idées. Comment tu choisis ?* Laisser répondre, on y reviendra à l'étape 5.

## Étape 2 — Pour qui est l'appli ? Le persona (25 min)

Un **persona** est un portrait imaginaire mais réaliste d'un utilisateur type. Il sert à se demander : *est-ce que ça aiderait vraiment cette personne ?*

Le stagiaire choisit **un** usage pour VisionPoche (ou en invente un) et remplit le persona dans `BACKLOG.md`. Idées d'usages :
- 🎒 un **jeu éducatif** pour des enfants qui apprennent le nom des objets (éventuellement en anglais) ;
- 🏢 un **outil d'inventaire** pour reconnaître le matériel du bureau ;
- ♿ une **aide pour une personne malvoyante** qui veut savoir ce qu'elle a devant elle ;
- 🎮 un **jeu entre collègues** pendant la pause.

> 💡 Le choix du persona change tout : pour une personne malvoyante, la synthèse vocale devient indispensable ; pour un jeu, c'est le mode défi.

## Étape 3 — Tests utilisateurs (60 min)

**Préparation (15 min)** : écrire avec le tuteur 3 petites **missions** à donner aux testeurs, sans leur expliquer comment faire. Exemples :
1. « Lance l'appli et fais-lui reconnaître ce mug. »
2. « Trouve comment jouer et marque au moins 1 point. »
3. « D'après toi, à quoi sert cette appli ? »

**Tests (3 à 4 testeurs × 10 min)** : la règle d'or est que **le stagiaire n'aide pas et ne s'explique pas**. Il observe et note :
- où le testeur **hésite** ou **se trompe** ;
- ce qu'il **dit à voix haute** (lui demander de penser tout haut) ;
- ce qui le fait **sourire** ou **soupirer** ;
- les **erreurs de l'IA** (objet mal reconnu, hésitation…).

À la fin de chaque test, poser 2 questions :
- « Qu'est-ce qui t'a plu ? »
- « Si tu avais une baguette magique, qu'est-ce que tu changerais ? »

Toutes les observations sont notées dans la section « Retours des tests » de `BACKLOG.md`.

> 💡 **Le moment clé :** le stagiaire découvre que des choses évidentes pour lui ne le sont pas du tout pour les autres. C'est la meilleure leçon du métier produit.

## Étape 4 — Des retours aux user stories (45 min)

Une **user story** décrit un besoin du point de vue de l'utilisateur, jamais de la technique :

> **En tant que** [qui], **je veux** [quoi] **afin de** [pourquoi].

Exemples :
- *En tant que joueur, je veux entendre un son quand je gagne un point, afin de savoir tout de suite que j'ai réussi.*
- *En tant que nouvel utilisateur, je veux comprendre à quoi sert l'appli dès l'ouverture, afin de ne pas être perdu.*
- *En tant qu'utilisateur, je veux que l'appli ne confonde plus le mug et la gourde, afin de lui faire confiance.*

Pour chaque story, ajouter un **critère d'acceptation** : *comment saura-t-on que c'est fait ?*
- *Ex. : « Quand je marque un point, un son est joué et le score clignote. »*

**Objectif :** au moins **5 user stories**, écrites dans `BACKLOG.md`.

## Étape 5 — Prioriser avec la méthode MoSCoW (30 min)

On classe chaque story dans une des 4 catégories :

| Catégorie | Signification | Combien ? |
|---|---|---|
| **M**ust have | Indispensable : sans ça, l'appli ne répond pas au besoin | 2 ou 3 maximum |
| **S**hould have | Important, à faire si on a le temps | 2 ou 3 |
| **C**ould have | Ce serait sympa, mais pas grave si on ne le fait pas | le reste |
| **W**on't have (this time) | On ne le fera pas cette semaine, et c'est assumé | ce qui est trop gros |

Pour classer, se poser deux questions sur chaque story :
1. **Valeur** : est-ce que ça aide beaucoup mon persona ?
2. **Effort** : est-ce long à faire ? *(le stagiaire peut envoyer un message à son tuteur Dev pour avoir son avis : c'est ce que fait un vrai PO.)*

> 💡 Une story à forte valeur et faible effort est un **Must** évident. Une story à faible valeur et gros effort est un **Won't**.

**Conclusion de la séance :** le stagiaire relit son backlog et annonce son « engagement de sprint », c'est-à-dire les stories « Must » qu'il s'engage à livrer vendredi midi.

---

## À retenir (à noter dans le journal de bord)
- Le métier produit consiste à **décider quoi construire et dans quel ordre**.
- On ne devine pas ce que veulent les utilisateurs : **on les observe**.
- Une user story suit la forme « En tant que… je veux… afin de… », avec un critère d'acceptation.
- On ne peut pas tout faire : **prioriser, c'est aussi choisir ce qu'on ne fera pas.**

## Transition vers l'après-midi
*« Ce matin, les testeurs ont dû venir sur ton portable. Pour qu'ils puissent utiliser l'appli sur leur propre téléphone, il faut la mettre sur un serveur. C'est le travail du service Sysadmin, cet après-midi. »*
