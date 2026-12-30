import { Group } from 'three'
import {
  Batch,
  V,
  array,
  tint,
  sin,
  cos,
  TAU,
  WOOD,
  METAL,
  STONE,
  LIGHT,
  CLOTH,
  LEAF,
} from './geo.js'
import { skirt } from './conifers.js'
import { formations as crags } from './crags.js'
import { spray } from './trees.js'
import { hash, noise, sample } from './relief.js'

// A dense corner of the leaf atlas serves as skin for modelled leaflets.
const solid = [0.125, 0.3125, 0.026]
function leaflet(b, root, mid, tip, across, n, dark, light) {
  const k = b.p.length / 3
  b.uvs ??= []
  while (b.uvs.length < k * 2) b.uvs.push(0, 0)
  const [u, v, e] = solid
  for (const [p, c, x, y] of [
    [root, dark, 0, -1],
    [mid.clone().sub(across), light, -0.4, 0],
    [mid.clone().add(across), light, 0.4, 0],
    [tip, light, 0, 1],
  ]) {
    b.add(p, n, c, LEAF)
    b.uvs.push(u + e * x, v + e * y)
  }
  b.idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
}
// A leaning stem ringed by the scars of old fronds, and a crown of arched
// feathers: young ones upright, old ones hanging, the last pair dried out.
function palm(b, low) {
  const trunk = (t) => V(1.36 * t * t, 9 * t, 0.51 * sin(3.2 * t))
  const girth = (t) => 0.3 - 0.115 * t + 0.13 * Math.exp(-Math.max(0, t) * 16)
  const n = low ? 3 : 14
  const bark = 0x8a6b4b
  if (low)
    b.pipe(
      array(n + 1, (i) => trunk((i / n) * 1.09 - 0.1)),
      array(n + 1, (i) => girth((i / n) * 1.09 - 0.1)),
      bark,
      17,
      4,
    )
  else
    b.pipe(
      array(2 * n, (i) => trunk(((i >> 1) + (i % 2) * 0.84) * (1.1 / n) - 0.1)),
      array(2 * n, (i) => girth(((i >> 1) / n) * 1.1 - 0.1) * (i % 2 ? 1.05 : 0.96)),
      (i, j) => tint(bark, j % 2 ? 1.16 : 0.86),
      17,
      9,
    )
  const fronds = low ? 9 : 16,
    heart = trunk(0.975)
  if (!low) {
    b.lathe(
      heart.x,
      heart.y - 0.5,
      heart.z,
      [
        [0, 0.19],
        [0.3, 0.29],
        [0.62, 0.27],
        [0.92, 0.12],
      ],
      (i, j) => (j < 2 ? 0x8f6e3e : 0x86a044),
      CLOTH,
      8,
    )
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257 + 0.5
      b.ball(
        heart.x + 0.42 * sin(a),
        heart.y - 0.56 - 0.12 * (i % 2),
        heart.z + 0.42 * cos(a),
        0.23,
        0.27,
        0.23,
        i % 2 ? 0x7f8f3c : 0x9a7038,
        CLOTH,
        6,
      )
    }
  }
  for (let i = 0; i < fronds; i++) {
    const a = 2.39996 * i,
      age = (i + 0.5) / fronds,
      dry = !low && i > fronds - 3
    const r = V(sin(a), 0, cos(a)),
      w = V(cos(a), 0, -sin(a)),
      reach = 1.9 + 3 * Math.sqrt(age) - (dry ? 1.7 : 0),
      sway = 0.5 * sin(i * 4.1)
    const path = (t) =>
      heart
        .clone()
        .addScaledVector(r, 0.06 + reach * (t - 0.12 * t * t))
        .addScaledVector(w, sway * t * t)
        .add(V(0, t * (4.9 - 5.1 * age) - t * t * (2.9 + 0.9 * age) - (dry ? 0.8 * t : 0), 0))
    const dark = dry ? 0x7d5b30 : tint(0x4c7a34, 1.12 - 0.34 * age),
      light = dry ? 0xb98f4f : tint(age < 0.35 ? 0xa9c455 : 0x86ab45, 1.1 - 0.26 * age)
    if (!low)
      b.pipe(
        array(6, (k) => path(k / 5)),
        [0.075, 0.056, 0.042, 0.03, 0.018, 0.004],
        dry ? 0xa88450 : 0xa3b052,
        CLOTH,
        3,
      )
    const count = low ? 6 : 19
    for (let k = 0; k < count; k++) {
      const t = low ? (k + 0.2) / count : 0.13 + (0.87 * k) / (count - 1),
        p = path(t),
        ahead = path(t + 0.02).sub(path(t - 0.02)).normalize()
      const lift = V().crossVectors(ahead, w)
      if (lift.y < 0) lift.negate()
      const size = (low ? 1.3 : 1.24) * sin(Math.PI * (0.13 + 0.8 * t)) ** 0.62
      for (const s of [-1, 1]) {
        // Leaflets rake forward, more so near the tip, and hang in a V.
        const out = w
          .clone()
          .multiplyScalar(s * (0.92 - 0.42 * t))
          .addScaledVector(ahead, 0.42 + 0.5 * t)
          .normalize()
        const mid = p.clone().addScaledVector(out, size * 0.46).addScaledVector(lift, 0.05)
        const tip = p.clone().addScaledVector(out, size)
        tip.y -= size * ((low ? 0.2 : 0.34) + 0.3 * age + 0.07 * sin(k * 5 + i))
        const n = lift
          .clone()
          .addScaledVector(w, -0.35 * s)
          .addScaledVector(r, 0.25)
          .normalize()
        const shade = 0.93 + 0.1 * sin(k * 2.7 + i * 1.3) + (s > 0 ? 0.05 : -0.03)
        if (low) {
          const foot = path(t + 1 / count),
            q = b.p.length / 3
          b.tri(p, foot, tip, tint(light, shade * 0.94), CLOTH)
          for (let v = 0; v < 3; v++) n.toArray(b.n, (q + v) * 3)
        } else
          leaflet(
            b,
            p,
            mid,
            tip,
            ahead.clone().multiplyScalar(0.074),
            n,
            tint(dark, shade),
            tint(light, shade),
          )
      }
    }
  }
}

// Tall segmented canes that bow under tufts of narrow leaves.
function bamboo(b, low) {
  const canes = low ? 3 : 6,
    joints = low ? 3 : 9
  for (let k = 0; k < canes; k++) {
    const a = k * 2.39,
      x = sin(a) * (0.46 + 0.3 * (k % 3) * 0.5),
      z = cos(a) * (0.46 + 0.3 * ((k + 1) % 3) * 0.5),
      h = 7.4 + 2.6 * cos(k * 8)
    const p = (t) => V(x * (1 + 0.55 * t + 1.7 * t ** 3), t * h * (1 - 0.07 * t * t), z * (1 + 0.55 * t + 1.7 * t ** 3))
    const hue = tint([0x9ab255, 0x86a34b, 0xb0b45c][k % 3], 0.98)
    if (low)
      b.pipe([p(-0.1), p(0.4), p(0.75), p(1)], [0.1, 0.085, 0.055, 0.012], hue, WOOD, 3)
    else {
      const t = (i) => -0.1 + (1.09 * ((i >> 1) + (i % 2) * 0.93)) / joints
      b.pipe(
        array(joints * 2, (i) => p(t(i))),
        array(joints * 2, (i) => (0.105 - 0.075 * t(i)) * (i % 2 ? 1.08 : 0.94)),
        (i, j) => (j % 2 ? 0xd7d8a2 : hue),
        WOOD,
        6,
      )
    }
    const tufts = low ? 8 : 12
    for (let i = 0; i < tufts; i++) {
      const s = (i + 0.4) / tufts,
        angle = 2.39996 * i + a,
        r = V(sin(angle), 0, cos(angle)),
        w = V(cos(angle), 0, -sin(angle))
      const root = p(0.36 + 0.64 * s),
        reach = (low ? 1.15 : 0.95) * (1.1 - 0.45 * s)
      if (low) {
        const mass = { p: root, r: 1.2, flat: 1, out: r }
        const axis = V(r.x * 0.7, -0.75, r.z * 0.7).normalize()
        spray(b, root.clone().addScaledVector(axis, 0.55), axis, w, reach * 0.8, mass, cane, 0.12 + 0.3 * s, false, 0.5, i % 2 > 0)
        continue
      }
      const arm = root.clone().addScaledVector(r, reach * 0.66)
      arm.y += 0.16
      b.pipe([root, arm], [0.022, 0.008], 0x8c9350, WOOD, 3)
      for (let j = 0; j < 7; j++) {
        const f = 0.45 + 0.1 * j,
          turn = (j - 3) * 0.42 + 0.3 * sin(i * 3 + j),
          d = r.clone().multiplyScalar(cos(turn)).addScaledVector(w, sin(turn)),
          foot = root.clone().lerp(arm, Math.min(1, f + 0.2)),
          size = 0.62 + 0.2 * sin(i * 2.3 + j * 1.9)
        const mid = foot.clone().addScaledVector(d, size * 0.42)
        mid.y += 0.02
        const tip = foot.clone().addScaledVector(d, size * 0.86)
        tip.y -= size * 0.52
        const shade = 0.78 + 0.32 * s + 0.12 * sin(j * 2.1 + i)
        leaflet(
          b,
          foot,
          mid,
          tip,
          V(-d.z, 0, d.x).multiplyScalar(0.075),
          V(d.x * 0.5, 0.8, d.z * 0.5).normalize(),
          tint(0x5f8a3a, shade),
          tint(0x9dbf57, shade),
        )
      }
    }
  }
}
const cane = [0x3f6a30, 0x7fa448, 0xb9cf66]

// Distant trees: a few rounded masses that match the near models.
const canopy = {
  wood: [0x33562f, 0x6f9344, 0xb4c765],
  pink: [0xe795aa, 0xffc5cf, 0xffe9e4],
  autumn: [0x8a3f22, 0xc56f30, 0xeeb052],
}
function thicket(b, style) {
  if (style === 'spruce' || style === 'fir') {
    const snow = style === 'fir'
    b.pipe([V(0, -1.5, 0), V(0, 2.4, 0), V(0, 14.2, 0)], [0.52, 0.32, 0.03], 0x6f5846, 17, 3)
    for (const [i, [y, reach, drop, sides]] of [
      [6.2, 4.9, 4.9, 8],
      [9.4, 4, 5, 7],
      [12.4, 2.95, 4.8, 6],
      [15.6, 1.75, 5, 5],
    ].entries())
      skirt(
        b,
        V(0, y, 0),
        0.05,
        reach,
        drop,
        sides,
        i * 1.3,
        tint(snow && i ? 0xeef6ff : 0x2f5540, 0.92 + 0.1 * i),
        tint(snow ? 0xa6bfb8 : 0x628a54, 0.86 + 0.09 * i),
      )
    return
  }
  b.pipe([V(0, -0.72, 0), V(0.12, 2.2, 0), V(0, 6.4, 0.1)], [0.52, 0.3, 0.1], 0x7a624e, 17, 4)
  for (let k = 0; k < 5; k++) {
    const a = k * 1.571 + 0.4,
      top = k === 4,
      out = V(sin(a), 0, cos(a)).multiplyScalar(top ? 0.2 : 1)
    const mass = {
      p: V(0, top ? 8.1 : 5.4 + 0.75 * (k % 2), 0).addScaledVector(out, 2.35),
      r: top ? 2.35 : 2.2 + 0.25 * sin(k * 5),
      flat: 0.8,
      out: V(out.x, top ? 0.8 : 0.2, out.z),
    }
    for (let j = 0; j < 4; j++) {
      const u = a + j * 1.047,
        side = V(cos(u), 0, -sin(u)),
        flat = j === 3
      const axis = flat ? V(sin(u), 0.35, cos(u)).normalize() : V(0, 1, 0)
      const p = mass.p.clone()
      if (!flat) p.addScaledVector(out, 0.25 * (j - 1))
      spray(b, p, axis, side, mass.r * 1.12, mass, canopy[style], 0.05 * (k % 3) + (top ? 0.14 : 0), style === 'pink', j % 2 ? 0.5 : 0, k % 2 > 0)
    }
  }
}

// A round tower of painted masonry: crisp bands, a corbelled gallery and a
// glazed lantern under an iron dome.
function lighthouse(b) {
  const lime = 0xf4ecd6,
    red = 0xc23a28,
    iron = 0x4a5254,
    stone = 0x9b958a,
    painted = 23,
    // Unlike paint, plaster and stone stop whoever walks into the tower.
    plaster = 26
  const sides = 20
  const ring = (y, r) =>
    array(sides, (i) => V(r * sin((i * TAU) / sides), y, r * cos((i * TAU) / sides)))
  const drum = (rows, c, mat = painted) =>
    b.skin(
      rows.map(([y, r]) => ring(y, r)),
      c,
      mat,
    )
  const wall = (y) => 1.4 + 0.6 * ((8.9 - y) / 8.1) ** 1.35
  const at = (a, r, y) => V(r * sin(a), y, r * cos(a))
  drum(
    [
      [-1, 2.38],
      [0.5, 2.3],
    ],
    tint(stone, 0.86),
    STONE,
  )
  drum(
    [
      [0.5, 2.36],
      [0.72, 2.36],
      [0.8, 2.26],
      [0.82, 1.9],
    ],
    stone,
    STONE,
  )
  const edges = [0.8, 2.5, 4.15, 5.8, 7.4, 8.9]
  for (let i = 0; i < 5; i++) {
    const [y0, y1] = [edges[i], edges[i + 1]]
    drum(
      [
        [y0, wall(y0)],
        [y1, wall(y1)],
      ],
      i % 2 ? red : lime,
      plaster,
    )
  }
  drum(
    [
      [8.9, 1.42],
      [9.16, 1.86],
      [9.2, 1.98],
      [9.36, 1.98],
      [9.37, 1.2],
    ],
    (i, j) => (j < 2 ? lime : stone),
  )
  drum(
    [
      [9.36, 1.24],
      [9.82, 1.24],
      [9.84, 1.12],
    ],
    red,
  )
  drum(
    [
      [9.82, 1.12],
      [11.2, 1.12],
    ],
    0xffdb95,
    LIGHT,
  )
  drum(
    [
      [11.12, 1.14],
      [11.16, 1.46],
      [11.28, 1.47],
      [11.62, 1.2],
      [11.95, 0.76],
      [12.14, 0.3],
      [12.16, 0.02],
    ],
    (i, j) => (j < 3 ? iron : tint(red, 0.86)),
  )
  b.ball(0, 12.26, 0, 0.17, 0.17, 0.17, iron, METAL, 6)
  b.pipe([V(0, 12.3, 0), V(0, 12.76, 0)], [0.035, 0.012], iron, METAL, 3)
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU
    if (i % 3 !== 2) b.pipe([at(a, 1.15, 9.8), at(a, 1.15, 11.2)], 0.042, iron, METAL, 4)
    b.pipe([at(a, 1.86, 9.34), at(a, 1.86, 10.16)], 0.036, iron, METAL, 3)
  }
  for (const y of [9.76, 10.16])
    b.pipe(
      array(17, (i) => at((i * TAU) / 16, 1.86, y)),
      0.04,
      iron,
      METAL,
      3,
    )
  // The door opens on the front of the plinth. Windows climb with the stair.
  const z = wall(1.6)
  b.box(0, 0.87, z + 0.12, 1.36, 0.14, 0.62, tint(stone, 1.1), 0.03, STONE)
  for (const s of [-1, 1]) b.box(s * 0.52, 1.62, z - 0.02, 0.17, 1.4, 0.34, tint(stone, 1.12), 0, STONE)
  b.pipe(
    array(7, (i) => V(-0.52 * cos((i * Math.PI) / 6), 2.28 + 0.44 * sin((i * Math.PI) / 6), z - 0.02)),
    0.12,
    tint(stone, 1.12),
    STONE,
    4,
  )
  b.box(0, 1.64, z - 0.05, 0.9, 1.42, 0.26, 0x4c6a63, 0, WOOD)
  b.box(0, 2.4, z - 0.06, 0.72, 0.36, 0.24, 0x4c6a63, 0, WOOD)
  b.box(0.29, 1.6, z + 0.11, 0.07, 0.15, 0.07, 0xc9a44d, 0, METAL)
  for (const [a, y] of [
    [0.55, 3.35],
    [2.1, 4.95],
    [-0.6, 5.05],
    [3.8, 6.6],
    [0.25, 6.65],
  ])
    b.place(0, y, 0, a, () => {
      const r = wall(y)
      b.box(0, 0, r - 0.02, 0.56, 0.9, 0.16, tint(stone, 1.12), 0, painted)
      b.box(0, 0.02, r + 0.02, 0.35, 0.66, 0.16, 0x2d4350, 0, painted)
    })
}

export function wildTemplate(name, mat) {
  const b = new Batch(),
    low = name.startsWith('_'),
    type = low ? name.slice(1) : name
  if (crags[type]) crags[type](b, low)
  else if (type === 'palm') palm(b, low)
  else if (type === 'bamboo') bamboo(b, low)
  else if (type === 'phare') lighthouse(b)
  else thicket(b, type)
  return b.mesh(new Group(), mat).geometry
}
const formations = {
  desert: 'badland',
  volcanic: 'basalt',
  alpine: 'schist',
  cloud: 'schist',
  snow: 'glacier',
  coast: 'reef',
  rain: 'bluff',
  mist: 'karst',
  jungle: 'karst',
  marsh: 'karst',
  forest: 'bluff',
  plains: 'bluff',
  ocean: 'reef',
}
const forestLimit = {
  desert: 0,
  volcanic: 0.06,
  alpine: 0.38,
  cloud: 0.51,
  snow: 0.41,
  coast: 0.57,
  rain: 0.64,
  mist: 0.81,
  jungle: 0.98,
  marsh: 0.7,
  forest: 0.85,
  plains: 0.29,
}
const rockiness = {
  desert: 0.74,
  volcanic: 0.92,
  alpine: 0.94,
  cloud: 0.77,
  snow: 0.83,
  coast: 0.46,
  rain: 0.31,
  mist: 0.44,
  jungle: 0.33,
  marsh: 0.243,
  forest: 0.27,
  plains: 0.127,
  ocean: 0.235,
}

export function wilderness(tile, plant, level) {
  const { X, Z, height, obstacles } = tile
  const dice = (i) => hash(X + 1257 + 19 * i, Z - 893 - 23 * i)
  const x = X + 36 + 56 * dice(0),
    z = Z + 34 + 60 * dice(1),
    s = sample(x, z)
  const sea = s.shore < 0,
    kind = s.biome,
    stone = formations[kind]
  if (s.urban || s.margin < 41 || s.water || s.bank < 23) return
  const near = level === 2
  const flat = stone === 'badland' || stone === 'reef' || stone === 'karst'
  const growth = noise(x + 11, z - 91, 156)
  const roll = dice(2)
  const chance = sea && s.shore > -750 ? 0.43 : rockiness[kind]
  if (roll < chance * (0.42 + growth * 1.16) && (!sea || s.shore < -28)) {
    const yaw = dice(3) * TAU
    const radius = 8 + 14 * dice(4)
    const size =
      (sea
        ? 4 + 18 * dice(5)
        : kind === 'plains'
          ? 4
          : kind === 'forest'
            ? 13
            : stone === 'schist'
              ? 43
              : stone === 'glacier'
                ? 39
                : 31) *
      (0.49 + 0.76 * dice(6))
    const count = 5 + Math.floor(dice(7) * 6)
    for (let j = 0; j < count; j++) {
      const a = yaw + j * 2.39996,
        f = j / count
      const u = x + sin(a) * radius * 1.395 * f,
        v = z + cos(a) * radius * 1.395 * f
      const info = sample(u, v)
      const r = radius * (j ? (0.337 + 0.31 * dice(j + 15)) * (1 - f * 0.41) : 1)
      if (
        info.shore < 0 !== sea ||
        info.urban ||
        info.margin < 27 ||
        info.road < 1.53 * r + 5.741 ||
        info.bank < r + 14
      )
        continue
      const y = height(u, v)
      const h = Math.min(
        r * (flat ? 2.36 : 3.168),
        size * (j ? (1.03 - f * 0.75) * (0.51 + 0.74 * dice(j + 64)) : 1),
      )
      plant((near ? '' : '_') + stone, u, y, v, r, h, a)
      // Coral only lives in the sea, and keeps its shape on tall islets.
      if (near && sea) plant('_coral', u, y, v, r, r, a)
      const top = y + h
      if (level)
        obstacles.push({
          x: u,
          y,
          z: v,
          r: r * 1.61,
          h,
          width: r,
          c: cos(a),
          s: sin(a),
          rock: (near ? '' : '_') + stone,
        })
      if (!j && sea && r > 8.6) {
        if (dice(20) < 0.197) {
          plant('phare', x, top - 0.24, z, 1, 1, yaw)
          if (level) obstacles.push({ x, z, r: 1.76, top: top + 11.47 })
        } else
          for (let i = 0; i < 3; i++) {
            const a = i * 2.33,
              size = 0.53 + dice(52 + i) * 0.91
            const xx = x + sin(a) * r * 0.28,
              zz = z + cos(a) * r * 0.28
            plant((level ? '' : '_') + 'palm', xx, top - 0.21, zz, size, size, a)
            if (level) obstacles.push({ x: xx, z: zz, r: 0.25 * size, top: top + size * 5 })
          }
      }
    }
  }
  // Beyond the collision ring, draw a thin canopy to break the skyline.
  if (!level && !sea && forestLimit[kind] > 0) {
    const type =
      kind === 'snow'
        ? 'fir'
        : kind === 'alpine' || kind === 'cloud'
          ? 'spruce'
          : kind === 'coast'
            ? 'palm'
            : 'wood'
    const count = Math.floor((kind === 'coast' ? 18 : 35) * forestLimit[kind] * (0.31 + growth))
    for (let i = 0; i < count; i++) {
      const u = X + 128 * dice(135 + i),
        v = Z + 128 * dice(192 + i),
        k = 0.75 + 0.468 * dice(273 + i)
      if (s.shore < 108 || s.margin < 113 || s.road < 40) {
        const patch = sample(u, v)
        if (patch.shore <= 1 || patch.water || patch.margin < 4 || patch.road < 5) continue
      }
      plant('_' + type, u, height(u, v) - 0.39, v, k, k * 1.29)
    }
  }
  if (
    !level ||
    sea ||
    s.shore < 24 ||
    s.road < 27 ||
    s.margin < 103 ||
    roll < chance * (0.42 + growth * 1.16) ||
    dice(5) > 0.431
  )
    return
  const angle = dice(10) * TAU
  // Small sanctuaries, camps and trail markers set well off the main roads.
  const scene =
    kind === 'snow'
      ? ['watch', 'tent', 'statue']
      : kind === 'desert' || kind === 'volcanic'
        ? ['bones', 'tent', 'cart']
        : ['statue', 'tent', 'watch', 'torii']
  const choice = scene[Math.floor(dice(15) * scene.length)]
  const slope = Math.max(
    Math.abs(height(x - 3, z) - height(x + 3, z)),
    Math.abs(height(x, z - 3) - height(x, z + 3)),
  )
  if (slope > 1.17) return
  return { x, z, choice, angle }
}
export const scatterRock = formations

// A vertical ray through a tapered pinnacle rarely meets its highest
// point. Cache projected facets once per rock mesh for precise footing.
const support = new WeakMap()
export function cragHeight(mesh, o, dx, dz) {
  let triangles = support.get(mesh)
  if (!triangles) {
    const p = mesh.attributes.position.array,
      kinds = mesh.attributes.pigment.array,
      idx = mesh.index.array
    triangles = []
    for (let i = 0; i < idx.length; i += 3) {
      if (kinds[4 * idx[i] + 3] === LEAF) continue
      const a = 3 * idx[i],
        b = 3 * idx[i + 1],
        c = 3 * idx[i + 2]
      const x = p[a],
        z = p[a + 2],
        x1 = p[b] - x,
        x2 = p[c] - x,
        z1 = p[b + 2] - z,
        z2 = p[c + 2] - z
      const det = x1 * z2 - x2 * z1
      if (Math.abs(det) < 0.0000001) continue
      triangles.push({
        x,
        z,
        y: p[a + 1],
        dy: p[b + 1] - p[a + 1],
        ey: p[c + 1] - p[a + 1],
        u: z2 / det,
        v: -x2 / det,
        w: -z1 / det,
        k: x1 / det,
        lo: Math.min(x, p[b], p[c]),
        hi: Math.max(x, p[b], p[c]),
      })
    }
    support.set(mesh, triangles)
  }
  const u = (o.c * dx - o.s * dz) / o.width,
    v = (o.s * dx + o.c * dz) / o.width
  let best = -Infinity
  for (const t of triangles) {
    if (u < t.lo || u > t.hi) continue
    const a = t.u * (u - t.x) + t.v * (v - t.z)
    if (a < 0 || a > 1) continue
    const b = t.w * (u - t.x) + t.k * (v - t.z)
    if (b >= 0 && a + b <= 1) best = Math.max(best, t.y + a * t.dy + b * t.ey)
  }
  return o.y + o.h * best
}
