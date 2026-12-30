import { townFloor, streetPalette } from './streetFloor.js'
import { couriers } from './neighbors.js'
import { sailing } from './sailboats.js'
import { lamplight } from './lamplight.js'
import { wildlife } from './wildlife.js'
import { province } from './provinces.js'
import { wayfarers } from './wayfarers.js'
import { airlife } from './airlife.js'
import { caravan, cityPlan, ward, edge } from './cityPlans.js'
import { boroughs } from './boroughs.js'
import { loadedDoors } from './doorways.js'
import { elementCapital } from './elementCapitals.js'
import { stoneCapital } from './stoneCapitals.js'
import * as T from 'three'
import { V, seedGeometry } from './geo.js'
import { bounds, sites, lands } from './geography.js'
import { country, nearest, sample, hash } from './relief.js'
import { town } from './outposts.js'
import { landmark } from './landmarks.js'
import { terrain } from './terrain.js'
import { walkers } from './crowd.js'

const { hypot, abs, round, atan2, PI } = Math
const dist = (a, b) => hypot(a.x - b.x, a.z - b.z)
const skies = {
  desert: [1.18, 0.81, 0.508, 0.09],
  snow: [0.752, 0.857, 0.99, 0.47],
  rain: [0.263, 0.328, 0.405, 0.95],
  mist: [0.581, 0.746, 0.839, 0.76],
  alpine: [0.652, 0.625, 0.541, 0.145],
  cloud: [0.798, 0.88, 1, 0.29],
  jungle: [0.41, 0.626, 0.55, 0.31],
  marsh: [0.429, 0.566, 0.41, 0.42],
  volcanic: [0.82, 0.498, 0.343, 0.27],
  ocean: [0.31, 0.68, 0.921, 0.25],
  clear: [0.54, 0.746, 0.902, 0.066],
}
export const km = (m) =>
  m < 1000
    ? Math.round(m) + ' m'
    : (m / 1000).toLocaleString('fr-FR', { maximumFractionDigits: m > 100000 ? 0 : 1 }) + ' km'
export const directions = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest']
const compass = (dx, dz) => directions[(round((atan2(dx, -dz) * 4) / PI) + 8) % 8]
// Drops around the hero: the usual rain, and the rain of a storm of the story.
const shower = 1964, downpour = 5200
function weather(scene, light) {
  const particles = new T.BufferGeometry(),
    pts = []
  for (let i = 0; i < downpour; i++) pts.push(hash(i, 0), hash(i, 55), hash(i, 176))
  particles.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  const mode = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms: { time: light.u.time, hero: light.u.hero, night: light.u.night, storm: light.u.storm, breeze: light.u.breeze, speaking: light.u.speaking, mode },
    vertexShader: `
    uniform vec3 hero;
    uniform float time,mode,speaking;
    uniform vec4 breeze;
    uniform vec2 storm;
    varying float opacity;
    void main(){
     // A speed never changes little by little: the drops would jump about.
     float rain=1.-step(.5,abs(mode-1.)),heavy=step(.35,storm.x);
     vec3 axis=vec3(29.,16.,29.);
     vec3 v=axis*position;
     v.y-=time*mix(1.74,17.+7.*heavy,rain);
     v.xz+=breeze.zw*mix(.81,1.16,rain);
     v.x+=sin(time+v.z)*(.65-.65*rain);
     vec3 p=hero+mod(v-hero+axis*.5,axis)-axis*.5;
     vec4 mv=modelViewMatrix*vec4(p,1.);
     opacity=smoothstep(.88+speaking*1.5,3.+speaking*1.4,-mv.z)*(1.-smoothstep(10.,15.,-mv.z));
     gl_Position=projectionMatrix*mv;
     gl_PointSize=clamp((69.+20.*position.y)*mix(.44,1.+1.5*storm.x,rain)/max(1.,-mv.z),2.,39.+45.*storm.x);
    }`,
    fragmentShader: `
    uniform float mode,night;
    uniform vec4 breeze;
    uniform vec2 storm;
    varying float opacity;
    void main(){
     vec2 q=gl_PointCoord-.5;
     if(mode==1.){
       float slant=dot(breeze.xy,vec2(viewMatrix[0].x,viewMatrix[2].x))*.058;
       q.x=(q.x-slant*q.y)*(9.+11.*storm.x);
     }
     float a=1.-smoothstep(.07,.49,length(q));
     gl_FragColor=vec4((mode==3.?vec3(1.,.72,.23):vec3(.86,.95,1.))*(1.-.6*night+storm.y),a*opacity*(mode==1.?.59-.06*storm.x:mode==3.?.45:.74));
    }`,
    transparent: true,
    depthWrite: false,
  })
  const fx = new T.Points(particles, material)
  fx.frustumCulled = false
  fx.visible = false
  scene.add(fx)
  return (biome, share = 1, heavy = false) => {
    mode.value = biome === 'rain' ? 1 : biome === 'snow' ? 2 : biome === 'desert' ? 3 : 0
    particles.setDrawRange(0, Math.round(share * (mode.value === 1 ? (heavy ? downpour : shower) : mode.value === 2 ? 955 : 172)))
    fx.visible = !!mode.value
  }
}
const introductions = [
  'Si tu te perds, suis les lanternes jusqu’à la route.',
  'Les gens d’ici connaissent bien les chemins des alentours.',
  'Le chemin a été long ? Prends le temps de reprendre ton souffle.',
  'Le vent tourne. Les marchands ne vont plus tarder.',
  'Un bon messager repère les reliefs avant de partir.',
  'Je te conseille de grimper sur les toits pour choisir ta direction.',
]
const localTips = {
  suna: [
    'Le sable s’accumule sous les auvents. On balaie la rue avant d’ouvrir les étals.',
    'À midi, traverse la place par les arcades. Il y fait plus frais.',
  ],
  iwa: [
    'D’en haut, tu verras les maisons se confondre avec la roche.',
    'Il faut connaître les terrasses pour trouver le chemin le plus court.',
  ],
  kumo: [
    'Si tu attends que les nuages passent, tu pourrais rester ici des jours.',
    'Le vent surprend les voyageurs entre les tours. Garde ton équilibre.',
  ],
  kiri: [
    'Les reflets des lanternes me servent de repères quand la brume tombe.',
    'Les pêcheurs du port sont déjà rentrés. Tu devrais voir la taille des filets.',
  ],
  ame: [
    'J’ai appris à reconnaître la rue au bruit de la pluie sur les tuyaux.',
    'Un conseil, serre bien tes sandales avant de monter sur les toits.',
  ],
  newleaf: [
    'Ma famille vit toujours près de la tour du Hokage. Je vais là-bas à pied.',
    'Le matin, on entend le train avant même de voir la gare.',
  ],
  desert: [
    'Pense à remplir ta gourde avant la prochaine étape.',
    'Les dunes changent avec le vent. Je me fie aux reliefs de pierre.',
  ],
  coast: [
    'Tu sais concentrer le chakra sous tes pieds ? Essaie de traverser la baie.',
    'Le vent vient du large. Ça sent le sel jusque dans les maisons.',
  ],
  snow: [
    'Les traces disparaissent vite sous la neige. Suis les lumières.',
    'On rentre les provisions de bonne heure quand la neige commence à tomber.',
  ],
  alpine: [
    'Le sentier paraît plus court depuis le col.',
    'Mon premier voyage dans les montagnes a duré deux fois plus longtemps que prévu.',
  ],
  jungle: [
    'Il reste des gouttes au bout des feuilles, même longtemps après la pluie.',
    'Sous les branches, on entend la rivière avant de l’apercevoir.',
  ],
  forest: [
    'Les lampes sur la route m’ont sauvé plus d’une fois au retour.',
    'Pour retrouver mon chemin sous les arbres, je grimpe à la cime.',
  ],
}
const familyNames = [
  'Aizawa',
  'Takase',
  'Koyama',
  'Nishida',
  'Uehara',
  'Morita',
  'Hayashi',
  'Matsuda',
  'Sakuma',
  'Miura',
  'Akagi',
  'Nomura',
  'Ogino',
  'Ishii',
  'Yamano',
  'Inoue',
  'Fujita',
  'Makino',
  'Arai',
  'Komori',
  'Tachibana',
  'Kitano',
  'Hirata',
  'Oshima',
]
const sounds = {
  tea: 'Les premières feuilles sèchent sur des claies en hauteur. On les rentre avant la rosée.',
  loom: 'Je reconnais les caravanes aux couleurs de leurs étoffes. Chaque atelier garde ses propres bains de teinture.',
  kiln: 'Les bols qui sonnent clair viennent de la partie la plus chaude du four.',
  forge: 'Quand les enclumes se taisent, il est temps de ramasser les pièces froides.',
  fish: 'Les pêcheurs gardent une corde de secours au sec. L’eau salée finit toujours par ronger les nœuds.',
  bath: 'J’attends que le soleil baisse pour aller aux bains. La vapeur prend alors une teinte dorée.',
  herb: 'On fait sécher les feuilles à l’ombre. Au soleil, le parfum disparaît en une journée.',
  paper: 'La dernière livraison de papier est à l’abri du vent. Demain on monte les lanternes.',
  harvest: 'Ma famille se relaie pour descendre les paniers au marché dès l’aube.',
  study: 'J’apporte des notes aux chercheurs. Ils se disputent déjà la prochaine expédition.',
}
function populate(walk, site, road = null) {
  const biome = lands.find((l) => l.id === site.country).biome
  const local = province(site.id)
  const lines = localTips[site.id] || localTips[biome] || []
  const kin = Math.floor(hash(site.z, site.x) * familyNames.length)
  const around = sites.filter((l) => l !== site).sort((a, b) => dist(site, a) - dist(site, b))
  const offset = Math.floor(hash(site.x, site.z) * introductions.length)
  for (const [i, p] of walk.people.entries()) {
    p.name += ' ' + familyNames[(kin + 7 * i) % familyNames.length]
    if (road) {
      const dist = hypot(site.x - road.x, site.z - road.z)
      const direction = compass(site.x - road.x, site.z - road.z)
      p.role = ['Messager de passage', 'Guide de la route', 'Voyageur', 'Éclaireur', 'Marchand ambulant'][
        p.id % 5
      ]
      p.lines = [
        [
          'La route tourne beaucoup. Pour garder le cap, regarde les sommets.',
          'Tu voyages aussi ? Je fais une pause à la prochaine halte.',
          'J’ai pris un raccourci à travers les collines. Mes sandales s’en souviennent.',
          'Je garde la route tant qu’il fait jour. Les détours attendront demain.',
          'Je connais ce chemin depuis l’enfance. Il faut prendre le temps de regarder autour de soi.',
        ][p.id % 5],
        'Le point de repère le plus proche est « ' +
          site.name +
          ' », à environ ' +
          km(dist) +
          ' vers le ' +
          direction +
          '.',
      ]
      continue
    }
    const next = around[i % 5]
    const way = compass(next.x - site.x, next.z - site.z)
    p.lines = [
      local && i % 4 === 1
        ? sounds[local.trade]
        : i % 3 === 0 && lines.length
          ? lines[i % lines.length]
          : introductions[(i + offset) % introductions.length],
      'Tu cherches « ' +
        next.name +
        ' » ? Compte environ ' +
        km(dist(site, next)) +
        ' à vol d’oiseau vers le ' +
        way +
        '.',
    ]
  }
}

// These are permanent circuits, independent of the street currently
// streamed around the player. The cross-street rotates the capsule by 90°.
function marketStreet(center, across, lower, upper, width) {
  return {
    across,
    position(lateral, along) {
      const slope = center(along + 0.5) - center(along - 0.5)
      const yaw = across ? atan2(1, slope) : atan2(slope, 1)
      return across
        ? { x: along, z: center(along) - lateral, yaw }
        : { x: center(along) + lateral, z: along, yaw }
    },
    constrain(p) {
      const along = Math.max(lower, Math.min(upper, across ? p.x : p.z))
      const middle = center(along)
      const at = Math.max(middle - width, Math.min(middle + width, across ? p.z : p.x))
      p.x = across ? along : at
      p.z = across ? at : along
    },
  }
}
const market = [
  marketStreet(caravan, false, 88, 249, 2.2),
  marketStreet((x) => 151 + 8 * Math.sin(x * 0.033), true, -77, 77, 1.8),
]

// Float32 transforms never need to hold continental coordinates. Each town
// gets its own origin. In the wild the origin tracks a regular 512 m grid.
export function buildPlace(parent, mat, site, solids) {
  if (site.kind === 'landmark') return landmark(parent, mat, site, solids)
  if (['kumo', 'iwa'].includes(site.id)) return stoneCapital(parent, mat, site, solids)
  if (['kiri', 'suna', 'ame'].includes(site.id)) return elementCapital(parent, mat, site, solids)
  return town(parent, mat, site, solids)
}
export function overworld({ scene, light, home, locals, ambience, world }) {
  const far = new T.Group(),
    npcs = new T.Group(),
    origin = V()
  light.staticWorld.add(far)
  light.actors.add(npcs)
  const extensions = boroughs(light.staticWorld, light.mat, light.mobile)
  let coreSolids = [],
    route = {}
  const land = terrain(light.staticWorld, light.mat, light.mobile, light.limited)
  const itinerants = wayfarers(light.actors, light.celMat, origin, land, populate)
  const climate = weather(scene, light)
  const fly = airlife(scene)
  const illuminate = lamplight(light)
  const herd = wildlife(light, land)
  const neighbours = couriers(npcs, light.celMat, populate)
  const ships = sailing(light, land)
  let refresh = false
  let active,
    region,
    arrival = {},
    expedition = false,
    updateIndex,
    biome
  // The weather overhead, what the story last asked for, and the change going on.
  let asked = null
  const air = { biome: null, now: [0, 0, 0, 0, 0, 0], change: null, clock: 0, landed: -9 }
  function show(values) {
    air.now = values
    light.u.climate.value.set(values[0], values[1], values[2])
    light.u.mist.value = values[3]
    light.u.storm.value.x = values[4]
    if (light.u.overcast) light.u.overcast.value = values[5]
  }
  function drift(t) {
    air.clock = t
    const c = air.change
    if (!c) return
    const k = Math.min(1, (t - (c.since ??= t)) / 7), e = k * k * (3 - 2 * k)
    show(c.from.map((v, i) => v + (c.to[i] - v) * e))
    // The old rain thins out before the new one starts.
    e < 0.4 ? climate(c.was, 1 - e / 0.4, c.from[4] > 0) : climate(air.biome, (e - 0.4) / 0.6, c.to[4] > 0)
    if (k === 1) air.change = null
  }
  // Lightning far away, twice in a row, every ten to twenty seconds while the
  // story thunders. `env.struck`: when, and how far, for whoever makes the noise.
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  function thunder(t) {
    const storm = light.u.storm.value
    if (!env.thunder || storm.x < 0.7) return void ((storm.y = 0), (air.next = 0))
    air.next ||= t + 3
    if (t >= air.next) {
      env.struck = { at: t, far: 0.6 + 2.4 * Math.random() }
      air.next = t + 10 + 11 * Math.random()
    }
    const age = env.struck ? t - env.struck.at : 9, pulse = (a) => (a < 0 ? 0 : Math.exp(-7.5 * a))
    storm.y = still || age > 1.2 ? 0 : (pulse(age) * 0.55 + pulse(age - 0.19) * 0.8) / (0.75 + 0.35 * env.struck.far)
  }
  let visitors = null,
    positionX,
    positionZ
  const here = { x: 0, z: 0 }
  const env = {
    // A name of `skies`: the weather the story asks for. null: that of the country.
    sky: null,
    // It thunders as well.
    thunder: false,
    struck: null,
    bounds,
    origin,
    doors: [],
    get plan() {
      return cityPlan(active)
    },
    get lots() {
      return extensions.lots
    },
    get place() {
      return active
    },
    get region() {
      return region
    },
    get leaf() {
      return active?.id === 'konoha'
    },
    get people() {
      const local = env.leaf
        ? ambience.people
        : npcs.visible && visitors
          ? visitors.people.concat(neighbours.people)
          : []
      return itinerants.people.length ? local.concat(itinerants.people) : local
    },
    get arrival() {
      return arrival
    },
    // Sample the continuous relief under removable props. A tree or a
    // cart must never become part of a crater's permanent height field.
    soil(x, z) {
      if (env.leaf && Math.abs(x) < 165 && z > -138 && z < 192)
        return Math.abs(x) < 148 && Math.abs(z - 24) < 6.71 ? -0.62 : 0
      if (active && x * x + z * z < 187 ** 2) {
        if ((!env.leaf && active.kind === 'landmark') || active.style === 'iwa')
          return Math.max(0, land.height(x + origin.x, z + origin.z) - origin.y)
        return 0
      }
      return land.height(x + origin.x, z + origin.z) - origin.y
    },
    roadside(x, z, radius) {
      return Array.from(land.structures(x + origin.x, z + origin.z, radius), (o) => ({
        x: o.x - origin.x,
        z: o.z - origin.z,
        h: o.top - origin.y,
        w: o.w,
        d: o.d,
        a: Math.atan2(o.s, o.c),
      }))
    },
    ground(x, z, margin = 0.437, removed, detailed) {
      if (env.leaf && Math.abs(x) < 165 && z > -138 && z < 192) return 0
      if (active && x * x + z * z < 187 ** 2) {
        if ((!env.leaf && active.kind === 'landmark') || active.style === 'iwa') {
          const t = land.floorAt(x + origin.x, z + origin.z, margin, removed, detailed) - origin.y
          return Math.abs(t) < 0.0001 ? 0 : Math.max(0, t)
        }
        return 0
      }
      return land.floorAt(x + origin.x, z + origin.z, margin, removed, detailed) - origin.y
    },
    connect(index) {
      updateIndex = index
    },
    set(x, z, force = false) {
      here.x = x
      here.z = z
      let site = nearest(x, z)
      if (abs(x) < 2260 && abs(z) < 1140 && edge(cityPlan(sites[0]), x, z) < 149) site = sites[0]
      const plan = cityPlan(site)
      const next = dist(site, here) < 486 || (plan && edge(plan, x - site.x, z - site.z) < 375) ? site : null
      const ox = next ? next.x : round(x / 512) * 512,
        oz = next ? next.z : round(z / 512) * 512
      const different = active !== next
      const shift = different || ox !== origin.x || oz !== origin.z
      if (shift || force) {
        origin.set(ox, next ? next.elevation : sample(ox, oz).height, oz)
        light.invalidate()
      }
      if (different) {
        active = next
        const leaf = env.leaf
        for (const group of home) group.visible = leaf
        locals.visible = leaf
        far.traverse((o) => {
          if (o.isInstancedMesh) o.dispose()
          if (o.geometry) o.geometry.dispose()
          if (o.material?.userData.disposable) o.material.dispose()
        })
        far.clear()
        far.userData.workshops = []
        delete far.userData.courts
        visitors?.dispose()
        visitors = null
        route = {
          seed: next ? hash(next.x, next.z) : 0,
          colors: province(next?.id),
          stalls: () =>
            next?.id === 'iwa'
              ? extensions.lots.filter((o) => o.kind === 'market')
              : far.userData.workshops.map((v) => ({ ...v, artisan: true })),
          market: next?.id === 'iwa' ? market : null,

          height: (x, z) => land.height(x + origin.x, z + origin.z) - origin.y,
        }
        const palette = route.colors
        streetPalette(palette, route.seed, light.u.paving.value)
        // Material families for the entrance roads, picked from local craft.
        light.u.avenue.value =
          !palette || leaf || next?.id === 'iwa'
            ? 0
            : ['port', 'dock', 'island', 'bath'].includes(palette.profile)
              ? 1
              : ['oasis', 'mesa', 'ruin', 'field'].includes(palette.profile)
                ? 2
                : ['metro', 'mill', 'peak'].includes(palette.profile)
                  ? 3
                  : 4
        if (palette) {
          const c = palette.tile
          light.u.provinceInk.value.set((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255)
        }
        const solids = leaf ? world.solids : []
        arrival = {}
        if (next && !leaf) {
          const seed = seedGeometry(Math.floor(hash(next.x, next.z) * 4294967295))
          try {
            arrival = buildPlace(far, light.mat, next, solids) || {}
            if (next.kind === 'town') {
              visitors = walkers(npcs, light.celMat, route)
              populate(visitors, next)
            }
          } finally {
            seedGeometry(seed)
          }
        }
        npcs.visible = next?.kind === 'town'
        light.u.courtyard.value?.dispose()
        light.u.courtyard.value = next?.kind === 'town' && !leaf ? townFloor(solids) : null
        light.u.mappedTown.value = Number(!!light.u.courtyard.value)
        const marketLane = solids.marketLane
        light.u.marketAxis.value.set(
          marketLane?.x || 0,
          marketLane?.z || 0,
          marketLane?.yaw || 0,
          marketLane?.half || 0,
        )
        for (const print of light.u.treads.value) print.w = -100
        neighbours.reset(next, solids)
        coreSolids = solids
      }
      if (extensions.update(env.plan, x - ox, z - oz, force) || different) {
        refresh = true
        light.invalidate()
        env.doors = loadedDoors(env.plan, coreSolids, extensions.solids)
        updateIndex?.(extensions.solids.length ? [...coreSolids, ...extensions.solids] : coreSolids)
      }
      const lx = x - ox,
        lz = z - oz
      if (far.userData.courts?.refresh(lx, lz)) refresh = true
      neighbours.chart(lx, lz)
      npcs.visible = !!(visitors && hypot(lx, lz) < (route.market ? 350 : 270))
      itinerants.chart(x, z, env.plan, shift || force)
      far.visible = !active || hypot(x - ox, z - oz) < 650
      if (env.leaf) {
        const central = hypot(x, z) < 633
        for (const group of home) group.visible = central
        // Ward residents share the same rig and root as the downtown cast.
        locals.visible = true
      }
      world.views?.update(x, z)
      if (shift || force) air.landed = air.clock
      const sky = skies[env.sky] ? env.sky : null
      if (shift || force || abs(x - positionX) + abs(z - positionZ) > 40 || !region || sky !== asked) {
        region = active ? lands.find((l) => l.id === active.country) : country(x, z)
        positionX = x
        positionZ = z
        // The story may bring its own weather. Rain and light follow it, the ground
        // and the sea stay those of the country.
        const turned = sky !== asked, was = air.biome, seen = !shift && !force && air.clock - air.landed > 1.5
        asked = sky
        air.biome = biome = sky ?? region.biome
        // Rain brought by the story covers the whole sky.
        const to = [...(skies[biome] ?? skies.clear), sky === 'rain' ? 1 : biome === 'rain' ? .64 : 0,
          biome === 'cloud' ? .71 : biome === 'mist' ? .46 : 0]
        // In front of the player it changes little by little, elsewhere at once.
        if (turned && was && seen) air.change = { from: air.now, to, was }
        else if (!air.change || !seen || was !== biome) {
          air.change = null
          show(to)
          climate(biome, 1, to[4] > 0)
        }
        light.u.polar.value = +(region.biome === 'snow')
      }
      const abroad = !env.leaf || abs(x) > 175 || z > 211 || z < -155
      if (expedition !== abroad) {
        light.invalidate()
        expedition = abroad
      }
      light.u.abroad.value = +abroad
      light.u.terrainOffset?.value.set(origin.x, origin.z)
      light.u.streetKind.value =
        {
          iwa: 5,
          desert: 1,
          suna: 1,
          ruins: 1,
          grass: 2,
          forest: 2,
          tea: 2,
          waterfall: 2,
          ame: 3,
          iron: 4,
          kiri: 4,
          stone: 4,
          sound: 4,
          modern: 4,
          port: 4,
        }[active?.style] ?? 0
      const waterSite =
        active &&
        [
          'bridge',
          'turtle',
          'serpent',
          'lair',
          'toad',
          'waterfall',
          'statue',
          'valley',
          'falls',
          'island',
          'port',
          'kiri',
          'ame',
          'spring',
          'garden',
        ].includes(active.style)
      light.u.waterY.value = abroad
        ? active
          ? active.style === 'valley'
            ? 0.204
            : ['ame', 'kiri'].includes(active.id)
              ? 0.028
              : 0.162
          : -origin.y
        : -0.63
      light.u.lakeView.value = +(waterSite || region.biome === 'ocean')
      if (land.update(x, z, origin, !env.leaf || z > 187 || abs(x) > 164 || z < -136)) {
        light.invalidate()
        refresh = true
      }
      if (shift || force) refresh = true
      return shift
    },
    life(t, p, speaker, voice) {
      drift(t)
      thunder(t)
      illuminate(p.x, p.y, p.z, refresh, far, land, extensions, extensions.lots, env.leaf)
      herd(t, p, origin)
      ships(t, p, origin)
      fly(t, p, active, biome, origin, light, far, extensions, refresh)
      refresh = false
      if (env.leaf) ambience(t, p, speaker, voice)
      if (npcs.visible) {
        visitors(t, p, speaker, voice)
        neighbours.life(t, p, speaker, voice)
      }
      itinerants.life(t, p, speaker, voice)
    },
    location(p) {
      if (env.leaf && !expedition) return null
      if (active?.id === 'iwa' && p.z > 90 && p.z < 257 && abs(p.x - caravan(p.z)) < 43)
        return [active.name, env.plan.districts.at(-1).name]
      if (env.plan && edge(env.plan, p.x, p.z) < 0 && hypot(p.x, p.z) > 198)
        return [active.name, ward(env.plan, p.x, p.z).name]
      if (active && hypot(p.x, p.z) < 231) return [active.name, region.name]
      return [region.name, region.biome === 'ocean' ? 'Traversée maritime' : 'En exploration']
    },
  }
  return env
}
