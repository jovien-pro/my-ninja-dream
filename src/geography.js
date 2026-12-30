// Planar game coordinates. Measurements and coastlines here are design
// choices, not a claim about canonical distances. Konoha is the origin.
export const bounds = { west: -1700000, east: 1900000, north: -1550000, south: 1050000 }
export const lands = [],
  coasts = [],
  sites = [],
  roads = []
const shape = (s) =>
  s
    .trim()
    .split(/\s+/)
    .map((pair) => pair.split(',').map(Number))
const metres = (p) => p.map(([x, z]) => [x * 1000, z * 1000])
// Coastline roughness is baked once. The atlas and feet sample the same polyline.
let state = 2988
const dice = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
function coast(s, rough = 0.112) {
  const line = typeof s === 'string' ? shape(s) : s
  const out = []
  function edge(a, b, n) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz)
    if (l < 20 || !n) {
      out.push(a)
      return
    }
    const r = (dice() - 0.5) * rough * 2
    const c = [a[0] + dx * 0.5 + dz * r, a[1] + dz * 0.5 - dx * r]
    edge(a, c, n - 1)
    edge(c, b, n - 1)
  }
  line.forEach((v, i) => edge(v, line[(i + 1) % line.length], 6))
  coasts.push(metres(out))
}
const mainland = `-1650,-705 -1520,-916 -1540,-1090 -1390,-1190 -1210,-1150 -1150,-1290 -980,-1420 -905,-1300 -691,-1370 -624,-1235 -467,-1160 -368,-1240 -203,-1208 -108,-1318 29,-1220 92,-1090 7,-1010 43,-899 196,-927 310,-857 359,-783 485,-795 578,-972 735,-1072 901,-998 974,-1115 1179,-1136 1307,-1248 1451,-1114 1500,-943 1362,-810 1180,-796 1051,-714 1089,-650 1028,-544 943,-532 974,-419 862,-390 785,-497 678,-403 552,-420 483,-321 390,-292 433,-186 570,-120 515,-35 456,-10 495,68 424,151 335,112 249,196 130,166 94,265 151,320 76,448 -45,555 -118,478 -89,361 -187,287 -280,303 -331,412 -408,385 -469,483 -444,551 -554,630 -695,509 -809,596 -1058,569 -1120,473 -1283,490 -1448,374 -1495,219 -1429,137 -1613,90 -1625,-96 -1525,-266 -1613,-463`
coast(mainland)
const isle = (x, z, w, h, n = 12, amp = 0.24) =>
  coast(
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n,
        r = 1 + amp * (dice() - 0.5)
      return [x + w * Math.cos(a) * r, z + h * Math.sin(a) * r]
    }),
    0.123,
  )
coast(
  '940,-5 1056,-112 1131,-71 1182,-139 1271,-32 1264,53 1371,96 1310,201 1217,199 1199,291 1116,276 1102,217 972,225 1009,144 918,79',
)
for (const a of [
  [566, 73, 46, 54],
  [611, 202, 52, 45],
  [750, 91, 36, 49],
  [828, -121, 32, 55],
  [852, 253, 81, 118],
  [1011, 380, 57, 38],
  [1353, 352, 97, 77],
  [1514, 291, 47, 63],
  [1498, 57, 106, 82],
  [1584, -94, 72, 84],
  [1616, 413, 46, 57],
  [1709, 141, 59, 101],
  [1778, 303, 59, 73],
  [1160, -453, 44, 31],
  [1365, -590, 55, 72],
  [383, 608, 74, 84],
  [455, 775, 41, 38],
  [246, 775, 175, 125],
  [212, 400, 38, 57],
  [-48, 646, 61, 44],
  [-291, 787, 139, 92],
  [-813, 781, 88, 133],
  [-1335, 728, 211, 162],
  [-1050, 836, 44, 50],
  [518, -1314, 239, 125],
  [141, -1398, 62, 47],
  [1706, -806, 92, 198],
  [-1536, -1342, 92, 94],
])
  isle(...a)
for (const [x, z, r] of [
  [789, 456, 206],
  [1568, 624, 262],
  [1414, -290, 124],
  [703, -184, 116],
  [-1101, 694, 64],
  [852, -1296, 113],
  [669, 807, 132],
]) {
  for (let j = 0; j < 12; j++) {
    const h = 4 + dice() * 14
    isle(x + r * (dice() * 2 - 1), z + r * (dice() * 2 - 1), h, h * (0.48 + dice()), 8, 0.8)
  }
}
function land(id, name, kanji, biome, color, x, z, outline, major = false) {
  lands.push({
    id,
    name,
    biome,
    color: '#' + color,
    kanji,
    x: x * 1000,
    z: z * 1000,
    points: metres(shape(outline)),
    major,
  })
}
land(
  'fire',
  'Pays du Feu',
  '火',
  'forest',
  'c09050',
  72,
  80,
  '-312,-242 -195,-310 -73,-262 28,-297 165,-262 264,-278 344,-202 470,-190 614,-133 510,21 496,150 315,222 136,177 80,247 -98,208 -215,232 -239,105 -308,9 -391,-45 -359,-138',
  true,
)
land(
  'wind',
  'Pays du Vent',
  '風',
  'desert',
  'd9a25c',
  -968,
  254,
  '-1380,-70 -1120,-173 -865,-103 -742,-145 -609,-80 -524,39 -426,88 -467,202 -423,362 -481,498 -541,657 -1041,630 -1309,489 -1432,201',
  true,
)
land(
  'earth',
  'Pays de la Terre',
  '土',
  'alpine',
  'a6856a',
  -715,
  -532,
  '-1148,-791 -855,-969 -540,-871 -398,-902 -298,-784 -227,-688 -385,-511 -493,-434 -544,-324 -675,-273 -742,-145 -865,-103 -1120,-173 -1285,-455',
  true,
)
land(
  'lightning',
  'Pays de la Foudre',
  '雷',
  'cloud',
  '9c9b73',
  897,
  -828,
  '508,-848 620,-1172 925,-1184 1298,-1305 1531,-1174 1575,-831 1180,-719 1274,-372 828,-310 757,-401 678,-403 568,-550 622,-649 508,-713',
  true,
)
land(
  'water',
  'Pays de l’Eau',
  '水',
  'mist',
  '6aa8a6',
  1138,
  24,
  '801,-342 1450,-309 1854,-199 1854,535 1549,857 645,597 736,265 783,17',
  true,
)
land(
  'rain',
  'Pays de la Pluie',
  '雨',
  'rain',
  '728b92',
  -533,
  -67,
  '-675,-273 -534,-187 -422,-192 -359,-138 -391,-45 -308,9 -426,88 -524,39 -609,-80 -742,-145',
)
land(
  'rivers',
  'Pays des Rivières',
  '川',
  'jungle',
  '81a278',
  -338,
  190,
  '-426,88 -308,9 -239,105 -215,232 -187,316 -264,432 -423,362 -467,202',
)
land(
  'grass',
  'Pays de l’Herbe',
  '草',
  'plains',
  'a9b775',
  -457,
  -276,
  '-675,-273 -544,-324 -493,-434 -398,-381 -312,-242 -359,-138 -422,-192 -534,-187',
)
land(
  'falls',
  'Pays de la Cascade',
  '滝',
  'jungle',
  '6da585',
  -283,
  -415,
  '-493,-434 -385,-511 -227,-688 -132,-622 -106,-544 -150,-453 -195,-310 -312,-242 -398,-381',
)
land(
  'rice',
  'Pays des Rizières · Son',
  '音',
  'plains',
  'babc75',
  32,
  -366,
  '-195,-310 -150,-453 -106,-544 112,-567 194,-477 165,-262 28,-297 -73,-262',
)
land(
  'iron',
  'Pays du Fer',
  '鉄',
  'snow',
  '849eac',
  -67,
  -702,
  '-298,-784 -124,-978 86,-941 194,-798 112,-567 -106,-544 -132,-622 -227,-688',
)
land(
  'hot',
  'Pays des Sources chaudes',
  '湯',
  'volcanic',
  'c78669',
  294,
  -415,
  '165,-262 194,-477 278,-583 404,-530 459,-374 470,-190 344,-202 264,-278',
)
land(
  'frost',
  'Pays du Gel',
  '霜',
  'snow',
  '91a9b3',
  494,
  -584,
  '278,-583 371,-713 508,-713 622,-649 568,-550 678,-403 459,-374 404,-530',
)
land(
  'tea',
  'Pays du Thé',
  '茶',
  'forest',
  '98a76f',
  22,
  342,
  '-215,232 -98,208 80,247 136,177 262,400 64,582 -133,566',
)
land('waves', 'Pays des Vagues', '波', 'coast', '71a6ac', 567, 63, '507,6 610,-12 661,49 610,138 506,126')
land(
  'eddy',
  'Pays des Tourbillons',
  '渦',
  'coast',
  'bf7767',
  622,
  225,
  '509,150 610,138 674,97 688,279 547,265',
)
land('sea', 'Pays de la Mer', '海', 'coast', '66aaa6', 377, 594, '166,333 536,367 526,702 282,671')
land('moon', 'Pays de la Lune', '月', 'coast', 'd7af62', 226, 788, '-8,625 333,684 527,712 518,934 0,967')
land(
  'snow',
  'Pays des Neiges',
  '雪',
  'snow',
  'a9c5cc',
  506,
  -1290,
  '68,-1535 892,-1495 891,-1162 435,-1114 69,-1294',
)
land(
  'valleys',
  'Pays de la Vallée',
  '谷',
  'alpine',
  'b89371',
  228,
  -682,
  '112,-567 194,-798 163,-956 532,-936 508,-713 371,-713 278,-583 194,-477',
)
land(
  'silence',
  'Pays du Silence',
  '黙',
  'marsh',
  '859884',
  -1282,
  -248,
  '-1573,-336 -1285,-455 -1120,-173 -1380,-70 -1697,-116',
)
land(
  'stone',
  'Pays de la Pierre',
  '石',
  'alpine',
  'b49b78',
  -1226,
  -604,
  '-1654,-763 -1148,-791 -1285,-455 -1573,-336 -1694,-488',
)
land(
  'bear',
  'Pays de l’Ours',
  '熊',
  'forest',
  '789c74',
  -1452,
  36,
  '-1697,-116 -1380,-70 -1432,201 -1516,354 -1685,171',
)
land(
  'redaku',
  'Royaume de Redaku',
  '烈',
  'alpine',
  'b08a71',
  -953,
  -1132,
  '-1197,-1371 -719,-1507 -534,-1223 -540,-871 -855,-969 -1148,-791 -1333,-950',
)
land(
  'woods',
  'Pays des Bois',
  '林',
  'forest',
  '6a997a',
  -399,
  -1043,
  '-534,-1223 -106,-1361 44,-1151 -124,-978 -298,-784 -398,-902 -540,-871',
)
land(
  'vegetables',
  'Pays des Légumes',
  '菜',
  'plains',
  'a4b578',
  -1427,
  -1021,
  '-1681,-1239 -1197,-1371 -1333,-950 -1148,-791 -1654,-763',
)
land(
  'demons',
  'Pays des Démons',
  '鬼',
  'volcanic',
  'a97260',
  -1280,
  741,
  '-1670,546 -972,563 -1018,1020 -1657,969',
)
land('fang', 'Pays des Crocs', '牙', 'marsh', '87986c', -819, 775, '-972,634 -644,664 -652,975 -995,992')
land('honey', 'Pays du Miel', '蜜', 'plains', 'd9ae61', -290, 795, '-542,628 -63,595 -125,977 -546,940')
land(
  'mountains',
  'Pays des Montagnes',
  '山',
  'alpine',
  '958775',
  1678,
  -777,
  '1508,-1120 1895,-1082 1885,-477 1536,-461',
)

// An atlas entry identifies a place, not a particular episode or period.
// Sites without a known geographic position are placed by landscape affinity.
function site(country, id, name, x, z, type, description, major = false) {
  const kind = type === 'leaf' ? 'leaf' : type[0] === '+' ? 'town' : 'landmark'
  const style = type.replace(/^\+/, '')
  sites.push({ country, id, name, x: x * 1000, z: z * 1000, kind, style, description, major })
}
site(
  'fire',
  'konoha',
  'Konoha',
  0,
  0,
  'leaf',
  'Le village caché de la Feuille. Traversez le grand pont et remontez vers la tour du Hokage.',
  true,
)
site(
  'wind',
  'suna',
  'Suna',
  -705,
  314,
  '+suna',
  'Le village caché du Sable. Des maisons d’argile se serrent entre les hautes parois du désert.',
  true,
)
site(
  'earth',
  'iwa',
  'Iwa',
  -496,
  -616,
  '+iwa',
  'Le village caché de la Roche. Des terrasses de pierre suivent la ligne des escarpements.',
  true,
)
site(
  'lightning',
  'kumo',
  'Kumo',
  793,
  -640,
  '+kumo',
  'Le village caché des Nuages. Les tours se dressent parmi les aiguilles de montagne.',
  true,
)
site(
  'water',
  'kiri',
  'Kiri',
  1135,
  124,
  '+kiri',
  'Le village caché de la Brume. Ses quartiers s’étendent sur la grande île orientale.',
  true,
)
site(
  'rain',
  'ame',
  'Ame',
  -483,
  -85,
  '+ame',
  'Le village caché de la Pluie. Des conduites et des tours de métal disparaissent sous les nuages.',
  true,
)
site(
  'fire',
  'death',
  'Forêt de la Mort',
  0,
  0.94,
  'forest',
  'Terrain d’entraînement nº 44. En venant de Konoha, suivez le chemin au sud de la grande porte.',
)
site(
  'fire',
  'rail',
  'Gare du Tonnerre',
  1.85,
  0.94,
  'train',
  'Sur la ligne du train de l’époque de Boruto. Les rails longent la lisière du village.',
)
site(
  'fire',
  'newleaf',
  'Konoha moderne',
  2.92,
  -0.27,
  '+modern',
  'Une extension inspirée des nouveaux quartiers de Boruto, ici à l’est du village ancien.',
)
site(
  'fire',
  'training',
  'Terrain des clochettes',
  -1.42,
  0.94,
  'garden',
  'Une clairière pour l’entraînement des équipes de genin, à l’ouest de la forêt.',
)
site(
  'fire',
  'arena',
  'Arène de l’examen chûnin',
  -2.81,
  -0.65,
  'arena',
  'Les gradins entourent la piste où les aspirants affrontent leurs rivaux.',
)
site(
  'fire',
  'naka',
  'Sanctuaire de Naka',
  -4.1,
  2.24,
  'shrine',
  'Le lieu de rassemblement du clan Uchiwa, à l’abri des arbres.',
)
site(
  'fire',
  'final',
  'Vallée de la Fin',
  86,
  -274,
  'valley',
  'Deux gardiens de pierre dominent la chute d’eau à la frontière des Rizières.',
  true,
)
site(
  'fire',
  'firetemple',
  'Temple du Feu',
  -94,
  71,
  'temple',
  'Une étape sur la route des moines gardiens, au cœur de la forêt.',
)
site(
  'fire',
  'tanzaku',
  'Tanzaku',
  128,
  -113,
  '+spring',
  'Un bourg animé sur le chemin emprunté lors de la recherche de Tsunade.',
)
site(
  'fire',
  'otafuku',
  'Otafuku',
  78,
  -72,
  '+forest',
  'Auberges et commerces jalonnent les rues de cette ville du Feu.',
)
site(
  'fire',
  'capital',
  'Capitale du Feu',
  -145,
  -145,
  '+modern',
  'Le siège du seigneur féodal, à la croisée des routes de l’intérieur.',
)
site(
  'fire',
  'kikyo',
  'Château de Kikyô',
  -212,
  63,
  'fort',
  'Une citadelle du front occidental, sur la route des Rivières.',
)
site(
  'fire',
  'hideout',
  'Ancienne cache des Uchiwa',
  -225,
  -102,
  'ruins',
  'Des ruines silencieuses au-delà des forêts du couchant.',
)
site(
  'fire',
  'jugo',
  'Laboratoire de recherche',
  255,
  -99,
  '+modern',
  'Un centre de développement des outils scientifiques ninja, inspiré de l’époque de Boruto.',
)
site(
  'fire',
  'market',
  'Port du Feu',
  427,
  52,
  '+port',
  'Une escale de la côte est avant la traversée vers les Vagues.',
)
site(
  'fire',
  'dawn',
  'Vallée des temples',
  270,
  16,
  'shrine',
  'Des torii balisent un sentier de pèlerinage parmi les bois côtiers.',
)
site(
  'wind',
  'desert',
  'Mer des dunes',
  -930,
  107,
  'ruins',
  'Des pierres à moitié ensevelies permettent de s’orienter sur les pistes du Vent.',
)
site(
  'wind',
  'ryuran',
  'Rôran',
  -1118,
  254,
  '+ruins',
  'Les vestiges de la ville aux mille tours, inspirés du film The Lost Tower.',
)
site(
  'wind',
  'windgate',
  'Passe du Vent',
  -584,
  197,
  'fort',
  'Au débouché du canyon, les sentinelles surveillent la route de Suna.',
)
site(
  'wind',
  'oasis',
  'Relais du désert',
  -792,
  48,
  '+desert',
  'Les caravanes s’arrêtent près des maisons de terre avant de reprendre la piste.',
)
site(
  'wind',
  'front',
  'Front du désert',
  -918,
  -38,
  'battle',
  'Le sable recouvre les restes du champ de bataille de la quatrième guerre.',
)
site(
  'wind',
  'puppets',
  'Ateliers des marionnettistes',
  -714,
  299,
  '+suna',
  'Un quartier d’artisans du Vent, sur la piste nord de Suna.',
)
site(
  'earth',
  'gorges',
  'Gorges de la Terre',
  -636,
  -444,
  'falls',
  'Le torrent a creusé une gorge entre les contreforts du pays de la Terre.',
)
site(
  'earth',
  'clay',
  'Hameau de l’argile',
  -869,
  -589,
  '+stone',
  'La terre des plateaux sert à bâtir les demeures du hameau.',
)
site(
  'earth',
  'mine',
  'Mines d’Iwa',
  -543,
  -677,
  'crater',
  'Des falaises de roche nue marquent le bord de l’excavation.',
)
site(
  'earth',
  'ten',
  'Champ des armées alliées',
  -746,
  -732,
  'battle',
  'Un plateau ouvert où se sont retrouvées les troupes des nations alliées.',
)
site(
  'earth',
  'earthwall',
  'Remparts de pierre',
  -398,
  -560,
  'fort',
  'L’avant-poste oriental commande l’accès aux hautes vallées.',
)
site(
  'lightning',
  'genbu',
  'Île Tortue',
  1160,
  -453,
  'turtle',
  'Genbu, refuge mobile des hôtes de démons à queues. Sa position en mer est indicative.',
)
site(
  'lightning',
  'truth',
  'Cascade de la Vérité',
  1161.1,
  -453.5,
  'waterfall',
  'Le lieu de méditation de l’île Tortue, derrière un rideau d’écume.',
)
site(
  'lightning',
  'unraikyo',
  'Unraikyô',
  895,
  -535,
  'falls',
  'Les gorges de la Foudre et les hauteurs où s’entraîne Killer Bee.',
)
site(
  'lightning',
  'hq',
  'Quartier général de l’Alliance',
  779,
  -686,
  'fort',
  'Un poste de commandement protégé par les pentes abruptes du pays.',
)
site(
  'lightning',
  'storm',
  'Pics de la Foudre',
  1138,
  -961,
  'statue',
  'Un sanctuaire battu par les vents, au nord-est du pays.',
)
site(
  'lightning',
  'cloudport',
  'Port de la Foudre',
  989,
  -607,
  '+port',
  'Le port relie les montagnes de Kumo aux îles orientales.',
)
site(
  'water',
  'mistport',
  'Port de Kiri',
  1197,
  229,
  '+port',
  'Les quais du voyage scolaire à Kiri, inspirés des aventures de Boruto.',
)
site(
  'water',
  'craft',
  'Île des chantiers navals',
  1353,
  352,
  '+port',
  'Les charpentiers de marine réparent les navires du pays de l’Eau.',
)
site(
  'water',
  'funato',
  'Forteresse des Funato',
  1498,
  57,
  'fort',
  'Une reconstitution de la base maritime des pirates, ici à l’ancre dans l’archipel.',
)
site(
  'water',
  'kagura',
  'Village de montagne',
  1060,
  61,
  '+forest',
  'Un relais de l’arrière-pays de la Brume, protégé par les hauteurs.',
)
site(
  'water',
  'mistisle',
  'Île de la Brume',
  850,
  252,
  'island',
  'Les courants de l’ouest enveloppent la côte de brouillard.',
)
site(
  'water',
  'wharf',
  'Havre des pêcheurs',
  1584,
  -94,
  '+port',
  'Un refuge pour les embarcations de la mer orientale.',
)
site(
  'water',
  'coral',
  'Récif des confins',
  1709,
  141,
  'island',
  'Des rochers affleurent dans les eaux de l’archipel extérieur.',
)
site(
  'water',
  'seven',
  'Mémorial des épéistes',
  1083,
  192,
  'shrine',
  'Un sanctuaire de pierre à l’écart des rues de Kiri.',
)
site(
  'rain',
  'rainspire',
  'Tour de la Pluie',
  -478,
  -87,
  'tower',
  'Une tour solitaire au-dessus des anciennes canalisations d’Ame.',
)
site(
  'rain',
  'hanzo',
  'Quartier ancien d’Ame',
  -548,
  -154,
  '+ame',
  'Le cœur industriel de la Pluie avant les grandes reconstructions.',
)
site(
  'rain',
  'ruin',
  'Refuge des orphelins',
  -572,
  -45,
  'ruins',
  'Une halte isolée, à la limite du pays de la Pluie.',
)
site(
  'rivers',
  'cave',
  'Repaire de l’Akatsuki',
  -375,
  104,
  'lair',
  'Une caverne scellée dans les reliefs qui séparent le Vent et le Feu.',
)
site(
  'rivers',
  'tanigakure',
  'Tani',
  -349,
  224,
  '+waterfall',
  'Le village caché de la Vallée, sur la piste de Suna.',
)
site(
  'rivers',
  'curry',
  'Relais du curry',
  -299,
  149,
  '+forest',
  'Une halte au bord du chemin entre la Feuille et le Sable.',
)
site(
  'grass',
  'kusa',
  'Kusa',
  -438,
  -225,
  '+grass',
  'Le village caché de l’Herbe, au milieu des prairies de l’ouest.',
)
site(
  'grass',
  'kannabi',
  'Pont de Kannabi',
  -412,
  -324,
  'bridge',
  'Un passage stratégique de la troisième guerre ninja.',
)
site(
  'grass',
  'tenchi',
  'Pont du Ciel et de la Terre',
  -394,
  -198,
  'bridge',
  'La gorge où l’équipe Kakashi doit rencontrer un informateur.',
)
site(
  'grass',
  'hozuki',
  'Château de Hôzuki',
  -487,
  -287,
  'fort',
  'La prison des shinobi, au cœur du pays de l’Herbe.',
)
site(
  'falls',
  'taki',
  'Taki',
  -259,
  -468,
  '+waterfall',
  'Le village caché de la Cascade, protégé par les falaises.',
)
site(
  'falls',
  'takiwater',
  'Grande cascade de Taki',
  -260,
  -467,
  'waterfall',
  'Une chute monumentale masque l’approche du village.',
)
site(
  'falls',
  'graveyard',
  'Cimetière des montagnes',
  -260,
  -574,
  'lair',
  'Une cache creusée sous les montagnes septentrionales.',
)
site('rice', 'oto', 'Oto', 47, -394, '+sound', 'Le village caché du Son, au milieu des rizières.')
site(
  'rice',
  'orochi',
  'Laboratoire du Son',
  -31,
  -418,
  'lair',
  'Le réseau souterrain d’Orochimaru commence dans les collines.',
)
site(
  'rice',
  'ryuchi',
  'Grotte Ryûchi',
  -92,
  -490,
  'serpent',
  'Le domaine secret des serpents. Son emplacement sur cette carte est imaginé.',
)
site(
  'rice',
  'fuuma',
  'Village du clan Fûma',
  115,
  -446,
  '+grass',
  'Un bourg agricole de l’ancien pays des Rizières.',
)
site(
  'iron',
  'samurai',
  'Citadelle des samouraïs',
  -33,
  -730,
  '+iron',
  'Le pays du Fer confie ses passages enneigés aux samouraïs.',
)
site(
  'iron',
  'summit',
  'Sommet des cinq Kage',
  -34,
  -750,
  'snow',
  'Les dirigeants des grandes nations se réunissent sur ces hauteurs.',
)
site(
  'iron',
  'swords',
  'Trois Loups',
  -136,
  -799,
  'temple',
  'Le long du chemin du sommet, les pèlerins se reposent au temple.',
)
site(
  'hot',
  'yuga',
  'Yu',
  304,
  -398,
  '+spring',
  'Le village des sources chaudes, du temps des voyages de Mirai.',
)
site(
  'hot',
  'inn',
  'Auberge des sources',
  358,
  -437,
  '+spring',
  'Les voyageurs s’attardent ici avant de franchir les cols.',
)
site('frost', 'shimo', 'Shimo', 471, -598, '+snow', 'Le village caché du Givre garde le seuil de la Foudre.')
site(
  'frost',
  'frontline',
  'Front de la quatrième guerre',
  542,
  -542,
  'battle',
  'Un des fronts reconstruits de l’affrontement entre les armées alliées et les réincarnés.',
)
site(
  'tea',
  'degarashi',
  'Port de Degarashi',
  17,
  393,
  '+tea',
  'Le départ de la course du pays du Thé et une escale sur la côte sud.',
)
site(
  'tea',
  'jiro',
  'Île de Jirô',
  212,
  400,
  'shrine',
  'Le sanctuaire de l’île marque une étape de la course.',
)
site(
  'tea',
  'teagate',
  'Terrasses de thé',
  10,
  292,
  '+tea',
  'Un village de cultivateurs sur la péninsule du sud.',
)
site(
  'waves',
  'narutobridge',
  'Grand pont Naruto',
  544,
  74,
  'bridge',
  'Le grand ouvrage de Tazuna rappelle la première mission lointaine de l’équipe 7.',
)
site(
  'waves',
  'nami',
  'Bourg des Vagues',
  576,
  79,
  '+port',
  'Le quartier côtier où vivent les habitants du pays des Vagues.',
)
site(
  'eddy',
  'uzu',
  'Uzu',
  611,
  202,
  'ruins',
  'Les ruines du village des Tourbillons, ancien foyer du clan Uzumaki.',
)
site(
  'sea',
  'kaima',
  'Île de Kaima',
  383,
  608,
  'lair',
  'Une île du pays de la Mer où sont dissimulés d’anciens laboratoires.',
)
site(
  'moon',
  'moonport',
  'Palais de la Lune',
  246,
  775,
  '+port',
  'Le royaume insulaire du film Les Gardiens du royaume de la Lune.',
)
site('snow', 'yuki', 'Yuki', 518, -1314, '+snow', 'Le village de la Neige, sur les terres du premier film.')
site('snow', 'spring', 'Palais des Neiges', 623, -1288, 'snow', 'Un palais au milieu des cols du Grand Nord.')
site(
  'valleys',
  'valleytown',
  'Bourg de la Vallée',
  255,
  -679,
  '+stone',
  'La région où l’équipe de Boruto part à la recherche d’un disparu.',
)
site(
  'silence',
  'blackmarket',
  'Tobari',
  -1330,
  -216,
  '+sound',
  'Les ruelles du marché noir de Tobari, au cœur du pays du Silence.',
)
site(
  'stone',
  'ishigakure',
  'Ishi',
  -1340,
  -573,
  '+stone',
  'Une halte de carriers parmi les montagnes occidentales.',
)
site(
  'bear',
  'hoshi',
  'Hoshi',
  -1510,
  7,
  '+forest',
  'Le village caché de l’Étoile, près du lieu de chute de la météorite.',
)
site(
  'bear',
  'meteor',
  'Cratère de l’Étoile',
  -1504,
  8,
  'crater',
  'Un creux de roche calcinée, en dehors de Hoshi.',
)
site(
  'redaku',
  'redaku',
  'Capitale de Redaku',
  -940,
  -1128,
  '+stone',
  'Le royaume lointain exploré dans les aventures de Sasuke à Redaku.',
)
site(
  'redaku',
  'observatory',
  'Observatoire de Tatar',
  -932,
  -1170,
  'tower',
  'L’observatoire isolé où Sasuke et Sakura poursuivent leur enquête.',
)
site(
  'woods',
  'wood',
  'Village des Bois',
  -321,
  -1123,
  '+forest',
  'Les voyageurs du nord s’y arrêtent avant la traversée des forêts.',
)
site(
  'woods',
  'shikkotsu',
  'Forêt de Shikkotsu',
  -428,
  -1003,
  'forest',
  'La forêt secrète des limaces. Cette position est une convention de jeu.',
)
site(
  'vegetables',
  'garden',
  'Jardins du couchant',
  -1397,
  -1041,
  'garden',
  'Un domaine agricole dans les plaines du pays des Légumes.',
)
site(
  'demons',
  'shion',
  'Sanctuaire de la prêtresse',
  -1335,
  728,
  'shrine',
  'Le domaine de la prêtresse du pays des Démons.',
)
site(
  'fang',
  'fang',
  'Village des Crocs',
  -813,
  781,
  '+forest',
  'Des maisons serrées se cachent entre les arbres et les marais.',
)
site(
  'honey',
  'honey',
  'Village du Miel',
  -291,
  787,
  '+tea',
  'Un village des îles méridionales, loin des routes des grandes nations.',
)
site(
  'mountains',
  'myoboku',
  'Monts Myôboku',
  1706,
  -806,
  'toad',
  'Le domaine secret des crapauds et du mode ermite. Position imaginée, au bout du monde.',
)
site(
  'mountains',
  'mountains',
  'Col des confins',
  1690,
  -737,
  'temple',
  'Une halte monastique à la limite orientale de la carte.',
)

// The outlying kingdoms and the lost territories are shown together for
// exploration. Their borders and the small islands are speculative.
for (const a of [
  [709, 315, 34, 44],
  [-1571, 547, 91, 71],
  [-663, 828, 59, 93],
  [877, 812, 119, 99],
  [-588, 969, 71, 38],
  [1089, 672, 77, 64],
  [1227, 518, 53, 61],
  [-1182, 944, 93, 67],
])
  isle(...a)
land(
  'birds',
  'Pays des Oiseaux',
  '鳥',
  'marsh',
  '9dad7e',
  -897,
  -151,
  '-1010,-208 -885,-231 -769,-192 -835,-104 -926,-78 -1062,-112',
)
land(
  'keys',
  'Pays des Clefs',
  '鍵',
  'plains',
  'b9a179',
  -1151,
  -899,
  '-1243,-1006 -1161,-1038 -1060,-934 -1080,-842 -1192,-787 -1258,-892',
)
land('benisu', 'Île de Benisu', '紅', 'coast', 'cd8365', 709, 315, '662,259 756,231 760,373 662,383')
land(
  'neck',
  'Pays du Cou',
  '首',
  'jungle',
  '80966c',
  -70,
  -1094,
  '-226,-1196 -1,-1262 75,-1045 23,-957 -122,-978',
)
land(
  'dunes',
  'Pays du Sable',
  '砂',
  'desert',
  'ddb378',
  -1302,
  304,
  '-1432,201 -1218,53 -1197,244 -1143,382 -1300,490 -1478,394',
)
land('sky', 'Pays du Ciel', '空', 'jungle', '6cae89', 877, 812, '715,654 1030,676 1011,981 697,958')
land(
  'swamps',
  'Pays des Marais',
  '沼',
  'marsh',
  '71876c',
  -1571,
  547,
  '-1699,426 -1430,427 -1430,648 -1697,663',
)
land('claws', 'Pays des Griffes', '爪', 'forest', '8d8976', -663, 828, '-744,691 -571,687 -573,939 -755,942')
land(
  'flowers',
  'Pays des Fleurs',
  '花',
  'plains',
  'ce9a8f',
  -741,
  -885,
  '-868,-914 -800,-1002 -662,-999 -614,-862 -752,-782 -846,-795',
)
land(
  'haze',
  'Pays de la Brume',
  '霞',
  'mist',
  '95a3b0',
  -1423,
  -357,
  '-1602,-395 -1456,-509 -1323,-398 -1327,-308 -1449,-233 -1555,-233',
)
land(
  'bamboo',
  'Pays du Bambou',
  '竹',
  'jungle',
  '8bb36b',
  203,
  -246,
  '133,-311 237,-344 289,-226 243,-154 169,-170',
)
land(
  'herbs',
  'Pays des Remèdes',
  '薬',
  'alpine',
  'afaa86',
  -220,
  -733,
  '-331,-847 -220,-837 -100,-676 -168,-617 -281,-653',
)
land(
  'streams',
  'Pays des Torrents',
  '渓',
  'alpine',
  '7e9b93',
  -533,
  -369,
  '-610,-402 -501,-451 -456,-361 -526,-300 -651,-302',
)
land(
  'noodles',
  'Pays des Nouilles',
  '麺',
  'plains',
  'd3b879',
  1089,
  672,
  '971,559 1180,575 1214,761 1018,770',
)
land(
  'stairs',
  'Pays des Marches',
  '階',
  'forest',
  'baa765',
  315,
  -190,
  '257,-273 359,-260 389,-153 316,-97 266,-135',
)
land('bean', 'Pays de l’Anko', '餡', 'plains', 'c0927f', -588, 969, '-685,936 -487,904 -463,1041 -689,1041')
land(
  'craft',
  'Pays des Artisans',
  '匠',
  'volcanic',
  'c78661',
  1227,
  518,
  '1147,446 1267,413 1324,613 1152,596',
)
land(
  'calm',
  'Pays de la Mer calme',
  '凪',
  'coast',
  '76a9a0',
  283,
  121,
  '206,81 331,69 392,141 327,197 254,245',
)
land(
  'this',
  'Ancien pays de Ceci',
  '此',
  'plains',
  'bebb77',
  -246,
  129,
  '-305,92 -219,72 -175,126 -225,160 -291,172',
)
land(
  'that',
  'Ancien pays de Cela',
  '彼',
  'forest',
  'a39274',
  -240,
  208,
  '-291,172 -225,160 -175,126 -170,235 -266,273 -288,236',
)
site(
  'birds',
  'birdlake',
  'Bourg du lac des oiseaux',
  -905,
  -151,
  '+waterfall',
  'Au pays du Guerrier maudit, une bourgade à flanc de marais reconstitue la région parcourue par Neji et Tenten.',
)
site(
  'birds',
  'ghost',
  'Fort du Guerrier maudit',
  -886,
  -167,
  'fort',
  'Une citadelle qui rappelle la légende du guerrier en armure blanche.',
)
site(
  'keys',
  'jomae',
  'Jômae',
  -1151,
  -899,
  '+iron',
  'Le village caché des Clefs et ses sentinelles, au nord de la barrière rocheuse.',
)
site(
  'benisu',
  'benisu',
  'Île de Benisu',
  709,
  315,
  '+port',
  'Une reconstitution du port de cette île de marchands, sur la route maritime du sud.',
)
site(
  'neck',
  'kubisaki',
  'Château de Kubisaki',
  -70,
  -1094,
  'fort',
  'La forteresse mystérieuse du pays du Cou, sur les chemins des anciennes missions.',
)
site(
  'dunes',
  'sand',
  'Dunes de l’Ouest',
  -1302,
  304,
  '+desert',
  'Un bourg de caravaniers imaginé pour ce pays dont les frontières restent inconnues.',
)
site(
  'sky',
  'ankor',
  'Ruines d’Ancor Vantian',
  877,
  812,
  'ruins',
  'Les vestiges de la forteresse du pays du Ciel, inspirés du film Les Liens.',
)
site(
  'swamps',
  'moryo',
  'Sanctuaire de Môryô',
  -1571,
  547,
  'temple',
  'Le sanctuaire du pays des Marais rappelle la mission de protection de la prêtresse Shion.',
)
site(
  'claws',
  'claw',
  'Bourg des Griffes',
  -663,
  828,
  '+forest',
  'Une escale imaginée sur l’ancienne route diplomatique des Crocs.',
)
site(
  'flowers',
  'floral',
  'Vallée des Fleurs',
  -741,
  -885,
  'garden',
  'Des jardins dans une région connue pour ses récoltes et ses fleurs.',
)
site(
  'haze',
  'kasumi',
  'Col de la Brume',
  -1423,
  -357,
  '+sound',
  'Un village de passage sur la route du marché de Tobari.',
)
site(
  'bamboo',
  'kae',
  'Palais du Bambou',
  203,
  -246,
  '+forest',
  'Une évocation du royaume de Kae dans Boruto, sur le chemin des sources chaudes.',
)
site(
  'herbs',
  'remedies',
  'Hospice des Trois Loups',
  -220,
  -733,
  '+spring',
  'Un village d’herboristes dans les montagnes qui dominent le pays du Fer.',
)
site(
  'streams',
  'torrent',
  'Chutes des Torrents',
  -533,
  -369,
  'waterfall',
  'Des sentiers longent les eaux vives sur la route entre la Roche et l’Herbe.',
)
site(
  'noodles',
  'noodles',
  'Bourg des Nouilles',
  1089,
  672,
  '+tea',
  'Un marché de producteurs reconstitué sur la route des îles.',
)
site(
  'stairs',
  'steps',
  'Cité des Marches',
  315,
  -190,
  '+stone',
  'Des terrasses de pierre montent vers les cols voisins du pays du Feu.',
)
site(
  'bean',
  'anko',
  'Plantations d’Anko',
  -588,
  969,
  '+grass',
  'Une halte agricole imaginée à la limite méridionale de la carte.',
)
site(
  'craft',
  'takumi',
  'Takumi',
  1227,
  518,
  '+iron',
  'Le village des Artisans, où les forgerons produisent des armes ninja.',
)
site(
  'calm',
  'mozuku',
  'Port de la Mer calme',
  283,
  121,
  '+port',
  'Une escale côtière qui évoque la mission de protection de Mozuku dans Boruto.',
)
site(
  'this',
  'ancient',
  'Stèles de Ceci',
  -246,
  129,
  'statue',
  'Un témoignage de l’ancien pays de Ceci, représenté ici par des vestiges.',
)
site(
  'that',
  'temple',
  'Ruines de Cela',
  -240,
  208,
  'ruins',
  'Les ruines d’un pays de l’époque des anciennes rivalités. Leur position est hypothétique.',
)
site(
  'fire',
  'leafsciences',
  'Institut scientifique de Ryûtan',
  293,
  -54,
  '+modern',
  'La ville de la technologie avancée et des laboratoires d’outils ninja de Boruto.',
)
site(
  'mountains',
  'kagero',
  'Kagerô',
  1720,
  -898,
  'ruins',
  'Les restes du village disparu du pays des Montagnes.',
)
site(
  'fire',
  'ninshu',
  'Sanctuaire du ninshû',
  -102,
  -205,
  'temple',
  'Un sanctuaire fictif consacré à l’histoire des premiers enseignements du chakra.',
)

export const byId = new Map(sites.map((s) => [s.id, s]))
// Smooth a long intercity leg through several scales of bends, retaining
// the exact endpoints. Keep short village links on their original axes.
function road(names) {
  const points = []
  for (const id of names.split(' ')) {
    const end = byId.get(id)
    if (!end) throw new Error('Unknown destination ' + id)
    if (points.length) {
      const [x, z] = points[points.length - 1],
        dx = end.x - x,
        dz = end.z - z
      const d = Math.hypot(dx, dz)
      if (d > 5000) {
        const n = Math.ceil(d / 810),
          phase = dice() * 6.28
        for (let i = 1; i < n; i++) {
          const t = i / n,
            l = t * d
          const ramp = Math.min(1, l / 1700, (d - l) / 1700)
          const offset =
            ramp *
            (Math.min(2650, d * 0.018) * Math.sin(2 * Math.PI * t) * Math.sin(l / 13521 + phase) +
              165 * Math.sin(l / 1271 + phase) +
              54 * Math.sin(l / 488 + phase * 2) +
              15 * Math.sin(2.4 * i + phase))
          points.push([x + t * dx + (dz * offset) / d, z + t * dz - (dx * offset) / d])
        }
      }
    }
    points.push([end.x, end.z])
  }
  roads.push(points)
}
for (const line of [
  'konoha death rail newleaf',
  'suna sand blackmarket kasumi ishigakure jomae redaku floral iwa torrent kusa',
  'front birdlake ghost hanzo',
  'kikyo ancient temple tanigakure',
  'samurai remedies graveyard',
  'wood kubisaki swords',
  'final kae steps yuga',
  'steps jugo leafsciences mozuku',
  'capital ninshu orochi',
  'death training arena',
  'training naka firetemple kikyo curry tanigakure windgate suna',
  'firetemple curry cave ame hanzo kusa kannabi taki earthwall iwa',
  'konoha newleaf otafuku tanzaku final oto fuuma yuga inn shimo frontline hq kumo cloudport',
  'suna puppets oasis front gorges clay iwa mine ten',
  'suna desert ryuran',
  'ame ruin oasis',
  'konoha capital hideout tenchi kusa hozuki',
  'capital final',
  'capital taki',
  'oto orochi ryuchi samurai summit swords',
  'taki graveyard samurai valleytown shimo',
  'valleytown yuga',
  'iwa wood redaku observatory',
  'redaku garden ishigakure blackmarket hoshi meteor',
  'death teagate degarashi',
  'otafuku jugo market',
  'market dawn',
  'narutobridge nami',
  'mistport seven kiri kagura',
  'kumo storm',
  'kumo unraikyo',
  'yuki spring',
  'myoboku mountains',
  'taki takiwater',
  'genbu truth',
  'ame rainspire',
  'wood shikkotsu',
])
  road(line)

// Four old roads reach the lower lip of the gorge. Follow the bank
// around the waterfall instead of sending the route through the cliff.
const gorge = sites.find((s) => s.id === 'final')
const aroundGorge = (path) => path.map(([x, z]) => [x + gorge.x, z + gorge.z])
const eastPath = [
  [0, 85],
  [10, 87],
  [24, 84],
  [43, 81],
  [61, 83],
  [74, 87],
  [91, 89],
  [105, 86],
  [122, 77],
  [151, 60],
  [179, 49],
  [222, 41],
  [280, 32],
]
const westPath = [
  [0, 85],
  [-13, 87],
  [-32, 93],
  [-61, 98],
  [-87, 110],
  [-127, 114],
  [-156, 120],
  [-202, 136],
  [-243, 142],
]
const southPath = [
  [0, 85],
  [2, 104],
  [10, 126],
  [11, 144],
  [23, 169],
  [45, 188],
  [55, 206],
  [78, 260],
]
const pass = [
  ...westPath.slice(0, 5),
  [-111, 104],
  [-132, 81],
  [-149, 51],
  [-145, 26],
  [-138, -7],
  [-140, -44],
  [-131, -75],
  [-109, -104],
  [-92, -136],
  [-86, -176],
  [-73, -233],
  [-62, -281],
]
for (const path of roads) {
  const i = path.findIndex(([x, z]) => x === gorge.x && z === gorge.z)
  if (i < 0) continue
  const approach = ([x, z]) =>
    aroundGorge(
      z < gorge.z - 250 ? pass : x > gorge.x + 500 ? eastPath : x < gorge.x - 500 ? westPath : southPath,
    )
  const arrivals = i > 0 ? approach(path[i - 1]).reverse() : []
  const departures = i + 1 < path.length ? approach(path[i + 1]).slice(arrivals.length ? 1 : 0) : []
  path.splice(i, 1, ...arrivals, ...departures)
}
roads.push(
  aroundGorge([
    [0, 85],
    [0, 67],
    [0, 49],
  ]),
)

// River axes in km. Keep the stream south of Konoha between both settlements.
export const rivers = [
  '-394,-543 -403,-483 -385,-447 -427,-368 -407,-348 -428,-315 -422,-268 -450,-246 -445,-216 -483,-155 -469,-124 -491,-77 -456,-58 -461,-28 -433,-8 -418,48 -355,88 -363,169 -340,216 -354,275 -321,339 -339,421',
  '-769,-555 -747,-510 -701,-495 -655,-426 -607,-409 -546,-332 -488,-341 -428,-315',
  '-270,-562 -243,-524 -259,-468 -244,-449 -265,-377 -225,-337 -232,-280 -187,-199 -178,-108 -204,-45 -216,34 -281,109 -276,181 -340,216',
  '-237,-141 -204,-146 -191,-115 -145,-83 -123,-41 -61,-31 -42,-6 -18,-2 -2,0.2 -1.11,0.34 -0.5,0.575 -0.22,0.408 0,0.47 0.21,0.52 0.35,0.41 0.74,0.53 1.17,0.37 5.2,0.86 11,7 18,9 32,34 51,36 59,52 142,102 204,122 226,165 270,195',
  '77,-517 94,-488 91,-458 64,-435 81,-377 66,-333 86,-274 118,-228 87,-198 119,-161 148,-149 155,-105 198,-99 222,-53 291,-26 312,33 364,76 413,67 525,22',
  '11,-744 -3,-677 19,-545 -16,-499 -13,-442 -85,-377 -144,-377 -186,-338 -225,-337',
  '840,-942 854,-881 786,-785 813,-758 754,-709 737,-626 657,-547 662,-509 606,-454 619,-366',
  '1315,-1003 1148,-966 1096,-863 964,-814 950,-731 898,-643 908,-601 1005,-572 1128,-626',
  '-1285,-797 -1218,-714 -1246,-671 -1222,-646 -1264,-566 -1233,-501 -1248,-429 -1285,-390 -1309,-285 -1406,-204 -1487,-201 -1606,-110',
  '-996,-322 -940,-293 -931,-247 -946,-205 -897,-164 -896,-120 -863,-62 -806,-9 -754,-12 -680,63 -584,54 -558,11 -461,-28',
  '1244,47 1211,49 1149,113 1105,127 1123,192 1159,213 1206,292',
  '-1095,-1248 -1058,-1148 -990,-1050 -959,-885 -850,-827 -864,-763 -789,-690 -769,-555',
].map((s) => metres(shape(s)))
