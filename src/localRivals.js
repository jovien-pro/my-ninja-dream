import { prepare } from './discipline.js'
import { createFighter } from './playable.js'

// Residents outside the playable roster use the same timing and skill rules.
// Their techniques are original sparring moves inspired by their occupations.
const schools = {
  master: [
    ['Écho des anneaux', 'chakra', 'burst'],
    ['Piliers du maître', 'earth', 'field'],
    ['Sceau du disciple', 'chakra', 'bind'],
  ],
  sentry: [
    ['Pointe du rempart', 'steel', 'rush'],
    ['Volée de la grande porte', 'steel', 'volley'],
    ['Mur de garde', 'earth', 'wall'],
  ],
  keeper: [
    ['Chapelet du sanctuaire', 'mind', 'bind'],
    ['Onde des cloches', 'chakra', 'beam'],
    ['Veille sacrée', 'chakra', 'guard'],
  ],
  scout: [
    ['Étoiles de reconnaissance', 'steel', 'volley'],
    ['Ruée furtive', 'wind', 'rush'],
    ['Détour des sous-bois', 'wind', 'blink'],
  ],
  patrol: [
    ['Kunai de patrouille', 'steel', 'shot'],
    ['Contre de la sentinelle', 'taijutsu', 'strike'],
    ['Garde du carrefour', 'chakra', 'guard'],
  ],
  messenger: [
    ['Pli scellé', 'paper', 'shot'],
    ['Course des toits', 'wind', 'rush'],
    ['Pas du courrier', 'wind', 'blink'],
  ],
  scribe: [
    ['Pluie d’encre', 'paper', 'volley'],
    ['Calligraphie entravante', 'shadow', 'bind'],
    ['Balayage du pinceau', 'wind', 'burst'],
  ],
  porter: [
    ['Épaule du porteur', 'taijutsu', 'rush'],
    ['Chute du ballot', 'earth', 'field'],
    ['Ceinture de force', 'taijutsu', 'mode'],
  ],
  dance: [
    ['Danse des lanternes', 'fire', 'volley'],
    ['Tourbillon de fête', 'wind', 'burst'],
    ['Pas de soie', 'wind', 'blink'],
  ],
  music: [
    ['Accord vibrant', 'wind', 'beam'],
    ['Écho du pont', 'mind', 'burst'],
    ['Refrain de brume', 'mind', 'bind'],
  ],
  tea: [
    ['Jet de thé brûlant', 'water', 'beam'],
    ['Buée de la théière', 'water', 'burst'],
    ['Infusion de jasmin', 'heal', 'heal'],
  ],
  flowers: [
    ['Pétales du marché', 'paper', 'volley'],
    ['Lianes du jardin', 'wood', 'bind'],
    ['Éclosion de ronces', 'wood', 'field'],
  ],
  herbs: [
    ['Brume de pollen', 'poison', 'field'],
    ['Épines médicinales', 'poison', 'volley'],
    ['Baume des montagnes', 'heal', 'heal'],
  ],
  weaver: [
    ['Fils croisés', 'shadow', 'bind'],
    ['Rubans dans le vent', 'wind', 'volley'],
    ['Voile de soie', 'paper', 'guard'],
  ],
  mechanic: [
    ['Rouage lancé', 'steel', 'shot'],
    ['Engrenage tournoyant', 'steel', 'burst'],
    ['Barrage de ressorts', 'steel', 'volley'],
  ],
  potter: [
    ['Dôme d’argile', 'earth', 'guard'],
    ['Éclats de grès', 'earth', 'volley'],
    ['Flamme du four', 'fire', 'beam'],
  ],
  sweets: [
    ['Filet de caramel', 'sand', 'bind'],
    ['Grêle de sucre', 'ice', 'volley'],
    ['Pâte revigorante', 'heal', 'heal'],
  ],
  artisan: [
    ['Copeaux tournoyants', 'wood', 'volley'],
    ['Coup du maillet', 'taijutsu', 'strike'],
    ['Palissade de l’atelier', 'wood', 'wall'],
  ],
  forge: [
    ['Étincelles de la forge', 'fire', 'volley'],
    ['Frappe sur l’enclume', 'steel', 'burst'],
    ['Acier trempé', 'steel', 'guard'],
  ],
  fisher: [
    ['Harpon des marées', 'water', 'shot'],
    ['Filet du pêcheur', 'water', 'bind'],
    ['Écume des rapides', 'water', 'burst'],
  ],
  elder: [
    ['Vent des anciens', 'wind', 'shot'],
    ['Racines profondes', 'wood', 'field'],
    ['Silence des pierres', 'earth', 'guard'],
  ],
  grocer: [
    ['Grêle de noyaux', 'wood', 'volley'],
    ['Roulade du marché', 'taijutsu', 'rush'],
    ['Vigueur du verger', 'heal', 'heal'],
  ],
  traveller: [
    ['Souffle des sentiers', 'wind', 'shot'],
    ['Nuage de poussière', 'earth', 'burst'],
    ['Marche légère', 'taijutsu', 'mode'],
  ],
}
function occupation(person) {
  if (!person.walker && !person.vendor)
    return { 2: 'master', 4: 'sentry', 6: 'keeper' }[person.id] || 'traveller'
  const role = person.role || ''
  if (/patrouilleur/i.test(role)) return 'patrol'
  if (/garde/i.test(role)) return 'sentry'
  if (/éclaireu/i.test(role)) return 'scout'
  if (/messager|courrier/i.test(role)) return 'messenger'
  if (/calligraphe/i.test(role)) return 'scribe'
  if (/porteur/i.test(role)) return 'porter'
  if (/danseuse/i.test(role)) return 'dance'
  if (/musicien/i.test(role)) return 'music'
  if (/thé/i.test(role)) return 'tea'
  if (/fleur/i.test(role)) return 'flowers'
  if (/apothicaire|herboriste/i.test(role)) return 'herbs'
  if (/ferronnier|forgeron/i.test(role)) return 'forge'
  if (/tisserand/i.test(role)) return 'weaver'
  if (/mécanicien/i.test(role)) return 'mechanic'
  if (/potier/i.test(role)) return 'potter'
  if (/confiseur/i.test(role)) return 'sweets'
  if (/artisan|charpentier|menuisier/i.test(role)) return 'artisan'
  if (/pêcheur/i.test(role)) return 'fisher'
  if (/ancien/i.test(role)) return 'elder'
  if (/primeur|marchand/i.test(role)) return 'grocer'
  return 'traveller'
}
export function localSchool(person) {
  const role = occupation(person),
    key = 'local-' + role
  const arts = schools[role].map(([name, style, kind], i) =>
    prepare(
      { name, style, kind, original: true, rank: role === 'master' ? 'B' : !person.walker ? 'C' : 'D' },
      key,
      i,
    ),
  )
  return { key, arts }
}

// The story dresses these opponents with models of its own: body(parent, mat,
// person, key) is lutte.js in saga/cast. null keeps the usual fighter.
export const ring = { body: null }
export function createLocalRival(light, person) {
  const key = 'local-' + occupation(person)
  return (!person.character && ring.body?.(light.actors, light.celMat, person, key)) || createFighter(light.actors, light.celMat, person, key)
}
