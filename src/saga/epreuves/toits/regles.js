// The rules of the rooftop race, without a mesh: numbers, clocks and medals.
// Everything here can be tested alone.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

export const twists = ['feuilles', 'sable', 'eboulement', 'vent', 'brume', 'pluie', 'crue', 'tour']

// What a variant changes, and what a second or a third try forgives.
export function tune(twist, tries = 0) {
  const ease = Math.min(2, Math.max(0, tries))
  const r = {
    twist: twists.includes(twist) ? twist : null, ease,
    lanterns: 14, pads: 13,
    // Seconds to stand still at a lantern in the street, or to pull the rope of a high one.
    ring: 0.9, rope: 1.5,
    // Speed at which running past is enough, 0 when it never is.
    rush: 0,
    // Every lantern on a roof. Lanterns on wheels, metres. Compass lost beyond, metres.
    high: false, slide: 0, blind: 0,
    // Seconds behind the rival that still count as first: in the fog, they lead.
    grace: 0,
    // Seconds a roof holds, and how long the street takes to eat the next one.
    crack: 2.2 + 0.35 * ease, crumble: 9.5 + 2.5 * ease,
    // Seconds between two rocks or two waves, and how many whirlwinds roam.
    rocks: 0, waves: 0, devils: 0,
    // Metres the rival likes to be ahead, seconds they accept to wait, seconds they count.
    edge: 12 - 5 * ease, waits: 24 + 14 * ease, count: 10 + 4 * ease,
    patience: 52 + 14 * ease, turns: 2 - (ease > 0),
    knot: 0.9, tower: 27 + 7 * ease,
  }
  const change = {
    // Leaves choke the wick: only the wind of a runner wakes it at once.
    feuilles() { Object.assign(r, { rush: 7.5, ring: 1.7, rope: 2, lanterns: 16 }) },
    sable() { r.devils = 4 },
    eboulement() { r.rocks = 4.4 },
    vent() { r.slide = 6 },
    brume() { Object.assign(r, { blind: 17, grace: 4, count: r.count + 6 }) },
    pluie() { Object.assign(r, { ring: 1.6, rope: 2.3, crack: r.crack * 0.64, knot: 1.5 }) },
    crue() { r.waves = 13 },
    tour() { Object.assign(r, { high: true, pads: 15 }) },
  }
  change[r.twist]?.()
  return r
}

// Metres per second of the rival. They want to be a little behind, then a little
// ahead, on a slow tide: the race stays close and nobody sees the string. The
// tide is low on average, because a player also has to stop at each lantern.
// A perfect sprint is 13.5, so somebody who never stops does get away.
export function pace(lead, rule, clock, { head = false, cross = false } = {}) {
  const wish = head ? 16 : rule.edge * (Math.sin(clock * 0.29 + 0.6) - 1)
  return clamp(10.6 + (wish - lead) * 0.24, cross ? 9 : 5.6, head ? 14.8 : 12.5)
}
// Too far ahead, the rival stops to show off. That patience runs out, and
// comes back a little with every lantern the player rings.
export function vanity(rule) {
  let left = rule.waits, posing = false
  return {
    get left() { return left },
    get posing() { return posing },
    reward: (seconds = 6) => (left = Math.min(rule.waits, left + seconds)),
    update(dt, lead) {
      posing = left > 0 && lead > (posing ? 9 : 25)
      if (posing) left -= dt
      return posing
    },
  }
}
// How long the player has been on the same roof. Moving on clears it slowly,
// so that turning on the spot saves nobody.
export function tiles(limit, reach = 5) {
  let anchor = null, load = 0
  return {
    get load() { return Math.min(1, load / limit) },
    get anchor() { return anchor },
    relief() { anchor = null; load = 0 },
    update(dt, p, standing, k = 1) {
      if (!standing) return false
      if (!anchor || Math.hypot(p.x - anchor.x, p.z - anchor.z) > reach || Math.abs(p.y - anchor.y) > 3) {
        anchor = { x: p.x, y: p.y, z: p.z }
        load = Math.max(0, load - limit * 0.6)
      }
      load += dt * k
      return load >= limit
    },
  }
}
// The street eats the roofs one after the other. It hurries when nobody is
// near and slows down to be scary rather than deadly.
export function collapse(rule, from) {
  let front = from
  return {
    get front() { return front },
    update(dt, next) {
      const gap = next - front
      front += (dt / rule.crumble) * (gap > 2.6 ? 1.7 : gap > 1.4 ? 1 : 0.72)
      return front >= next
    },
  }
}

// Out of eight: lanterns rung first, holes made, feints swallowed, and the end.
export function points(run) {
  const t = run?.toits ?? {}, share = (t.first ?? 0) / (t.lanterns || 15)
  const holes = t.holes ?? 9, fooled = t.fooled ?? 9
  return (share >= 0.55 ? 2 : share >= 0.3 ? 1 : 0)
    + (holes <= 1 ? 2 : holes <= 3 ? 1 : 0)
    + (fooled <= 1 ? 2 : fooled <= 3 ? 1 : 0)
    + (t.end === 'aide' ? 2 : t.end ? 1 : 0)
    - 2 * (run?.failures ?? 0)
}
export function medals(run) {
  const p = points(run)
  return p >= 7 ? 3 : p >= 4 ? 2 : 1
}
