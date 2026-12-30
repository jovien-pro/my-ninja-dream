import { BufferAttribute, Group } from 'three'
import { Batch, V, array, tint, clamp, TAU, sin, cos, PI, CLIFF, CLOTH } from './geo.js'
import { blend } from './trees.js'

// One mesh per species. Only the terrain sampler chooses the scale, yaw and
// density. A short local sequence keeps the template independent of tile order.
const seeds = {
  fern: 126,
  bramble: 802,
  blossoms: 94,
  sedge: 867,
  grit: 270,
  basalt: 461,
  ochre: 247,
  shale: 433,
  tuft: 141,
  straw: 22,
  wheatgrass: 299,
  fescue: 984,
  brush: 37,
  boulder: 453,
  rime: 612,
  millet: 178,
  reed: 340,
  yucca: 725,
  heather: 519,
}
const spiral = 2.39996323,
  flexible = 18,
  stony = 26
const pair = [-1, 1]
const up = V(0, 1, 0)
const radial = (a, r = 1, y = 0) => V(r * sin(a), y, r * cos(a))
const offset = (p, axis, distance) => p.clone().addScaledVector(axis, distance)

export function understory(type, mat) {
  let seed = seeds[type]
  if (!seed) throw new RangeError('Unknown understory species: ' + type)
  function random(a, b) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return a + ((b - a) * seed) / 4294967296
  }
  const b = new Batch(true)
  // The flexible material bends in the vertex shader. Leaves carry a
  // longitudinal UV for the midrib and feathering of the tip.
  function vertex(p, n, c, u, v) {
    const k = b.p.length / 3
    b.uvs ??= []
    while (b.uvs.length < k * 2) b.uvs.push(0, 0)
    b.uvs.push(u, v)
    b.add(p, n, c, flexible)
    return k
  }
  // A curved ribbon that narrows to a point: 2n - 1 triangles.
  function ribbon(path, n, side, width, root, light, twist = 0) {
    const cross = side.clone()
    for (let i = 0; i <= n; i++) {
      // Joints crowd towards the tip, where the bend is sharpest.
      const t = (i / n) ** 0.8,
        p = path(t)
      const along = path(Math.min(1, t + 0.02)).sub(path(Math.max(0, t - 0.02))).normalize()
      const w = cross.copy(side).applyAxisAngle(along, twist * t)
      const normal = along.clone().cross(w)
      if (normal.y < 0) normal.negate()
      normal.y += 0.7
      normal.normalize()
      const c = tint(blend(root, light, Math.min(1, t * 1.25)), 0.72 + 0.38 * t)
      if (i === n) {
        const k = vertex(p, normal, c, 0.5, 1)
        b.idx.push(k - 2, k - 1, k)
        return
      }
      const k = vertex(offset(p, w, -width(t)), normal, c, 0, t)
      vertex(offset(p, w, width(t)), normal, c, 1, t)
      if (i) b.idx.push(k - 2, k - 1, k + 1, k - 2, k + 1, k)
    }
  }
  // A small leaf in two halves, folded along its midrib.
  function leaf(foot, tip, side, w, n, dark, light, belly = 0.45) {
    const m = foot.clone().lerp(tip, belly),
      fold = offset(m, n, -w * 0.22)
    const k = vertex(foot, n, dark, 0.5, 0)
    vertex(offset(fold, side, -w), offset(n, side, -0.35).normalize(), light, 0, 0.5)
    vertex(offset(fold, side, w), offset(n, side, 0.35).normalize(), light, 1, 0.5)
    vertex(tip, n, tint(light, 1.1), 0.5, 1)
    b.idx.push(k, k + 1, k + 3, k, k + 3, k + 2)
  }
  function berry(p, r, c) {
    for (let k = 0; k < 4; k++)
      for (const s of pair) {
        const d = [radial((k * TAU) / 4), radial(((k + 1) * TAU) / 4), V(0, s * 1.2, 0)],
          at = d.map((v) => vertex(offset(p, v, r), v.normalize(), tint(c, 1 + 0.3 * v.y), 0.5, 0))
        b.idx.push(at[0], at[s > 0 ? 1 : 2], at[s > 0 ? 2 : 1])
      }
  }
  // Grass grows in an arc: it rises first and gives way towards the tip.
  const arc = (a, foot, reach, h, bow, drift = 0) => (t) =>
    radial(a + drift * t, foot + reach * t ** 1.5, -0.05 + (h + 0.05) * (t * (1 + bow) - bow * t * t))
  function grass({ count, foot, reach, h, bow, w, n, root, light, twist = 0.5 }) {
    for (let j = 0; j < count; j++) {
      const q = Math.sqrt((j + 0.3) / count),
        a = j * spiral + random(-0.3, 0.3)
      const tall = h * (1.06 - 0.4 * q ** 2) * random(0.8, 1.06),
        girth = w * random(0.75, 1.15),
        k = random(0.86, 1.16)
      ribbon(
        arc(a, foot * q, reach * q * random(0.8, 1.1), tall, bow * (0.5 + q) * random(0.7, 1.25), random(-0.3, 0.3)),
        n,
        radial(a + PI / 2 + random(-0.5, 0.5)),
        (t) => girth * (0.62 + 1.1 * t * (1 - t)) * (1 - t ** 3),
        tint(root, k),
        tint(light, k),
        random(-twist, twist),
      )
    }
  }

  function fern() {
    // A shuttlecock of fronds, each cut into close pairs of narrow leaflets.
    for (let j = 0; j < 11; j++) {
      const age = (j + 0.6) / 11,
        a = j * spiral + random(-0.15, 0.15),
        side = radial(a + PI / 2)
      const reach = (0.16 + 0.42 * age) * random(0.92, 1.06),
        h = (0.72 - 0.3 * age) * random(0.92, 1.05),
        path = arc(a, 0.035, reach, h, 0.55 + 0.9 * age, random(-0.2, 0.2))
      const dark = tint(blend(0x6d9a35, 0x4c7d30, age), random(0.92, 1.1)),
        light = blend(0xa9ca52, 0x7aa83f, age)
      ribbon(path, 5, side, (t) => 0.0085 * (1 - 0.8 * t), 0x7c6a3a, dark)
      const pairs = 15
      for (let k = 0; k < pairs; k++) {
        const t = 0.2 + (0.79 * k) / (pairs - 1),
          foot = path(t),
          ahead = path(Math.min(1, t + 0.04)).sub(path(t - 0.04)).normalize()
        const n = V().crossVectors(ahead, side)
        if (n.y < 0) n.negate()
        // Longest a third of the way up, dwindling to nothing at the tip.
        const span = 0.17 * sin(PI * (0.2 + 0.8 * ((k + 0.6) / pairs) ** 0.8)) ** 0.85 * (0.8 + 0.35 * age)
        for (const s of pair) {
          const tip = offset(foot, side, s * span * 0.95).addScaledVector(ahead, span * 0.34)
          tip.y -= span * 0.22
          leaf(foot, tip, ahead, 0.0185 * (0.65 + 2.2 * span), offset(n, side, 0.3 * s).add(up).normalize(), tint(dark, 0.9), tint(light, (0.82 + 0.22 * t) * random(0.94, 1.06)), 0.36)
        }
      }
    }
    // Young fronds still rolled into croziers.
    for (let j = 0; j < 4; j++) {
      const a = j * 1.7 + 0.5,
        h = random(0.2, 0.34),
        f = radial(a),
        side = radial(a + PI / 2)
      const path = (t) => {
        const c = clamp((t - 0.45) / 0.55) * 5.2,
          r = 0.036 * (1 - 0.13 * c)
        const p = radial(a, 0.05 + 0.03 * t, h * Math.min(1, t / 0.45) - 0.04)
        return t < 0.45 ? p : p.addScaledVector(f, r * (1 - cos(c))).add(V(0, r * sin(c), 0))
      }
      ribbon(path, 9, side, (t) => 0.011 * (1 - 0.3 * t), 0x8a7240, 0xa7bf5c)
    }
  }

  function bramble() {
    // Long canes leap up, arch over and bow back to the ground to root.
    for (let j = 0; j < 9; j++) {
      const q = (j + 0.5) / 9,
        a = j * spiral + random(-0.2, 0.2),
        side = radial(a + PI / 2)
      const reach = (0.42 + 0.5 * q) * random(0.9, 1.04),
        h = (1.36 - 0.66 * q) * random(0.94, 1.06),
        fall = 0.68 + 0.27 * q,
        curl = random(-0.5, 0.5)
      const path = (t) => radial(a + curl * t * t, 0.075 + reach * t ** 1.15, -0.1 + (h + 0.1) * sin(PI * fall * t) ** 0.85)
      const points = array(6, (i) => path(i / 5))
      b.pipe(points, [0.019, 0.016, 0.013, 0.01, 0.007, 0.003], (i, k) => blend(0x7a4a3c, 0x7f8f44, k / 5), flexible, 3)
      for (let i = 0; i < 10; i++) {
        const t = 0.2 + 0.078 * i,
          s = i % 2 ? 1 : -1,
          p = path(t),
          ahead = path(t + 0.03).sub(path(t - 0.03)).normalize()
        const out = offset(ahead, side, s * random(0.9, 1.7))
        out.y = 0.18 + 0.2 * random(-1, 1)
        out.normalize()
        const cross = V().crossVectors(out, up).normalize(),
          n = V().crossVectors(cross, out).normalize(),
          size = random(0.18, 0.25) * (1.1 - 0.38 * t)
        const hub = offset(p, out, size * 0.32),
          dark = tint(0x456f2c, random(0.88, 1.12)),
          light = tint(i % 5 === 2 ? 0x9fb552 : 0x6f9b3e, random(0.88, 1.12))
        // Three leaflets on a stalk, whitish green where they catch the light.
        for (const turn of [-1.15, 0, 1.15]) {
          const d = out.clone().multiplyScalar(cos(turn)).addScaledVector(cross, sin(turn)),
            long = size * (turn ? 0.86 : 1.1),
            tip = offset(hub, d, long)
          tip.y -= long * 0.3
          leaf(turn ? hub : p, tip, V().crossVectors(d, n).normalize(), long * 0.33, offset(n, d, 0.25).normalize(), dark, light, turn ? 0.45 : 0.58)
        }
      }
      // Fruit ripens from red to black in hanging clusters.
      if (j % 3 !== 1)
        for (let i = 0; i < 2; i++) {
          const p = path(0.62 + 0.2 * i)
          p.y -= 0.05
          berry(p, 0.038, (i + j) % 3 ? 0x5a2f50 : 0xc9453c)
        }
    }
  }

  function bloom(head, n, kind, size, c) {
    const x = V(n.z, 0, -n.x)
    if (x.lengthSq() < 0.01) x.set(1, 0, 0)
    x.normalize()
    const y = V().crossVectors(n, x)
    const at = (a, r, h) => offset(offset(head, x, r * sin(a)), y, r * cos(a)).addScaledVector(n, h)
    const petals = kind === 'daisy' ? 11 : 5
    for (let i = 0; i < petals; i++) {
      const a = (i * TAU) / petals,
        half = kind === 'daisy' ? 0.2 : 0.56
      const lift = kind === 'daisy' ? [0, 0.06, -0.06] : [-0.25, 0.28, 0.42]
      const k = vertex(at(a, size * 0.12, size * lift[0]), n, tint(c, 0.8), 0.5, 0)
      vertex(at(a - half, size * 0.74, size * lift[1]), n, c, 0, 0.3)
      vertex(at(a, size, size * lift[2]), n, tint(c, 1.06), 0.5, 0.3)
      vertex(at(a + half, size * 0.74, size * lift[1]), n, c, 1, 0.3)
      b.idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
    // A domed heart.
    const r = size * (kind === 'daisy' ? 0.3 : 0.2),
      heart = kind === 'daisy' ? 0xf0b02c : 0x6f5b2e,
      top = vertex(offset(head, n, size * 0.2), n, tint(heart, 1.12), 0.5, 0)
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6
      vertex(at(a, r, size * 0.07), at(a, 0.7, 0.7).sub(head).normalize(), heart, 0.5, 0)
      b.idx.push(top, top + 1 + i, top + 1 + ((i + 1) % 6))
    }
  }
  function wildflowers() {
    grass({ count: 9, foot: 0.05, reach: 0.17, h: 0.23, bow: 0.5, w: 0.011, n: 3, root: 0x5b7d30, light: 0x9cba50 })
    const plan = ['daisy', 'cup', 'spike', 'daisy', 'spike', 'cup', 'daisy', 'spike']
    plan.forEach((kind, j) => {
      const a = j * spiral + 0.4,
        h = kind === 'spike' ? random(0.42, 0.55) : random(0.3, 0.48)
      const path = arc(a, 0.03, 0.05 + 0.17 * Math.sqrt((j + 0.5) / 8), h, 0.12, random(-0.2, 0.2))
      const side = radial(a + PI / 2)
      ribbon(path, 3, side, (t) => 0.0068 * (1 - 0.5 * t), 0x587a2c, 0x86a546)
      for (let i = 0; i < 3; i++) {
        const t = 0.14 + 0.17 * i,
          p = path(t),
          d = radial(a + 1.2 + i * 2.4, 1, 0.75).normalize(),
          size = 0.125 - 0.025 * i
        leaf(p, offset(p, d, size), radial(a + 1.2 + i * 2.4 + PI / 2), kind === 'spike' ? 0.011 : 0.022, offset(up, d, 0.4).normalize(), 0x567c2e, 0x86aa44)
      }
      if (kind === 'spike') {
        const c = j % 2 ? 0xa48be0 : 0xc79ae6
        // Bells whorl around the upper third and shrink into buds.
        for (let i = 0; i < 15; i++) {
          const t = 0.52 + 0.034 * i,
            p = path(Math.min(t, 1)),
            u = i * spiral,
            size = 0.047 * (1.12 - 0.052 * i)
          const d = radial(u, 1, 0.42 - 0.03 * i).normalize()
          leaf(p, offset(p, d, size * 1.25), radial(u + PI / 2), size * 0.52, offset(up, d, 0.8).normalize(), tint(c, 0.72), tint(c, 0.95 + 0.018 * i), 0.62)
        }
      } else {
        const n = radial(a, 0.55, 1).normalize()
        bloom(offset(path(1), n, 0.004), n, kind, kind === 'daisy' ? random(0.058, 0.07) : random(0.044, 0.052), kind === 'daisy' ? 0xfff6ea : j % 4 === 1 ? 0xf39a86 : 0xffd77a)
      }
    })
  }

  function sedge() {
    // An arching fountain. Brown spikelets nod on three stiffer stems.
    grass({ count: 17, foot: 0.05, reach: 0.36, h: 0.42, bow: 1.3, w: 0.0125, n: 4, root: 0x5f7a30, light: 0xa6bd55 })
    for (let j = 0; j < 3; j++) {
      const a = j * 2.1 + 0.6,
        path = arc(a, 0.02, 0.17, 0.56 - 0.05 * j, 0.4)
      ribbon(path, 2, radial(a + PI / 2), () => 0.0045, 0x6d8038, 0xa8a35a)
      const p = path(0.98),
        d = radial(a, 0.6, -0.5).normalize()
      leaf(path(0.86), offset(p, d, 0.03), radial(a + PI / 2), 0.014, radial(a, 0.6, 0.8), 0x7a5a34, 0xb48a52)
      leaf(path(0.7), offset(path(0.78), d, 0.035), radial(a + PI / 2), 0.011, radial(a, 0.6, 0.8), 0x7a5a34, 0xb48a52)
    }
  }
  function wheat() {
    for (let j = 0; j < 5; j++) {
      const a = j * 1.257 + random(-0.3, 0.3),
        side = radial(a + PI / 2),
        path = arc(a, 0.03, 0.09 + 0.1 * random(0.4, 1.1), random(0.4, 0.46), 0.18, random(-0.3, 0.3))
      ribbon(path, 2, side, (t) => 0.007 - 0.002 * t, 0xa58a45, 0xdcbb62)
      // A plump bearded ear, seen from any side.
      const foot = path(0.86),
        d = path(1).sub(foot).normalize()
      d.addScaledVector(radial(a), 0.25).normalize()
      const tip = offset(foot, d, 0.135)
      for (const s of [side, V().crossVectors(d, side).normalize()]) leaf(foot, tip, s, 0.021, offset(up, radial(a), 0.4).normalize(), 0xb98f42, 0xefcf7c)
      for (const s of pair) {
        const p = offset(foot, d, 0.07)
        b.tri(offset(p, side, 0.004 * s), offset(p, side, 0.016 * s), offset(offset(p, d, 0.15), side, 0.045 * s), 0xe9cd83, flexible)
      }
    }
    grass({ count: 3, foot: 0.05, reach: 0.27, h: 0.25, bow: 0.8, w: 0.012, n: 3, root: 0x9a8440, light: 0xd1b562 })
  }

  function brush() {
    // A dry bush that keeps forking, down to crooked twigs and curled leaves.
    const wood = [0xa38d78, 0xbba68c]
    for (let j = 0; j < 7; j++) {
      const q = (j + 0.4) / 7,
        a = j * spiral
      const base = radial(a, 0.035, -0.06),
        elbow = radial(a + 0.3, 0.1 + 0.16 * q, random(0.17, 0.25)),
        fork = radial(a - 0.1, 0.12 + 0.24 * q, random(0.34, 0.44) - 0.08 * q)
      b.pipe([base, elbow, fork], [0.019, 0.013, 0.009], wood[0], flexible, 3)
      for (let i = 0; i < 3; i++) {
        const u = a + (i - 1) * 1.15 + random(-0.25, 0.25),
          from = i === 1 ? fork : elbow.clone().lerp(fork, 0.45 + 0.25 * i)
        const tip = offset(from, radial(u), random(0.12, 0.2))
        tip.y += random(0.12, 0.24) - 0.08 * q
        b.pipe([from, tip], [0.0085, 0.0025], wood[1], flexible, 3)
        for (let k = 0; k < 3; k++) {
          const p = from.clone().lerp(tip, 0.5 + 0.25 * k),
            v = u + (k - 1) * 1.5,
            d = radial(v, 1, 0.25 - 0.45 * k).normalize(),
            size = random(0.05, 0.085)
          leaf(p, offset(p, d, size), radial(v + PI / 2), size * 0.3, offset(up, d, 0.3).normalize(), 0x9c8a5e, (i + k) % 3 ? 0xcdb67e : 0xb0ab74)
        }
      }
    }
  }

  function rime() {
    // A bare winter bush in a drift. Snow lies along the upper side of every
    // branch and red hips hang below the twigs.
    const white = 0xf4f9ff
    const drift = (path, r) =>
      b.pipe(
        path.map((p, i) => offset(p, up, r * (i === 0 || i === path.length - 1 ? 0.4 : 1))),
        path.map((_, i) => (i === 0 || i === path.length - 1 ? 0.002 : r)),
        white,
        CLOTH,
        4,
      )
    const n = 13
    b.skin(
      [
        [-0.09, 0.3],
        [0.0, 0.31],
        [0.07, 0.24],
        [0.115, 0.12],
        [0.125, 0.005],
      ].map(([y, r]) => array(n, (i) => radial((i * TAU) / n, r * (1 + 0.13 * sin((i * TAU * 3) / n + 1)), y))),
      white,
      CLOTH,
    )
    for (let j = 0; j < 8; j++) {
      const q = (j + 0.5) / 8,
        a = j * spiral,
        h = (0.6 - 0.24 * q) * random(0.92, 1.08)
      const fork = radial(a, 0.07 + 0.18 * q, h * 0.5),
        tip = radial(a + random(-0.2, 0.2), 0.12 + 0.31 * q, h),
        limb = (t) => fork.clone().lerp(tip, t)
      b.pipe([radial(a, 0.03, -0.09), fork, tip], [0.022, 0.014, 0.003], 0x7f6858, 17, 4)
      drift([limb(-0.25), limb(0.02), limb(0.45), limb(0.8)], 0.021)
      for (let i = 0; i < 3; i++) {
        const from = limb(0.1 + 0.3 * i),
          end = offset(from, radial(a + (i % 2 ? -1 : 1) * random(0.7, 1.3), 1, 0.7), random(0.11, 0.18) - 0.02 * i)
        b.pipe([from, end], [0.009, 0.002], 0x8d7565, 17, 3)
        if (i < 2) drift([from, from.clone().lerp(end, 0.55), end], 0.016)
        if ((i + j) % 3) berry(offset(end, up, -0.022), 0.019, 0xd2452f)
      }
    }
  }
  function millet() {
    grass({ count: 9, foot: 0.09, reach: 0.4, h: 0.72, bow: 1.05, w: 0.0165, n: 4, root: 0x8d8640, light: 0xd0b968 })
    for (let j = 0; j < 4; j++) {
      // Heavy plumes bow over, thick in the middle, and shed a few bracts.
      const a = j * 1.72 + 0.5,
        side = radial(a + PI / 2),
        path = arc(a, 0.05, 0.36, 1.12 - 0.1 * j, 0.62)
      ribbon((t) => path(0.8 * t), 3, side, () => 0.008, 0x8f8a42, 0xc9b567)
      b.pipe(
        array(5, (i) => path(0.66 + 0.11 * i)),
        [0.007, 0.022, 0.025, 0.018, 0.003],
        (i, k) => tint(0xe2c98f, 0.82 + 0.07 * k + 0.06 * (i % 2)),
        flexible,
        4,
      )
      for (let i = 0; i < 18; i++) {
        const p = path(0.67 + 0.018 * i),
          d = radial(i * spiral, 1, 0.5).normalize()
        b.tri(offset(p, side, -0.008), offset(p, side, 0.008), offset(p, d, 0.07 - 0.0018 * i), 0xf3dfae, flexible)
      }
    }
  }
  function reed() {
    grass({ count: 12, foot: 0.12, reach: 0.42, h: 1.42, bow: 0.5, w: 0.027, n: 4, root: 0x52702e, light: 0x9db653, twist: 0.9 })
    for (let j = 0; j < 4; j++) {
      // Velvety brown clubs stand on bare stalks.
      const a = j * 1.65 + 0.9,
        path = arc(a, 0.06, 0.15 + 0.05 * j, 1.8 - 0.17 * j, 0.08)
      b.pipe([path(0), path(0.4), path(0.78)], [0.013, 0.011, 0.009], (i, k) => (k ? 0x98a653 : 0x5c7634), flexible, 3)
      b.pipe([0.76, 0.775, 0.91, 0.925].map(path), [0.012, 0.038, 0.036, 0.008], (i, k) => tint(0x8a5638, k > 1 ? 1.12 : 0.9), flexible, 6)
      ribbon((t) => path(0.92 + 0.08 * t), 1, radial(a + PI / 2), () => 0.007, 0xb09a5c, 0xc8b271)
    }
  }
  function yucca() {
    // Stiff swords in a globe, grey green with straw-coloured old leaves.
    for (let j = 0; j < 13; j++) {
      const q = (j + 0.5) / 13,
        a = j * spiral
      const path = arc(a, 0.03, 0.12 + 0.34 * q, 0.62 - 0.42 * q ** 1.3, 0.12 + 0.5 * q)
      ribbon(path, 4, radial(a + PI / 2), (t) => 0.036 * (0.7 + 1.3 * t * (1 - t)) * (1 - t ** 2.5), j > 10 ? 0xa08a52 : 0x6f8a62, j > 10 ? 0xd3bd84 : 0xb3c296)
    }
  }
  function heather() {
    for (let j = 0; j < 14; j++) {
      // Every upright sprig carries its bells on the upper half.
      const q = (j + 0.5) / 14,
        a = j * spiral,
        path = arc(a, 0.08 * q, 0.06 + 0.28 * q, (0.5 - 0.16 * q) * random(0.9, 1.08), 0.2)
      ribbon(path, 2, radial(a + PI / 2), (t) => 0.0062 * (1.2 - t), 0x6b5c3c, 0x7f9450)
      const c = [0xb79be0, 0xd3a0d8, 0x9f8ddb][j % 3]
      for (let i = 0; i < 8; i++) {
        const t = 0.3 + 0.085 * i,
          p = path(t),
          d = radial(i * spiral + j, 0.75, i < 2 ? 0.7 : 1).normalize(),
          size = i < 2 ? 0.08 : 0.07 - 0.0045 * i
        leaf(p, offset(p, d, size), radial(i * spiral + j + PI / 2), size * (i < 2 ? 0.16 : 0.4), radial(i * spiral + j, 1, 0.7).normalize(), i < 2 ? 0x5d7c39 : tint(c, 0.75), i < 2 ? 0x8ba853 : tint(c, 0.98 + 0.02 * i), 0.6)
      }
    }
  }

  // A stone is a ball cut by a few soft planes. Weathering rounds the edges
  // where the cuts meet.
  function boulder(center, size, cuts, sides, rows, color, mat, wear = 14, turn = 0) {
    const rings = []
    for (let j = 0; j <= rows; j++) {
      const v = -1 + (2 * j) / rows,
        y = sin((v * PI) / 2),
        r = Math.sqrt(Math.max(1e-6, 1 - y * y))
      rings.push(
        array(sides, (i) => {
          const a = turn + ((i + (j % 2) * 0.5) * TAU) / sides,
            d = V(r * sin(a), y, r * cos(a))
          let sum = 1
          for (const [nx, ny, nz, far] of cuts) sum += Math.max(0, (d.x * nx + d.y * ny + d.z * nz) / far) ** wear
          const k = sum ** (-1 / wear) * (1 + 0.02 * sin(5 * d.x + 7 * d.y + 3 * d.z))
          return V(center.x + d.x * k * size.x, center.y + d.y * k * size.y, center.z + d.z * k * size.z)
        }),
      )
    }
    const first = b.idx.length
    b.skin(rings, color, mat)
    // The poles collapse one half of their quads.
    const faces = b.idx.splice(first),
      last = faces.length - 6 * sides
    for (let i = 0; i < faces.length; i += 3)
      if (!(i < 6 * sides && i % 6 === 0) && !(i >= last && i % 6 === 3)) b.idx.push(...faces.slice(i, i + 3))
  }
  const plane = (a, tilt, far) => [sin(a) * cos(tilt), sin(tilt), cos(a) * cos(tilt), far]

  function outcrop() {
    const stone = 0xcfc8b8,
      lichen = 0xa6b06c
    const paint = (rows, moss) => (i, j) => {
      const t = j / rows,
        k = 0.8 + 0.22 * t + 0.07 * sin(i * 2.7 + j * 1.9)
      return t > moss + 0.09 * sin(i * 1.3 + 1) ? tint(lichen, k * 0.95) : tint(j % 5 === 2 ? 0xb9b0a0 : stone, k)
    }
    // The main block is broken along a few joints and sits flat in the soil.
    const bed = [0, -1, 0]
    boulder(
      V(-0.06, 0.17, -0.06),
      V(1.02, 0.9, 0.86),
      [
        [...bed, 0.6],
        plane(0.35, 0.28, 0.72),
        plane(1.5, 0.5, 0.7),
        plane(2.45, 0.02, 0.8),
        plane(3.4, 0.4, 0.68),
        plane(4.55, 0.16, 0.78),
        plane(5.4, 0.62, 0.74),
        plane(0.9, 1.22, 0.86),
      ],
      24,
      14,
      paint(14, 0.76),
      CLIFF,
      26,
    )
    boulder(
      V(0.74, -0.02, 0.46),
      V(0.46, 0.42, 0.4),
      [[...bed, 0.6], plane(0.3, 0.2, 0.7), plane(1.7, 0.45, 0.72), plane(3, 0.2, 0.7), plane(4.6, 0.4, 0.74), plane(1.2, 1.35, 0.72)],
      14,
      8,
      paint(8, 0.84),
      CLIFF,
      24,
    )
    boulder(
      V(-0.78, -0.08, 0.46),
      V(0.34, 0.31, 0.36),
      [[...bed, 0.6], plane(1.1, 0.35, 0.7), plane(2.7, 0.3, 0.76), plane(4.2, 0.3, 0.7), plane(5.6, 0.5, 0.72)],
      13,
      7,
      paint(7, 0.84),
      CLIFF,
      24,
      0.4,
    )
  }

  // A convex slab on any axis: side walls, a worn arris and a top. A fallen
  // piece shows both of its ends.
  function slab(center, axis, sides, r, h, bevel, c, ragged, fallen = false) {
    const x = V().crossVectors(axis, Math.abs(axis.y) > 0.9 ? V(0, 0, 1) : up).normalize(),
      z = V().crossVectors(x, axis)
    const shape = array(sides, (i) => {
      const a = ((i + random(-ragged, ragged)) * TAU) / sides
      return [sin(a), cos(a), 1 + random(-ragged, ragged)]
    })
    const ring = (y, k) => shape.map(([s, q, f]) => offset(offset(offset(center, axis, y), x, s * r * f * k), z, q * r * f * k))
    const rings = [ring(-h / 2, 1), ring(h / 2 - bevel, 0.98), ring(h / 2, 1 - (bevel * 1.3) / r)]
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < sides; i++) {
        const k = (i + 1) % sides,
          q = tint(c, (j ? 1.16 : 0.92) + 0.1 * sin(i * 2.4 + r * 40))
        b.face(rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i], q, stony)
      }
    const top = rings[2]
    for (let i = 2; i < sides; i++) {
      b.tri(top[0], top[i - 1], top[i], tint(c, 1.08), stony)
      if (fallen) b.tri(rings[0][0], rings[0][i], rings[0][i - 1], tint(c, 1.02), stony)
    }
  }
  function gravel() {
    const hues = {
      ochre: [0xcda57a, 0xe2c096, 0xbd9069],
      shale: [0xa3a9b0, 0xc3c8cd, 0x8a9098],
      basalt: [0x8d888c, 0x777379, 0xa09a98],
      grit: [0xb9b1a0, 0xd2cab6, 0x9a9486],
    }[type]
    // One large stone, with the others scattered around it.
    const spot = (i) => radial(i * spiral + 0.4, i ? 0.13 + 0.042 * i : 0)
    if (type === 'grit')
      for (let i = 0; i < 5; i++) {
        const r = [0.15, 0.082, 0.07, 0.056, 0.048][i],
          p = spot(i),
          c = tint(hues[i % 3], random(0.92, 1.08))
        p.y = r * 0.3 - 0.045
        boulder(p, V(r * random(0.92, 1.12), r * random(0.62, 0.78), r * random(0.9, 1.15)), [[0, -1, 0, 0.42]], i ? 6 : 9, i ? 4 : 5, (_, j) => tint(c, 0.8 + 0.07 * j), stony, 8, i)
      }
    else if (type === 'basalt')
      for (let i = 0; i < 6; i++) {
        const r = [0.088, 0.072, 0.076, 0.058, 0.05, 0.05][i],
          fallen = i === 3 || i === 5,
          p = i < 3 ? radial(i * 2.094, 0.082) : spot(i),
          h = fallen ? 0.2 : [0.26, 0.17, 0.2, 0, 0.1][i]
        const axis = fallen ? radial(i * 1.3 + 0.8, 1, 0.12).normalize() : radial(i * 2.1, 0.09, 1).normalize()
        p.y = fallen ? r * 0.87 - 0.055 : h / 2 - 0.055
        slab(p, axis, 6, r, h, 0.009, tint(hues[i % 3], random(0.9, 1.1)), 0.03, fallen)
      }
    else if (type === 'ochre')
      for (let i = 0; i < 7; i++) {
        // Sandstone parts into blunt blocks along its beds.
        const r = [0.168, 0.128, 0.088, 0.09, 0.072, 0.062, 0.05][i],
          h = [0.12, 0.075, 0.12, 0.085, 0.075, 0.06, 0.055][i],
          p = i === 1 ? V(-0.028, 0.093, 0.018) : i ? spot(i - 1) : V()
        if (i !== 1) p.y = h / 2 - 0.05
        slab(p, radial(i * 1.9 + 0.6, i ? 0.17 : 0.07, 1).normalize(), i % 2 ? 6 : 5, r, h, 0.018, tint(hues[i % 3], random(0.92, 1.08)), 0.13)
      }
    else
      for (let i = 0; i < 9; i++) {
        // Shale splits into thin plates that slide over one another.
        const heap = i < 5,
          r = heap ? 0.155 - 0.017 * i : 0.078 - 0.006 * (i - 5),
          p = heap ? radial(i * spiral, 0.022 * i, -0.03 + 0.027 * i) : spot(i - 4)
        if (!heap) p.y = -0.03
        const axis = radial(heap ? 0.5 + 0.35 * i : i * 2.2, heap ? 0.2 + 0.17 * i : 0.22, 1).normalize()
        slab(p, axis, i ? 5 : 6, r, 0.024, 0.006, tint(hues[i % 3], random(0.9, 1.1)), 0.19)
      }
  }

  switch (type) {
    case 'fern':
      fern()
      break
    case 'bramble':
      bramble()
      break
    case 'blossoms':
      wildflowers()
      break
    case 'sedge':
      sedge()
      break
    case 'wheatgrass':
      wheat()
      break
    case 'fescue':
      // A tight cushion of bluish needles.
      grass({ count: 22, foot: 0.05, reach: 0.29, h: 0.42, bow: 0.35, w: 0.008, n: 2, root: 0x5d7f5e, light: 0xa3bd8c, twist: 0.2 })
      break
    case 'straw':
      grass({ count: 8, foot: 0.05, reach: 0.23, h: 0.21, bow: 1.3, w: 0.009, n: 4, root: 0xa3823f, light: 0xe2c578, twist: 1.2 })
      break
    case 'tuft':
      grass({ count: 9, foot: 0.05, reach: 0.2, h: 0.23, bow: 0.75, w: 0.0115, n: 4, root: 0x56782f, light: 0x9fbe52 })
      break
    case 'ochre':
    case 'basalt':
    case 'shale':
    case 'grit':
      gravel()
      break
    case 'brush':
      brush()
      break
    case 'boulder':
      outcrop()
      break
    case 'rime':
      rime()
      break
    case 'millet':
      millet()
      break
    case 'reed':
      reed()
      break
    case 'yucca':
      yucca()
      break
    case 'heather':
      heather()
      break
  }
  const geometry = b.mesh(new Group(), mat).geometry
  if (!geometry.attributes.uv)
    geometry.setAttribute(
      'uv',
      new BufferAttribute(new Float32Array(2 * geometry.attributes.position.count), 2),
    )
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  return geometry
}
