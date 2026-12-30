import { bells, levelOf, ranks } from './rules.js'

export const saveKey = 'my-ninja-dream.saga.v1'
export const slots = 3

export function fresh(name = 'Aki', affinity = 'wind') {
  return {
    version: 1,
    name: String(name).trim().slice(0, 18) || 'Aki',
    affinity: ['wind', 'water', 'fire'].includes(affinity) ? affinity : 'wind',
    rank: 0, // 0 Aspirant … 4 Hokage
    xp: 0,
    money: 30,
    flags: {}, // facts of the story, set by dialogues
    quests: {}, // id → { step, found: [], won, done, closed, at, v }, v: see reprises.js
    tracked: null,
    items: {}, // id → count
    worn: {}, // slot → item id
    arts: [],
    bonds: {}, // person → points
    seen: {}, // dialogue node already read, for the "déjà dit" style
    secrets: [],
    met: {}, // characters already in the world → { site, won, lost }
    squad: [], // two character ids, independent of plot companions
    told: [], // road talks already played
    visited: ['konoha'],
    trial: null, // { key, phase, stage, run }: a war or an exam in progress, `stage` is the id of its phase
    bout: null, // the same for any other great trial: a short one never wipes out a war left halfway
    where: null, // { x, z, yaw } in world metres
    hour: 0,
    seconds: 0,
  }
}

const plain = (v) => v && typeof v === 'object' && !Array.isArray(v)
// An unknown quest or item is kept: a pack may simply not be loaded yet.
export function restore(raw) {
  try {
    const s = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (s?.version !== 1) return null
    const base = fresh(s.name, s.affinity)
    for (const [key, value] of Object.entries(base)) {
      const v = s[key]
      if (typeof value === 'number' ? Number.isFinite(v) && v >= 0 : Array.isArray(value) ? Array.isArray(v) : plain(value) && plain(v))
        base[key] = v
    }
    if (![0, 1, 2].includes(base.hour)) base.hour = 0
    if (typeof s.tracked === 'string') base.tracked = s.tracked
    for (const slot of ['trial', 'bout']) {
      const v = s[slot]
      if (plain(v) && typeof v.key === 'string' && Number.isInteger(v.phase) && v.phase >= 0 && plain(v.run)) base[slot] = v
    }
    if (plain(s.where) && ['x', 'z', 'yaw'].every((k) => Number.isFinite(s.where[k]))) base.where = s.where
    return base
  } catch {
    return null
  }
}

// Begun, and neither finished nor closed by the story on the way.
export const underway = (quest) => !!quest && !quest.done && !quest.closed
export const bellCount = (s) => bells.filter((id) => s.flags['cloche.' + id]).length

const tests = {
  rank: (s, n) => s.rank >= n,
  flag: (s, v) => !!s.flags[v],
  is: (s, [key, value]) => s.flags[key] === value,
  not: (s, v) => !check(s, typeof v === 'string' ? { flag: v } : v),
  all: (s, list) => list.every((c) => check(s, c)),
  any: (s, list) => list.some((c) => check(s, c)),
  done: (s, id) => !!s.quests[id]?.done,
  active: (s, id) => underway(s.quests[id]),
  step: (s, [id, step]) => s.quests[id]?.step === step && underway(s.quests[id]),
  item: (s, v) => (Array.isArray(v) ? (s.items[v[0]] || 0) >= v[1] : !!s.items[v]),
  bond: (s, [who, n]) => (s.bonds[who] || 0) >= n,
  level: (s, n) => levelOf(s.xp).level >= n,
  bells: (s, n) => bellCount(s) >= n,
  money: (s, n) => s.money >= n,
  hour: (s, h) => (Array.isArray(h) ? h.includes(s.hour) : s.hour === h),
  affinity: (s, a) => s.affinity === a,
}
export const testNames = Object.keys(tests)
// Report each story error once and let the player continue.
const told = new Set()
function slip(text) {
  if (!told.has(text)) console.warn('[saga] ' + text)
  told.add(text)
}
export function check(s, condition) {
  if (!condition) return true
  return Object.entries(condition).every(([key, value]) => {
    if (!tests[key]) return slip('condition inconnue : ' + key)
    return tests[key](s, value)
  })
}

const effects = {
  rank: (s, n) => (s.rank = Math.min(ranks.length - 1, Math.max(s.rank, n))),
  set: (s, v) => (Array.isArray(v) ? (s.flags[v[0]] = v[1]) : (s.flags[v] = true)),
  xp: (s, n) => (s.xp += n),
  money: (s, n) => (s.money = Math.max(0, s.money + n)),
  give(s, v) {
    const [id, n] = Array.isArray(v) ? v : [v, 1]
    s.items[id] = (s.items[id] || 0) + n
  },
  take(s, v) {
    const [id, n] = Array.isArray(v) ? v : [v, 1]
    s.items[id] = Math.max(0, (s.items[id] || 0) - n)
    if (!s.items[id]) delete s.items[id]
  },
  bond: (s, [who, n]) => (s.bonds[who] = Math.max(0, (s.bonds[who] || 0) + n)),
  learn: (s, id) => s.arts.includes(id) || s.arts.push(id),
  bell: (s, id) => (s.flags['cloche.' + id] = true),
  // Handled by the quest engine, which calls apply() first.
  start: () => {},
  advance: () => {},
  close: () => {},
}
export const effectNames = Object.keys(effects)
export function apply(s, list = []) {
  for (const effect of [].concat(list))
    for (const [key, value] of Object.entries(effect)) {
      if (!effects[key]) {
        slip('effet inconnu : ' + key)
        continue
      }
      effects[key](s, value)
    }
  return s
}
