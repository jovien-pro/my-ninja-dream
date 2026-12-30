// The same choreography supplies actual strikes, HUD hints and guide entries.
// Action keys address the shared blade solver. A distinct hand path and a
// different guard for each wielder are defined in weaponForms.js.
export const equipmentV4 = {}
const animal = {}
function equip(key, kind, model, name, actions, labels, offhand) {
  const ground = labels.split('|')
  const strokes = actions.split(' ')
  const family =
    kind === 'ink'
      ? 'Accord'
      : kind === 'heavy'
        ? 'Fracas'
        : kind === 'pole'
          ? 'Pointe'
          : kind === 'knife'
            ? 'Éclat'
            : 'Arc'
  const air = [family + ' montant' + (family === 'Pointe' ? 'e' : ''), 'Orbite', 'Piqué'].map(
    (x) => x + ' · ' + name,
  )
  equipmentV4[key] = {
    kind,
    model,
    name,
    dual: !!offhand,
    offhand,
    ground,
    strokes,
    air,
    run: 'Percée · ' + name,
  }
}
equip(
  'atsui',
  'sword',
  'flame',
  'Sabre d’Atsui',
  'rise jab cut circle',
  'Étincelle|Pointe rouge|Entaille ardente|Cercle de braises',
)
equip(
  'chojuro',
  'heavy',
  'hirame',
  'Hiramekarei',
  'rise cut split',
  'Éventail de Kiri|Traverse jumelle|Vague du plat',
)
equip(
  'darui',
  'heavy',
  'broad',
  'Lame de Darui',
  'cut low split',
  'Nuage bas|Revers du tranchant|Frappe d’orage',
)
equip(
  'foo',
  'sword',
  'short',
  'Tantô de la Racine',
  'jab low rise circle',
  'Piqûre|Section basse|Remontée discrète|Sillon de la Racine',
)
equip(
  'fuguki',
  'heavy',
  'samehada',
  'Samehada',
  'low rise split',
  'Mâchoire basse|Crocs dressés|Poids des profondeurs',
)
equip(
  'genma',
  'knife',
  'senbon',
  'Senbon',
  'jab rise jab heel',
  'Pointe fine|Revers de l’aiguille|Piqûre éclair|Talon de l’arbitre',
)
equip(
  'ginkaku',
  'heavy',
  'stars',
  'Shichiseiken',
  'rise jab split',
  'Étoile d’argent|Pointe du sceau|Sentence des sept étoiles',
)
equip(
  'gozu',
  'knife',
  'gauntlet',
  'Griffe à chaîne',
  'hook jab low heel',
  'Crochet du démon|Perforation|Revers de chaîne|Talon empoisonné',
)
equip(
  'hagoromo',
  'pole',
  'sage',
  'Bâton du Sage',
  'low jab rise circle',
  'Ondulation|Sceau du sage|Appel des anneaux|Roue des six voies',
)
equip(
  'hamura',
  'sword',
  'moon',
  'Lame de la Lune',
  'low rise jab circle',
  'Premier quartier|Quartier montant|Rayon pâle|Orbite lunaire',
)
equip(
  'hanzo',
  'hook',
  'salamander',
  'Kusarigama',
  'hook low circle',
  'Crochet de la salamandre|Faux rasante|Chaîne tournante',
)
equip(
  'hayate',
  'sword',
  'moon',
  'Sabre de Hayate',
  'rise cut jab circle',
  'Clair de lune|Croissant inversé|Fente silencieuse|Éclipse',
)
equip(
  'izuna',
  'sword',
  'clan',
  'Katana d’Izuna',
  'jab cut rise circle',
  'Percée Uchiwa|Entaille de biais|Éventail montant|Balance du clan',
)
equip(
  'jinin',
  'twins',
  'axe',
  'Kabutowari',
  'cut left cross circle',
  'Morsure de la hache|Coup de maillet|Fendage croisé|Brise-casque',
  'hammer',
)
equip(
  'jinpachi',
  'heavy',
  'scrollsword',
  'Shibuki',
  'jab cut split',
  'Déroulement|Taille de papier|Chute du rouleau',
)
equip(
  'kagami',
  'sword',
  'clan',
  'Sabre du guetteur',
  'cut jab low circle',
  'Traverse du miroir|Flèche du guetteur|Entaille cachée|Anneau du reflet',
)
equip(
  'kagura',
  'heavy',
  'hirame',
  'Hiramekarei',
  'cut jab split',
  'Revers des lames|Estoc jumelé|Fracture du ressac',
)
equip(
  'kakko',
  'claws',
  'daggers',
  'Lames de poignet',
  'jab left rise cross',
  'Pointe rocheuse|Revers gauche|Dents de la faille|Faille croisée',
  'daggers',
)
equip(
  'kimimaro',
  'sword',
  'bone',
  'Épée d’os',
  'jab rise cut circle',
  'Éperon|Arc d’ivoire|Lame du camélia|Danse des épines',
)
equip(
  'kin',
  'knife',
  'bell',
  'Senbon à grelot',
  'cut jab rise heel',
  'Note furtive|Piqûre sonore|Pointe du carillon|Talon de l’écho',
)
equip(
  'kinkaku',
  'wind',
  'plantain',
  'Bashôsen',
  'cut rise circle',
  'Plume de cuivre|Vent de forge|Cyclone des trésors',
)
equip(
  'kushimaru',
  'sword',
  'needle',
  'Nuibari',
  'jab rise jab circle',
  'Premier point|Levée du fil|Transpercement|Couture de Kiri',
)
equip(
  'meizu',
  'knife',
  'gauntlet',
  'Griffe dentelée',
  'jab hook cut heel',
  'Croc du démon|Crochet du guet|Entaille du maillon|Chute des frères',
)
equip(
  'mifune',
  'sword',
  'iron',
  'Kurosawa',
  'cut rise low circle',
  'Dégainé du Fer|Revers du général|Taille de hanche|Cercle du samouraï',
)
equip(
  'mirai',
  'claws',
  'claws',
  'Lames de chakra',
  'jab left cross rise',
  'Pointe de l’hirondelle|Riposte du vent|Ailes croisées|Arc des Sarutobi',
  'claws',
)
equip(
  'gamaken',
  'pole',
  'sasumata',
  'Sasumata',
  'jab rise low circle',
  'Pointe bifide|Fourche montante|Raclage de pierre|Balancier du mont',
)
equip(
  'misumi',
  'knife',
  'knife',
  'Kunaï de Misumi',
  'low jab hook heel',
  'Coupe souple|Pointe détendue|Crochet du bras|Retour en spirale',
)
equip(
  'momoshiki',
  'knife',
  'receiver',
  'Récepteur de chakra',
  'jab low cut heel',
  'Perforation noire|Taille inversée|Arc écarlate|Talon du ciel',
)
equip(
  'oboro',
  'claws',
  'daggers',
  'Griffes de pluie',
  'left jab cross rise',
  'Revers de bruine|Dard d’Ame|Pluie croisée|Traits montants',
  'daggers',
)
equip(
  'omoi',
  'sword',
  'cloud',
  'Sabre d’Omoi',
  'low cut rise circle',
  'Fente du nuage|Revers trompeur|Lune de Kumo|Demi-tour de l’école',
)
equip(
  'pain',
  'knife',
  'receiver',
  'Récepteur noir',
  'jab cut jab heel',
  'Clou céleste|Entaille de pluie|Pointe du jugement|Talon du Tendô',
)
equip(
  'raido',
  'sword',
  'black',
  'Sabre noir',
  'cut jab rise circle',
  'Fil sombre|Pointe au venin|Arc de l’escorte|Roue de la garde',
)
equip(
  'sakumo',
  'sword',
  'white',
  'Croc blanc',
  'rise jab low circle',
  'Flocon ascendant|Croc de lumière|Taille basse|Anneau blanc',
)
equip(
  'samui',
  'sword',
  'short',
  'Tantô de Samui',
  'jab rise low circle',
  'Pointe de givre|Passage du col|Coupe réfléchie|Roue de Kumo',
)
equip(
  'shigure',
  'pole',
  'umbrella',
  'Parapluie de pluie',
  'jab low rise circle',
  'Pique du parapluie|Bord de toile|Crosse montante|Roulement de pluie',
)
equip(
  'shin',
  'sword',
  'short',
  'Tantô de Shin',
  'low jab cut circle',
  'Sillon de la Racine|Dague muette|Taille du frère|Anneau de garde',
)
equip(
  'shinuchiha',
  'knife',
  'tag',
  'Kunaï marqué',
  'cut jab cut heel',
  'Signe caché|Marque de la pointe|Coup télécommandé|Talon du sceau',
)
equip(
  'shinku',
  'sword',
  'guard',
  'Katana de la garde',
  'rise low jab circle',
  'Taille d’ouverture|Traverse du rempart|Pointe du gardien|Garde tournante',
)
equip(
  'shiseru',
  'ink',
  'baton',
  'Matraque de garde',
  'low jab circle',
  'Frappe de genou|Butoir|Moulinet défensif',
)
equip(
  'shizuma',
  'heavy',
  'samehada',
  'Samehada',
  'rise low split',
  'Aileron|Coupe sous la brume|Mâchoire écarlate',
)
equip(
  'sora',
  'knife',
  'talons',
  'Griffe de chakra',
  'cut rise hook heel',
  'Déchirure|Griffe du vent|Serre du temple|Talon du moine',
)
equip(
  'tayuya',
  'ink',
  'flute',
  'Flûte de Tayuya',
  'rise cut circle',
  'Note haute|Revers dissonant|Ronde des esprits',
)
equip(
  'toroi',
  'knife',
  'magnet',
  'Shuriken aimanté',
  'low cut jab heel',
  'Pôle négatif|Tranchant aimanté|Pôle positif|Talon du magnétisme',
)
equip(
  'utakata',
  'ink',
  'pipe',
  'Pipe à bulles',
  'jab rise circle',
  'Bec de verre|Bulle montante|Anneau de savon',
)
equip(
  'yagura',
  'pole',
  'coral',
  'Bâton de corail',
  'rise low jab circle',
  'Crosse de corail|Vague basse|Pointe du récif|Rond de l’écume',
)
equip(
  'yahiko',
  'sword',
  'rain',
  'Sabre d’Ame',
  'cut low jab circle',
  'Première pluie|Traverse du pont|Estoc d’Ame|Cercle des orphelins',
)
equip(
  'yashamaru',
  'knife',
  'knife',
  'Kunaï de Suna',
  'jab cut rise heel',
  'Estoc discret|Sillon des dunes|Lune du sable|Riposte de l’ombre',
)
equip(
  'yugao',
  'sword',
  'moon',
  'Katana de l’Anbu',
  'rise low cut circle',
  'Lune montante|Reflet au sol|Croc de l’Anbu|Pleine lune',
)
equip(
  'yurui',
  'twins',
  'twins',
  'Sabres jumeaux',
  'left jab cross circle',
  'Dent gauche|Pointe du loup|Morsure croisée|Anneau de Kumo',
  'twins',
)
equip(
  'zabuza',
  'heavy',
  'cleaver',
  'Kubikiribôchô',
  'low cut split',
  'Taille sans bruit|Décapitation de la brume|Chute du fendoir',
)
equip(
  'zo',
  'sword',
  'guard',
  'Sabre de l’Anbu',
  'jab low cut circle',
  'Croc du masque|Taille du veilleur|Sillon du sceau|Rotation de garde',
)
equip(
  'zori',
  'sword',
  'iron',
  'Sabre de Zôri',
  'cut rise jab circle',
  'Taille de l’escorte|Revers du mercenaire|Fente du pont|Cercle des Vagues',
)

equip(
  'kurozuka',
  'sword',
  'mask',
  'Sabre de Kurozuka',
  'low rise cut circle',
  'Entaille du masque|Griffe de corne|Coup du guetteur|Roue du démon',
)
equip(
  'princesschiyo',
  'pole',
  'naginata',
  'Naginata de Chiyo',
  'rise low jab circle',
  'Croissant rose|Fauchage de soie|Estoc royal|Roue des pétales',
)
equip(
  'ameyuri',
  'twins',
  'kiba',
  'Kiba',
  'rise left cross circle',
  'Dent de droite|Éclair de gauche|Croix du tonnerre|Ballet des crocs',
  'kiba',
)
equip(
  'kinshiki',
  'heavy',
  'odachi',
  'Ôdachi de chakra',
  'cut rise split',
  'Faille pourpre|Éperon du ciel|Abattage écarlate',
)
equip(
  'mizuki',
  'twins',
  'windmill',
  'Shuriken géants',
  'hook left cross circle',
  'Crochet du moulin|Revers des lames|Ailes croisées|Double moulin',
  'windmill',
)
equip(
  'sabu',
  'heavy',
  'yosaku',
  'Tranchoir de Yosaku',
  'low cut split',
  'Taille du tronc|Coup du forestier|Hache du refrain',
)

// Creature action keys select impacts on the animal rig, never the humanoid IK.
function creature(key, labels) {
  const names = labels.split('|')
  animal[key] = { ground: names.slice(0, 3), air: names.slice(3, 6), run: names[6] }
}
creature(
  'aoda',
  'Frappe du museau|Morsure bleue|Queue cinglante|Croc levé|Volute bleue|Crocs plongeants|Flèche serpentine',
)
creature(
  'baku',
  'Coup de défense|Trompe en revers|Piétinement du rêve|Défenses hautes|Roulis du tapir|Chute du cauchemar|Charge du Baku',
)
creature(
  'chomei',
  'Pointe de la corne|Coup de patte|Bourrasque des ailes|Décollage|Vol des sept queues|Piqué du scarabée|Élan du dard',
)
creature(
  'fukasaku',
  'Patte de l’ancien|Coup de langue|Rotation du sage|Montée du maître|Kata tournant|Talon du vieux sage|Saut de Fukasaku',
)
creature(
  'gama',
  'Coup de rouleau|Poussée du ventre|Revers du messager|Patte montante|Spirale du rouleau|Chute ventrale|Bond du parchemin',
)
creature(
  'genbu',
  'Heurt du bec|Nageoire latérale|Roulis de l’île|Vague montante|Carapace en vrille|Écrasement du récif|Ruée insulaire',
)
creature(
  'katsuyu',
  'Choc de tête|Revers du flanc|Balayage visqueux|Étirement|Glissade en spirale|Chute de la limace|Coulée blanche',
)
creature(
  'kokuo',
  'Sabot droit|Bélier de corne|Ruade des cinq queues|Cabrade|Galop en cercle|Sabots plongeants|Percée des cornes',
)
creature(
  'kosuke',
  'Patte rouge|Revers du coursier|Toupie du messager|Appel du bond|Vrille écarlate|Choc du rouleau|Sprint du courrier',
)
creature(
  'matatabi',
  'Griffe bleue|Morsure de feu|Balai des deux queues|Griffe ascendante|Vrille féline|Chute des braises|Bond du chat',
)
creature(
  'gamaken',
  'Frappe du géant|Revers maladroit|Onde du mont|Genou montant|Pirouette du crapaud|Écrasement maladroit|Course du mont',
)
creature(
  'enma',
  'Poing adamantin|Crochet du roi|Roue du singe|Uppercut du roi|Voltige simiesque|Marteau de diamant|Percée d’Enma',
)
creature(
  'pochi',
  'Patte du gardien|Morsure basse|Tour du chien|Croc levé|Bond retourné|Chute du gardien|Course de Pochi',
)
creature(
  'saiken',
  'Choc des antennes|Frappe acide|Couronne des six queues|Étirement du cou|Sillon de bave|Piège visqueux|Ruée de mucus',
)
creature(
  'shima',
  'Poing de Shima|Revers de langue|Balayage du mont|Patte haute|Ronde du duo|Talon de la sage|Bond de Shima',
)
creature(
  'shu',
  'Coup de patte|Griffe blanche|Fouet du chat|Saut du félin|Tour de velours|Griffe en piqué|Bond de chasse',
)
creature(
  'shukaku',
  'Patte des dunes|Crochet du tanuki|Queue de sable|Sable montant|Roue du désert|Frappe des dunes|Charge du tanuki',
)
creature(
  'songoku',
  'Poing volcanique|Revers de lave|Fouet des quatre queues|Frappe montante|Spirale du singe|Écrasement du volcan|Course du roi de lave',
)
creature(
  'jubi',
  'Serre du géant|Coup des racines|Fouet des dix queues|Choc ascendant|Orbite monstrueuse|Chute titanesque|Assaut des dix queues',
)
creature(
  'ninkame',
  'Heurt du front|Patte de la tortue|Toupie de la Feuille|Saut de la tortue|Carapace volante|Chute blindée|Glissade de Ninkame',
)
creature(
  'hakuja',
  'Morsure blanche|Frappe des écailles|Cercle de la sage|Tête levée|Anneaux du serpent|Crocs du ciel|Percée de la grotte',
)
equip(
  'gamabunta',
  'sword',
  'dosu',
  'Dosu de Gamabunta',
  'cut rise jab circle',
  'Taille du chef|Remontée du mont|Percée du crapaud|Cercle du patriarche',
)
equip(
  'gamahiro',
  'twins',
  'twins',
  'Sabres de Gamahiro',
  'cut left cross circle',
  'Lame du gué|Revers du torrent|Ciseaux du mont|Moulinet des deux lames',
  'twins',
)
creature(
  'gyuki',
  'Poing du taureau|Crochet des cornes|Fouet des huit queues|Corne montante|Vrille de la pieuvre|Ruée du taureau|Galop du démon',
)
creature(
  'isobu',
  'Griffe du lac|Mâchoire du récif|Roulade des trois queues|Épine haute|Toupie de corail|Chute de la carapace|Rouleau du lac',
)
creature(
  'gamabunta',
  'Paume du chef|Poing de la mare|Coup de ventre|Genou du chef|Vol de la pipe|Tassement du marais|Élan du patriarche',
)
creature(
  'gamahiro',
  'Poing du gué|Seconde paume|Coup de hanche|Élan des lotus|Tour sous la pluie|Chute de la cascade|Traversée du gué',
)
creature(
  'gamamaru',
  'Paume du doyen|Revers du sage|Cercle du présage|Effleurement céleste|Tour du prophète|Poids des âges|Avancée du doyen',
)
creature(
  'gamatatsu',
  'Tape du gourmand|Coup de joue|Rebond jaune|Pied du cadet|Roulade à ressort|Chute du ventre|Course du goûter',
)
creature(
  'ibuse',
  'Patte du marais|Crochet de la vase|Serpentine de la queue|Mâchoire levée|Tour de vase|Plongée venimeuse|Glissade du marais',
)
creature(
  'manda',
  'Croc violet|Bélier des écailles|Frappe de la queue|Morsure du ciel|Spirale de Manda|Croc plongeant|Ruée du grand serpent',
)
creature(
  'tora',
  'Coup de patte|Revers du fugitif|Griffes du toit|Bond du chat|Retourné de Tora|Plaqué du matou|Fuite du palais',
)
creature(
  'kyodaigumo',
  'Patte de soie|Croc de chasse|Roue à huit pattes|Pince levée|Voltige sur fil|Chute du cocon|Charge de la toile',
)
export function ownMoves(key, drawn) {
  return (drawn && equipmentV4[key]) || animal[key]
}
