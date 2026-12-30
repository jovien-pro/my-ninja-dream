// Lays the district out once: same streets, same posts for the three phases, so
// that what the player learnt while scouting stays true. Only plain numbers go
// into the run (the base point); the plan itself is dealt again from the dice.
import { along } from '../action/streets.js'
import { streetsFrom } from '../action/stage.js'
import { dice, hash } from '../action/dice.js'

const plans = new WeakMap()
const ecart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

export function quartier(ctx) {
  const known = plans.get(ctx.run)
  if (known) return known
  const plan = dessine(ctx)
  plans.set(ctx.run, plan)
  return plan
}

// The street under the hero, or the nearest one if the trial opens on a roof.
function terrain(ctx) {
  const floor = ctx.floor ?? (() => 0), h = ctx.hero?.() ?? { x: ctx.at.x, y: 0, z: ctx.at.z }
  const nuit = (ctx.run.nuit ??= {})
  const essais = nuit.base ? [nuit.base] : [h, { ...ctx.at, y: h.y }, ...[[4, 0], [-4, 0], [0, 4], [0, -4], [9, 9], [-9, -9], [9, -9], [-9, 9]].map(([a, b]) => ({ x: ctx.at.x + a, y: h.y, z: ctx.at.z + b }))]
  let best = null
  for (const p of essais) {
    const y = p === nuit.base ? p.y : floor(p.x, p.z, p === h ? h.y : h.y + 0.5), map = streetsFrom(ctx, { x: p.x, y, z: p.z }, 92)
    if (!best || map.size > best.size) best = map
    if (best.size > 1500) break
  }
  nuit.base = { ...best.start }
  return best
}

function dessine(ctx) {
  const map = terrain(ctx), base = map.start, luck = dice(hash('gardes|' + Math.round(base.x) + '|' + Math.round(base.z)))
  const cells = map.all().filter((c) => Number.isFinite(c.far)), fields = new Map()
  const de = (p) => {
    const k = p.x + '|' + p.z
    if (!fields.has(k)) fields.set(k, map.from(p))
    return fields.get(k)
  }
  // A street place between two walking distances from p. Every wish gives way
  // before the search fails: any town, however cramped, gets its posts.
  function lieu(p, lo, hi, { libre = 3, loin = [], gap = 12, vers = null, max = Infinity } = {}) {
    const d = p === base ? (x, z) => map.away(x, z) : de(p)
    for (let k = 0; k < 9; k++) {
      const least = lo * (1 - k * 0.1), most = hi * (1 + k * 0.16), free = Math.max(1, libre - k), space = gap * (1 - k * 0.11)
      const list = cells.filter((c) => {
        if (c.room < free || c.room > max + k * 2) return false
        const w = d(c.x, c.z)
        return w >= least && w <= most && loin.every((o) => ecart(o, c) >= space)
      })
      if (!list.length) continue
      if (!vers) return list[luck.int(0, list.length - 1)]
      let best = list[0], note = -Infinity
      for (let i = 0; i < Math.min(60, list.length); i++) {
        const c = list[luck.int(0, list.length - 1)], n = vers(c)
        if (n > note) [best, note] = [c, n]
      }
      return best
    }
    return cells.reduce((a, b) => (b.far > a.far ? b : a), cells[0])
  }
  const route = (a, b) => {
    const p = map.path(a, b)
    return p.length > 1 ? contourne(p) : [a, { ...a, x: a.x + 0.5 }]
  }
  // Nothing useful stands against the edge of the surveyed disc.
  const dedans = (c) => -Math.max(0, ecart(c, base) - 58)

  const depot = lieu(base, 34, 58, { libre: 5, vers: (c) => c.room * 2 + dedans(c) })
  const sol = (p) => ({ ...p, y: hauteur(p) }), porte = eventail(depot)
  // Where the guard stands, one step in front of the door.
  porte.garde = sol({ x: depot.x - Math.sin(porte.yaw) * 0.4, z: depot.z - Math.cos(porte.yaw) * 0.4 })
  // The store is ours, and the street map knows nothing of it: whoever would walk
  // through its walls goes round. av: metres in front of the door, lat: to the side.
  function contourne(points) {
    if (along(points).project(depot).gap > 8) return points
    const s = Math.sin(porte.yaw), c = Math.cos(porte.yaw), pas = []
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[i + 1], l = b ? ecart(a, b) : 0, k = Math.max(1, Math.ceil(l / 0.8))
      for (let j = 0; j < (b ? k : 1); j++) pas.push(j ? { x: a.x + ((b.x - a.x) * j) / k, z: a.z + ((b.z - a.z) * j) / k } : a)
    }
    const vus = pas.map((p, i) => {
      const x = p.x - depot.x, z = p.z - depot.z, av = -(x * s + z * c), lat = x * c - z * s
      const large = i && i < pas.length - 1 ? 3.5 * Math.max(0, Math.min(1, (4.6 - av) / 3, (av + 7.2) / 3)) : 0
      return { p, av, lat, large, gene: Math.abs(lat) < large }
    }), genes = vus.filter((v) => v.gene)
    if (!genes.length) return points
    const pousse = (v, cote) => ({ x: depot.x - s * v.av + c * cote * v.large, z: depot.z - c * v.av - s * cote * v.large })
    const note = (cote) => genes.reduce((t, v) => { const q = pousse(v, cote); return t + (map.open(q.x, q.z) ? 1 : -2) + 0.05 * cote * v.lat }, 0)
    const cote = note(1) >= note(-1) ? 1 : -1
    return vus.map((v) => (v.gene ? pousse(v, cote) : v.p))
  }
  const prises = [base, depot]
  const rondes = []
  for (let i = 0; i < 4; i++) {
    const a = lieu(base, 18, 64, { loin: [...prises, ...rondes.flatMap((r) => [r[0], r[r.length - 1]])], gap: 16, vers: dedans })
    const b = lieu(a, 22, 36, { loin: [base], gap: 13, vers: (c) => ecart(a, c) + dedans(c) })
    rondes.push(route(a, b))
  }
  // The fires and the clothes line stand away from the patrols: a listener needs
  // a minute of peace.
  const calme = (c) => 1.4 * Math.min(11, ...rondes.map((r) => along(r).project(c).gap)) + dedans(c)
  const feu = lieu(base, 18, 42, { loin: prises, gap: 14, vers: calme })
  const feu2 = lieu(feu, 18, 30, { loin: prises, gap: 12, vers: calme })
  const linge = lieu(feu2, 16, 40, { loin: [...prises, feu, feu2], gap: 13, libre: 3, vers: (c) => Math.min(c.room, 5) + calme(c) })
  const dormeur = lieu(depot, 22, 46, { loin: [depot, feu, linge], gap: 18, libre: 3, max: 5, vers: dedans })
  // The passage: a street of about 28 m, its lanterns along one side.
  const seuil = lieu(depot, 18, 44, { loin: [depot, dormeur], gap: 17, vers: dedans })
  const bout = lieu(seuil, 25, 34, { loin: [depot, dormeur], gap: 11, vers: (c) => ecart(seuil, c) + dedans(c) })
  const passage = route(seuil, bout), fil = along(passage)
  const lanternes = [0.06, 0.36, 0.66, 0.96].map((t) => {
    const p = fil.at(fil.length * t), side = [1, -1].map((s) => ({ x: p.x + s * 1.3 * Math.cos(p.yaw), z: p.z - s * 1.3 * Math.sin(p.yaw), s })).filter((q) => map.open(q.x, q.z)).sort((a, b) => map.room(a.x, a.z) - map.room(b.x, b.z))[0] ?? p
    return { x: side.x, z: side.z, y: hauteur(side), yaw: p.yaw }
  })
  function hauteur(p) {
    const y = map.height(p.x, p.z)
    return Number.isFinite(y) ? y : map.nearest(p.x, p.z)?.y ?? base.y
  }
  // Reply spots fan out in front of a guard, on the most open side.
  function eventail(c, r = 3.6, ouverture = 0.95) {
    let best = null
    for (let i = 0; i < 24; i++) {
      const yaw = (i * Math.PI) / 12, ronds = [-ouverture, 0, ouverture].map((a) => sol({ x: c.x - Math.sin(yaw + a) * r, z: c.z - Math.cos(yaw + a) * r }))
      const devant = { x: c.x - Math.sin(yaw) * 8, z: c.z - Math.cos(yaw) * 8 }
      const note = ronds.reduce((s, q) => s + Math.min(3, map.room(q.x, q.z)) - Math.abs(q.y - c.y), 0) + (map.open(devant.x, devant.z) ? 1.5 : 0) + (map.clear(c, ronds[1]) ? 2 : 0)
      if (!best || note > best.note) best = { yaw, ronds, note }
    }
    return best
  }
  const assise = eventail(dormeur, 2.3, 0.7)
  // The parade crosses the district and passes in front of the depot, not through it.
  const tete = lieu(depot, 58, 84, { gap: 40, loin: [depot], libre: 3, vers: (c) => ecart(c, depot) * 0.5 + dedans(c) })
  // It marches past the depot and on to the farthest known post, so that the
  // ranks leave the stage far from whoever walked with them.
  const apres = [linge, feu, base, dormeur].reduce((a, b) => (de(depot)(b.x, b.z) > de(depot)(a.x, a.z) ? b : a))
  const parvis = map.nearest(depot.x - Math.sin(porte.yaw) * 6, depot.z - Math.cos(porte.yaw) * 6) ?? depot
  const defile = [...route(tete, parvis), ...route(parvis, apres).slice(1)]
  // Phase 3
  const vacarme = lieu(depot, 42, 66, { loin: [depot], gap: 30, vers: (c) => ecart(c, depot) * 0.4 + dedans(c) })
  const impasse = lieu(vacarme, 36, 58, { loin: [depot, vacarme], gap: 24, libre: 3, max: 5, vers: (c) => -c.room * 3 + dedans(c) })
  const barriere = lieu(impasse, 38, 62, { loin: [impasse, vacarme], gap: 26, libre: 3, vers: (c) => Math.min(c.room, 5) + dedans(c) })
  const sortie = lieu(barriere, 62, 92, { loin: [barriere, vacarme], gap: 38, libre: 3, vers: (c) => ecart(c, barriere) * 0.4 + dedans(c) })
  const guichet = eventail(barriere)

  const roofs = map.roofs({ low: 3, high: 15 })
  return {
    map, base, depot, rondes, feu, feu2, linge, dormeur, assise, passage, lanternes, burette: sol(fil.at(Math.max(0, fil.length - 0.5))), porte, defile, vacarme, impasse, barriere, guichet, sortie, roofs,
    sol, hauteur, lieu, de, route, ecart, along,
    graine: (n) => dice(hash('gardes|' + n + '|' + Math.round(base.x) + '|' + Math.round(base.z))),
    // A walking gradient towards a place: one field serves a whole crowd.
    pente(p) {
      const d = map.from(p)
      return (q) => {
        let best = null, least = d(q.x, q.z)
        for (let a = 0; a < 8; a++) {
          const x = q.x + Math.cos((a * Math.PI) / 4) * 2.4, z = q.z + Math.sin((a * Math.PI) / 4) * 2.4, w = d(x, z)
          if (w < least - 0.2 && map.clear(q, { x, z })) {
            least = w
            best = { x, z }
          }
        }
        return best
      }
    },
  }
}
// The gardens of a seed are the same for a whole run: forget them when it ends.
export const oublie = (run) => plans.delete(run)
