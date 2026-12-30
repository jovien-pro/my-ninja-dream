import { walkers } from './crowd.js'
import { province } from './provinces.js'
import { hash } from './relief.js'

// Each group lives on one route. Lines are assigned to a specific walker,
// so a person met on the bridge recognises their own shop or neighbourhood.
const streets = [
  [
    'Daichi',
    'Patrouilleur',
    'Une empreinte humide sur un toit sec, tu trouves ça normal ?',
    'Moi non plus. Je vais refaire un tour par les gouttières.',
  ],
  [
    'Mina',
    'Danseuse',
    'Tu entends les tambours ? Le vent porte loin depuis la place.',
    'J’ai répété toute la nuit. Maintenant, c’est mes sandales qui marquent le rythme.',
  ],
  [
    'Suzu',
    'Éclaireuse',
    'Sur le pont, il y a un endroit où chaque pas résonne deux fois.',
    'La septième planche en partant du nord. Essaie de passer sans un bruit.',
  ],
  [
    'Yuri',
    'Fleuriste',
    'Tu peux sentir le parfum des fleurs malgré le bouillon d’Ichiraku ?',
    'C’est la première fois que mes pois de senteur gagnent ce duel.',
  ],
  [
    'Keita',
    'Messager',
    'J’ai un pli pour la tour. On m’a dit de le remettre en main propre.',
    'La dernière fois, c’est un clone qui a signé. Quelle histoire !',
  ],
  [
    'Aoi',
    'Marchande de thé',
    'Tu préfères le thé grillé ou le thé vert ?',
    'Pour moi, c’est le grillé. Il me rappelle les veillées au bord de la rivière.',
  ],
  [
    'Jun',
    'Porteur',
    'Tu pourrais tenir le bas du sac un instant ? Voilà, merci.',
    'Des bols neufs pour le comptoir. Il y a eu un concours de nouilles hier soir.',
  ],
  [
    'Mari',
    'Herboriste',
    'Si les pétales remontent le courant, il va pleuvoir.',
    'Ou quelqu’un s’entraîne au Fûton. Ici, on ne sait jamais.',
  ],
  [
    'Kenta',
    'Menuisier',
    'Un client veut une fenêtre avec vue sur les cinq visages.',
    'J’ai proposé de lui faire cinq petites fenêtres. Il réfléchit encore.',
  ],
  [
    'Shigeru',
    'Ancien du village',
    'Tu connais l’ancien nom de cette rue ?',
    'La rue des Sabots. Avant les sandales, on entendait arriver tout le monde.',
  ],
  [
    'Yui',
    'Marchande de thé',
    'J’ai trop rempli le panier. Même mes manches sentent le jasmin.',
    'Tu devrais essayer cette infusion avec des boulettes de riz.',
  ],
  [
    'Riku',
    'Porteur',
    'Les marches de la tour ne finissent donc jamais ?',
    'À la dernière livraison, j’ai compté deux fois la même volée.',
  ],
  [
    'Chiyo',
    'Apothicaire',
    'Le petit pot bleu, c’est pour les bleus. Facile à retenir.',
    'Le rouge ? De la confiture. Il faut bien prendre une pause.',
  ],
  [
    'Gorô',
    'Ferronnier',
    'On me demande souvent quelle lame coupe le mieux.',
    'Celle qu’on prend le temps d’entretenir. Tu me montreras la tienne un jour ?',
  ],
  [
    'Tadashi',
    'Calligraphe',
    'Regarde le trait du bas sur la grande enseigne, là-haut.',
    'Un coup de vent a guidé le pinceau. Depuis, je n’ai jamais réussi à le refaire.',
  ],
  [
    'Eiji',
    'Patrouilleur',
    'Le marché ferme bientôt. J’ai encore trois rues à vérifier.',
    'Si tu croises un chat avec un ruban vert, il appartient au marchand de thé.',
  ],
  [
    'Nami',
    'Danseuse',
    'L’éventail sert à cacher un sourire au début de la danse.',
    'À la fin, on le referme d’un coup. Tout le monde sourit déjà.',
  ],
  [
    'Akane',
    'Éclaireuse',
    'Essaie de repérer les tuiles retournées depuis le pont.',
    'C’est le chemin que les équipes de nuit empruntent pour rentrer.',
  ],
  [
    'Koharu',
    'Fleuriste',
    'Les fleurs les plus fragiles voyagent au milieu du bouquet.',
    'Mon frère fait pareil avec moi quand on part en mission.',
  ],
  [
    'Sôta',
    'Courrier',
    'Il y a un raccourci entre les toits du quartier sud et la tour.',
    'Et une tuile qui glisse. Je te laisse deviner comment je le sais.',
  ],
  [
    'Seiji',
    'Ancien pêcheur',
    'Les poissons se mettent sous ce pont dès que l’eau se réchauffe.',
    'Ne leur dis pas que j’ai vendu ma canne. Ils me craignaient autrefois.',
  ],
  [
    'Haru',
    'Garde du pont',
    'Depuis ce côté, je vois les élèves qui arrivent en retard au dojo.',
    'Pour rentrer, ils marchent tous très lentement. Le maître ne les ménage pas.',
  ],
  [
    'Rina',
    'Musicienne',
    'L’écho sous le pont est parfait pour travailler le chant.',
    'Les grenouilles essaient toujours de reprendre le refrain.',
  ],
  [
    'Ayame',
    'Éclaireuse',
    'Les traces sur la rive ouest datent de ce matin.',
    'Un seul élève et six clones. Un seul avait de la boue sur ses sandales.',
  ],
  [
    'Sumire',
    'Fleuriste',
    'J’ai promis de livrer ces fleurs avant la fin du cours.',
    'On les offre à ceux qui réussissent leur premier exercice sur l’eau.',
  ],
  [
    'Ryô',
    'Messager',
    'J’ai traversé le pont est trois fois pour cette lettre.',
    'Sa destinataire fait sa ronde dans l’autre sens. Je finirai par la croiser.',
  ],
  [
    'Shinoé',
    'Marchande de thé',
    'Le thé infuse le temps de traverser le pont.',
    'À pas ordinaires, bien sûr. La dernière fois un ninja a couru.',
  ],
  [
    'Saburô',
    'Porteur',
    'Rien de plus lourd qu’un sac de linge mouillé.',
    'Je le sais depuis que j’ai voulu essayer de marcher sur la rivière.',
  ],
  [
    'Nao',
    'Herboriste',
    'Je sèche mes feuilles au-dessus de la porte, à l’abri de la pluie.',
    'Le courant d’air fait tout le travail. Les gardes aiment bien le parfum.',
  ],
  [
    'Issei',
    'Charpentier',
    'La grande porte travaille un peu chaque hiver.',
    'Il faut être deux pour ajuster les gonds. Ou maîtriser le clonage.',
  ],
  [
    'Kôji',
    'Messager',
    'Ce rouleau vient de traverser la forêt. Tu vois la résine sur le sceau ?',
    'Je crois que le dernier relais s’est fait dans un pin.',
  ],
  [
    'Fumi',
    'Marchande de thé',
    'Après la relève, les gardes prennent toujours la même tasse.',
    'Pas la même boisson. La même tasse, celle avec le petit éclat sur le bord.',
  ],
  [
    'Daisuke',
    'Porteur',
    'Le prochain chargement part pour le sanctuaire.',
    'Si tu vas jusque-là, préviens le veilleur que son encens est arrivé.',
  ],
  [
    'Saki',
    'Apothicaire',
    'L’herbe près des lanternes pousse même en plein hiver.',
    'J’en fais une pommade pour les mains des gardes de nuit.',
  ],
  [
    'Minoru',
    'Artisan',
    'Sur les battants de la porte, la peinture est plus épaisse que ton ongle.',
    'Chaque génération y laisse une couche. La prochaine sera pour ma fille.',
  ],
  [
    'Yasuo',
    'Ancien veilleur',
    'Quand j’étais de garde, les lanternes s’éteignaient au premier souffle.',
    'Depuis qu’on les a taillées dans la pierre, même les tempêtes se fatiguent avant elles.',
  ],
]
export function neighbor(v) {
  const [name, role, ...lines] = streets[v.id]
  return {
    id: v.id + 100,
    walker: true,
    name,
    role,
    lines,
    scale: v.scale,
    kind: v.k,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    available: false,
  }
}

const { abs, sin, cos, PI, hypot, round, min, max } = Math
const cell = (x, z) => (round(z) + 190) * 381 + round(x) + 190

// Temporary clearance map, discarded after the town has been charted. The
// extra 3.05 m include 1.55 m of lateral travel, body clearance and the
// worst-case rounding error of both the grid and the half-metre arc samples.
function clearance(solids) {
  const grid = new Uint8Array(381 * 381)
  function block(o, margin, kind) {
    const w = o.w + margin,
      d = (o.d ?? o.w) + margin
    const a = cos(o.a || 0),
      b = sin(o.a || 0)
    const r = o.round ? w : abs(a) * w + abs(b) * d,
      h = o.round ? w : abs(a) * d + abs(b) * w
    const x0 = max(-190, round(o.x - r)),
      x1 = min(190, round(o.x + r))
    const z0 = max(-190, round(o.z - h)),
      z1 = min(190, round(o.z + h))
    for (let z = z0; z <= z1; z++) {
      const dz = z - o.z
      for (let x = x0; x <= x1; x++) {
        const dx = x - o.x
        if (o.round ? dx * dx + dz * dz <= w * w : abs(dx * a - dz * b) <= w && abs(dx * b + dz * a) <= d)
          grid[cell(x, z)] = kind
      }
    }
  }
  // Footpaths are a preference only. Occupied cells always take precedence.
  for (const s of solids.walks || []) block(s, 0, 4)
  for (const s of solids) block(s, 3.05, s.h > 1.3 && s.w > 1.85 ? 1 : 2)
  for (const s of solids.foliage || []) block(s, 3.05, 2)
  for (const s of solids.water || []) block(s, 3.05 + 0.09 * max(s.w, s.d), 2)
  // The main street already has its own continuous flow of pedestrians.
  block({ x: 0, z: 39, w: 8, d: 55 }, 0, 2)
  return grid
}

// A circular arc is parameterised by travelled metres. The two sides of
// the street and both rounded turns use the same local moving frame.
function street(x, z, angle, bend) {
  const u = cos(angle),
    v = sin(angle)
  let cx = x,
    cz = z
  return {
    town: true,
    pace: 1,
    start: 0,
    len: 0,
    position(side, s) {
      const dist = this.start + s * this.pace
      const yaw = angle + bend * dist
      const c = cos(yaw),
        d = sin(yaw)
      cx = x + (bend ? (u - c) / bend : v * dist)
      cz = z + (bend ? (d - v) / bend : u * dist)
      return { x: cx + c * side * 0.73, z: cz - d * side * 0.73, yaw }
    },
    constrain(p) {
      const dx = p.x - cx,
        dz = p.z - cz
      const d2 = dx * dx + dz * dz
      if (d2 > 1.55 ** 2) {
        const scale = 1.55 / Math.sqrt(d2)
        p.x = cx + dx * scale
        p.z = cz + dz * scale
      }
    },
  }
}

function sideStreets(site, solids) {
  const grid = clearance(solids)
  const lanes = []
  const base = hash(site.x, site.z)
  let j = 1
  const roll = () => hash(site.x + j++, site.z)
  function fit(route, half) {
    const center = route.position(0, 0)
    if (grid[cell(center.x, center.z)] & 3) return false
    const reach = (dir) => {
      let s = 0
      while (s < half) {
        const pt = route.position(0, dir * (s + 0.5))
        const d2 = pt.x * pt.x + pt.z * pt.z
        if (d2 < 38 ** 2 || d2 > 178 ** 2 || grid[cell(pt.x, pt.z)] & 3) break
        s += 0.5
      }
      return s
    }
    const left = reach(-1),
      right = reach(1)
    // Extra clearance for the semicircles at the ends of the capsule.
    route.start = 1.5 - left
    route.len = left + right - 3
    return route.len >= 14
  }
  function reserve(best) {
    for (let s = -1.5; s <= best.route.len + 1.5; s += 2) {
      const p = best.route.position(0, s)
      for (let z = round(p.z) - 7; z <= round(p.z) + 7; z++) grid.fill(2, cell(p.x - 7, z), cell(p.x + 8, z))
    }
    // Reserve the first thirteen appearances for the high street. Reuse an
    // outfit only across town, where the corresponding faces cannot meet.
    best.route.seed ??= roll()
    best.count = max(2, round(best.route.len * (0.06 + 0.018 * best.route.seed)))

    const distances = Array(23).fill(Infinity)
    for (const lane of lanes) {
      let gap = Infinity
      for (const p of best.ends) for (const q of lane.ends) gap = min(gap, hypot(p.x - q.x, p.z - q.z))
      for (let j = lane.group; j < lane.group + lane.count; j++) distances[j] = min(distances[j], gap)
    }
    let farthest = -1
    for (let start = 0; start <= distances.length - best.count; start++) {
      let nearest = Infinity
      for (let j = start; j < start + best.count; j++) nearest = min(nearest, distances[j])
      if (nearest > farthest) {
        best.group = start
        farthest = nearest
      }
    }
    best.first = (Math.floor(base * 36) + 13 + best.group) % 36
    best.seed = (best.first + 0.5) / 36
    best.cast = ((1 << best.count) - 1) << best.group
    lanes.push(best)
  }

  // The locksmiths' court is a short, busy aisle. A slower longitudinal
  // pace keeps three customers in that court, including their turns.
  const market = solids.marketLane
  if (market) {
    const route = street(market.x, market.z, market.yaw, 0)
    if (fit(route, market.half)) {
      route.pace = route.len / 35
      route.len = 35
      route.seed = 0.907
      const mid = route.position(0, route.len / 2)
      reserve({ route, mid, ends: [route.position(0, 0), mid, route.position(0, route.len)] })
    }
  }
  // Sample the old centre and the outer ring. Keep their corridors disjoint
  // even where two neighbouring streets converge near a crossroads.
  for (let i = 0; i < 18; i++) {
    const inner = i < 7,
      step = (2 * PI) / (inner ? 7 : 11)
    const axis = (inner ? i + 0.5 : i - 7 + 0.21) * step + (base - 0.5) * 0.49
    let best = null,
      score = 0
    for (let n = 0; n < 216; n++) {
      const r = inner ? 43 + roll() * 49 : 99 + roll() * 66
      const a = axis + (roll() - 0.5) * step * 0.91
      const x = r * sin(a),
        z = r * cos(a)
      if (grid[cell(x, z)] & 3) continue
      const yaw =
        (n % 3 === 0 ? a : n % 3 === 1 ? a + PI * 0.5 : round(roll() * 2) * PI * 0.5) + (roll() - 0.5) * 0.41
      const route = street(x, z, yaw, (roll() < 0.5 ? -1 : 1) * (0.001 + 0.015 * roll()))
      if (!fit(route, 23)) continue
      const mid = route.position(0, route.len / 2)
      if (lanes.some((l) => hypot(mid.x - l.mid.x, mid.z - l.mid.z) < 35)) continue
      // Prefer routes running alongside multiple shopfronts over the open
      // spaces beyond the last houses.
      let fronts = 0
      for (let k = 0; k <= 4; k++) {
        const m = route.position(0, (route.len * k) / 4)
        if (grid[cell(m.x, m.z)] === 4) fronts += 1.2
        const dx = 6 * cos(m.yaw),
          dz = 6 * sin(m.yaw)
        if (grid[cell(m.x + dx, m.z - dz)] === 1) fronts++
        if (grid[cell(m.x - dx, m.z + dz)] === 1) fronts++
      }
      if (!fronts) continue
      const value = route.len + 4.5 * fronts - abs(a - axis) * 9
      if (value > score) {
        score = value
        best = { route, mid, ends: [route.position(0, 0), mid, route.position(0, route.len)] }
      }
    }
    if (best) reserve(best)
  }
  return lanes
}

// The visual rig stays alive across short detours. The route and the names
// outlive the rig, so coming back to the same street preserves its residents.
export function couriers(parent, material, describe) {
  let lanes = [],
    active = [],
    people = [],
    colors,
    prevX = Infinity,
    prevZ = Infinity
  function reset(site, solids) {
    for (const lane of active) lane.tick.dispose()
    lanes = []
    active = []
    people = []
    prevX = prevZ = Infinity
    if (site?.kind !== 'town' || ['konoha', 'iwa', 'kiri', 'suna', 'ame', 'kumo'].includes(site.id)) return
    colors = province(site.id)
    lanes = sideStreets(site, solids)
    if (!lanes.length) return
    const locals = []
    for (const lane of lanes) {
      // A street is at most 43 m long, so it supports two or three walkers.
      lane.names = Array.from({ length: lane.count }, (_, i) => neighbor({ id: (lane.first + i) % 36 }))
      for (const p of lane.names) {
        p.id = 1000 + locals.length
        locals.push(p)
      }
    }
    describe({ people: locals }, site)
  }
  function chart(x, z) {
    if (!lanes.length || hypot(prevX - x, prevZ - z) < 5) return
    prevX = x
    prevZ = z
    const nearby = []
    for (const lane of lanes) {
      let d = Infinity
      for (const p of lane.ends) d = min(d, hypot(x - p.x, z - p.z))
      if (d > (lane.tick ? 101 : 92)) continue
      lane.priority = d - (lane.tick ? 8 : 0)
      nearby.push(lane)
    }
    nearby.sort((a, b) => a.priority - b.priority)
    // Opposite streets can briefly overlap at the 83 m draw limit. Keep
    // the nearer cast, with the same hysteresis as crossing a district edge.
    let used = 0,
      n = 0
    for (const lane of nearby) {
      if (lane.cast & used) continue
      used |= lane.cast
      nearby[n++] = lane
      if (n === 7) break
    }
    nearby.length = n
    for (const lane of active)
      if (!nearby.includes(lane)) {
        lane.tick.dispose()
        lane.tick = null
      }
    for (const lane of nearby)
      if (!lane.tick) {
        lane.tick = walkers(parent, material, {
          seed: lane.seed,
          pass: lane.route,
          colors,
          market: true,
          height: () => 0,
        })
        lane.tick.people.forEach((p, i) => {
          const local = lane.names[i]
          p.id = local.id
          p.name = local.name
          p.role = local.role
          p.lines = local.lines
        })
      }
    active = nearby
    people = active.flatMap((lane) => lane.tick.people)
  }
  return {
    reset,
    chart,
    life(t, p, speaker, voice) {
      for (const lane of active) lane.tick(t, p, speaker, voice)
    },
    get people() {
      return people
    },
  }
}
