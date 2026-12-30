# My Ninja Dream

[**Jouer dans le navigateur**](https://jovien.fr/) · [English](README.md) · [Lancer le jeu en local](#lancer-le-jeu-en-local) · [Explorer le code](#explorer-le-code)

**My Ninja Dream** est un jeu de rôle et d’action en monde ouvert créé par un fan de Naruto. Commence à l’Académie de Konoha et gravis les échelons jusqu’au rang de Hokage, ou pars en exploration libre avec l’un des **246 personnages jouables** de Naruto et Boruto.

[![Écran d’accueil de My Ninja Dream au-dessus de Konoha au coucher du soleil](docs/home.jpg)](https://jovien.fr/)

## Trois façons de jouer

### Aventure · La cloche des absents

Kaede te confie trois lettres à distribuer dans Konoha avec Nao. Sur le pont, il t’avoue en avoir ouvert une autre. Elle ne porte aucune adresse. Seulement ton nom.

Donne un nom à ton ninja et choisis ton affinité. Le Vent permet de frapper vite et de loin, l’Eau d’immobiliser un adversaire et le Feu de toucher tout un groupe. Suis la piste des cinq cloches au fil de **136 quêtes** qui peuvent mener à **trois fins différentes**. Traverse les toits à la course, échappe aux patrouilles, résous les énigmes des sanctuaires et passe tes examens de ninja.

Choisis deux coéquipiers parmi **48 alliés**. Emmène un soigneur dans un combat difficile ou combine tes attaques avec celles d’un partenaire. Entre deux missions, tu peux pêcher, préparer des ramen ou aménager ta maison.

### Mode libre

Ouvre le carnet des shinobis pour retrouver un personnage, le défier ou l’incarner. Essaie le combat au sabre, enchaîne les coups en plein vol ou transforme-toi en démon à queues. Puis quitte le village en courant sur l’eau.

Les cinq grandes nations se partagent **une carte continue de 120 lieux**, dont 59 villes et villages. Dans cette interprétation du monde ninja, 772 km séparent Konoha de Suna. Tu peux faire le trajet à pied ou ouvrir l’atlas avec **G** et utiliser le voyage rapide.

### Bataille

Défends la grande porte de Konoha contre trois vagues d’assaillants. Alterne entre le corps à corps et les techniques à distance pour les arrêter avant qu’ils ne franchissent la porte.

## Premiers pas

Le jeu se joue en français ou en anglais, au clavier, sur écran tactile ou à la manette. Tu peux changer de langue depuis l’accueil. Les trois sauvegardes de l’Aventure restent dans ton navigateur, à l’adresse où tu joues.

| Action | Clavier |
| --- | --- |
| Se déplacer | ZQSD ou WASD |
| Sauter, faire un double saut ou planer | Appuie sur Espace, appuie à nouveau en l’air ou maintiens la touche en descente |
| Parler ou entrer dans un bâtiment | C ou Entrée |
| Ouvrir la carte locale ou l’atlas du monde | M ou G |
| Mettre en pause et voir les commandes | Échap |

## Lancer le jeu en local

Installe Node.js 22.12 ou une version plus récente et utilise un navigateur compatible WebGL 2. Dans le dossier du projet, exécute ces deux commandes.

```sh
npm ci
npm run build
```

Ouvre **`Konoha.html`** pour jouer hors ligne. Ce fichier contient le jeu, ses illustrations et ses animations. Aucun serveur n’est nécessaire.

- `npm run dev` lance le serveur de développement local.
- `npm run build:web` crée l’archive `My-Ninja-Dream-Web.zip` pour un hébergement statique. Cette commande utilise `zip` et `unzip`.

## Explorer le code

Le jeu construit les personnages et les décors 3D en JavaScript avec Three.js. Aucun modèle 3D ne provient de Tripo ou de Meshy. Certaines animations de déplacement, de parkour et de combat utilisent des captures de mouvement.

| Fonction | Sources |
| --- | --- |
| Boucle de jeu et rendu | [Jeu](src/game.js) · [Rendu](src/renderer.js) |
| Géographie et villes | [Coordonnées du monde](src/geography.js) · [Village](src/village.js) · [Atlas](src/atlas.js) |
| Personnages et mouvements | [Modèles](src/saga/cast/) · [Personnages jouables](src/playable.js) · [Mouvements](src/mocap.js) |
| Histoire et équipe | [Scénarios](src/saga/content/) · [Équipe](src/saga/monde/squad.js) |
| Combats | [Corps à corps](src/saga/melee/) · [Techniques](src/skillList.js) · [Démons à queues](src/biju.js) |

## Crédits

My Ninja Dream est un projet de fan indépendant, sans affiliation avec les créateurs ou les éditeurs de Naruto et Boruto.

[Three.js](docs/THREE-LICENSE.txt) · [Polices Barlow](src/adventure/Barlow-OFL.txt) · [Crédits des animations](capture/credits.txt) · [Sources et licences des captures](capture/SOURCES.md)
