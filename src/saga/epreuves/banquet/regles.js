// The rules of the service: reading an order, dealing the evening, the feel of
// each gesture, a soup that rocks, and the verdict. No three, no page: the same
// options always give the same evening.
import { dice, hash } from '../ruse/hasard.js'

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const bases = ['bouillon', 'vapeur', 'cru']
const touches = ['nature', 'piquant', 'miel', 'glace']
export const tricks = ['lui', 'deux', 'girouette', 'jumeaux']
export const same = (a, b) => a.base === b.base && a.touch === b.touch

// ------------------------------------------------------------ what a text says
const plain = (text) => String(text).toLowerCase().replaceAll('œ', 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'")
const first = (table, text) => Object.keys(table).find((k) => table[k].test(text)) ?? null

const wantsTrick = {
  lui: /meme chose|pareil que|\bidem\b|comme (lui|elle|eux|mon voisin|ma voisine|le voisin|la voisine|la table)/,
  girouette: /change\w* d'avis|finalement|hesit|sais (plus|pas)|\bou (plutot|alors|bien)\b|non,? plutot|enfin,? si/,
  jumeaux: /jumea|jumell|tous les deux|toutes les deux|en meme temps|pour deux|nous deux/,
}
const hot = /chaud|brulant|bouillant|fumant/, cold = /froid|glac|frais|fraich|givre|neige/
// Tried in this order: a soup without water is no longer a soup.
const wantsBase = {
  rien: /^rien\b(?! (de|d'))|rien du tout|assiette vide|pas faim/,
  vapeur: /sans eau|vapeur|nuage|leger|moelleux|\bmou\b|molle|tendre|\bdents?\b|fondant|gonfl/,
  cru: /croqu|croust|craqu|\bcrus?\b|\bcrue?s?\b|salade|radis|\bbruit/,
  bouillon: /soupe|bouillon|potage|boire|liquide|cuillere|louche|nouille|marmite/,
}
const wantsTouch = {
  glace: cold,
  piquant: /piqu|epice|piment|\bfeu\b|flamme|volcan|transpir|pleur|reveill|pas le gout/,
  miel: /sucre|miel|\bdoux\b|douce|enfan|\bans\b|\bpetite?s?\b|maman|grand-mere|bebe|dessert|consol/,
  nature: /nature|simple|fade|sans gout|sans rien/,
}
const wantsShape = {
  sourire: /enfan|\bans\b|maman|bebe|sourir|triste|pleur|rire/,
  couronne: /\bbeau|\bbelle|joli|present|mieux|\broi|reine|chic/,
  montagne: /gros|grand|enorme|beaucoup|\bfaim\b|double/,
}
const holds = {
  poisson: /poisson|\bmer\b|riviere|arete|truite|crevette/, oeuf: /oeuf|poule/, champignon: /champignon|foret/,
  nouilles: /nouille/, legumes: /legume|jardin|carotte|navet|chou|radis/,
}
export function read(text) {
  const t = plain(text), base = first(wantsBase, t), both = hot.test(t) && cold.test(t)
  return {
    text: String(text), base, touch: base === 'rien' ? 'nature' : first(wantsTouch, t), shape: base === 'rien' ? 'vide' : first(wantsShape, t),
    food: first(holds, t), trick: both ? 'deux' : first(wantsTrick, t),
  }
}

// ------------------------------------------------------------- the whole evening
// One dish is never ordered by anybody: the last guest will ask for that one.
// alone: places of those who cannot come back as two.
export function deal(guests, alone = []) {
  const list = guests.map((text, i) => ({ i, ...read(text) })), night = dice(hash(JSON.stringify(guests)))
  const all = night.shuffle(bases.flatMap((base) => touches.slice(0, 3).map((touch) => ({ base, touch }))))
  const forced = (d) => list.some((o) => o.base === d.base && o.touch === d.touch)
  const secret = all.find((d) => !forced(d)) ?? all[0]
  // Impossible guests keep their own text, as long as three ordinary ones remain.
  const own = {}
  for (const kind of tricks) {
    const o = list.find((g) => g.trick === kind && !g.taken)
    if (!o || list.length - Object.keys(own).length <= 3) continue
    o.taken = true
    own[kind] = o
  }
  const count = {}
  const least = (values, o) => [...values].sort((a, b) => (count[a] ?? 0) - (count[b] ?? 0) || hash(o.text + a) - hash(o.text + b))
  function settle(o) {
    const seen = { base: !!o.base, touch: !!o.touch }
    const pairs = (o.base ? [o.base] : least(bases, o)).flatMap((base) => (o.touch ? [o.touch] : least(touches, o)).map((touch) => ({ base, touch })))
    const dish = pairs.find((d) => !same(d, secret)) ?? pairs[0]
    count[dish.base] = (count[dish.base] ?? 0) + 1
    count[dish.touch] = (count[dish.touch] ?? 0) + 1
    const seed = hash(o.text + o.i)
    return {
      ...o, ...dish, seen, seed, shape: o.shape ?? ['couronne', 'vague', 'montagne', 'sourire'][seed % 4],
      food: o.food ?? ['nouilles', 'legumes', 'champignon', 'oeuf', 'poisson'][seed % 5],
    }
  }
  const rush = list.filter((o) => !o.taken).map(settle)
  // Those who did not write an impossible order come back for one.
  const back = night.shuffle(rush.map((o) => o.i)), hard = {}
  const eaten = rush.filter((o) => o.base !== 'rien')
  const model = own.lui ? night.pick(eaten.length ? eaten : rush) : null
  for (const kind of tricks) {
    const from = own[kind] ?? null, free = (x) => (kind !== 'jumeaux' || !alone.includes(x)) && !Object.values(hard).some((h) => h.i === x), i = from ? from.i : back.find((x) => x !== model?.i && free(x)) ?? back.find(free) ?? back[0]
    hard[kind] = { kind, i, text: from?.text ?? null, seed: hash(kind + (from?.text ?? i)) }
  }
  const pointed = model ?? night.pick(rush.filter((o) => o.i !== hard.lui.i && o.base !== 'rien').concat(rush.filter((o) => o.i !== hard.lui.i)).slice(0, 2))
  Object.assign(hard.lui, { base: pointed.base, touch: pointed.touch, food: pointed.food, shape: 'double', like: pointed.i })
  Object.assign(hard.deux, { base: 'bouillon', touch: 'glace', food: 'nouilles', shape: 'vague' })
  const free = settle({ i: hard.jumeaux.i, text: 'jumeaux' + (hard.jumeaux.text ?? ''), base: own.jumeaux?.base === 'rien' ? null : own.jumeaux?.base ?? null, touch: own.jumeaux?.touch ?? null })
  Object.assign(hard.jumeaux, { base: free.base, touch: free.touch, food: free.food, shape: 'miroir' })
  Object.assign(hard.girouette, { base: least(bases, { text: 'girouette' })[0], touch: 'nature', food: 'champignon', shape: 'couronne' })
  return { rush, hard, secret, seats: guests.length }
}
// The right dish among two near misses: a wrong cooking, a wrong seasoning.
// The first near miss is the literal reading of the text, when there is one.
export function choices(order, seed = order.seed) {
  const deck = dice(seed), t = plain(order.text ?? '')
  if (order.base === 'rien') return deck.shuffle([{ base: 'rien', touch: 'nature', right: true }, { base: 'bouillon', touch: 'nature' }, { base: 'cru', touch: 'miel' }])
  const trap = bases.filter((k) => k !== order.base), base = trap.find((k) => wantsBase[k].test(t)) ?? deck.pick(trap)
  const touch = deck.pick(touches.filter((k) => k !== order.touch))
  return deck.shuffle([{ base: order.base, touch: order.touch, right: true }, { base, touch: order.touch }, { base: order.base, touch }])
}
export function lastChoices({ secret, rush, hard }) {
  const deck = dice(hash('derniere' + rush.length)), out = []
  for (const o of deck.shuffle([...rush, hard.jumeaux, hard.lui]))
    if (o.base !== 'rien' && !same(o, secret) && !out.some((d) => same(d, o)) && out.length < 3) out.push({ base: o.base, touch: o.touch })
  return deck.shuffle([{ ...secret, right: true }, ...out])
}

// ------------------------------------------------------------------- variations
export const law = (twist) => ({
  cuts: twist === 'sable' ? 7 : 5, sand: twist === 'sable' ? 3 : 0, leaf: twist === 'feuilles', gust: twist === 'vent', fog: twist === 'brume',
  rain: twist === 'pluie', swap: twist === 'eboulement', drift: twist === 'crue', slope: twist === 'tour' ? 0.36 : 0, fires: twist === 'vent' ? 2 : 1,
})
// Gusts and tremors come at fixed times: a warning, then the thing itself.
export function weather(time, { every, warn, last }, from = 6) {
  const t = time - from
  if (t < 0) return { warn: 0, on: false, turn: -1 }
  const k = t % every
  return { warn: k < warn ? k / warn : 0, on: k >= warn && k < warn + last, turn: Math.floor(t / every) }
}
export const gusts = { every: 12, warn: 1.8, last: 1.9 }
export const tremor = { every: 24, warn: 1.6, last: 1.2 }

// --------------------------------------------------------------------- gestures
// Each one is stepped with the commands and says what just happened in `event`.
// quality: 0 to 1. bar: what the gauge shows, { value, from, to }.
const score = (faults, each) => clamp(1 - faults * each)

export function bellows(puffs = 3) {
  let armed = false, locked = false
  const g = {
    air: 0, done: 0, faults: 0, event: null, puffs,
    get bar() { return { value: g.air / 1.15, from: 0.54, to: 0.83 } },
    get quality() { return score(g.faults, 0.24) },
    get over() { return g.done >= puffs },
    step(dt, c) {
      g.event = null
      if (c.held && !locked) {
        armed = true
        if ((g.air += dt / 1.05) > 1.15) {
          g.event = 'crève'
          g.faults++
          locked = true
          armed = false
        }
      } else {
        if (armed && !c.held) {
          armed = false
          if (g.air >= 0.62 && g.air <= 0.955) {
            g.done++
            g.event = 'souffle'
          } else if (g.air > 0.12) {
            g.faults++
            g.event = g.air < 0.62 ? 'court' : 'fort'
          }
        }
        g.air = Math.max(0, g.air - dt * 3.4)
        if (!c.held && g.air < 0.02) locked = false
      }
    },
    hint: () => ({ hold: !locked && (armed ? g.air < 0.76 : g.air < 0.02) }),
  }
  return g
}

const turn = Math.PI * 2
export function ladle(bubbles = 4, luck = dice(1)) {
  const speed = turn / 2.3, open = 0.52
  const g = {
    angle: 0, way: 1, bubble: 2.6, swell: 0, done: 0, faults: 0, event: null, bubbles, missed: false, late: 9,
    // Angle still to travel. Negative just after passing over the bubble.
    get gap() {
      const d = ((((g.bubble - g.angle) * g.way) % turn) + turn) % turn
      return d > turn - open ? d - turn : d
    },
    get bar() { return { value: clamp(1 - Math.abs(g.gap) / Math.PI), from: 1 - open / Math.PI, to: 1 } },
    get quality() { return score(g.faults, 0.17) },
    get over() { return g.done >= bubbles },
    step(dt, c) {
      g.event = null
      g.angle += g.way * speed * dt
      g.swell = Math.min(1, g.swell + dt * 1.6)
      g.late += dt
      if (g.gap < 0) g.missed = true
      else if (g.missed && g.gap > open) {
        g.missed = false
        g.faults++
        g.late = 0
        g.event = 'éclate'
        next(false)
      }
      if (!c.pressed) return
      if (Math.abs(g.gap) <= open) {
        g.done++
        g.event = 'crevée'
        g.missed = false
        next(g.done % 2 === 0)
      } else {
        g.faults++
        g.event = 'à côté'
      }
    },
    // Just after a bubble has burst, a slow hand is still about to press.
    hint: () => ({ due: g.late < 0.4 ? -open / speed - g.late : g.gap / speed }),
  }
  function next(flip) {
    if (flip) g.way = -g.way
    g.bubble = g.angle + g.way * luck.range(1.7, 4.2)
    g.swell = 0
  }
  return g
}

// The hand pushes the vegetable under the blade, then steps back. Cut then.
export function knife(cuts = 5, luck = dice(2)) {
  const g = {
    hand: 1, done: 0, faults: 0, event: null, cuts, open: false, left: 0.9, since: 0, cut: false, fall: 0,
    get bar() { return { value: 1 - g.hand, from: 0.62, to: 1 } },
    get quality() { return score(g.faults, 0.2) },
    get over() { return g.done >= cuts },
    step(dt, c) {
      g.event = null
      g.fall = Math.max(0, g.fall - dt * 5)
      g.since += dt
      if ((g.left -= dt) <= 0) {
        g.since = 0
        g.open = !g.open
        g.cut = false
        // Now and then the hand only pretends to leave.
        g.left = g.open ? luck.range(0.72, 1) : luck.next() < 0.3 ? luck.range(0.9, 1.2) : luck.range(0.42, 0.7)
      }
      g.hand += ((g.open ? 0 : 1) - g.hand) * (1 - Math.exp(-dt * 16))
      if (!c.pressed) return
      g.fall = 1
      if (g.hand > 0.38) {
        g.faults++
        g.event = 'doigts'
      } else if (g.cut) g.event = 'vide'
      else {
        g.cut = true
        g.done++
        g.event = 'coupe'
      }
    },
    // A person sees the hand leave, then cuts.
    hint: () => ({ due: g.cut ? 9 : g.open ? 0.2 - g.since : g.left + 0.2 }),
  }
  return g
}

export function valve(seconds = 3.4) {
  const g = {
    steam: 0.3, cooked: 0, cold: 0, faults: 0, event: null, time: 0, seconds,
    get bar() { return { value: g.steam, from: 0.45, to: 0.82 } },
    get quality() { return clamp(1 - g.faults * 0.3 - Math.max(0, g.time - seconds * 2.2) * 0.05) },
    get over() { return g.cooked >= seconds },
    get progress() { return clamp(g.cooked / seconds) },
    step(dt, c) {
      g.event = null
      g.time += dt
      g.steam += dt * (c.held ? -0.62 : 0.4 + 0.2 * Math.sin(g.time * 2.3))
      if (g.steam >= 1) {
        g.steam = 0.5
        g.faults++
        g.event = 'siffle'
      }
      g.steam = Math.max(0.05, g.steam)
      if (g.steam >= 0.45 && g.steam <= 0.82) g.cooked += dt
      // Let out for too long, it cooks nothing: the steamer says so.
      g.cold = g.steam < 0.45 ? g.cold + dt : 0
      if (g.cold > 2.6) {
        g.cold = 0
        g.faults++
        g.event = 'froid'
      }
    },
    hint: () => ({ hold: g.steam > 0.72 || (g.venting && g.steam > 0.56) ? (g.venting = true) : (g.venting = false) }),
  }
  return g
}

// Chilli falls at once. Honey takes its time, then keeps coming.
export function shaker(kind) {
  const slow = kind === 'miel', lag = slow ? 3.2 : 11, rate = slow ? 0.5 : 0.62
  const g = {
    level: 0, flow: 0, faults: 0, event: null, started: false, over: false, quality: 0,
    get bar() { return { value: g.level, from: 0.56, to: 0.8 } },
    step(dt, c) {
      g.event = null
      if (g.over) return
      if (c.held) g.started = true
      g.flow += ((c.held ? rate : 0) - g.flow) * (1 - Math.exp(-dt * lag))
      g.level += g.flow * dt
      if (g.level >= 1.02) return finish('trop')
      if (g.started && !c.held && g.flow < 0.012) {
        if (g.level < 0.06) g.started = false
        else finish(g.level < 0.56 ? 'peu' : g.level > 0.8 ? 'fort' : 'juste')
      }
    },
    hint: () => ({ hold: g.level + g.flow / lag < 0.67 }),
  }
  function finish(event) {
    const off = Math.max(0, 0.56 - g.level, g.level - 0.8)
    g.quality = clamp(1 - off * 2.8, 0.1)
    g.over = true
    g.event = event
  }
  return g
}

export function mallet(blows = 3) {
  let rest = 0
  const g = {
    done: 0, event: null, quality: 1, blows, swing: 0,
    get bar() { return { value: g.done / blows } },
    get over() { return g.done >= blows && rest <= 0 },
    step(dt, c) {
      g.event = null
      rest -= dt
      g.swing = Math.max(0, g.swing - dt * 4.5)
      if (!c.pressed || rest > 0 || g.done >= blows) return
      rest = 0.2
      g.swing = 1
      g.done++
      g.event = 'craque'
    },
    hint: () => ({ press: true }),
  }
  return g
}

// Where the garnish goes, on a plate of radius 1. y points away from the cook.
const shapes = {
  sourire: [[-0.36, 0.32], [0.36, 0.32], [0, -0.4]],
  couronne: [[0, 0.5], [0.47, -0.28], [-0.47, -0.28]],
  montagne: [[-0.32, -0.3], [0.32, -0.3], [0, 0.22]],
  vague: [[-0.5, -0.12], [0, 0.2], [0.5, -0.12]],
  double: [[0.44, 0.44], [0.44, -0.44], [-0.44, -0.44], [-0.44, 0.44]],
  miroir: [[-0.5, 0.26], [0.5, 0.26], [0.5, -0.26], [-0.5, -0.26]],
  vide: [[0.4, -0.36]],
}
export function plating(shape, { leaf = false, sand = 0, slope = 0 } = {}) {
  const spots = shapes[shape].map(([x, y]) => ({ x, y, at: null }))
  // Long chopsticks: the garnish keeps going a little after the hand stops.
  let vx = 0, vy = 0
  const g = {
    x: 0, y: 0, spots, faults: 0, event: null, sand, slope, marks: [], time: 0, last: null,
    leaf: leaf ? { x: -2, y: 0 } : null,
    get next() { return spots.find((q) => !q.at) ?? null },
    get bar() { return { value: 1 - spots.filter((q) => !q.at).length / spots.length } },
    get quality() { return g.marks.length ? clamp(g.marks.reduce((a, b) => a + b, 0) / g.marks.length - g.faults * 0.12) : 0 },
    get over() { return !g.next },
    get covered() { return !!g.leaf && Math.hypot(g.leaf.x - g.x, g.leaf.y - g.y) < 0.42 },
    step(dt, c) {
      g.event = null
      g.time += dt
      if (g.leaf) Object.assign(g.leaf, { x: ((g.time * 0.85) % 3.6) - 1.8, y: 0.34 * Math.sin(g.time * 1.9) })
      if (g.sand > 0) {
        if (c.pressed) {
          g.sand--
          g.event = 'sable'
        }
        return
      }
      const l = Math.max(1, Math.hypot(c.x, c.y))
      const k = 1 - Math.exp(-dt * 8)
      vx += ((c.x / l) * 1.9 - vx) * k
      vy += ((c.y / l) * 1.9 - vy) * k
      g.x += vx * dt
      g.y += vy * dt
      const r = Math.hypot(g.x, g.y)
      if (r > 1) {
        g.x /= r
        g.y /= r
        vx = vy = 0
      }
      if (!c.pressed) return
      if (g.covered) {
        g.faults++
        g.event = 'feuille'
        return
      }
      // On a slope the garnish slides a hand further than it was dropped.
      const x = g.x + slope, y = g.y - slope * 0.3
      const spot = spots.filter((q) => !q.at).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]
      const off = Math.hypot(spot.x - x, spot.y - y), strict = shape === 'vide' ? 0.55 : 0.8
      spot.at = { x, y }
      g.last = spot
      g.marks.push(clamp(1 - Math.max(0, off - 0.1) / strict))
      g.event = off < 0.16 ? 'pile' : off < 0.4 ? 'posé' : 'raté'
    },
    hint() {
      if (g.sand > 0) return { press: true }
      const q = g.next
      if (!q) return {}
      const dx = q.x - slope - g.x, dy = q.y + slope * 0.3 - g.y, gap = Math.hypot(dx, dy)
      if (gap > 0.09 || Math.hypot(vx, vy) > 0.3) return { stick: { x: clamp(dx * 2.6 - vx * 0.3, -1, 1), y: clamp(dy * 2.6 - vy * 0.3, -1, 1) } }
      return g.covered ? {} : { press: true }
    },
  }
  return g
}

// ------------------------------------------------------------ carried on the head
// A soup is a spring: every change of speed rocks it. Above 1 it goes over.
export function rocking() {
  let vx = 0, vz = 0, sx = 0, sz = 0, rest = 0
  const g = {
    x: 0, z: 0, level: 3, event: null,
    get tilt() { return Math.hypot(g.x, g.z) },
    push(x, z) {
      sx += x
      sz += z
    },
    // speed of the bearer on the ground, in metres a second
    step(dt, ux, uz) {
      g.event = null
      const k = 1 - Math.exp(-dt / 0.09), ax = (ux - vx) * k, az = (uz - vz) * k
      vx += ax
      vz += az
      sx += -0.62 * ax - (36 * g.x + 3.6 * sx) * dt
      sz += -0.62 * az - (36 * g.z + 3.6 * sz) * dt
      g.x += sx * dt
      g.z += sz * dt
      rest -= dt
      if (g.tilt > 1 && rest <= 0) {
        rest = 1.1
        g.level = Math.max(0, g.level - 1)
        g.event = g.level ? 'déborde' : 'perdu'
        sx *= 0.3
        sz *= 0.3
      }
    },
  }
  return g
}

// Over the heads: an upside-down pendulum handed from one guest to the next.
// Whoever was well served holds it still; the others shake.
export const hold = 2.5
export function relay(bearers, luck = dice(3), wind = 0) {
  const g = {
    lean: 0, spin: 0, at: 0, k: 0, event: null, worst: 0, over: false, failed: false, time: 0,
    get bearer() { return bearers[Math.min(g.at, bearers.length - 1)] },
    get bar() { return { value: 0.5 + 0.5 * g.lean, from: 0.28, to: 0.72 } },
    get quality() { return clamp(1.25 - g.worst) },
    step(dt, c) {
      g.event = null
      if (g.over || g.failed) return
      g.time += dt
      const { stars = 2, phase = 0 } = g.bearer, shake = [1.5, 1.25, 0.85, 0.45][stars]
      const push = shake * (Math.sin(g.time * 2.1 + phase) + 0.6 * Math.sin(g.time * 3.7 + 2 * phase)) + wind * Math.sin(g.time * 0.9)
      g.spin += (1.5 * g.lean + push + 4.6 * c.x) * dt
      g.spin *= Math.exp(-dt * 1.5)
      g.lean += g.spin * dt
      g.worst = Math.max(g.worst, Math.abs(g.lean))
      if (Math.abs(g.lean) >= 1) {
        g.failed = true
        g.event = 'tombe'
        return
      }
      if ((g.k += dt / hold) >= 1) {
        g.k = 0
        g.at++
        g.event = 'passe'
        g.spin += luck.range(-0.5, 0.5)
        if (g.at >= bearers.length) g.over = true
      }
    },
    hint: () => ({ stick: { x: clamp(-(g.lean * 2.2 + g.spin * 1.1), -1, 1), y: 0 } }),
  }
  return g
}

// A dance goes up and down between the kitchen and the tables.
export function dancer(time, i, count, half) {
  const lap = 4 * half, s = (((time * 1.35 + (i * lap) / count) % lap) + lap) % lap
  return s < 2 * half ? { side: s - half, way: 1 } : { side: 3 * half - s, way: -1 }
}

// --------------------------------------------------------------------- verdicts
// Three ladles at best. A plate that comes late, half empty or clumsy loses one.
export function ladles({ wrong = 0, quality = 1, patience = 1, level = 3, late = false }) {
  const lost = wrong + (quality < 0.55 ? 1 : 0) + (patience < 0.25 ? 1 : 0) + (level < 2 ? 1 : 0) + (late ? 1 : 0)
  return clamp(3 - lost, 1, 3)
}
export function medal(run) {
  const { prep, rush = [], hard = [], last = 0 } = run.banquet ?? {}, all = [...(prep ? [prep] : []), ...rush, ...hard]
  if (!all.length) return 1
  const share = (all.reduce((a, g) => a + g.stars, 0) + 3 * last) / (3 * all.length + 3) - 0.1 * (run.failures ?? 0)
  return share >= 0.92 ? 3 : share >= 0.7 ? 2 : 1
}
