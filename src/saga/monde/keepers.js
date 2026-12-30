// The people behind the counters of the story. The shops themselves, with their
// goods and greetings, are in ../combat/shops.js: here is only who stands there.
import { shops } from '../combat/shops.js'
import { locate } from '../places.js'

// Metres to move each counter from the point of its shop so that it stands on
// free ground: towards the landmark, then to the right. Measured in the real
// towns, with 2.9 m or more to the nearest neighbour.
const free = {
  'konoha.atelier': [2, 1], 'konoha.cuisine': [-0.5, 0.5], 'suna.atelier': [-1, 1], 'suna.table': [0, 0],
  'iwa.atelier': [-1, -1], 'iwa.table': [-0.5, -0.5], 'kumo.atelier': [0.5, -0.5], 'kumo.table': [0, 0],
  'kiri.atelier': [-1, 1], 'kiri.table': [0, 0], 'ame.atelier': [0, 0], 'ame.table': [0, 0], 'ruin.atelier': [0, 0],
}
export const counters = Object.values(shops).map((shop) => {
  const { at } = shop, [ahead, side] = free[shop.id] || [0, 0], yaw = locate(at).yaw - (at.ward ? Math.PI : 0)
  // `yaw`: where the seller looks, towards the customer.
  const spot = (f, r) => (at.ward
    ? { ...at, ahead: (at.ahead ?? 6) + ahead + f, side: (at.side ?? 0) + side + r, yaw }
    : { ...at, x: at.x - f * Math.sin(yaw) + r * Math.cos(yaw), z: at.z - f * Math.cos(yaw) - r * Math.sin(yaw), yaw })
  return { shop, yaw, spot, ...locate(spot(0, 0)), front: locate(spot(1.35, 0)) }
})
const at = (id, side = 0) => counters.find((c) => c.shop.id === id).spot(-1.1, side)

// Build, height, clothes, trousers, sash, lining and accent; then hair, iris,
// cut, fringe, age and what one remembers of the face.
const person = (id, role, kind, color, wear, face, voice, more = {}) => ({ name: shops[id].keeper, role, at: at(id, more.side), body: { kind, seed: 3, color, wear, face }, voice })
export default {
  people: {
    'marchands.fusae': person('konoha.atelier', 'Tailleuse', 7, 0x5b4470,
      ['matron', 0.96, 'robe', 0x513a55, 0xd3a04c, 0xe2d3b1, 0xc8757a], [0x8f857b, 0x6e858f, 'bun', 'part', 0.66, 'glasses'], 'Mesure tout le monde des yeux. Finit ses phrases avec une épingle entre les dents.'),
    'marchands.tobei': person('konoha.cuisine', 'Cuisinier', 2, 0xe6dcc6,
      ['stout', 0.99, 'cook', 0x303c58, 0x9c4632, 0xf0e8d6, 0x3d7270], [0x3a2a26, 0x6a4a30, 'crop', 'recede', 0.56, 'stubble'], 'Nourrit d’abord, pose les questions ensuite.'),
    'marchands.zahir': person('suna.atelier', 'Maître verrier', 6, 0xc08a4a,
      ['lean', 1.03, 'smith', 0x51402f, 0x3d7270, 0xe2d3b1, 0x74503c], [0x2c2624, 0x9a6b2f, 'tail', 'recede', 0.59, 'scar'], 'Parle court, à cause du souffle. Compte ses brûlures comme d’autres leurs enfants.'),
    'marchands.yamina': person('suna.table', 'Marchande de dattes', 9, 0xb5533a,
      ['curvy', 0.97, 'herbalist', 0x51402f, 0xd3a04c, 0xe2d3b1, 0xd3a04c], [0x2a2023, 0x7a5a2a, 'long', 'curtain', 0.38, 'mole'], 'D’une honnêteté qui met les clients mal à l’aise.'),
    'marchands.hagane': person('iwa.atelier', 'Forgeronne, la sœur', 5, 0x8a4a35,
      ['athletic', 1.0, 'smith', 0x3a383f, 0xd3a04c, 0xe2d3b1, 0x9c4632], [0x7c3a28, 0x76604a, 'braid', 'sweep', 0.44, 'freckles'], 'Finit les phrases de son frère, en mieux.', { side: -0.62 }),
    'marchands.hagane-frere': person('iwa.atelier', 'Forgeron, le frère', 6, 0x4f5d6a,
      ['burly', 1.03, 'smith', 0x3a383f, 0x9c4632, 0xe2d3b1, 0x74503c], [0x7c3a28, 0x76604a, 'crop', 'part', 0.46, 'stubble'], 'Commence des phrases que sa sœur finira.', { side: 0.62 }),
    'marchands.ganzo': person('iwa.table', 'Muletier à la retraite', 3, 0x7d6f4a,
      ['stout', 0.94, 'elder', 0x74503c, 0x58656f, 0xe2d3b1, 0x565b3e], [0xc3b9a2, 0x705038, 'crop', 'recede', 0.93, 'wise'], 'Cite son mulet comme on cite un ministre.'),
    'marchands.tsumugi': person('kumo.atelier', 'Rubanière des cimes', 1, 0x3f7d80,
      ['willow', 0.99, 'traveller', 0x303c58, 0xd3a04c, 0xf0e8d6, 0xc8757a], [0x3b2f4a, 0x5ca39c, 'twins', 'short', 0.27, 'bells'], 'À l’aise au-dessus du vide, beaucoup moins au-dessus des additions.'),
    'marchands.raiden': person('kumo.table', 'Cuisinier penché', 2, 0xd2a23c,
      ['burly', 1.04, 'cook', 0x303c58, 0xd3a04c, 0xf0e8d6, 0x9c4632], [0x4a3b35, 0x8f6f3a, 'crest', 'peak', 0.61, 'stubble'], 'Tonitruant et généreux. Invente des coutumes à mesure qu’il parle.'),
    'marchands.mebari': person('kiri.atelier', 'Capitaine sans bateau', 6, 0x33506b,
      ['stout', 1.02, 'angler', 0x3a383f, 0xd3a04c, 0xe2d3b1, 0x3d7270], [0x9b9488, 0x5d7f8c, 'crop', 'recede', 0.71, 'stubble'], 'Donne des ordres à une boutique comme à un équipage.'),
    'marchands.asari': person('kiri.table', 'Cuisinière du quai', 5, 0x46666f,
      ['matron', 0.94, 'hostess', 0x58656f, 0x9c4632, 0xf0e8d6, 0x3d7270], [0xa9a39a, 0x5b7680, 'bun', 'recede', 0.78, 'mole'], 'Peu de mots, tous définitifs.'),
    'marchands.tsuyu': person('ame.atelier', 'Mécanicienne et couturière', 9, 0x55606e,
      ['slight', 0.96, 'potter', 0x3a383f, 0x3d7270, 0xe2d3b1, 0x58656f], [0x3e3343, 0x758993, 'bob', 'short', 0.49, 'glasses'], 'Très digne. Parle des machines et des gens avec les mêmes mots.'),
    'marchands.parapluie': person('ame.table', 'Marchande de gâteaux', 5, 0x6b7280,
      ['slight', 1.0, 'cook', 0x303c58, 0x9c4632, 0xf0e8d6, 0x58656f], [0x4b4248, 0x6f7f8c, 'crop', 'part', 0.52, 'hat'], 'Prévient de tous les défauts avant de vendre.'),
  },
}
