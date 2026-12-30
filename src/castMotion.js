import { summons } from './summonForms.js'

// Choreography only. The creature rigs have their own casts and no human hands.
const beasts = new Set(['akamaru', 'pakkun', 'tonton', 'kamatari', 'kurama', ...Object.keys(summons)])

// An affinity alone does not determine where a shot starts. For example,
// dragon-shaped water attacks, water pistols and the black flames are not
// breaths. Match normalized titles so a shared move behaves the same for rivals.
const fireBreaths = new Set([
  'katon - boule de feu',
  'katon - boule de feu supreme',
  'katon - grande boule de feu',
  'katon - balle de flamme ascendante',
  'katon - feu du dragon',
  'katon - feu du dragon supreme',
  'katon - souffle du dragon de feu',
  'katon - embrasement infernal du dragon',
  'katon - embrasement supreme',
  "katon - embrasement de l'huile",
  "futon - embrasement de l'huile",
  'katon - attaque des flammes',
  'katon - flamme supreme',
  'katon - grande fournaise',
  'katon - cantique de liberation du feu du dragon',
  'katon - balsamine',
  'katon - balsamine pourpre',
  'katon - meteores de feu',
  'katon - pluie de boules de feu',
  'fire release: water mist',
  'flamme rugissante du chat de feu',
  'sphere de pelage',
])
const waterBreaths = new Set([
  'suiton - large projectile',
  'suiton - cone du deluge',
  'suiton - cones du deluge',
  'suiton - canon aqueux',
  "suiton - trompette d'eau",
  'suiton - vague du chaos',
  'suiton - vagues deferlantes',
])

// The original repertoire predates the catalogue's kind and normalized label.
function originalCast(a) {
  if (a.group === 5) return 'slam'
  if (a.id === 'stars' || a.id === 'kata' || a.id === 'steam') return 'none'
  if (a.copies) return 'clone'
  if (a.size || a.id === 'palm') return 'palm'
  return 'seal'
}

export function castMotion(a) {
  if (!a || beasts.has(a.key)) return 'none'
  if (!a.personal && !a.kind) return originalCast(a)
  const { kind, style, label = '' } = a
  if (kind === 'shot' || kind === 'volley' || kind === 'beam') {
    if (style === 'fire' && fireBreaths.has(label)) return 'fire'
    if (style === 'water' && waterBreaths.has(label)) return 'water'
  }
  if (kind === 'clone' || label === 'lancer du clone' || label === 'clone flying arrow') return 'clone'
  if (style === 'steel' || style === 'taijutsu') return 'none'
  if (style === 'eye' || /amaterasu|^enton |^susano |kamui|chibaku|daikokuten|sukunahikona/.test(label))
    return 'eye'
  if (
    style === 'rasengan' ||
    /orbe shuriken|shuriken de magma|^mille oiseaux$|^eclair pourfendeur/.test(label)
  )
    return 'palm'
  if (kind === 'rush' || kind === 'strike') return 'none'
  if (kind === 'summon') return 'slam'
  if (
    /eventail|bashosen|gunbai|^cartouche|outil scientifique|^arc de |epees? du tonnerre|silex du|flute/.test(
      label,
    )
  )
    return 'none'
  if (style === 'earth' || style === 'wood' || style === 'sand') {
    if (kind === 'wall' || kind === 'field' || kind === 'burst' || (style === 'earth' && kind === 'bind'))
      return 'slam'
  }
  if (kind === 'heal' || (kind === 'shot' && style === 'beast')) return 'palm'
  if (style === 'beast' && (kind === 'beam' || kind === 'burst')) return 'none'
  if (kind === 'shot' || kind === 'volley' || kind === 'beam' || kind === 'bind') {
    if (style === 'lightning' || style === 'sand' || style === 'paper' || style === 'insect') return 'palm'
    if (/pistolet a eau|paume|lance aceree|flux de chakra|rayon|balle tourbillonnante/.test(label))
      return 'palm'
  }
  return 'seal'
}

// The motion driver samples these abbreviated sequences during preparation,
// then moves into the delivery pose before the projectile is released.
const signs = {
  none: [],
  clone: ['cross'],
  fire: ['ram', 'snake', 'tiger'],
  water: ['tiger', 'ram', 'snake'],
  slam: ['ram', 'snake'],
  seal: ['snake', 'ram', 'tiger'],
  bind: ['tiger', 'snake'],
  support: ['ram'],
}
export function signSequence(a) {
  const motion = castMotion(a)
  if (motion === 'seal') {
    if (a.kind === 'bind' || a.kind === 'wall') return signs.bind
    if (a.kind === 'mode' || a.kind === 'sense' || a.kind === 'guard' || a.group === 4) return signs.support
  }
  return signs[motion] ?? signs.none
}
