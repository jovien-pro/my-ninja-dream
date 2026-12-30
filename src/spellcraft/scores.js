import { reading, cloth } from './palettes.js'
import { EMBER, SPARK, SMOKE, CHUNK, LEAF, DROP, SHARD, GLINT, GATHER, STREAK } from './motes.js'
import { CRACKS, SCORCH, SEAL, FROST, WET, RING, SHADE, WEB, GALE, BLOOM } from './ground.js'
import { GATHERING, CYCLONE, WAKE, FLUNG, SLASH, SPOKES, RISING, COIL, BLADES } from './strands.js'

const scale = (c, k) => [c[0] * k, c[1] * k, c[2] * k]
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const { sin, cos, PI, sqrt, min, max } = Math
const TAU = PI * 2

// One score per element: what gathers in the hands, what flies, what lands.
// Everything here is measured in the radius of the move, so a small orb stays
// a crisp little pop and a tailed-beast bomb takes over the whole street.
export function scores(kit) {
  const { V, clamp, rnd, play, after, volume, decal, brush, arcs, lamp, wave, dim, jolt, panel, spray, dir, u } = kit
  const up = V(0, 1, 0)
  const local = (q, k = 1) => V(q.x + rnd(-k, k), q.y + rnd(-k, k), q.z + rnd(-k, k))

  // How much of the stage a blow deserves, from 0 (a jab) to 3 (a disaster).
  function rank(r, power, heavy) {
    const base = r < 1.75 ? 0 : r < 3.5 ? 1 : r < 6.2 ? 2 : 3
    return min(3, base + (heavy && base ? 1 : 0))
  }

  // ---- Shared ingredients ------------------------------------------------
  const embers = (c, n, o = {}) => {
    const { q, R, pal } = c
    spray(EMBER, n, () => {
      const d = dir(o.lift ?? 0.5)
      return [
        local(q, R * 0.35),
        d.multiplyScalar(R * rnd(0.6, o.speed ?? 2.6)),
        rnd(0.8, o.life ?? 2.8),
        rnd(0.028, 0.085) * (1 + R * 0.09),
        mix(pal.mid, pal.hot, rnd(0.35)),
        { drag: 1.6, fall: o.fall ?? -0.7, floor: c.floor },
      ]
    })
  }
  const sparks = (c, n, o = {}) => {
    const { q, R, pal } = c
    spray(SPARK, n, () => {
      const d = dir(o.lift ?? 0.35)
      if (c.normal) d.addScaledVector(c.normal, 0.7).normalize()
      return [
        q,
        d.multiplyScalar(R * rnd(3, o.speed ?? 10) + 3),
        rnd(0.25, o.life ?? 0.95),
        rnd(0.014, 0.034) * (1 + R * 0.12),
        mix(pal.mid, pal.hot, rnd(0.2, 0.9)),
        { drag: 2.6, fall: o.fall ?? 9, floor: c.floor },
      ]
    })
  }
  const smoke = (c, n, color, o = {}) => {
    const { q, R } = c
    spray(SMOKE, n, (f) => {
      const a = f * TAU + rnd(0.5),
        out = rnd(0.8, 2.6) * R * (o.speed ?? 1)
      return [
        V(q.x + cos(a) * R * 0.25, o.low ? c.floor + rnd(0.1, 0.4) : q.y + rnd(-0.3, 0.5) * R, q.z + sin(a) * R * 0.25),
        V(cos(a) * out, rnd(0.1, o.lift ?? 1.1) * R * 0.5, sin(a) * out),
        rnd(1.1, o.life ?? 2.9) * (c.brief ?? 1),
        rnd(0.32, 0.72) * R * (o.size ?? 1),
        color,
        { drag: 2.1, fall: -0.18, floor: c.floor, wait: (o.late ?? 0) + rnd(o.wait ?? 0.05) },
      ]
    })
  }
  const rocks = (c, n, color = [0.32, 0.27, 0.23], o = {}) => {
    const { q, R } = c
    if (!c.low) return
    spray(CHUNK, n, () => {
      const d = dir(0.9)
      return [
        V(q.x + rnd(-0.4, 0.4) * R, c.floor + 0.1, q.z + rnd(-0.4, 0.4) * R),
        d.multiplyScalar(rnd(2.4, 6.4) * sqrt(R) * (o.speed ?? 1)),
        rnd(1.1, 2.6),
        rnd(0.035, 0.13) * (0.7 + R * 0.12),
        scale(color, rnd(0.55, 1.25)),
        { drag: 0.35, fall: 13, floor: c.floor },
      ]
    })
  }
  const star = (q, pal, size, life = 0.2) =>
    kit.spray(GLINT, 1 / kit.few, () => [q, V(), life, size, mix(pal.mid, pal.hot, 0.7), { drag: 1 }])

  // Every contact: light on the street, pressure in the air, dust at the feet.
  function contact(c) {
    const { q, R, pal, tier, low, r } = c
    const big = tier / 3
    lamp(q, pal.lamp, min(40, 9 + R * R * 3.4) * (pal.dark ? 0.5 : 1) * c.open, 0.7 + R * 0.5, 0.42 + 0.09 * R, (x) => (1 - x) ** 2.4 * (1 + 0.1 * sin(x * 40) * (1 - x)))
    wave(q, R * (1.7 + big * 1.4), 0.035 + 0.05 * big, { life: 0.34 + 0.11 * R ** 0.6, width: 0.16 * R + 0.12 })
    star(q, pal, R * (1.5 + big), 0.16 + 0.07 * tier)
    if (low) decal(RING, pal, c.foot, R * (1.75 + 0.5 * big), { life: 0.55 + 0.1 * R, pace: 2.4, normal: c.face, cover: pal.dark ? 1 : 0.6 })
    jolt([0.012, 0.04, 0.08, 0.12][tier])
    if (tier > 1) dim([0, 0, 0.5, 0.78][tier], pal, { rise: 0.02, hold: 0.12 + 0.2 * big, fall: 0.7 + big })
    if (tier > 2 || (tier > 1 && c.heavy)) panel(q, pal)
  }

  // ---- Bodies in flight ---------------------------------------------------
  // "s" is refreshed every frame: p position, R radius, k charge, fly 0..1.
  const parts = {
    comet(s, o = {}) {
      return volume('comet', s.pal, { life: 1e3, order: 2, ragged: 0.95, flow: 0.55, ...o }, (m, t, x, v) => {
        m.visible = s.seen
        m.position.copy(s.p)
        m.quaternion.copy(s.turn)
        m.scale.setScalar(max(0.004, s.R * (o.big ?? 1.25)))
        v.tail.value = 0.2 + s.fly * (o.tail ?? 4.2)
        v.flow.value = 0.25 + s.fly * (o.rush ?? 0.9)
        v.gain.value = s.gain * (1 + 0.5 * (1 - s.fly) * sin(t * 40) * 0.2)
      })
    },
    liquid(s, o = {}) {
      return volume('liquid', s.pal, { life: 1e3, order: 2, flow: 0.5, twist: 3, ...o }, (m, t, x, v) => {
        m.visible = s.seen
        m.position.copy(s.p)
        m.quaternion.copy(s.turn)
        m.scale.setScalar(max(0.004, s.R * (o.big ?? 1.12)))
        v.tail.value = 0.1 + s.fly * (o.tail ?? 3.4)
        v.gain.value = min(1, s.gain)
      })
    },
    sphere(s, o = {}) {
      return volume('orb', s.pal, { life: 1e3, order: 3, whirl: 1, ...o }, (m, t, x, v) => {
        m.visible = s.seen
        m.position.copy(s.p)
        m.scale.setScalar(max(0.004, s.R * 4 * (o.big ?? 1) * (1 + 0.035 * sin(t * 47))))
        v.gain.value = s.gain * (1 + 0.7 * (1 - s.k) * (1 - s.fly))
      })
    },
    threads(s, path, o = {}) {
      return brush(path, s.pal, { life: 1e3, ...o }, (m, t, x, v) => {
        m.visible = s.seen && (path !== WAKE || s.fly > 0.05) && (path !== GATHERING || s.fly < 0.95)
        m.position.copy(s.p)
        if (path === WAKE) m.quaternion.copy(s.turn)
        else if (o.level) m.quaternion.identity()
        m.scale.setScalar(max(0.004, s.R * (o.big ?? 1)))
        v.gain.value = s.gain * (path === GATHERING ? 1 - s.fly : 1)
        v.girth.value = (o.girth ?? 0.05) * (path === WAKE ? s.fly : 1)
      })
    },
    // Lightning licking the surface, with a few arcs reaching for the ground.
    crackle(s, o = {}) {
      const n = o.count ?? 7
      return arcs(
        s.pal,
        { life: 1e3, pace: 0.045, order: 6, shape: () => (s.seen ? s.gain * (0.75 + 0.25 * s.k) : 0), ...o },
        (path) => {
          if (!s.seen) return
          const R = s.R
          for (let i = 0; i < n; i++) {
            const a = dir().multiplyScalar(R * rnd(0.2, 0.9)).add(s.p)
            const b = dir().multiplyScalar(R * rnd(1.4, o.far ?? 3)).add(s.p)
            if (s.fly > 0.4) b.addScaledVector(s.forward, -R * rnd(0.5, 3))
            path(a, b, { levels: 4, jag: 0.22, width: 0.02 + R * 0.05, forks: 0.16, power: rnd(0.5, 1) })
          }
          const drop = s.p.y - s.floor(s.p.x, s.p.z)
          if (drop < 3.4 && rnd() < 0.75) {
            const a = rnd(TAU),
              l = rnd(0.4, 1.7) + R
            const x = s.p.x + cos(a) * l,
              z = s.p.z + sin(a) * l
            path(s.p, V(x, s.floor(x, z) + 0.03, z), { levels: 5, jag: 0.17, width: 0.018 + R * 0.035, forks: 0.2 })
          }
        },
      )
    },
  }
  // Sparks shed along the way. Rate is per second, independent of the frame.
  function shedding(s, make, rate) {
    let debt = 0
    return play(1e3, (age, x, dt) => {
      if (!s.seen) return
      debt += rate * (0.35 + s.fly) * dt * kit.few
      while (debt > 1) {
        debt--
        const [kind, p, v, life, size, color, o] = make()
        kit.spray(kind, 1 / kit.few, () => [p, v, life, size, color, { floor: s.floor(p.x, p.z), ...o }])
      }
    })
  }
  const behind = (s, spread = 0.5, back = 0.2) =>
    dir().multiplyScalar(s.R * spread).add(s.p).addScaledVector(s.forward, -s.R * back * rnd())
  const drift = (s, k = 1) => dir().multiplyScalar(k * (0.6 + s.R)).addScaledVector(s.forward, -s.fly * 2.2)

  const flights = {
    fire(s) {
      const hot = () => mix(s.pal.mid, s.pal.hot, rnd(0.45))
      return [
        parts.comet(s, { big: 1.75, tail: 4.6, twist: 0.4, soot: s.pal.soot }),
        parts.threads(s, WAKE, { count: 12, girth: 0.12, reach: 6.4, dry: 1, big: 1.25, hot: scale(s.pal.hot, 0.35) }),
        shedding(s, () => [EMBER, behind(s, 1.1, 2), drift(s, 1.1), rnd(0.5, 1.6), rnd(0.02, 0.06) * (1 + s.R), hot(), { drag: 1.6, fall: -1.2 }], 95),
        shedding(s, () => [SMOKE, behind(s, 0.7, 5), drift(s, 0.5), rnd(0.7, 1.5), s.R * rnd(0.6, 1.2), scale(s.pal.soot, 2.2), { drag: 1.5, fall: -0.7 }], 16),
      ]
    },
    lava(s) {
      return [
        ...flights.fire(s),
        shedding(s, () => [CHUNK, behind(s, 0.8, 2), drift(s, 1.4), rnd(0.6, 1.3), rnd(0.03, 0.09), [2.6, 0.4, 0.03], { drag: 0.4, fall: 9 }], 26),
      ]
    },
    bolt(s) {
      return [
        parts.sphere(s, { big: 0.62, whirl: 2.4, rays5: 1, shellMix: 0.4 }),
        parts.crackle(s, { count: 9, far: 3.6 }),
        parts.threads(s, WAKE, { count: 7, girth: 0.05, reach: 7, dry: 0.3 }),
        shedding(s, () => [SPARK, behind(s, 0.5), drift(s, 5), rnd(0.15, 0.5), rnd(0.012, 0.024), mix(s.pal.mid, s.pal.hot, rnd()), { drag: 2, fall: 7 }], 120),
      ]
    },
    wind(s) {
      return [
        parts.sphere(s, { big: 0.78, whirl: 2.2, shellMix: 0.7 }),
        ...(s.twist
          ? [parts.threads(s, BLADES, { count: 12, girth: 0.3, spin: 1, reach: 1, dry: 0.55, level: true, cover: 0.12 })]
          : [parts.threads(s, GATHERING, { count: 12, girth: 0.07, spin: 1.4, big: 1.2 })]),
        parts.comet(s, { big: 0.9, tail: 5, twist: 2.4, order: 1, mid: scale(s.pal.mid, 0.3), hot: scale(s.pal.mid, 0.6), cover: 0.12 }),
        parts.threads(s, WAKE, { count: 24, girth: 0.12, reach: 7, dry: 0.85, spin: 1.5, big: 1.1 }),
        shedding(s, () => [STREAK, behind(s, 1.7), drift(s, 2.5), rnd(0.2, 0.5), 0.016, s.pal.mid, { drag: 1 }], 42),
      ]
    },
    orb(s) {
      return [
        parts.sphere(s, { whirl: 1.35 }),
        parts.threads(s, GATHERING, { count: 16, girth: 0.055, spin: 1.3, big: 1.3 }),
        parts.comet(s, { big: 0.95, tail: 5.6, twist: 2, order: 1, mid: scale(s.pal.mid, 0.4), hot: scale(s.pal.mid, 0.9), cover: 0.15 }),
        parts.threads(s, WAKE, { count: 22, girth: 0.1, reach: 6, dry: 0.75, spin: 1.2 }),
        shedding(s, () => [EMBER, behind(s, 1.2, 1), drift(s, 1), rnd(0.25, 0.8), rnd(0.018, 0.04), mix(s.pal.mid, s.pal.hot, 0.3), { drag: 1.8 }], 60),
      ]
    },
    light(s) {
      return [...flights.orb(s)]
    },
    beast(s) {
      return [
        parts.sphere(s, { whirl: 1.6, dark: 1, rays5: 1 }),
        parts.crackle(s, { count: 5, far: 2.4 }),
        parts.threads(s, GATHERING, { count: 18, girth: 0.09, spin: 1.1, big: 1.7 }),
        parts.threads(s, WAKE, { count: 14, girth: 0.12, reach: 7, dry: 0.7, cover: 0.3 }),
        shedding(s, () => [EMBER, behind(s, 1.4, 1), drift(s, 1), rnd(0.3, 0.9), rnd(0.02, 0.06), rnd() < 0.5 ? [5, 0.5, 0.7] : [1.1, 0.9, 6], { drag: 1.8 }], 70),
      ]
    },
    void(s) {
      return [
        parts.sphere(s, { whirl: 1.9, dark: 1 }),
        parts.threads(s, GATHERING, { count: 20, girth: 0.08, spin: 1.7, big: 1.9 }),
        parts.threads(s, WAKE, { count: 10, girth: 0.1, reach: 6, dry: 0.6, cover: 0.5 }),
      ]
    },
    shadow(s) {
      return [
        parts.comet(s, { big: 1.3, tail: 4.4, deep: [0.05, 0.03, 0.16], mid: [0.2, 0.14, 0.62], hot: s.pal.mid }),
        parts.threads(s, WAKE, { count: 14, girth: 0.14, reach: 6, dry: 0.8, cover: 0.92, deep: [0, 0, 0.01], mid: [0.02, 0.015, 0.06], hot: [0.12, 0.09, 0.4] }),
      ]
    },
    mind(s) {
      return [
        parts.sphere(s, { whirl: 0.8, dark: s.pal.dark ? 1 : 0, rays5: 1 }),
        parts.threads(s, GATHERING, { count: 12, girth: 0.05, big: 1.4 }),
        parts.threads(s, WAKE, { count: 10, girth: 0.06, reach: 6, dry: 0.5 }),
      ]
    },
    water(s) {
      return [
        parts.liquid(s),
        parts.threads(s, WAKE, { count: 10, girth: 0.1, reach: 4.6, dry: 0.9, cover: 0.35, deep: [0.1, 0.4, 0.7], mid: [0.3, 1, 1.5], hot: [1.6, 2.6, 3] }),
        shedding(s, () => [DROP, behind(s, 1, 2), drift(s, 1.7), rnd(0.4, 1), rnd(0.018, 0.05), [0.9, 1.6, 2], { drag: 0.5, fall: 9 }], 110),
        shedding(s, () => [SMOKE, behind(s, 0.6, 3), drift(s, 0.5), rnd(0.4, 0.9), s.R * rnd(0.5, 0.9), [0.75, 0.9, 1], { drag: 1.5 }], 14),
      ]
    },
    ice(s) {
      return [
        parts.comet(s, { big: 1.2, tail: 3.6, deep: [0.02, 0.12, 0.26], mid: [0.16, 0.6, 0.95], hot: [0.9, 1.5, 1.9], cover: 0.4 }),
        shedding(s, () => [SHARD, behind(s, 1.2, 2), drift(s, 1.6), rnd(0.4, 1), rnd(0.02, 0.06), scale(s.pal.mid, 0.6), { drag: 0.8, fall: 5 }], 60),
        shedding(s, () => [GLINT, behind(s, 1.6, 3), drift(s, 0.4), rnd(0.2, 0.5), rnd(0.1, 0.3), s.pal.mid, { drag: 1 }], 16),
      ]
    },
    earth(s) {
      return [
        parts.comet(s, { big: 1.15, tail: 4, deep: [0, 0, 0], mid: [0.12, 0.05, 0.01], hot: [0.5, 0.24, 0.07], soot: s.pal.soot, cover: 0.8 }),
        shedding(s, () => [CHUNK, behind(s, 1, 2), drift(s, 1.4), rnd(0.5, 1.2), rnd(0.02, 0.07), s.pal.soot, { drag: 0.5, fall: 10 }], 50),
        shedding(s, () => [SMOKE, behind(s, 0.7, 4), drift(s, 0.6), rnd(0.6, 1.3), s.R * rnd(0.7, 1.3), scale(s.pal.soot, 1.4), { drag: 1.5 }], 22),
      ]
    },
    sand(s) {
      return [
        parts.comet(s, { big: 1.35, tail: 5, twist: 3, grain: 1.3, deep: [0.1, 0.04, 0], mid: [0.5, 0.25, 0.06], hot: [1.6, 0.95, 0.35] }),
        parts.threads(s, WAKE, { count: 12, girth: 0.09, reach: 6, dry: 1, cover: 0.5, deep: [0.3, 0.17, 0.06], mid: [0.75, 0.47, 0.18], hot: [1, 0.7, 0.3] }),
        shedding(s, () => [EMBER, behind(s, 1.2, 3), drift(s, 1.4), rnd(0.3, 0.9), rnd(0.012, 0.026), [1.4, 0.85, 0.32], { drag: 1.3, fall: 5 }], 120),
      ]
    },
    wood(s) {
      return [
        parts.threads(s, WAKE, { count: 10, girth: 0.12, reach: 5, dry: 0.7 }),
        shedding(s, () => [LEAF, behind(s, 1.2, 3), drift(s, 1.3), rnd(0.8, 1.8), rnd(0.035, 0.08), [0.24, 0.5, 0.09], { drag: 1.2, fall: 1.4 }], 34),
        shedding(s, () => [CHUNK, behind(s, 0.8, 2), drift(s, 1.3), rnd(0.5, 1), rnd(0.02, 0.05), s.pal.soot, { drag: 0.5, fall: 9 }], 24),
      ]
    },
    poison(s) {
      return [
        parts.comet(s, { big: 1.4, tail: 4.6, twist: 1 }),
        shedding(s, () => [EMBER, behind(s, 1.2, 3), drift(s, 1), rnd(0.5, 1.4), rnd(0.03, 0.08), s.pal.mid, { drag: 1.6, fall: -0.7 }], 40),
        shedding(s, () => [SMOKE, behind(s, 0.7, 4), drift(s, 0.6), rnd(0.8, 1.7), s.R * rnd(0.8, 1.5), scale(s.pal.soot, 1.7), { drag: 1.5 }], 20),
      ]
    },
    smoke(s) {
      return [
        parts.comet(s, { big: 1.3, tail: 4, deep: [0, 0, 0], mid: [0.2, 0.2, 0.22], hot: [0.9, 0.9, 0.95] }),
        shedding(s, () => [SMOKE, behind(s, 0.7, 4), drift(s, 0.6), rnd(0.7, 1.4), s.R * rnd(0.8, 1.4), s.pal.soot, { drag: 1.5 }], 20),
      ]
    },
    blow(s) {
      return [
        parts.threads(s, WAKE, { count: 7, girth: 0.09, reach: 9, dry: 0.4, spin: 0.7 }),
        shedding(s, () => [SPARK, behind(s, 0.5, 1), drift(s, 2.4), rnd(0.12, 0.4), rnd(0.012, 0.022), mix(s.pal.mid, s.pal.hot, rnd()), { drag: 2, fall: 5 }], 50),
      ]
    },
    leaves(s) {
      const tint = s.pal.leaf
      return [
        parts.threads(s, WAKE, { count: 9, girth: 0.09, reach: 6, dry: 0.7, cover: s.pal.dark ? 0.7 : 0 }),
        shedding(s, () => [LEAF, behind(s, 2, 4), drift(s, 2), rnd(0.6, 1.6), rnd(0.03, 0.075), tint[rnd(2) | 0], { drag: 1.4, fall: 1.1 }], 90),
      ]
    },
  }

  // Attached to an orb of the combat engine for as long as it exists.
  function shot(mesh, style, size, art) {
    const read = reading(style, art)
    const { pal, family } = read
    const s = {
      p: mesh.position.clone(), last: mesh.position.clone(), forward: V(0, 0, 1), turn: mesh.quaternion.clone(),
      R: 0.01, k: 0, fly: 0, gain: 1, seen: false, pal, twist: read.twist, floor: kit.floor,
    }
    const quick = size < 0.18
    const tier = rank(art?.radius ?? size * 5, art?.power ?? 0.5, read.heavy)
    let list = [],
      light,
      born = 0,
      opened = false,
      called = false
    const fade = { left: 0.16 }
    const base = play(1e3, (age, x, dt) => {
      if (!mesh.parent) {
        // The head is gone: let the tail burn out instead of cutting it.
        s.gain = max(0, s.gain - dt / fade.left)
        s.R *= 1 - dt * 3
        if (s.gain <= 0) kit.finish(base)
        return
      }
      const moved = s.last.distanceTo(mesh.position)
      s.seen = mesh.visible && mesh.scale.x > 0.03
      s.p.copy(mesh.position)
      s.R = size * mesh.scale.x * (quick ? 1.35 : 1.12)
      s.k = clamp(mesh.userData.charge ?? 1)
      const flying = mesh.userData.flying && moved > dt * 5
      if (flying) {
        s.forward.copy(mesh.position).sub(s.last).normalize()
        s.turn.setFromUnitVectors(V(0, 0, 1), s.forward)
        born += dt
      } else s.turn.copy(mesh.quaternion)
      s.fly += ((flying ? 1 : 0) - s.fly) * (1 - Math.exp(-dt * 13))
      s.last.copy(mesh.position)
      if (!called && !mesh.userData.flying && !quick) {
        // Breaths stay hidden during the signs, but the air already knows.
        called = true
        if (tier > 0) dim(0.16 + 0.15 * tier, pal, { rise: 0.24, hold: clamp(art?.windup ?? 0.3, 0.2, 1.1), fall: 0.8 })
        gather(s, pal, size, tier, art)
      }
      if (s.seen && !opened) {
        opened = true
        list = flights[family](s)
        light = lamp(s.p, pal.lamp, 1, 0.45 + size, 1e3, () => (s.seen ? s.gain * (2 + 13 * s.R + 5 * s.k * s.k) * (0.9 + 0.1 * sin(kit.now.value * 37)) : 0), true)
      }
      if (flying && born === dt && !quick) launch(s, pal, size, tier)
    }, () => {
      for (const f of list) kit.finish(f)
      if (light) kit.unlamp(light)
    })
    base.anchors.push(s.p, s.last)
  }
  function gather(s, pal, size, tier, art) {
    const wait = clamp(art?.windup ?? 0.3, 0.2, 1)
    spray(GATHER, 14 + 34 * tier + 40 * size, () => {
      const l = rnd(0.7, 1.9) + size * 2.4
      const p = dir().multiplyScalar(l).add(s.p)
      p.y = max(p.y, s.floor(p.x, p.z) + 0.1)
      return [p, s.p, rnd(0.25, 0.6), rnd(0.012, 0.03) * (1 + size), mix(pal.mid, pal.hot, rnd(0.6)), { wait: rnd(wait * 0.8), drag: 1 }]
    })
    const foot = s.p.clone()
    foot.y = s.floor(foot.x, foot.z)
    if (s.p.y - foot.y < 3.6) {
      decal(GALE, pal, foot, 1.1 + size * 2.3, { life: wait + 0.5, pace: 2 })
      if (tier > 1) decal(SEAL, pal, foot, 1.5 + size * 1.3, { life: wait + 0.45, pace: 2.6, cover: 0.4 }, (m, t, x, v) => (v.gain.value = 0.62))
    }
  }
  function launch(s, pal, size, tier) {
    // Leaving from under the lens, it would light half the picture for two images.
    star(s.p, pal, size * (1.6 + 2.9 * smooth(2, 7, u.eye.value.distanceTo(s.p))), 0.14)
    wave(s.p, 1.3 + size * 3.4, 0.03 + 0.012 * tier, { life: 0.3, width: 0.24 })
    const foot = s.p.clone()
    foot.y = s.floor(foot.x, foot.z)
    if (s.p.y - foot.y < 2.8) decal(RING, pal, foot, 1.5 + size * 3, { life: 0.5, pace: 3, cover: 0.4 })
    jolt(0.01 + 0.02 * tier)
  }

  // ---- Contacts -----------------------------------------------------------
  const hits = {
    fire(c) {
      const { q, R, pal, tier } = c
      volume('blast', pal, { at: q, size: R * 2.3, life: 1.35 + 0.32 * R, swell: 8.5 / sqrt(max(1, R * 0.5)), order: 2, cooling: 0.62 })
      if (tier) {
        const off = dir(0.4).multiplyScalar(R * 0.5).add(q)
        after(0.07, () => volume('blast', pal, { at: off, size: R * 1.25, life: 1 + 0.2 * R, swell: 9, order: 2, cooling: 0.7 }), off)
      }
      brush(FLUNG, pal, { at: q, size: R * 1.05, life: 0.62 + 0.06 * R, count: 12 + 5 * tier, girth: 0.11, dry: 0.9 })
      embers(c, 46 + 52 * tier)
      sparks(c, 24 + 26 * tier)
      lamp(q, pal.lamp, min(26, 3 + R * R * 0.75), 1 + R * 0.6, 1.8 + 0.4 * R, (x, t) => (1 - x) * (0.92 + 0.08 * sin(t * 23) * sin(t * 13.7)))
      if (c.low) {
        decal(SCORCH, pal, c.foot, R * 1.45, { life: 5.5, normal: c.face })
        if (tier) decal(CRACKS, pal, c.foot, R * 1.5, { life: 3.4 + 0.3 * R, pace: 1.6, detail: 3.2 + R * 0.35, normal: c.face })
        if (tier) after(0.12, () => plume(c, 1), c.q)
        smoke(c, 8 + 5 * tier, scale(pal.soot, 2.6), { low: true, late: 0.45, wait: 0.5, speed: 1.3 })
        rocks(c, 8 + 12 * tier)
      }
    },
    lava(c) {
      hits.fire(c)
      spray(CHUNK, 26 + 20 * c.tier, () => [c.q, dir(0.9).multiplyScalar(rnd(3, 7.5) * sqrt(c.R)), rnd(1, 2.6), rnd(0.04, 0.12), scale([4.4, 0.62, 0.03], rnd(0.5, 1.4)), { drag: 0.3, fall: 12, floor: c.floor }])
    },
    bolt(c) {
      const { q, R, pal, tier } = c
      volume('orb', pal, { at: q, size: R * 2.6, life: 0.34, order: 3, whirl: 2, rays5: 1, shellMix: 0.3 }, (m, t, x, v) => {
        m.scale.setScalar(R * (1.4 + 2.4 * sqrt(x)))
        v.gain.value = (1 - x) ** 1.6 * 1.7 * c.open
      })
      volume('blast', pal, { at: q, size: R * 1.5, life: 0.7 + 0.1 * R, swell: 13, smokey: 0.12, cooling: 0.5, order: 2, cover: 0.6 })
      const strikes = 7 + 4 * tier
      const reach = R * (1.5 + 0.35 * tier)
      const floor = c.ground
      arcs(pal, { life: 0.5 + 0.12 * tier, pace: 0.07, shape: (x) => (1 - x) ** 0.8 * 1.25 * c.open }, (path, age, x) => {
        for (let i = 0; i < strikes * (1 - x * 0.5); i++) {
          const d = dir(c.low ? 0.55 : 0)
          path(q, d.multiplyScalar(reach * rnd(0.55, 1.35)).add(q), { levels: 5, jag: 0.17, width: 0.035 + R * 0.02, forks: 0.3, power: rnd(0.6, 1.1) })
        }
      }, [])
      if (c.low) {
        crawl(c, { life: 1.1 + 0.35 * tier, reach: R * (1.9 + 0.4 * tier), count: 6 + 3 * tier })
        decal(WEB, pal, c.foot, R * 1.7, { life: 0.6 + 0.12 * tier, normal: c.face }, (m, t, x, v) => (v.gain.value = (R > 4 ? 0.5 : 0.8) * c.open))
        decal(CRACKS, pal, c.foot, R * 1.35, { life: 2.6 + 0.3 * R, pace: 2.6, detail: 3.6 + R * 0.3, normal: c.face })
        smoke(c, 6 + 4 * tier, [0.42, 0.45, 0.52], { low: true, size: 0.8, late: 0.35, wait: 0.5 })
        rocks(c, 6 + 10 * tier)
      }
      if (tier > 1) skyfall(c, tier)
      sparks(c, 60 + 45 * tier, { speed: 15 })
      embers(c, 16 + 14 * tier, { speed: 3.4 })
      brush(SPOKES, pal, { at: q, size: R * 1.8, life: 0.3, count: 16, girth: 0.03, dry: 0.2 })
      lamp(q, pal.lamp, min(34, 5 + R * R * 1.4) * c.open, 1 + R * 0.5, 0.9 + 0.2 * tier, (x, t) => (1 - x) * (kit.steady ? 0.7 : 0.9 + 0.1 * sin(t * 61) * sin(t * 43.7)))
    },
    wind(c) {
      const { q, R, pal, tier } = c
      volume('orb', pal, { at: q, size: R * 2, life: 0.62 + 0.05 * R, order: 3, whirl: 3, shellMix: 0.9 }, (m, t, x, v) => {
        m.scale.setScalar(R * 4 * (0.24 + 0.72 * (1 - (1 - x) ** 3)))
        v.gain.value = (1 - x) ** 1.3 * 0.95
      })
      brush(SLASH, pal, { at: q, size: R * 1.45, life: 0.66 + 0.09 * tier, count: 14 + 5 * tier, girth: 0.085, dry: 0.65, cover: 0.16 })
      brush(FLUNG, pal, { at: q, size: R * 1.15, life: 0.6, count: 14, girth: 0.07, spin: 2.2, dry: 0.8 })
      volume('blast', pal, { at: q, size: R * 1.55, life: 0.8 + 0.12 * R, swell: 10, smokey: 0.1, cooling: 0.34, order: 2, deep: scale(pal.deep, 0.5), mid: scale(pal.mid, 0.3), hot: scale(pal.hot, 0.32), cover: 0.7 })
      if (c.low) {
        decal(GALE, pal, c.foot, R * 1.9, { life: 1.3, pace: 1.7, normal: c.face })
        if (tier) twist(c, { life: 1.15 + 0.22 * R, high: R * 2.1, wide: R * 0.85, smokey: 0.3 })
        smoke(c, 10 + 5 * tier, scale(pal.soot, 1.15), { low: true, speed: 1.9, late: 0.28, wait: 0.4, size: 0.75 })
        rocks(c, 8 + 12 * tier)
        if (tier > 1) decal(CRACKS, pal, c.foot, R * 1.3, { life: 2.8, pace: 2, detail: 3.4 + R * 0.3 })
      }
      spray(STREAK, 40 + 30 * tier, () => [q, dir(0.2).multiplyScalar(R * rnd(4, 11)), rnd(0.2, 0.55), rnd(0.014, 0.03), mix(pal.mid, pal.hot, rnd(0.6)), { drag: 3 }])
      embers(c, 10 + 12 * tier)
    },
    orb(c) {
      const { q, R, pal, tier } = c
      volume('orb', pal, { at: q, size: 1, life: 0.72 + 0.09 * R, order: 3, whirl: 1.8 }, (m, t, x, v) => {
        const open = 1 - (1 - min(1, x * 1.7)) ** 3
        m.scale.setScalar(R * 4 * (0.2 + 0.74 * open) * (1 - smooth(0.72, 1, x) * 0.7))
        v.gain.value = (1.5 - x) * (1 - smooth(0.6, 1, x))
      })
      brush(FLUNG, pal, { at: q, size: R * 1.35, life: 0.8 + 0.07 * R, count: 18 + 3 * tier, girth: 0.075, spin: 2.6, dry: 0.55 })
      brush(SPOKES, pal, { at: q, size: R * 1.7, life: 0.36, count: 20, girth: 0.03, dry: 0.3 })
      volume('blast', pal, { at: q, size: R * 1.7, life: 0.9 + 0.16 * R, swell: 9, smokey: 0.07, cooling: 0.42, order: 2, mid: scale(pal.mid, 0.5), hot: scale(pal.hot, 0.5), cover: 0.6 })
      if (c.low) {
        decal(CRACKS, pal, c.foot, R * 1.5, { life: 2.7 + 0.35 * R, pace: 2, detail: 3.2 + R * 0.35, normal: c.face })
        decal(GALE, pal, c.foot, R * 1.8, { life: 1.1, pace: 2, normal: c.face })
        smoke(c, 8 + 5 * tier, [0.5, 0.52, 0.56], { low: true, speed: 1.9, late: 0.4, wait: 0.4, size: 0.8 })
        rocks(c, 10 + 14 * tier)
        if (tier > 1) twist(c, { life: 1.3 + 0.12 * R, high: R * 2.3, wide: R * 0.8, smokey: 0.12 })
      }
      if (tier > 1) crawl(c, { life: 1.2, reach: R * 1.9, count: 6 })
      embers(c, 34 + 36 * tier, { speed: 3.4 })
      sparks(c, 24 + 24 * tier)
    },
    light(c) {
      const { q, R, pal } = c
      hits.orb(c)
      brush(RISING, pal, { at: c.foot, size: R * 0.9, life: 1.2, count: 20, girth: 0.05, reach: 1.6 }, (m, t, x, v) => (v.gain.value = 1 - x))
      if (c.low) decal(BLOOM, pal, c.foot, R * 1.5, { life: 1.6, pace: 2 })
    },
    beast(c) {
      const { q, R, pal, tier } = c
      volume('orb', pal, { at: q, size: 1, life: 0.55 + 0.07 * R, order: 3, whirl: 1.4, dark: 1, rays5: 1 }, (m, t, x, v) => {
        m.scale.setScalar(R * 4 * (0.3 + 0.75 * x ** 0.4))
        v.gain.value = (1 - smooth(0.4, 1, x)) * 1.15
      })
      after(0.08, () => volume('blast', pal, { at: q, size: R * 2.1, life: 1.4 + 0.2 * R, swell: 6.5, cooling: 1.05, order: 2, mid: scale(pal.mid, 0.55), hot: scale(pal.hot, 0.6) }), q)
      brush(FLUNG, pal, { at: q, size: R * 1.3, life: 0.95, count: 22, girth: 0.12, spin: 1.8, dry: 0.7, cover: 0.3 })
      arcs(pal, { life: 0.7, shape: (x) => (1 - x) ** 0.8 }, (path) => {
        for (let i = 0; i < 5 + 3 * tier; i++) path(q, dir(0.4).multiplyScalar(R * rnd(1, 2.3)).add(q), { levels: 5, jag: 0.18, width: 0.03 + R * 0.02, forks: 0.25 })
      }, [])
      if (c.low) {
        decal(SCORCH, pal, c.foot, R * 1.6, { life: 5.5 })
        decal(CRACKS, pal, c.foot, R * 1.7, { life: 4 + 0.2 * R, pace: 1.4, detail: 3.4 + R * 0.3 })
        crawl(c, { life: 1.5, reach: R * 2.1, count: 5 + 2 * tier })
        if (tier) after(0.2, () => plume(c, 1.2), c.q)
        smoke(c, 9 + 4 * tier, scale(pal.soot, 2.2), { low: true, speed: 1.6, late: 0.7, wait: 0.6, size: 0.8 })
        rocks(c, 14 + 14 * tier)
      }
      embers(c, 50 + 50 * tier)
      sparks(c, 30 + 30 * tier)
      lamp(q, pal.lamp, min(15, 3 + R * R * 0.6) * c.open, 1 + R * 0.6, 1.2 + 0.05 * R, (x) => (1 - x) ** 2.4)
    },
    void(c) {
      const { q, R, pal } = c
      volume('orb', pal, { at: q, size: 1, life: 0.95 + 0.06 * R, order: 3, whirl: 2.2, dark: 1 }, (m, t, x, v) => {
        m.scale.setScalar(R * 2.6 * smooth(0, 0.22, x) * (1 - smooth(0.7, 1, x) * 0.96))
        v.gain.value = 1.25
      })
      wave(q, R * 0.72, 0.42, { life: 1 + 0.06 * R, lens: 1, chroma: 0.2, hold: (x) => sin(PI * min(1, x * 1.05)) })
      brush(GATHERING, pal, { at: q, size: R * 0.95, life: 0.95, count: 26, girth: 0.055, spin: 1.8, dry: 0.5 }, (m, t, x, v) => (v.gain.value = 1 - smooth(0.7, 1, x)))
      spray(GATHER, 90, () => [dir().multiplyScalar(R * rnd(1.2, 2.6)).add(q), q, rnd(0.35, 0.8), rnd(0.014, 0.034), mix(pal.mid, pal.hot, rnd(0.6)), { wait: rnd(0.4), drag: 1 }])
      after(0.8, () => {
        wave(q, R * 2.6, 0.07, { life: 0.5, width: 0.4 })
        star(q, pal, R * 2, 0.22)
        embers(c, 40)
      }, q)
      if (c.low) decal(GALE, pal, c.foot, R * 1.8, { life: 1.4, pace: 1.4 })
      crawl(c, { life: 1, reach: R * 1.5, count: 4 })
    },
    shadow(c) {
      const { q, R, pal, tier } = c
      volume('blast', pal, { at: q, size: R * 1.75, life: 1.1 + 0.2 * R, swell: 8, cooling: 0.45, order: 2, deep: [0.03, 0.02, 0.12], mid: [0.18, 0.13, 0.6], hot: pal.mid })
      brush(FLUNG, pal, { at: q, size: R * 1.3, life: 0.95, count: 22, girth: 0.12, spin: 1.3, dry: 0.75, cover: 0.95, deep: [0, 0, 0.004], mid: [0.012, 0.01, 0.04], hot: [0.16, 0.12, 0.5] })
      if (c.low) decal(SHADE, pal, c.foot, R * 1.7, { life: 2.8, pace: 1.6, normal: c.face })
      embers(c, 24 + 20 * tier)
      sparks(c, 14 + 12 * tier)
    },
    mind(c) {
      const { q, R, pal } = c
      volume('shell', pal, { at: q, size: R, life: 0.7, order: 3, weave: 2, rim: 1.8 }, (m, t, x, v) => {
        m.scale.setScalar(R * (0.2 + 1.05 * sqrt(x)))
        v.gain.value = (1 - x) ** 1.4 * 1.2
      })
      volume('orb', pal, { at: q, size: 1, life: 0.6, order: 3, whirl: 0.9, dark: pal.dark ? 1 : 0, rays5: 1 }, (m, t, x, v) => {
        m.scale.setScalar(R * 1.7 * sin(PI * min(1, x * 1.2) * 0.9))
        v.gain.value = 1.2 * (1 - x)
      })
      if (c.low) decal(SEAL, pal, c.foot, R * 1.4, { life: 1.8, pace: 2.4, detail: 4, cover: 0.6 })
      brush(SPOKES, pal, { at: q, size: R * 1.5, life: 0.4, count: 18, girth: 0.035, dry: 0.3 })
      embers(c, 40)
    },
    water(c) {
      const { q, R, pal, tier } = c
      const foam = { deep: [0.02, 0.14, 0.3], mid: [0.16, 0.62, 1], hot: [1.5, 2.3, 2.7], soot: [0.62, 0.86, 1] }
      volume('blast', pal, { at: q, size: R * 1.75, life: 0.95 + 0.17 * R, swell: 10, smokey: 0.55, cooling: 0.3, order: 2, rise: 0.4, ...foam, cover: 0.45 + 0.55 * c.open })
      brush(FLUNG, pal, { at: q, size: R * 1.25, life: 0.7 + 0.05 * R, count: 22, girth: 0.12, dry: 0.95, cover: 0.55, deep: [0.12, 0.42, 0.7], mid: [0.42, 1.05, 1.5], hot: [1.6, 2.4, 2.7] })
      spray(DROP, 120 + 80 * tier, () => {
        const a = rnd(TAU),
          k = rnd(0.5, 1.5)
        return [local(q, R * 0.25), V(cos(a) * R * k * 1.5, rnd(1.4, 5.6) * sqrt(R), sin(a) * R * k * 1.5), rnd(0.6, 1.5), rnd(0.022, 0.075), scale([0.62, 1.15, 1.45], rnd(0.7, 1.6)), { drag: 0.5, fall: 10.5, floor: c.floor }]
      })
      if (c.low) {
        decal(WET, pal, c.foot, R * 1.75, { life: 4.4, pace: 1.6, normal: c.face })
        spray(DROP, 60, (f) => {
          const a = f * TAU
          return [V(q.x + cos(a) * R * 0.5, c.floor + 0.06, q.z + sin(a) * R * 0.5), V(cos(a) * R * 2.4, rnd(2.4, 5), sin(a) * R * 2.4), rnd(0.5, 1), rnd(0.03, 0.09), [0.8, 1.35, 1.6], { drag: 0.7, fall: 10, floor: c.floor }]
        })
        if (tier > 1) twist(c, { life: 1.2 + 0.1 * R, high: R * 2, wide: R * 0.8, smokey: 0.75, ...foam })
      }
      smoke(c, (10 + 5 * tier) * c.open, [0.72, 0.86, 0.96], { low: c.low, life: 2.2, speed: 1.7, late: 0.35, wait: 0.5, size: 0.75 })
      spray(GLINT, 12, () => [local(q, R), V(0, rnd(0.6), 0), rnd(0.2, 0.5), rnd(0.15, 0.4), [0.8, 1.8, 2.4], { wait: rnd(0.4), drag: 1 }])
    },
    ice(c) {
      const { q, R, pal, tier } = c
      volume('blast', pal, { at: q, size: R * 1.55, life: 1.1 + 0.16 * R, swell: 11, smokey: 0.3, cooling: 0.22, order: 2, deep: [0.03, 0.14, 0.24], mid: scale(pal.mid, 0.3), hot: scale(pal.hot, 0.24), soot: pal.soot })
      spray(SHARD, 70 + 50 * tier, () => [q, dir(0.6).multiplyScalar(R * rnd(1.8, 5)), rnd(0.7, 1.9), rnd(0.03, 0.12) * (0.8 + R * 0.1), scale(pal.mid, rnd(0.3, 0.8)), { drag: 1, fall: 10, floor: c.floor }])
      if (c.low) {
        decal(FROST, pal, c.foot, R * 1.8, { life: 4.6, pace: 1.7, detail: 4 + R * 0.3, normal: c.face })
        smoke(c, 14 + 6 * tier, scale(pal.soot, 0.95), { low: true, life: 3.2, speed: 1.2 })
      }
      brush(SPOKES, pal, { at: q, size: R * 1.5, life: 0.35, count: 18, girth: 0.035, dry: 0.2 })
      spray(GLINT, 22, () => [local(q, R * 1.2), V(0, rnd(0.4), 0), rnd(0.25, 0.7), rnd(0.12, 0.42), pal.mid, { wait: rnd(1.4), drag: 1 }])
    },
    earth(c) {
      const { q, R, pal, tier } = c
      volume('blast', pal, { at: q, size: R * 1.8, life: 1.5 + 0.3 * R, swell: 8, cooling: 0.14, order: 2, deep: [0, 0, 0], mid: [0.2, 0.09, 0.02], hot: [1.6, 0.9, 0.36], soot: pal.soot })
      if (c.low) {
        decal(CRACKS, pal, c.foot, R * 1.8, { life: 3.2 + 0.3 * R, pace: 1.7, detail: 3 + R * 0.35, normal: c.face })
        smoke(c, 18 + 9 * tier, scale(pal.soot, 1.3), { low: true, speed: 1.6 })
      }
      spray(CHUNK, 60 + 50 * tier, () => [local(q, R * 0.4), dir(0.85).multiplyScalar(rnd(2.6, 7) * sqrt(R)), rnd(1, 2.6), rnd(0.04, 0.17) * (0.8 + R * 0.1), scale(pal.soot, rnd(0.6, 1.4)), { drag: 0.3, fall: 13, floor: c.floor }])
      sparks(c, 16 + 10 * tier)
    },
    sand(c) {
      const { q, R, pal, tier } = c
      const grit = { deep: [0.1, 0.05, 0.01], mid: [0.46, 0.25, 0.07], hot: [1.5, 0.95, 0.4] }
      volume('blast', pal, { at: q, size: R * 1.8, life: 1.4 + 0.25 * R, swell: 8.5, cooling: 0.3, order: 2, grain: 1.25, ...grit })
      if (c.low) {
        twist(c, { life: 1.3 + 0.2 * R, high: R * 1.9, wide: R * 0.95, smokey: 0.85, ...grit })
        decal(GALE, pal, c.foot, R * 1.9, { life: 1.6, pace: 1.5, normal: c.face })
        smoke(c, 16 + 8 * tier, scale(pal.soot, 1.15), { low: true, speed: 1.6 })
      }
      spray(EMBER, 130 + 60 * tier, () => [local(q, R * 0.5), dir(0.6).multiplyScalar(R * rnd(1, 4.4)), rnd(0.6, 1.8), rnd(0.012, 0.03), [1.5, 0.92, 0.36], { drag: 1.6, fall: 5.5, floor: c.floor }])
      brush(FLUNG, pal, { at: q, size: R * 1.2, life: 0.8, count: 18, girth: 0.1, dry: 1, spin: 1.8, cover: 0.5, ...grit })
    },
    wood(c) {
      const { q, R, pal, tier } = c
      volume('blast', pal, { at: q, size: R * 1.45, life: 1.1 + 0.2 * R, swell: 9, cooling: 0.2, order: 2, deep: [0.01, 0.03, 0], mid: [0.12, 0.25, 0.03], hot: [0.9, 1.3, 0.4], soot: [0.42, 0.38, 0.27] })
      brush(FLUNG, pal, { at: q, size: R * 1.2, life: 0.85, count: 16, girth: 0.09, dry: 0.6 })
      spray(LEAF, 80 + 40 * tier, () => [local(q, R * 0.4), dir(0.7).multiplyScalar(R * rnd(1, 3.4)), rnd(1.4, 3.4), rnd(0.045, 0.1), [[0.2, 0.46, 0.08], [0.34, 0.6, 0.12], [0.5, 0.62, 0.16]][rnd(3) | 0], { drag: 1.7, fall: 1.5, floor: c.floor }])
      if (c.low) {
        decal(CRACKS, pal, c.foot, R * 1.6, { life: 3, pace: 1.7, detail: 3.4 })
        smoke(c, 10 + 6 * tier, [0.44, 0.38, 0.28], { low: true })
      }
      spray(CHUNK, 30 + 24 * tier, () => [local(q, R * 0.3), dir(0.8).multiplyScalar(rnd(2.4, 6) * sqrt(R)), rnd(0.9, 2.2), rnd(0.03, 0.1), scale(pal.soot, rnd(0.6, 1.4)), { drag: 0.4, fall: 12, floor: c.floor }])
      embers(c, 20 + 16 * tier)
    },
    poison(c) {
      const { q, R, pal, tier } = c
      volume('blast', pal, { at: q, size: R * 1.8, life: 2 + 0.3 * R, swell: 6, cooling: 0.6, order: 2, mid: scale(pal.mid, 0.55), hot: scale(pal.hot, 0.45) })
      if (c.low) {
        decal(WET, pal, c.foot, R * 1.4, { life: 3.6, deep: [0.9, 2.6, 0.5], mid: pal.mid, hot: pal.hot })
        smoke(c, 20 + 9 * tier, scale(pal.soot, 1.6), { low: true, life: 3.8 })
        after(0.15, () => plume(c, 0.9), c.q)
      }
      embers(c, 46 + 20 * tier, { speed: 1.7 })
    },
    smoke(c) {
      const { q, R, pal } = c
      volume('blast', pal, { at: q, size: R * 1.65, life: (1.15 + 0.2 * R) * (c.brief ?? 1), swell: 11, smokey: 0.75, cooling: 0.12, order: 2, deep: [0, 0, 0], mid: [0.16, 0.16, 0.18], hot: [0.9, 0.95, 1] })
      smoke(c, 16, pal.soot, { low: c.low, speed: 1.4, life: 2 })
      spray(STREAK, 22, () => [q, dir(0.2).multiplyScalar(R * rnd(4, 8)), rnd(0.15, 0.4), 0.016, pal.mid, { drag: 3 }])
    },
    blow(c) {
      const { q, R, pal, tier } = c
      brush(SLASH, pal, { at: q, size: R * 1.2, life: 0.4 + 0.06 * tier, count: 7 + 4 * tier, girth: 0.1, dry: 0.45 })
      brush(SPOKES, pal, { at: q, size: R * 1.8, life: 0.3, count: 20, girth: 0.035, dry: 0.2 })
      volume('orb', pal, { at: q, size: 1, life: 0.24, order: 3, whirl: 1, rays5: 1, shellMix: 0.2 }, (m, t, x, v) => {
        m.scale.setScalar(R * (1.2 + 1.9 * x))
        v.gain.value = (1 - x) ** 1.5 * 1.3
      })
      sparks(c, 44 + 30 * tier, { speed: 13 })
      embers(c, 10 + 10 * tier)
      if (c.low) {
        smoke(c, 10 + 6 * tier, scale(pal.soot, 1.1), { low: true, speed: 1.5 })
        rocks(c, 10 + 12 * tier)
        if (tier) decal(CRACKS, pal, c.foot, R * 1.3, { life: 1.9, pace: 2.6, detail: 3.4, normal: c.face })
      }
    },
    leaves(c) {
      const { q, R, pal, tier } = c
      const tint = pal.leaf
      spray(LEAF, 130 + 60 * tier, () => [local(q, R * 0.4), dir(0.4).multiplyScalar(R * rnd(1.2, 4.6)), rnd(1, 3), rnd(0.035, 0.09), scale(tint[rnd(2) | 0], rnd(0.8, 1.2)), { drag: 2, fall: 1.2, floor: c.floor }])
      brush(SLASH, pal, { at: q, size: R * 1.35, life: 0.65, count: 13, girth: 0.08, dry: 0.6, cover: pal.dark ? 0.8 : 0.1 })
      brush(FLUNG, pal, { at: q, size: R * 1.2, life: 0.7, count: 14, girth: 0.07, spin: 2, dry: 0.8 })
      volume('blast', pal, { at: q, size: R * 1.35, life: 0.75 + 0.1 * R, swell: 10, smokey: pal.dark ? 0.9 : 0.15, cooling: 0.3, order: 2, mid: scale(pal.mid, 0.4), hot: scale(pal.hot, 0.4) })
      if (c.low) decal(GALE, pal, c.foot, R * 1.7, { life: 1.2, pace: 1.7 })
      sparks(c, 18)
    },
  }

  // A column of smoke that keeps standing over the crater.
  function plume(c, k) {
    const R = c.R,
      h = R * 2.1 * k
    volume('plume', c.pal, { at: V(c.q.x, c.floor + h, c.q.z), size: [R * 1.15, h, R * 1.15], life: 2.3 + 0.5 * R, order: 1, lean: rnd(-0.4, 0.4), smokey: 0.85 })
  }
  function twist(c, o) {
    volume('twister', c.pal, { ...o, at: V(c.foot.x, c.floor + o.high, c.foot.z), size: [o.wide * 1.5, o.high, o.wide * 1.5], order: 2, speed: 8, grain: 1.2 })
    brush(CYCLONE, c.pal, { at: c.foot, size: o.wide * 1.35, life: o.life, count: 18, girth: 0.06, reach: (o.high * 1.8) / (o.wide * 1.35), dry: 0.7, cover: o.smokey > 0.5 ? 0.4 : 0, mid: o.mid && scale(o.mid, 2) }, (m, t, x, v) => (v.gain.value = smooth(0, 0.2, x) * (1 - smooth(0.55, 1, x))))
  }
  function crawl(c, { life, reach, count }) {
    const { foot, floor } = { foot: c.foot, floor: c.ground }
    if (!c.low) return
    arcs(c.pal, { life, pace: 0.07, shape: (x, t) => (1 - x) * (kit.steady ? 0.8 : sin(t * 47) + sin(t * 31.3) > -0.7 ? 1 : 0.72) }, (path, age, x) => {
      for (let i = 0; i < count * (1 - 0.6 * x); i++) {
        const a = rnd(TAU),
          l = reach * rnd(0.45, 1),
          s = rnd(0.05, 0.4) * reach
        const p = V(foot.x + cos(a) * s, 0, foot.z + sin(a) * s),
          q = V(foot.x + cos(a + rnd(-0.7, 0.7)) * l, 0, foot.z + sin(a + rnd(-0.7, 0.7)) * l)
        p.y = floor(p.x, p.z) + 0.06
        q.y = floor(q.x, q.z) + 0.05
        path(p, q, { levels: 5, jag: 0.15, width: 0.022 + reach * 0.004, forks: 0.18, floor, power: rnd(0.5, 1) })
      }
    }, [foot])
  }
  // Thunder from the clouds, a few frames apart, on and around the target.
  function skyfall(c, n) {
    const { q, R, pal } = c
    for (let i = 0; i < n + 1; i++) {
      const at = i ? V(q.x + rnd(-1, 1) * R * 1.3, 0, q.z + rnd(-1, 1) * R * 1.3) : V(q.x, 0, q.z)
      at.y = c.ground(at.x, at.z)
      const from = V(at.x + rnd(-5, 5), at.y + 30, at.z + rnd(-5, 5))
      after(i * rnd(0.05, 0.13), () => {
        arcs(pal, { life: i ? 0.3 : 0.46, pace: 0.085, shape: (x) => (1 - x) ** 0.7 * 1.3 }, (path) => path(from, at, { levels: 6, jag: 0.09, width: (i ? 0.07 : 0.17) + R * 0.012, forks: 0.17, thin: -0.15 }), [from, at])
        lamp(at.clone().add(V(0, 1, 0)), pal.lamp, 26, 2, 0.24)
        star(at.clone().add(V(0, 0.4, 0)), pal, R * 1.2, 0.16)
      }, at, from)
    }
  }

  function describe(style, q, r, power, art, forward, normal) {
    const read = reading(style, art)
    const ground = kit.floor
    const floor = ground(q.x, q.z)
    const wall = normal && Math.abs(normal.y) < 0.6
    const c = {
      ...read, q: q.clone(), r, R: r * 1.06, power, forward, ground, floor,
      low: q.y - floor < max(1.1, r * 0.8) || wall,
      tier: rank(r, power, read.heavy),
      normal: normal?.clone(),
      face: wall ? normal.clone() : undefined,
    }
    c.foot = wall ? q.clone() : V(q.x, min(q.y, floor), q.z)
    // A blow landing on top of the camera keeps its drawing, not its glare.
    c.open = 0.34 + 0.66 * smooth(0.7, 2.6, u.eye.value.distanceTo(q) / c.R)
    if (read.kind === 'volley' || art?.hits > 1 || art?.count > 2) c.tier = min(c.tier, 2)
    if (kit.load > 90) c.tier = min(c.tier, 1)
    return c
  }
  function hit(style, q, r, power, art, forward, normal) {
    const c = describe(style, q, r, power, art, forward, normal)
    contact(c)
    if (c.tier > 2) {
      // The breath before the bang: one thin flash, then everything opens.
      star(c.q, c.pal, c.R * 3.4, 0.24)
      brush(SPOKES, c.pal, { at: c.q, size: c.R * 2.6, life: 0.5, count: 28, girth: 0.02, dry: 0.2 })
      after(0.18, () => wave(c.q, c.R * 4.4, 0.06, { life: 0.9, width: 0.7 }), c.q)
    }
    hits[c.family](c)
  }
  // Small secondary pops of the old engine (echoes, decoys, target boards).
  function pop(style, q, r) {
    // The rules add a splash at chest height to every binding: not to a low tide.
    if (calmed && calmed.now === kit.now.value && calmed.at.distanceTo(q) < 3) return
    const c = describe(style, q, r, 0.3)
    c.tier = 0
    lamp(c.q, c.pal.lamp, 3 + r * 4, 0.7, 0.4)
    star(c.q, c.pal, r * 1.3, 0.18)
    // A clone comes and goes in a puff: it must be gone before the blow it helps to land.
    if (c.family === 'smoke') return hits.smoke({ ...c, R: c.R * 0.6, brief: 0.5 })
    brush(SPOKES, c.pal, { at: c.q, size: r * 1.3, life: 0.32, count: 14, girth: 0.035, dry: 0.3 })
    brush(FLUNG, c.pal, { at: c.q, size: r, life: 0.5, count: 9, girth: 0.07, dry: 0.6 })
    embers(c, 14)
    sparks(c, 12)
  }

  // ---- Techniques without a projectile -------------------------------------
  function beam(art, from, to, life, anchor) {
    const { pal, family, kind, element } = reading(art.effect ?? art.style, art)
    const a = from.clone(),
      b = to.clone(),
      d = V()
    if (kind === 'strike') return cut(art, a, b, life)
    if (art.knee) return stream(a, b)
    const thick = clamp((art.radius || 2) * 0.13, 0.16, 0.5)
    const turn = V(0, 0, 1)
    const place = (m) => {
      d.subVectors(b, a)
      m.position.copy(a)
      m.quaternion.setFromUnitVectors(turn, d.clone().normalize())
    }
    // Both ends are shared by every layer below: moved once per frame.
    play(life, () => anchor?.(a), null, [a, b])
    const grow = (x) => smooth(0, 0.14, x)
    const swell = (x) => sin(PI * min(1, x)) ** 0.5
    if (family !== 'bolt' || element === 'prism')
      volume('lance', pal, { life, order: 3, girth: thick, flow: 1.4, knots: 3, cover: pal.dark ? 1 : 0.3 }, (m, t, x, v) => {
        place(m)
        v.reachZ.value = max(0.05, d.length() * grow(x))
        v.girth.value = thick * (0.35 + 0.65 * swell(x))
        v.gain.value = swell(x) * 1.1
      })
    brush(COIL, pal, { life, count: 14, girth: thick * 0.34, reach: 1, spin: 1, dry: 0.6 }, (m, t, x, v) => {
      place(m)
      m.scale.setScalar(thick * 1.7)
      v.reachS.value = (d.length() * grow(x)) / (thick * 1.7)
      v.gain.value = swell(x)
    })
    if (family === 'bolt' || family === 'beast' || family === 'orb')
      arcs(pal, { life, pace: 0.04, shape: (x) => swell(x) * 1.2 }, (path, t, x) => {
        const end = a.clone().lerp(b, grow(x))
        const main = family === 'bolt'
        for (let i = 0; i < (main ? 4 : 2); i++) path(a, end, { levels: 6, jag: main && !i ? 0.045 : 0.085, width: main && !i ? 0.1 : 0.035, forks: 0.16, thin: 0.1 })
      }, [])
    lamp(a, pal.lamp, 9, 0.6, life, swell, true)
    lamp(b, pal.lamp, 14, 0.9, life, (x) => swell(x) * grow(x), true)
    star(a, pal, thick * 3.4, 0.2)
    wave(a, 2.2, 0.035, { life: 0.35, width: 0.3 })
    dim(0.3, pal, { rise: 0.06, hold: life * 0.6, fall: 0.6 })
    spray(family === 'water' ? DROP : EMBER, 60, (f) => {
      const p = a.clone().lerp(b, rnd())
      return [p, dir(0.2).multiplyScalar(rnd(0.6, 2.8)), rnd(0.4, 1.1), rnd(0.02, 0.05), family === 'water' ? [0.8, 1.4, 1.7] : mix(pal.mid, pal.hot, rnd(0.5)), { drag: 1.5, fall: family === 'water' ? 8 : -0.5, wait: rnd(life * 0.6), floor: kit.floor(p.x, p.z) }]
    })
  }
  // Water that runs along the ground, from the feet of one to those of the other.
  let calmed = null
  function stream(a, b) {
    const { pal } = reading('water')
    const n = clamp(Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 0.9), 2, 14)
    for (let i = 1; i < n; i++) {
      const p = a.clone().lerp(b, i / n)
      p.y = kit.floor(p.x, p.z) + 0.02
      after(0.016 * i, () => {
        decal(WET, pal, p, rnd(0.6, 0.85), { life: rnd(1, 1.5), pace: 4 })
        spray(DROP, 9, () => [V(p.x + rnd(-0.35, 0.35), p.y + 0.05, p.z + rnd(-0.35, 0.35)), V((b.x - a.x) * 0.16 + rnd(-0.5, 0.5), rnd(0.8, 1.9), (b.z - a.z) * 0.16 + rnd(-0.5, 0.5)), rnd(0.3, 0.55), rnd(0.018, 0.045), [0.8, 1.3, 1.5], { drag: 0.8, fall: 9, floor: p.y }])
      }, p)
    }
  }
  // Half a metre of water, no more: it holds the legs and shuts nobody in.
  function tide(art, at, life, yaw, pal) {
    const R = clamp((art.radius || 2.5) * 1.12, 1.6, 5),
      high = 0.5
    calmed = { at: at.clone(), now: kit.now.value }
    decal(WET, pal, at, R * 1.02, { life: life + 1.7, pace: 2.6 })
    volume('tide', pal, { at, size: [R, high, R], life, order: 1, wide: R, high, flood: 0, front: 0 }, (m, t, x, v) => {
      m.rotation.y = yaw + PI
      v.front.value = smooth(0, 0.42, t)
      // It comes in at once, breathes a little, then sinks into the street.
      v.flood.value = (0.35 + 0.65 * smooth(0.02, 0.36, t)) * (1 + 0.03 * sin(t * 5)) * (1 - 0.93 * smooth(life - 0.5, life, t))
      v.gain.value = 1 - smooth(life - 0.16, life, t)
    })
    // Low splashes: at the shore when it arrives, then around the legs.
    const ring = (n, r0, r1, wait, lift) =>
      spray(DROP, n, (f) => {
        const a = f * TAU + rnd(0.3),
          r = rnd(r0, r1)
        return [V(at.x + cos(a) * r, at.y + rnd(0.2, high), at.z + sin(a) * r), V(cos(a) * rnd(0.3, 1.1) - sin(a) * 0.9, rnd(0.5, lift), sin(a) * rnd(0.3, 1.1) + cos(a) * 0.9), rnd(0.3, 0.6), rnd(0.014, 0.04), [0.8, 1.3, 1.5], { drag: 0.6, fall: 9.5, floor: at.y, wait: wait + rnd(0.12) }]
      })
    ring(46, R * 0.55, R * 0.9, 0.2, 1.7)
    for (let s = 0.35; s < life - 0.5; s += 0.32) ring(10, 0.25, 0.6, s, 1.3)
    lamp(V(at.x, at.y + 0.5, at.z), pal.lamp, 2.2, 1, life, (x) => (1 - x) ** 0.5)
  }
  function cut(art, a, b, life) {
    const { pal } = reading(art.effect ?? art.style, art)
    const r = clamp((art.radius || 1.4) * 0.7, 0.7, 1.7)
    brush(SLASH, pal, { at: b, size: r, life: life + 0.12, count: 5, girth: 0.12, dry: 0.4 })
    lamp(b, pal.lamp, 7, 0.5, 0.3)
    star(b, pal, r * 1.2, 0.14)
  }

  // Domes, prisons, storms and walls. "follow" keeps a guard on its caster.
  function field(art, q, life, yaw, follow) {
    const read = reading(art.effect ?? art.style, art)
    const { pal, family, kind } = read
    const at = q.clone()
    const floor = kit.floor
    at.y = kind === 'guard' ? q.y : min(q.y, floor(q.x, q.z) + 0.02)
    const r = kind === 'guard' ? 1.55 : kind === 'wall' ? 2.4 : clamp(art.radius || 2.4, 1, 9)
    const c = { ...read, q: V(at.x, at.y + 0.3, at.z), foot: at, floor: at.y, ground: floor, R: r, r, low: true, tier: rank(r, art.power ?? 0.5, read.heavy) }
    const solid = ['earth', 'wood', 'sand', 'ice'].includes(family)
    const keep = (x) => smooth(0, 0.08, x) * (1 - smooth(0.86, 1, x))
    if (kind === 'guard') {
      volume('shell', pal, { life, order: 3, size: r, weave: solid ? 3 : family === 'mind' || family === 'light' ? 1 : 2, rim: 2.2, fill: 0.5, floorY: -0.62 }, (m, t, x, v) => {
        m.position.copy(follow || at)
        m.position.y += 0.92
        m.scale.setScalar(r * smooth(0, 0.05, x) * (1 + 0.012 * sin(t * 9)))
        v.gain.value = keep(x) * (solid ? 0.3 : 0.62)
      })
      const ring = decal(SEAL, pal, at, r * 1.25, { life, pace: 3, detail: 4, cover: 0.5 }, (m, t, x, v) => {
        if (follow) m.position.copy(follow)
        v.gain.value = keep(x)
      })
      brush(RISING, pal, { life, count: 16, girth: 0.035, size: r * 0.95, reach: 1.1, dry: 0.5 }, (m, t, x, v) => {
        m.position.copy(follow || at)
        v.gain.value = keep(x) * 0.7
      })
      lamp(follow || at, pal.lamp, 5, 1, life, keep, !!follow)
      wave(V(at.x, at.y + 1, at.z), 2.6, 0.04, { life: 0.4, width: 0.3 })
      return ring
    }
    if (kind === 'wall') {
      decal(CRACKS, pal, at, 2.9, { life: min(life, 3), pace: 3, detail: 4 })
      smoke(c, 18, solid ? scale(pal.soot, 1.1) : [0.6, 0.62, 0.66], { low: true, speed: 0.7 })
      rocks(c, 20)
      if (!solid) {
        const side = V(cos(yaw), 0, -sin(yaw))
        brush(RISING, pal, { at, life, count: 26, girth: 0.07, size: 1.9, reach: 1.25, dry: 0.7 }, (m, t, x, v) => (v.gain.value = keep(x)))
        volume('shell', pal, { at: at.clone().addScaledVector(side, 0), life, order: 3, size: 2.5, weave: family === 'orb' ? 1 : 2, rim: 1.6, fill: 0.7, floorY: 0 }, (m, t, x, v) => {
          m.scale.set(2.4, 2.4 * smooth(0, 0.08, x), 0.9)
          m.rotation.y = yaw
          v.gain.value = keep(x) * 0.8
        })
      }
      lamp(V(at.x, at.y + 1, at.z), pal.lamp, 6, 1, min(life, 1.4))
      jolt(0.05)
      return
    }
    if (kind === 'bind' && art.knee) return tide(art, at, life, yaw, pal)
    if (kind === 'bind') {
      const R = clamp(r * 0.55, 0.9, 1.9)
      decal(family === 'shadow' ? SHADE : SEAL, pal, at, family === 'shadow' ? r : R * 1.7, { life, pace: 2.6, detail: 4, cover: 0.6 })
      if (family === 'bolt') crawl(c, { life, reach: r, count: 6 })
      brush(CYCLONE, pal, { at, life, count: solid ? 12 : 18, girth: 0.05, size: R, reach: 2.1 / R, spin: 0.8, dry: 0.5, cover: pal.dark ? 0.8 : 0 }, (m, t, x, v) => (v.gain.value = keep(x) * 0.9))
      if (family === 'shadow')
        brush(RISING, pal, { at, life, count: 26, girth: 0.12, size: R * 0.85, reach: 1.5, dry: 0.6, cover: 0.95, deep: [0, 0, 0.004], mid: [0.01, 0.008, 0.035], hot: [0.1, 0.08, 0.34] }, (m, t, x, v) => (v.gain.value = keep(x)))
      else volume('shell', pal, { at: V(at.x, at.y + 0.95, at.z), life, order: 3, size: R, weave: 2, rim: 2.6, fill: 0.25, floorY: -0.95 / R }, (m, t, x, v) => (v.gain.value = keep(x) * 0.6))
      spray(GATHER, 50, () => [dir(0.3).multiplyScalar(R * rnd(1.6, 3)).add(V(at.x, at.y + 1, at.z)), V(at.x, at.y + 1, at.z), rnd(0.3, 0.7), rnd(0.014, 0.03), pal.mid, { wait: rnd(0.5), drag: 1 }])
      lamp(V(at.x, at.y + 1, at.z), pal.lamp, 7, 0.8, life, keep)
      return
    }
    if (kind === 'blink') {
      hits.smoke({ ...c, R: 1.1, pal: { ...pal, soot: solid ? pal.soot : mix(pal.soot, [0.8, 0.84, 0.9], 0.6) } })
      brush(SPOKES, pal, { at: V(at.x, at.y + 0.9, at.z), size: 1.7, life: 0.3, count: 16, girth: 0.03 })
      return
    }
    // Bursts around the caster and storms on a distant point.
    const wait = kind === 'burst' ? 0.19 : /meteorit|chibaku/.test(art.label || '') ? 0.79 : 0.24
    decal(SEAL, pal, at, r * 0.95, { life: wait + 0.9, pace: 5, detail: 4 + r * 0.4, cover: 0.55 })
    spray(GATHER, 40 + 14 * r, () => {
      const p = dir(0.5).multiplyScalar(r * rnd(0.8, 1.5)).add(at)
      p.y = max(p.y, at.y + 0.1)
      return [p, V(at.x, at.y + 0.7, at.z), rnd(0.18, wait + 0.12), rnd(0.02, 0.04), mix(pal.mid, pal.hot, rnd(0.6)), { drag: 1 }]
    })
    if (c.tier > 1) dim(0.5, pal, { rise: 0.1, hold: wait, fall: 0.8 })
    lamp(V(at.x, at.y + 0.8, at.z), pal.lamp, 5 + r * 2, 1, wait + 0.2, (x) => x * x)
    if (art.pull) {
      const heart = V(at.x, at.y + 1.3, at.z)
      hits.void({ ...c, q: heart, R: r * 0.8, pal: pal.dark ? pal : { ...pal } })
    } else if (family === 'wind' || /tornade|tourbillon|ouragan/.test(art.label || '')) twist(c, { life: life + 0.5, high: r * 0.9, wide: r * 0.6, smokey: 0.3 })
  }

  // Transformations: the air bursts outward, then an aura keeps climbing.
  function surge(art, p, yaw, scaleBy = 1) {
    const read = reading(art.effect ?? art.style, art)
    const { heavy } = read
    const pal = art.color === undefined ? read.pal : cloth(art.color, read.pal)
    const q = V(p.x, p.y + 0.9 * scaleBy, p.z)
    const R = (heavy ? 3.4 : 2.3) * scaleBy
    const c = { ...read, pal, q, R, r: R, floor: p.y, foot: p.clone(), ground: kit.floor, low: true, tier: heavy ? 3 : 2 }
    volume('shell', pal, { at: q, life: 0.6, order: 3, size: 1, weave: 0, rim: 2.2 }, (m, t, x, v) => {
      m.scale.setScalar(R * (0.25 + 1.3 * sqrt(x)))
      v.gain.value = (1 - x) ** 1.5 * 1.3
    })
    volume('twister', pal, { at: V(p.x, p.y + R * 1.1, p.z), size: [R * 0.8, R * 1.1, R * 0.8], life: 1.5, order: 2, speed: 11, smokey: 0.16, grain: 1.2 })
    brush(RISING, pal, { at: p, life: 1.8, count: 28, girth: 0.055, size: R * 0.5, reach: 2.2, dry: 0.55 }, (m, t, x, v) => (v.gain.value = smooth(0, 0.08, x) * (1 - x)))
    brush(FLUNG, pal, { at: q, life: 0.8, count: 18, girth: 0.08, size: R * 1.1, spin: 1.6, dry: 0.7 })
    decal(SEAL, pal, p, R * 1.15, { life: 2.1, pace: 3, detail: 5, cover: 0.5 })
    decal(CRACKS, pal, p, R * 1.25, { life: 2.8, pace: 2.4, detail: 3.8 })
    decal(RING, pal, p, R * 2, { life: 0.8, pace: 2.4 })
    crawl(c, { life: 1.3, reach: R * 1.3, count: 5 })
    embers(c, 90, { lift: 1.2, speed: 1.9 })
    smoke(c, 16, [0.6, 0.6, 0.64], { low: true, speed: 1.4 })
    rocks(c, 26)
    lamp(q, pal.lamp, 26, 1.4, 1.5)
    wave(q, R * 2.6, 0.075, { life: 0.6, width: 0.5 })
    dim(heavy ? 0.66 : 0.48, pal, { rise: 0.08, hold: 0.45, fall: 0.9 })
    jolt(heavy ? 0.12 : 0.07)
  }
  function aura(art, root, life) {
    const { pal, family } = reading(art.effect ?? art.style, art)
    const heal = art.kind === 'heal'
    const keep = (x) => smooth(0, 0.04, x) * (1 - smooth(0.93, 1, x))
    const own = [
      brush(RISING, pal, { life, count: heal ? 20 : 12, girth: heal ? 0.04 : 0.032, size: 0.78, reach: 1.7, dry: 0.5 }, (m, t, x, v) => {
        m.position.copy(root.position)
        v.gain.value = keep(x) * (heal ? 1 : 0.62)
      }),
    ]
    const l = lamp(root.position, pal.lamp, heal ? 4.2 : 2.6, 0.9, life, (x, t) => keep(x) * (0.85 + 0.15 * sin(t * 7)), true)
    let debt = 0
    own.push(
      play(life, (age, x, dt) => {
        debt += dt * (heal ? 34 : 20)
        while (debt > 1) {
          debt--
          const a = rnd(TAU),
            r = rnd(0.3, 0.85)
          spray(EMBER, 1 / kit.few, () => [V(root.position.x + cos(a) * r, root.position.y + rnd(0.05, 0.6), root.position.z + sin(a) * r), V(0, rnd(0.7, 1.9), 0), rnd(0.6, 1.4), rnd(0.014, 0.034), mix(pal.mid, pal.hot, rnd(0.5)), { drag: 0.5, fall: -0.4 }])
        }
      }),
    )
    if (heal || art.kind === 'sense') {
      own.push(decal(heal ? BLOOM : SEAL, pal, root.position, 1.7, { life: min(life, 2.4), pace: 2, detail: 4 }, (m) => m.position.copy(root.position)))
      if (!heal) {
        const q = root.position.clone().add(V(0, 1, 0))
        volume('shell', pal, { at: q, life: 1.1, order: 3, weave: 1, rim: 2.4 }, (m, t, x, v) => {
          m.scale.setScalar(1 + 13 * x)
          v.gain.value = (1 - x) ** 1.6 * 0.8
        })
        wave(q, 13, 0.05, { life: 1.1, width: 0.8 })
      }
    }
    return () => {
      for (const f of own) kit.finish(f)
      kit.unlamp(l)
    }
  }
  function arrival(art, q, yaw, r) {
    const { pal } = reading(art.effect ?? art.style, art)
    const at = V(q.x, kit.floor(q.x, q.z), q.z)
    const white = { deep: [0, 0, 0], mid: [0.2, 0.2, 0.22], hot: [1.1, 1.1, 1.15], soot: [0.92, 0.94, 0.98] }
    decal(SEAL, pal, at, r * 2.1, { life: 2.4, pace: 3.4, detail: 6, cover: 0.75 })
    volume('blast', pal, { at: V(at.x, at.y + r * 0.7, at.z), size: r * 2.1, life: 1.5 + 0.16 * r, swell: 9, cooling: 0.12, order: 2, ...white })
    const c = { q: V(at.x, at.y + 0.5, at.z), R: r * 1.3, floor: at.y, foot: at, ground: kit.floor, low: true, pal, tier: 1 }
    smoke(c, 26, [0.9, 0.92, 0.96], { low: true, speed: 1.5, life: 2.4 })
    embers(c, 30)
    brush(SPOKES, pal, { at: c.q, size: r * 1.9, life: 0.4, count: 18, girth: 0.03 })
    lamp(c.q, pal.lamp, 12 + r * 3, 1, 0.8)
    wave(c.q, r * 3, 0.06, { life: 0.5, width: 0.4 })
    decal(RING, pal, at, r * 2.6, { life: 0.7, pace: 2.4 })
    dim(0.32, pal, { rise: 0.05, hold: 0.25, fall: 0.6 })
    jolt(0.05)
  }
  function travel(art, from, to) {
    const { pal } = reading(art.effect ?? art.style, art)
    const a = V(from.x, from.y + 0.9, from.z),
      b = V(to.x, to.y + 0.9, to.z)
    const l = a.distanceTo(b)
    if (l < 0.3) return
    const n = min(60, 14 + l * 4)
    spray(STREAK, n, () => {
      const p = a.clone().lerp(b, rnd()).add(V(rnd(-0.35, 0.35), rnd(-0.75, 0.7), rnd(-0.35, 0.35)))
      return [p, b.clone().sub(a).normalize().multiplyScalar(rnd(5, 15)), rnd(0.16, 0.42), rnd(0.012, 0.03), mix(pal.mid, pal.hot, rnd(0.5)), { drag: 4 }]
    })
    arcs(pal, { life: 0.24, pace: 0.05 }, (path) => path(a, b, { levels: 5, jag: 0.05, width: 0.045, forks: 0.08 }), [a, b])
    lamp(b, pal.lamp, 7, 0.7, 0.35)
    wave(b, 1.9, 0.04, { life: 0.35, width: 0.25 })
  }
  function vortex(q, r, pal0, life = 1) {
    const pal = reading(pal0 || 'chakra').pal
    brush(GATHERING, pal, { at: q, size: r * 0.8, life, count: 20, girth: 0.05, spin: 1.5 }, (m, t, x, v) => (v.gain.value = sin(PI * x)))
  }
  return { shot, hit, pop, beam, field, surge, aura, arrival, travel, vortex }
}
