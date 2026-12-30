// Local art direction. The same pigments are reused by the workshops,
// homes, clothes and street decorations of a town, independent of LOD.
// Columns: standard, timber/metal, roof, plaster. The epithet and the
// trades describe the interpretation of each place in this game.
const towns = new Map()
function palette(id, emblem, profile, trade, accent, trim, tile, plaster, name) {
  towns.set(id, { id, emblem, profile, trade, accent, trim, tile, plaster, name })
}
palette('konoha', '葉', 'garden', 'paper', 0xb72d19, 0x542a20, 0x245764, 0xf6c48c, 'Les rives de la Feuille')
palette('suna', '風', 'oasis', 'loom', 0x127c83, 0x804222, 0xb46533, 0xf1ba75, 'La cité des tisserands')
palette('iwa', '岩', 'mesa', 'kiln', 0xbf4223, 0x663121, 0x8e442b, 0xde8b53, 'Les galeries de grès')
palette('kumo', '雷', 'peak', 'forge', 0xb33027, 0x443a37, 0x4f7080, 0xffe6be, 'Les ponts du tonnerre')
palette('kiri', '霧', 'island', 'fish', 0x327b8b, 0x323d49, 0x224d59, 0xd1ddd0, 'Le labyrinthe des canaux')
palette('ame', '雨', 'mill', 'forge', 0xe88e24, 0x283745, 0x25596b, 0x7794a1, 'Les tours de pluie')
palette('newleaf', '新', 'metro', 'study', 0xe84728, 0x283c53, 0x267893, 0xe5dfc7, 'Les toits du monorail')
palette('tanzaku', '短', 'festival', 'paper', 0xcf2840, 0x53242b, 0x234c52, 0xffc990, 'Les lanternes de soie')
palette(
  'otafuku',
  '福',
  'festival',
  'tea',
  0xb84326,
  0x4d3021,
  0x963c2b,
  0xffdb9c,
  'Les auberges aux masques',
)
palette('capital', '都', 'palace', 'paper', 0xc0291c, 0x60271c, 0x283f48, 0xffe8b3, 'La cour du seigneur')
palette('jugo', '研', 'metro', 'study', 0x2071a0, 0x2d405a, 0x5c7899, 0xc0d9df, 'Les pavillons de recherche')
palette('market', '港', 'port', 'fish', 0xd94621, 0x49271e, 0x2e667a, 0xeadaa6, 'Le marché du levant')
palette('ryuran', '塔', 'ruin', 'study', 0x85538a, 0x472e36, 0x736776, 0xd5a483, 'Les flèches enfouies')
palette('oasis', '泉', 'oasis', 'herb', 0x128486, 0x84522f, 0x307775, 0xf0cc8a, 'Les puits de la caravane')
palette('puppets', '糸', 'oasis', 'loom', 0x9c2c26, 0x55231d, 0x843d21, 0xe8a454, 'La rue des fils rouges')
palette('clay', '窯', 'mesa', 'kiln', 0xe57632, 0x593626, 0x673a2c, 0xda935e, 'Les fours de terre rouge')
palette('cloudport', '帆', 'port', 'loom', 0xe6b137, 0x344055, 0x386482, 0xe6ecda, 'Les voiles de la Foudre')
palette('mistport', '潮', 'port', 'fish', 0x51acac, 0x20363d, 0x164653, 0xbdd7d8, 'Les bassins de marée')
palette('craft', '船', 'dock', 'forge', 0xc64e28, 0x3f322b, 0x4e5e62, 0xdeb27f, 'La grève des charpentiers')
palette('kagura', '峠', 'peak', 'tea', 0xbf5c32, 0x3f3c32, 0x285652, 0xcdd4b0, 'Le refuge du col')
palette('wharf', '網', 'dock', 'fish', 0x218b83, 0x573e2f, 0x2d695c, 0xd9c899, 'Les filets du large')
palette('hanzo', '鋼', 'mill', 'forge', 0xb85a2c, 0x201f2a, 0x363845, 0x7d7770, 'Les anciennes fonderies')
palette('tanigakure', '谷', 'falls', 'kiln', 0xffb335, 0x51412e, 0x497850, 0xe2d1a5, 'Les faïences du ravin')
palette('curry', '辛', 'garden', 'harvest', 0xf3831e, 0x632816, 0xa84924, 0xffc55e, 'La halte aux épices')
palette('kusa', '草', 'field', 'herb', 0x668d28, 0x544324, 0x637b32, 0xf2da90, 'Les hautes herbes')
palette('taki', '滝', 'falls', 'loom', 0x1aa292, 0x293d35, 0x1e5953, 0xd9e7c2, 'Les terrasses de la cascade')
palette('oto', '音', 'mill', 'study', 0x815699, 0x372c43, 0x473b60, 0xbcbfc5, 'Les pavillons du Son')
palette('fuuma', '車', 'field', 'harvest', 0xa45822, 0x512d1b, 0xa2763a, 0xf6cd83, 'Les granges à riz')
palette('samurai', '侍', 'keep', 'forge', 0xa32326, 0x282736, 0xacc4d5, 0xa0a4b0, 'Les remparts du Fer')
palette('yuga', '湯', 'bath', 'bath', 0xdb5351, 0x772d26, 0xab4436, 0xffdab1, 'Les bains aux érables')
palette('inn', '宿', 'bath', 'tea', 0xff9931, 0x633423, 0x306456, 0xe9b07c, 'Le pavillon des voyageurs')
palette('shimo', '霜', 'snow', 'loom', 0x335da5, 0x263346, 0xcadce9, 0xa5ccda, 'Les tissages du givre')
palette('degarashi', '走', 'dock', 'tea', 0xd0422c, 0x5b3524, 0x385956, 0xf3d199, 'Le quai des coureurs')
palette('teagate', '茶', 'field', 'tea', 0x648637, 0x462e1c, 0x2c5938, 0xebd8a6, 'Les coteaux de thé')
palette('nami', '波', 'dock', 'fish', 0x297695, 0x51372f, 0x366680, 0xf1cf95, 'Les jetées des Vagues')
palette('moonport', '月', 'palace', 'loom', 0xebae43, 0x493450, 0x26546c, 0xf9eac9, 'Le palais de nacre')
palette('yuki', '雪', 'snow', 'study', 0xbb3541, 0x4e3634, 0xe3ebf2, 0xdfd5c6, 'Les toitures de neige')
palette('valleytown', '峡', 'mesa', 'paper', 0xd5983c, 0x433437, 0x545461, 0xe4c092, 'Les ponts de la vallée')
palette('blackmarket', '静', 'mill', 'loom', 0xb43949, 0x321f33, 0x3d364e, 0x938584, 'Les ruelles du Silence')
palette(
  'ishigakure',
  '石',
  'mesa',
  'kiln',
  0xb85c37,
  0x4b4441,
  0x595858,
  0xc2b09a,
  'Les carrières de la montagne',
)
palette(
  'hoshi',
  '星',
  'garden',
  'study',
  0x70418c,
  0x363044,
  0x424577,
  0xcdbeb8,
  'Les observatoires de l’Étoile',
)
palette('redaku', '王', 'palace', 'study', 0x9c2435, 0x502e2d, 0x894839, 0xf5d3a9, 'Les palais de Redaku')
palette('wood', '木', 'garden', 'paper', 0x498461, 0x412c21, 0x234437, 0xd39b60, 'La forêt des artisans')
palette('fang', '牙', 'keep', 'herb', 0xa44222, 0x312c29, 0x475548, 0xb39772, 'Les palissades du marais')
palette('honey', '蜜', 'field', 'harvest', 0xf2b934, 0x703419, 0xa65629, 0xffdb82, 'Le chemin des ruches')
palette('birdlake', '鳥', 'falls', 'fish', 0x488ba6, 0x3f4339, 0x377578, 0xd8dfc7, 'Les roseaux du lac')
palette('jomae', '鍵', 'keep', 'forge', 0xb7a260, 0x303334, 0x4e5d65, 0xacb2a1, 'Les portes aux clefs')
palette('benisu', '市', 'island', 'loom', 0xc33c62, 0x5b2b31, 0x226573, 0xffcf9a, 'Les étoffes du sud')
palette('sand', '砂', 'oasis', 'kiln', 0x96402b, 0x693724, 0xbc6c36, 0xedd59b, 'Les cours des caravanes')
palette('claw', '爪', 'keep', 'forge', 0xaf3326, 0x48322a, 0x635447, 0xd8bb84, 'Les postes de guet')
palette('kasumi', '霞', 'peak', 'paper', 0x75518c, 0x363846, 0x54586b, 0xb1b5b5, 'Les voiles du col')
palette('kae', '竹', 'palace', 'paper', 0x9f314a, 0x53332f, 0x206957, 0xf9dfa9, 'Les cours de bambou')
palette('remedies', '薬', 'bath', 'herb', 0x3a8674, 0x433129, 0x517254, 0xe0d4b8, 'Le jardin des simples')
palette(
  'noodles',
  '麺',
  'festival',
  'harvest',
  0xeb7435,
  0x663421,
  0x456761,
  0xf4ca7a,
  'La ruelle des marmites',
)
palette('steps', '階', 'mesa', 'tea', 0xc75b23, 0x4a3628, 0x39615a, 0xdeb785, 'Les escaliers de pierre')
palette(
  'anko',
  '豆',
  'field',
  'harvest',
  0xa73844,
  0x5b2e2a,
  0x677941,
  0xe7be96,
  'La récolte des haricots rouges',
)
palette('takumi', '匠', 'mill', 'forge', 0xf46721, 0x322c2c, 0x3f4446, 0xb49b7e, 'Les ateliers du feu')
palette(
  'mozuku',
  '海',
  'island',
  'fish',
  0x277882,
  0x45473c,
  0x379489,
  0xf0e3c2,
  'Les récifs de la mer calme',
)
palette(
  'leafsciences',
  '術',
  'metro',
  'study',
  0x38b79e,
  0x28374a,
  0x33729c,
  0xe2e8de,
  'Les jardins scientifiques',
)
export const province = (id) => towns.get(id)
