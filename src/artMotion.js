// One visual score per move, shared across the menu, the active fighter and
// opponents. In particular, "copies" on personal moves is a stat, not a kind.
import { choreography } from './fiveArts.js'

function action(a) {
  if (a.kind) return a.kind
  if (a.group === 4) return 'mode'
  if (a.group === 5) return 'summon'
  if (a.copies || a.id === 'recall') return 'clone'
  if (a.id === 'swap' || a.id === 'change') return 'blink'
  if (a.id === 'steam') return 'burst'
  if (a.pattern === 'contact') return 'rush'
  if (a.size) return a.pattern || a.count ? 'volley' : 'shot'
  return 'strike'
}

const pigments = {
  fire: [0xff491b, 0xffdb55],
  blueFire: [0x1664ff, 0x54faff],
  blackFire: [0x130824, 0xc058ff],
  lightning: [0x329dff, 0xd4fcff],
  blackBolt: [0x22173a, 0x927aff],
  lava: [0xf12a09, 0xffaf21],
  water: [0x056bea, 0x81fcff],
  steam: [0x82a8ca, 0xffffff],
  wind: [0x28cdb8, 0xc5fff9],
  earth: [0x73432a, 0xffb259],
  wood: [0x4c6025, 0xc6f962],
  sand: [0x944112, 0xffca65],
  ice: [0x319cdd, 0xe6ffff],
  crystal: [0xb21d76, 0xffbdfb],
  shadow: [0x0c0819, 0x7373bf],
  poison: [0x551777, 0xe471ff],
  mind: [0x9b41d1, 0xff95cd],
  eye: [0xc7193c, 0xff6a69],
  paper: [0xbbc5e0, 0xfff8d7],
  insect: [0x102034, 0x73cfa2],
  steel: [0x89b6ff, 0xfffbec],
  taijutsu: [0xff8035, 0xffe6ad],
  beast: [0x561992, 0xff479e],
  rasengan: [0x0777ed, 0x86fdff],
  chakra: [0x4561ff, 0x79f6ff],
  heal: [0x02c687, 0xa5ffb2],
  clone: [0x7290ac, 0xe1ffff],
  frog: [0xf03821, 0xffd26c],
  sage: [0xff6419, 0xffe25f],
  sun: [0xff7800, 0xffec6c],
  magnet: [0x302343, 0xb197f8],
  sunwind: [0xffac20, 0xfff7a8],
  beastwind: [0x6628c3, 0xff62cd],
  planet: [0x2269e3, 0x80eaff],
  barrage: [0x229aff, 0x82faff],
}

function substance(a, name, style) {
  if (a.id === 'stars') return 'steel'
  if (a.dust) return 'prism'
  if (a.silk || /toile|fil de|fils de/.test(name)) return 'web'
  if (a.sound || /flute|melodie|cloche|ondes sonores/.test(name)) return 'echo'
  if (a.pull || /kamui|vortex|attraction|trou noir/.test(name)) return 'void'
  if (
    /rasenshuriken|orbe shuriken|shuriken de magma/.test(name) ||
    (a.group === 1 && !a.personal) ||
    (['sunwind', 'beastwind'].includes(style) && a.size)
  )
    return 'razor'
  if (/serpent|vipere|python/.test(name)) return 'coil'
  if (a.arrow || /fleche|lance aceree|aiguilles|senbon|harpon/.test(name)) return 'spear'
  if (/encre|calligraphie/.test(name)) return 'shadow'
  if (/fleur|petale|cerisier/.test(name) && style !== 'fire') return 'petal'
  if (style === 'rasengan') return 'rasengan'
  if (/tourbillon|tornade|spirale|rotation|ouragan|toupie|boulet humain/.test(name)) return 'twist'
  if (/dragon|requin|panthere|lion|tigre|loup|griffe|phoenix/.test(name)) return 'claw'
  if (a.pattern === 'stars') return 'steel'
  return (
    {
      blueFire: 'fire',
      blackBolt: 'lightning',
      barrage: 'rasengan',
      planet: 'rasengan',
      magnet: 'void',
      sun: 'sun',
      sage: 'sun',
      frog: 'sun',
      clone: 'steam',
      crystal: 'ice',
    }[style] || style
  )
}

function gesture(a, kind, element) {
  if (a.breath) return 'exhale'
  if (kind === 'blink') return 'step'
  if (kind === 'summon' || kind === 'wall') return 'plant'
  if (kind === 'guard') return 'ward'
  if (kind === 'sense' || kind === 'heal') return 'gather'
  if (kind === 'mode') return 'open'
  if (kind === 'clone') return 'split'
  if (element === 'eye' || element === 'mind') return 'focus'
  if (kind === 'bind' || a.pull) return 'grip'
  if (kind === 'field' || kind === 'burst') return 'lift'
  if (kind === 'rush') return 'drive'
  if (kind === 'beam') return 'brace'
  if (kind === 'volley' || element === 'razor') return 'sweep'
  return 'cast'
}

const profiles = new WeakMap()
export function artMotion(a) {
  if (!a || choreography(a)) return
  if (profiles.has(a)) return profiles.get(a)
  const kind = action(a)
  const name =
    a.label ||
    // A gesture without a title, such as the surge of a boss, goes by its style.
    (a.name || a.style || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const style = a.id === 'stars' ? 'steel' : a.effect || a.style
  const element = substance(a, name, style)
  const [ink, edge] = pigments[style] || pigments.chakra
  // Titles shared by multiple schools have the same rhythm. No random calls
  // here: a replay must not affect AI rolls or the world's debris generator.
  let hash = 0
  for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) >>> 0
  const seed = (hash % 10007) / 10007
  const strength = Math.min(1, (a.power ?? 0.48) * 0.8 + (a.cost || 15) / 160)
  const heavy = /geant|supreme|colossal|meteor|divin|baryon|kirin|ultime|susano|chibaku/.test(name)
  const profile = {
    kind,
    element,
    style,
    name,
    seed,
    heavy,
    strength,
    gesture: gesture(a, kind, element),
    ink: element === 'shadow' ? 0x0c0819 : ink,
    edge: a.color && !['blackFire', 'blackBolt', 'shadow'].includes(style) ? a.color : edge,
    tip: edge,
    spin: seed < 0.5 ? -1 : 1,
    kick: /pied|talon|balayage/.test(name),
    dark: ['blackFire', 'blackBolt', 'shadow', 'insect', 'magnet'].includes(style) || element === 'shadow',
    hard: ['earth', 'wood', 'sand', 'ice', 'steel', 'paper', 'insect', 'petal', 'shadow', 'prism'].includes(
      element,
    ),
  }
  profiles.set(a, profile)
  return profile
}
