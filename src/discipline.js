import { tuneV4 } from './techniqueV4.js'
import { castMotion } from './castMotion.js'
import { arts as legacy, presets, assistedRasengan } from './arts.js'
import { catalogue } from './skillList.js'

export const elements = {
  fire: ['Feu', 0xff5322],
  wind: ['Vent', 0x69f5d6],
  water: ['Eau', 0x369aff],
  earth: ['Terre', 0xd99450],
  lightning: ['Foudre', 0x71dfff],
  wood: ['Bois', 0x99cc53],
  ice: ['Glace', 0xa5eeff],
  sand: ['Sable', 0xe8a04a],
  shadow: ['Ombre', 0x967bb6],
  mind: ['Esprit', 0xee95ea],
  poison: ['Poison', 0xbd62f6],
  steel: ['Armes', 0xe1e8fa],
  paper: ['Papier', 0xffedcc],
  insect: ['Insectes', 0x68ba96],
  lava: ['Lave', 0xff3d12],
  beast: ['Bijû', 0xc057ff],
  rasengan: ['Orbe', 0x47caff],
  heal: ['Médecine', 0x54f390],
  taijutsu: ['Taijutsu', 0xffb67d],
  chakra: ['Chakra', 0x6daaff],
  eye: ['Dôjutsu', 0xff485c],
}
const specialAffinities = {
  blackFire: 'Feu noir',
  blueFire: 'Feu bleu',
  blackBolt: 'Foudre noire',
  crystal: 'Cristal',
  barrage: 'Orbe',
  planet: 'Orbe',
  sun: 'Chakra',
  magnet: 'Magnétisme',
  sunwind: 'Vent',
  beastwind: 'Bijû',
  sage: 'Ermite',
  steam: 'Vapeur',
}
export function affinity(a) {
  if (a.id === 'stars') return 'Armes'
  return specialAffinities[a.effect ?? a.style] ?? elements[a.style]?.[0]
}
// Family, base cost, recovery, effective reach, radius and lifetime.
const forms = {
  shot: [0, 14, 0.58, 72, 2.1, 0],
  volley: [1, 23, 1.05, 64, 1.63, 0],
  beam: [1, 24, 1.34, 26, 2, 0],
  burst: [2, 21, 1.21, 0, 3.98, 0],
  field: [2, 30, 1.8, 24, 4.35, 0],
  strike: [3, 11, 0.5, 2.96, 1.49, 0],
  rush: [3, 19, 0.97, 9.3, 1.91, 0],
  bind: [2, 22, 2.3, 19, 2.52, 2.6],
  blink: [3, 13, 0.84, 9.4, 0, 0],
  wall: [4, 21, 4.6, 0, 0, 4],
  guard: [4, 19, 4.7, 0, 0, 3.4],
  heal: [4, 22, 4.9, 0, 0, 0],
  mode: [4, 35, 3.2, 0, 0, 14],
  sense: [4, 6, 6, 0, 0, 5],
  clone: [5, 21, 2.8, 0, 0, 9],
  summon: [5, 34, 6.8, 20, 2.45, 7],
}
const one = (n) => Math.round(n * 10) / 10
const missiles = {
  fire: 'une boule de feu',
  blueFire: 'une boule de feu bleu',
  blackFire: 'des flammes noires',
  water: 'un projectile d’eau',
  wind: 'une lame de vent',
  beast: 'un orbe de chakra noir',
  earth: 'un bloc de roche',
  ice: 'une pointe de glace',
  crystal: 'un éclat de cristal',
  lightning: 'un trait de foudre',
  blackBolt: 'un éclair noir',
  rasengan: 'un orbe de chakra',
  sand: 'une masse de sable',
  wood: 'des pointes de bois',
  insect: 'un essaim',
  poison: 'un projectile toxique',
  lava: 'un noyau de lave',
}
const decimal = (n) => String(n).replace('.', ',')
function describeShot(a) {
  const shape = a.arrow
    ? 'une flèche'
    : a.soap
      ? 'une bulle'
      : missiles[a.effect ?? a.style] || 'un projectile'
  if (a.breath)
    return 'Enchaîne les signes pendant ' + decimal(a.windup) + ' s puis crache ' + shape + ' vers le viseur.'
  return 'Après ' + decimal(a.windup) + ' s de charge, lance ' + shape + ' vers le viseur.'
}
const texts = {
  shot: describeShot,
  volley: (a) =>
    'Lance ' +
    a.count +
    ' projectiles ' +
    {
      pair: 'côte à côte',
      fan: 'en éventail',
      drill: 'en rafale concentrée',
      arc: 'en arc de cercle',
      stars: 'en rotation',
    }[a.pattern] +
    '.',
  beam: (a) => 'Projette un jet continu jusqu’à ' + a.range + ' m. Il frappe au premier obstacle.',
  burst: (a) => 'Libère une onde de choc autour de toi. Sa portée augmente avec le rang de la technique.',
  field: (a) =>
    'Déclenche une attaque à l’endroit visé, à ' +
    a.range +
    ' m maximum.' +
    (a.pull ? ' Le centre attire les débris et immobilise brièvement la cible.' : ''),
  strike: (a) =>
    'Frappe jusqu’à ' +
    a.range +
    ' m devant toi.' +
    (a.hits > 1 ? ' Enchaîne ' + a.hits + ' impacts rapprochés.' : ''),
  rush: (a) => 'Fonce avec une charge de chakra. Le premier contact déclenche l’impact et arrête la course.',
  bind: (a) =>
    'Entrave l’adversaire pendant ' + a.duration + ' s si la zone le touche. Interrompt sa frappe en duel.',
  blink: (a) =>
    'Traverse rapidement ' + a.range + ' m dans la direction du viseur et laisse une rémanence à ton départ.',
  wall: (a) =>
    'Dresse un rempart devant toi et bloque les coups de l’adversaire pendant ' + a.duration + ' s.',
  guard: (a) => 'Réduit de 80 % les dégâts des frappes en duel pendant ' + a.duration + ' s.',
  heal: (a) =>
    'Restaure ' + a.amount + ' PV en duel et rend progressivement ' + a.refund + ' points de chakra.',
  mode: (a) =>
    'Amplifie la puissance et le rayon des techniques de ' +
    Math.round((a.boost - 1) * 100) +
    ' %. Relance pour désactiver.',
  sense: (a) =>
    'Révèle la position de l’adversaire et récupère ' +
    a.refund +
    ' points de chakra sur ' +
    a.duration +
    ' s.',
  clone: (a) => 'Crée ' + a.copies + ' doubles qui te suivent et reproduisent ton prochain tir simple.',
  summon: (a) => 'Invoque un allié qui tire trois fois sur la cible ou sur le point visé.',
}
const decode = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
export function prepare(raw, key, i) {
  const { name, kind, style } = raw
  const [group, base, cool, range, radius, duration] = forms[kind]
  const label = decode(name)
  const big =
    /supreme|ultime|immense|geante?|colossal|meteorite|baryon|kirin|divin|des demons a queues|chibaku|grand |tres grand|huit portes|128 /.test(
      label,
    )
  const rank = { E: 0, D: 0.12, C: 0.28, B: 0.44, A: 0.69, S: 0.95 }[raw.rank] ?? 0.36
  const level = Math.min(1.32, rank + (big ? 0.46 : 0) + (raw.combo ? 0.16 : 0))
  const a = {
    ...raw,
    key,
    id: key + '-' + i,
    group,
    label,
    personal: true,
    color: elements[style][1],
    cost: Math.round(base * (0.9 + 0.68 * level)),
    cd: one(cool * (0.85 + 0.43 * level)),
    duration: one(duration * (0.9 + 0.38 * level)),
    range: one(range * (kind === 'strike' ? 1 + level * 0.17 : 1)),
    radius: one(radius * (0.79 + 0.79 * level)),
    power: Math.min(1, 0.34 + 0.53 * level),
    boost: one(1.18 + 0.36 * level),
    windup: one(0.16 + 0.22 * level),
    amount: Math.round(20 + 27 * level),
    refund: Math.round(30 + 18 * level),
    hits: /poings|rafale|barrage|multiples|enchainement|paumes jumelles/.test(label) ? 4 : 1,
    copies: /multi|supra|mass/.test(label) ? 4 : 2,
    pull: /attraction|chibaku|kamui|vortex|aspiration/.test(label),
  }
  if (kind === 'shot' || kind === 'volley' || kind === 'rush') {
    a.size = one(0.16 + level * 0.39)
    a.speed = Math.round(
      (style === 'lightning' ? 58 : style === 'steel' ? 55 : style === 'water' ? 38 : 32) + level * 11,
    )
    if (kind === 'volley') {
      a.pattern =
        style === 'steel'
          ? 'stars'
          : /rafale|salve|pluie|gr[eê]le/.test(label)
            ? 'drill'
            : big
              ? 'arc'
              : 'fan'
      a.count = big ? 7 : level > 0.6 ? 5 : 3
      a.size = Math.max(0.107, a.size * 0.61)
      a.power *= 0.61
    }
    if (kind === 'rush') {
      a.pattern = 'contact'
      a.windup = 0.39
      a.size = Math.min(0.38, a.size)
    }
    if (/explosi|deton|bombe|eclatement/.test(label)) a.echo = 2
    if (/dragon|requin|tigre|lion|phoenix|serpent/.test(label)) a.totem = true
    if (/invisible|dispar/.test(label)) a.vanish = true
    if (/ouragan|tornade|tourbillon divin/.test(label)) a.storm = true
  }
  if (kind === 'heal') a.duration = 3
  if (kind === 'summon') a.duration = 7
  tuneV4(a)
  const motion = castMotion(a)
  if (motion === 'fire' || motion === 'water') {
    a.breath = true
    a.windup = kind === 'shot' ? 0.58 : 0.46
  }
  // Keep the affinity for moves, search and rules. Special pigments also
  // follow the projectile into its secondary bursts and the crater.
  if (style === 'fire' && /amaterasu|flammes noires|^enton /.test(label)) {
    a.effect = 'blackFire'
    a.color = 0x9d58d6
  } else if (style === 'fire' && a.color === 0x34a7ff) a.effect = 'blueFire'
  else if (a.crystal) a.effect = 'crystal'
  else if (style === 'lightning' && a.color === 0x7562c4) a.effect = 'blackBolt'
  a.desc = texts[kind](a)
  if (a.breath && kind === 'volley') a.desc = a.desc.replace('Lance', 'Forme les signes puis crache')
  if (a.breath && kind === 'beam')
    a.desc = a.desc.replace(
      'Projette un jet continu',
      motion === 'fire' ? 'Souffle un jet de feu continu' : 'Souffle un jet d’eau continu',
    )
  if (a.size) {
    if (a.pull) a.desc += ' Aspire les débris avant l’explosion.'
    else if (a.storm) a.desc += ' Deux impacts supplémentaires remontent à la verticale.'
    else if (a.echo) a.desc += ' Deux détonations suivent le premier impact.'
    else if (a.vanish) a.desc += ' Le projectile disparaît par intermittence en vol.'
    else if (kind === 'shot') a.desc += ' Le tir éclate au premier obstacle.'
  }
  if (kind === 'field' && /amaterasu|poison|incendie/.test(label))
    a.desc += ' La zone frappe une seconde fois après un bref délai.'
  if (kind === 'mode') {
    a.desc += ' Tes frappes gagnent ' + Math.round((a.boost - 1) * 65) + ' % de dégâts en duel.'
    if (style === 'heal') {
      a.regen = true
      a.desc += ' Régénère 3 PV par seconde.'
    }
  }
  if (kind === 'guard' && (a.reflect || label === 'reflexion')) {
    a.reflect = true
    a.desc = 'Renvoie les coups de l’adversaire contre lui pendant ' + a.duration + ' s.'
  }
  if (kind === 'field' && label.includes('miroirs de glace')) {
    a.mirrors = true
    a.desc = 'Enferme la cible dans un cercle de glace et lance deux salves d’aiguilles.'
  }
  if (kind === 'blink') {
    if (/amenotejikara|echange du dieu/.test(label)) {
      a.swap = true
      a.desc =
        'Échange ta place avec celle de l’adversaire visible à moins de ' +
        a.range +
        ' m au sol. Sans cible, effectue une ruée.'
    } else if (label.includes('dieu du tonnerre volant')) {
      a.mark = true
      a.desc =
        'Téléporte-toi en avant sur terrain dégagé. Relance dans les 6 s pour revenir au sceau doré. Dans les airs, effectue une ruée.'
    }
  }
  if (key === 'naruto' && label === 'orbe tourbillonnant') Object.assign(a, assistedRasengan)
  a.desc = a.desc.replace(/(\d)\.(\d)/g, '$1,$2')
  return a
}
export function schoolFor(key) {
  const custom = catalogue[key].map((r, i) => prepare(r, key, i))
  const naruto = key === 'naruto'
  const arts = naruto ? [...legacy, ...custom] : custom
  const groups = ['Tirs', 'Salves et jets', 'Zone', 'Combat', 'Soutien', 'Alliés']
  if (naruto)
    groups.splice(
      0,
      6,
      'Orbes et tirs',
      'Lames et jets',
      'Bijû et zone',
      'Clones et combat',
      'Modes et soins',
      'Invocations',
    )
  return { arts, groups, defaults: naruto ? [...presets] : custom.slice(0, 9).map((a) => a.id) }
}
