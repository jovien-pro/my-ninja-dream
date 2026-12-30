# Captures de mouvement de My Ninja Dream

La banque [`src/mocapData.js`](../src/mocapData.js) contient dix-neuf extraits adaptés au squelette du jeu. Sept servent aux combats à mains nues de l’Aventure. Six prises de parkour fournissent les appuis au mur, le rétablissement sur un rebord et les sauts avec élan. Les fichiers d’origine servent à la conversion hors ligne.

## Prises et intervalles

La numérotation commence à zéro après la pose de référence CMU et à la première image du fichier pour les autres sources. La fréquence indiquée est celle du fichier d’entrée. La dernière colonne donne le nombre de poses dans le jeu.

| Extrait | Source | Images | Hz | Mouvement | Poses |
|---|---|---:|---:|---|---:|
| `walk` | [CMU 35_03](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/035/35_03.bvh) | 119–254 | 120 | Marche | 69 |
| `run` | [CMU 09_06](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/009/09_06.bvh) | 27–116 | 120 | Course | 45 |
| `sprint` | [HOLD sprint_full_room_006](https://media.githubusercontent.com/media/rai-opensource/hold/f80b04d384d4ec8922c88deada878c88597a3cf9/data/bvh/100_percent_scale/sprint_full_room_006.bvh) | 88–147 | 120 | Sprint entre deux contacts du pied droit | 31 |
| `jump` | [CMU 16_03](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/016/16_03.bvh) | 123–304 | 120 | Saut en hauteur | 91 |
| `leap` | [CMU 127_21](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/127/127_21.bvh) | 43–159 | 120 | Saut avec élan et arrêt | 59 |
| `bound` | [CMU 127_26](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/127/127_26.bvh) | 39–166 | 120 | Franchissement en courant | 65 |
| `cross` | [CMU 13_17](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/013/13_17.bvh) | 212–278 | 120 | Direct | 34 |
| `hook` | [CMU 143_23](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/143/143_23.bvh) | 193–261 | 120 | Crochet | 35 |
| `drive` | [CMU 13_17](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/013/13_17.bvh) | 1040–1112 | 120 | Poing avec élan | 37 |
| `front` | [CMU 135_04](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/135/135_04.bvh) | 324–414 | 120 | Coup de pied de face et montée du genou | 46 |
| `round` | [CMU 135_07](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/135/135_07.bvh) | 65–159 | 120 | Coup de pied circulaire | 48 |
| `side` | [CMU 135_11](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/135/135_11.bvh) | 302–384 | 120 | Coup de pied latéral | 42 |
| `low` | [CMU 143_24](https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data/143/143_24.bvh) | 582–658 | 120 | Frappe basse | 39 |
| `topOut` | [hhtools D0429_PKO015_组合跑_08_Sk00_139](https://huggingface.co/datasets/YaojieShen/hhtools_parkour_mocap/blob/a5424078e9d39d41e683d3d2549ae89adea056b8/D0429_PKO015_%E7%BB%84%E5%90%88%E8%B7%91_08_Sk00_139/D0429_PKO015_%E7%BB%84%E5%90%88%E8%B7%91_08_Sk00_139.pkl) | 635–940 | 120 | Appui des mains, passage des jambes et rétablissement sur un obstacle | 153 |
| `wallRun` | PARC `climbing_up_down_terrain_001_opt` | 32–150 | 30 | Course, poussée du pied droit au mur et montée un pied après l’autre | 237 |
| `wallCatch` | PARC `climbing_up_down_terrain_002_opt` | 40–150 | 30 | Prise du rebord à deux mains et rétablissement pieds joints | 221 |
| `gap` | PARC `run_jump_gap_001_dm` | 46–87 | 30 | Saut avec élan et reprise de course | 83 |
| `stepUp` | PARC `run_jump_gap_003_dm` | 94–133 | 30 | Saut vers une plateforme plus haute | 79 |
| `shortGap` | PARC `run_jump_gap_005_dm` | 144–187 | 30 | Saut court sans arrêt à la réception | 87 |

Dans l’archive PARC, les deux montées proviennent de `dec_release/initial/climbing/` et les trois sauts de `dec_release/initial/jumping/`. Tous portent l’extension `.pkl`. La sélection se limite au corpus initial. Elle exclut les variantes générées, les itérations d’entraînement et les fichiers `unreal_beyond` de `mid_climbing`.

## Adaptations et limites

Les prises CMU sont utilisées sans la pose de référence en T. Pour le sprint HOLD, l’axe Y est vertical et les unités sont en mètres. L’orientation de la main permet d’estimer la base des doigts.

Les prises initiales PARC contiennent 34 valeurs par pose. La prise optique PKO015 contient des rotations en quaternions au format PARC MS. Pour ces deux formats, le convertisseur reconstruit les positions de 15 articulations, passe de Z vertical à Y vertical et estime les directions des doigts et des orteils à partir des poignets et des chevilles. Les lecteurs HOLD et PARC réservent une case de référence supplémentaire que la conversion écarte.

Le convertisseur filtre les trajectoires, aligne chaque extrait vers l’avant du personnage et adapte la longueur moyenne cuisse-tibia à 0,827 m. Il reconstruit l’orientation du thorax à partir des épaules et du cou. Pour les trois allures au sol, il retire le déplacement global, corrige le raccord entre les appuis et recentre les orientations. La banque retient environ 60 poses par seconde, avec les deux bornes de chaque extrait. Les prises à 30 Hz sont interpolées. Les 51 valeurs par pose décrivent le centre du bassin, trois orientations et douze directions de segments. Le stockage multiplie chaque valeur par 10 000 avant arrondi.

Le [contrôleur de combat](../src/saga/cast/combatCapture.js) aligne les sommets des gestes avec le contact à 45 % de la durée du coup. Dans l’ordre du tableau, les images de référence sont 240, 225, 1072, 372, 115, 342 et 620. Le genou reprend la montée du pied de face à l’image 365 et garde le tibia replié. La charge combine la frappe de face et la frappe latérale. Le jeu ajoute le tour du bassin et le balayage, limite la portée du membre, puis replace les appuis au sol. Les repères de frappe sont des choix d’animation pour le jeu.

Les deux montées PARC utilisent un mur d’environ 2 m. Le parcours optique PKO015 inclut un appui intermédiaire avant un rebord à environ 1,75 m. Son [manifeste](https://huggingface.co/datasets/YaojieShen/hhtools_parkour_mocap/blob/a5424078e9d39d41e683d3d2549ae89adea056b8/manifest.json) signale un écart médian de 0,152 m entre les pieds et le terrain. Le convertisseur exploite les poses articulaires et laisse au jeu le placement des appuis. Les toits, la durée de suspension, les distances franchies et les transitions entre gestes dépendent du jeu. Les prises décrivent des franchissements d’obstacles et de plateformes.

## Attribution et conditions d’utilisation

**Carnegie Mellon University, CMU Graphics Lab Motion Capture Database.** La [base d’origine](https://mocap.cs.cmu.edu/) a bénéficié du financement NSF EIA-0196217. Les onze fichiers proviennent de la [conversion BVH pour MotionBuilder de Bruce Hahne, édition 2010](https://github.com/una-dinosauria/cmu-mocap/blob/09a07f54f3bbb58797325f009282d0b2048a2871/READMEFIRST.txt), diffusée sur le [miroir una-dinosauria](https://github.com/una-dinosauria/cmu-mocap/tree/09a07f54f3bbb58797325f009282d0b2048a2871). La notice de conversion autorise l’utilisation en projet commercial et précise que la conversion n’ajoute aucune restriction. La [notice de CMU](https://mocap.cs.cmu.edu/) distingue l’incorporation des mouvements dans un produit de la revente des données elles-mêmes, même converties. Ne pas revendre ces données en tant que telles.

**RAI Institute et Boston Dynamics, HOLD — Humanoid Omniskill Loco-manipulation Dataset, 2026.** La prise de Jonathan Foster provient de la [publication originale de HOLD](https://github.com/rai-opensource/hold/tree/f80b04d384d4ec8922c88deada878c88597a3cf9). L’équipe a traité les enregistrements optiques Vicon pour réduire les artefacts de suivi. La licence [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/deed.fr) permet le partage et l’adaptation, y compris à des fins commerciales. Conserver l’attribution, le lien vers la licence, les mentions fournies et l’indication des modifications. Ne pas restreindre les droits accordés par la licence sur ces contributions. Consulter le [texte intégral fourni par HOLD](HOLD-LICENSE.txt).

**PARC, Michael Xu, Yi Shi, KangKang Yin et Xue Bin Peng, 2025.** La [fiche des données](https://huggingface.co/datasets/mxucg/PARC/blob/e8f119532d2f03955031ce629d08243403443e58/README.md) indique la licence MIT. La section 7 de [l’article PARC](https://arxiv.org/abs/2505.04002) décrit les captures initiales et la création des variantes. Le [fichier de licence du dépôt](https://github.com/mshoe/PARC/blob/846ed98bd526c1dd93ddc1701b601036d553cd2f/LICENSE) réunit la notice MIT de Michael Xu (2025) et celle du code d’origine sous BSD 3-Clause de Xue Bin Peng (2023). Les deux notices sont conservées dans [PARC-LICENSE.txt](PARC-LICENSE.txt).

**hhtools Parkour Mocap et squelette de référence.** [YaojieShen](https://huggingface.co/datasets/YaojieShen/hhtools_parkour_mocap/blob/a5424078e9d39d41e683d3d2549ae89adea056b8/README.md) publie la prise optique du 29 avril 2026 sous licence Apache 2.0. Le tableau `RIG` de `parc.py` adapte la hiérarchie et les positions relatives au repos de [`parc_ms_skeleton.py`](https://github.com/Roboparty/human-humanoid-tools/blob/b2b6569eae18099a13412ceaa3569b5bff0b531e/hhtools/io/parc_ms_skeleton.py) au nommage des articulations du jeu. La [notice d’origine](https://github.com/Roboparty/human-humanoid-tools/blob/b2b6569eae18099a13412ceaa3569b5bff0b531e/NOTICE) identifie le projet human-humanoid-tools (hhtools), Copyright 2026 hhtools contributors. Conserver l’attribution, la mention des adaptations et la [licence Apache 2.0](HHTOOLS-LICENSE.txt).

Lors de la diffusion du jeu, rendre les [crédits anglais](credits.txt) et les trois fichiers de licence accessibles au public. Ces conditions portent sur les captures et les adaptations indiquées ici. Les autres éléments du jeu conservent leurs conditions propres.
