import { cedar } from './conifers.js'
import {
  Batch,
  V,
  array,
  tint,
  rand,
  pick,
  sin,
  cos,
  PI,
  TAU,
  mix,
  STONE,
  GOLD,
  WOOD,
  CLOTH,
  METAL,
  CLIFF,
  LIGHT,
  WATER,
} from './geo.js'
import { grove } from './trees.js'
export const moss = 0x63833e,
  shale = 0x747870,
  sand = 0xcab691,
  rust = 0xa63824,
  ink = 0x263336,
  gold = 0xce9b44,
  wood = 0x68402c
export const sides = [-1, 1]
export const loop = (n, fn) => array(n + 1, (i) => fn((i * TAU) / n, i / n, i))
export function studio(parent, mat, site, solids) {
  const shallows = []
  const b = new Batch(true),
    full = !!site.major
  const flush = () => {
    if (b.idx.length) {
      b.mesh(parent, mat)
      b.uvs = null
      b.locks = null
    }
  }
  const hit = (x, z, w, d, h, round = false, slope = 0) => solids.push({ x, z, w, d, h, round, slope })
  const disc = (x, z, r, h) => hit(x, z, r, r, h, true)
  const post = (x, y, z, h, r, c = wood, m = WOOD, n = 10) =>
    b.lathe(
      x,
      y,
      z,
      [
        [0, r],
        [h, r],
      ],
      c,
      m,
      n,
    )
  const beam = (a, d, r, c = wood, m = WOOD, n = 6) => b.pipe([V(...a), V(...d)], r, c, m, n)
  const rail = (x, y, z, rx, rz, r, c, m, n = 24) =>
    b.pipe(
      loop(n, (t) => V(x + rx * sin(t), y, z + rz * cos(t))),
      r,
      c,
      m,
      5,
    )
  const box = (x, y, z, w, h, d, c, mat = STONE, bev = 0.049) => b.box(x, y, z, w, h, d, c, bev, mat)
  function steps(z, start, count, width, depth, rise, x = 0, c = 0xa19a87) {
    for (let i = 0; i < count; i++) {
      const h = start + (i + 1) * rise,
        mid = z - i * depth
      box(x, h / 2, mid, width, h, depth + 0.065, tint(c, 0.9 + 0.07 * (i % 3)), STONE, 0.037)
      hit(x, mid, width / 2, depth / 2, h)
    }
  }
  // Fractured columns. Reuse a radial fissure over several beds, then offset
  // it at faults to keep overhangs legible even through distant haze.
  function crag(x, z, w, d, h, c = shale, cap = moss, base = -0.68, solid = true, n = 12) {
    const phase = rand(0, TAU),
      bend = rand(-0.16, 0.16)
    const heights = [0, 0.18, 0.26, 0.45, 0.5, 0.73, 0.77, 0.94, 1]
    const wild = site.style === 'bridge'
    if (wild) {
      n = 41
      shallows.push([x, z, w * 1.14, d * 1.14])
    }
    const profile = heights.map((f, i) => {
      const q = [1.11, 1.005, 0.9, 0.95, 0.93, 0.91, 0.838, 0.872, 0.79][i]
      return [(h - base) * f, q * w, q * d, w * bend * f]
    })
    if (wild) {
      // Eroded ridges are rounded over the crown. For the short rocks
      // at water level the footprint converges faster to avoid thin shelves.
      profile.length = 0
      for (let j = 0; j <= 16; j++) {
        const f = j / 16,
          t = 1 - Math.pow(1 - f, 1.26)
        const r =
          (0.902 + 0.48 * Math.pow(1 - t, 2.4) - 0.2 * t + 0.074 * sin(t * 4.4 + phase)) *
          Math.pow(1 - 0.985 * t ** 4, 0.248)
        const scale = r * Math.min(1, 0.58 + h * 0.042)
        profile.push([(h - base) * t, w * scale, d * scale, w * bend * t])
      }
    }
    b.lathe(
      x,
      base,
      z,
      profile,
      (i, j) =>
        j === (wild ? 16 : 8) && cap
          ? tint(cap, 0.9 + 0.08 * cos(i * 1.41))
          : tint(
              c,
              0.662 +
                0.265 * heights[wild ? Math.floor(j / 2) : j] +
                0.096 * sin(phase + i * 3.59) +
                0.077 * cos(j * 2.83),
            ),
      CLIFF,
      n,
      (p, a, j) => {
        const g =
          1 + 0.088 * sin(3 * a + phase) + 0.068 * cos(7 * a - 2 * phase) + 0.031 * sin(4.3 * j + 6 * a)
        if (wild) {
          const t = j / 16,
            u = phase + 0.8 * t
          const split =
            1 +
            0.18 * sin(a * 3 + u) +
            0.102 * cos(a * 7 - u) +
            0.066 * sin(13 * a + phase + t * 2.7) +
            0.043 * sin(19 * a + 0.6 * j) +
            0.015 * cos(j * 2.99 + a * 6)
          p.x += 0.162 * w * t * cos(phase)
          p.z += 0.181 * d * t * sin(phase)
          p.x *= split
          p.z *= split
          p.y += t * (1 - t) * Math.min(h * 0.29, 4.7) * (sin(a * 4 + u) + 0.64 * cos(a * 7 + j * 0.39))
          return
        }
        p.x *= g
        p.z *= g
        if (j && j < 8) p.y += Math.min(h * 0.027, 1.62) * sin(3 * a + phase + 0.36 * j)
      },
      wild,
      phase,
    )
    if (solid) {
      if (w / d > 0.81 && w / d < 1.225) disc(x, z, (0.88 * (w + d)) / 2, h)
      else hit(x, z, w * 0.81, d * 0.82, h)
    }
  }
  function rock(x, z, r, c = shale, y = 0, solid = false) {
    if (site.style === 'bridge' && r > 1.3) shallows.push([x, z, r * 0.85, r * 0.85])
    const height = r * rand(0.53, 1.03),
      tilt = rand(-0.2, 0.19),
      rz = r * rand(0.7, 1.21)
    b.lathe(
      x,
      y,
      z,
      [
        [-0.13 * r, 0.88 * r, rz],
        [height * 0.43, r, rz * 0.91],
        [height * 0.87, 0.77 * r, rz * 0.82],
        [height, 0.52 * r, 0.65 * rz],
      ],
      (i, j) => tint(c, 0.723 + 0.087 * j + 0.069 * cos(i * 4.19)),
      CLIFF,
      site.style === 'bridge' ? 14 : 8,
      (p, a, j) => {
        p.y += tilt * p.x + 0.094 * r * sin(a * 3)
        p.x += 0.143 * r * sin(a * 4.5 + j * 0.5)
      },
      site.style === 'bridge',
    )
    if (solid) disc(x, z, 0.85 * r, y + height)
  }
  function tree(x, z, h, y = 0, bloom = false, solid = true) {
    grove(b, x, y, z, h * 0.442, bloom, false)
    if (solid) disc(x, z, 0.048 * h, h * 0.83 + y)
  }
  function pine(x, z, h, y = 0, snow = false, solid = true) {
    cedar(b, x, y, z, h, snow, h > 7 ? 1 : 0)
    if (solid) disc(x, z, 0.042 * h, y + h * 0.89)
  }
  function clump(x, z, size, y = 0.03, color = moss) {
    for (let i = 0; i < 13; i++) {
      let a = i * 2.38,
        f = rand(0.41, 1.1),
        reach = size * rand(0.25, 0.78)
      const p = V(x + sin(a) * 0.1 * size, y - 0.05, z + cos(a) * 0.1 * size)
      const mid = p.clone().add(V(sin(a) * reach * 0.42, 0.65 * f * size, cos(a) * reach * 0.42))
      const tip = p.clone().add(V(sin(a) * reach, size * f, cos(a) * reach))
      const t = V(cos(a), 0, -sin(a)).multiplyScalar(size * 0.083)
      b.face(p, mid.clone().sub(t), tip, mid.add(t), tint(color, rand(0.74, 1.19)), CLOTH)
    }
  }
  function trail(x, z, to, w = 5, h = 0.095, c = 0xa29982) {
    const n = Math.ceil(Math.abs(to - z) / 1.77),
      length = Math.abs(to - z) / n
    for (let i = 0; i < n; i++) {
      const t = i / n,
        split = rand(0.27, 0.74)
      let p = mix(z, to, t)
      for (let s of sides) {
        const l = w * (s === 1 ? 1 - split : split)
        box(
          x + s * (w - l) * 0.5,
          h * 0.43,
          p,
          l - 0.025,
          h * rand(0.94, 1.1),
          length - 0.036,
          tint(c, rand(0.79, 1.04)),
          CLIFF,
          0.036,
        )
      }
    }
  }
  function pool(x, z, rx, rz, c = 0x3b9698, h = 0.162) {
    // Polar mesh with irregular shore and shallow shelf. Store distance
    // to the nearest bank for the moving strand of foam and water colour.
    const n = site.style === 'bridge' ? 324 : rx > 90 ? 164 : 104,
      depth = site.style === 'bridge' ? 105 : rx > 90 ? 64 : 37,
      start = b.p.length / 3
    const f = (t) =>
      1 + 0.027 * sin(7 * t) + 0.019 * cos(11 * t) + 0.013 * sin(23 * t + 0.45) + 0.006 * cos(43 * t)
    const radii = [
      1.035,
      1.013,
      1,
      0.997,
      0.99,
      0.982,
      0.97,
      ...array(depth, (j) => 0.95 * (1 - j / depth)),
      0.0001,
    ]
    b.skin(
      radii.map((r, j) =>
        array(n, (i) => {
          const a = (i / n) * TAU
          return V(
            x + r * rx * f(a) * sin(a),
            j === 0 ? 0 : j === 1 ? h * 0.6 : h,
            z + r * rz * f(a) * cos(a),
          )
        }),
      ),
      c,
      WATER,
    )
    b.uvs ??= []
    while (b.uvs.length < start * 2) b.uvs.push(0, 0)
    for (const r of radii)
      for (let i = 0; i < n; i++) b.uvs.push(Math.max(0, Math.min(1, ((1 - r) * Math.min(rx, rz)) / 6)), 2)
    if (site.style === 'bridge') {
      for (const s of [-1, 1])
        for (const w of [-1, 1])
          shallows.push([s * (site.id === 'narutobridge' ? 7.8 : 3.3), w > 0 ? 23 : -81, 2.27, 2.27])
      // A small spatial grid keeps the shelf calculation local to each
      // eroded bank. It is built once, outside the render loop.
      const bins = new Map(),
        cell = (x) => Math.floor(x / 16)
      for (const [x, z, r, d] of shallows) {
        const body = { x, z, r, d }
        for (let i = cell(x - r - 9); i <= cell(x + r + 9); i++)
          for (let j = cell(z - d - 9); j <= cell(z + d + 9); j++) {
            const id = i * 256 + j
            if (!bins.has(id)) bins.set(id, [])
            bins.get(id).push(body)
          }
      }
      for (let i = start; i < b.p.length / 3; i++) {
        const x = b.p[i * 3],
          z = b.p[i * 3 + 2],
          list = bins.get(cell(x) * 256 + cell(z))
        if (!list) continue
        let value = b.uvs[i * 2]
        for (const v of list) {
          const a = (x - v.x) / v.r,
            c = (z - v.z) / v.d
          const gap = (Math.sqrt(a * a + c * c) - 1) * Math.min(v.r, v.d)
          value = Math.min(value, Math.max(0, gap / 5.6))
        }
        b.uvs[i * 2] = value
      }
    }
  }
  function falls(x, z, y, h, w) {
    const cols = Math.floor(w * 1.75) + 4
    const at = (u, t, off = 0) =>
      V(
        x + u * w * (1 + 0.06 * t * t) + 0.114 * sin(u * 3 + t * 6),
        y + h * (1 - t * t) + 0.21 * cos(u * 34 + t * 9),
        z + Math.min(10, h * 0.27) * (t - 0.21) + 0.36 * cos(u * 94 + t * 5) + 0.57 * sin(u * 23) + off,
      )
    const river = array(18, (j) => array(cols + 1, (i) => at(i / cols - 0.5, j / 17)))
    b.skin(
      river,
      (i, j) => tint(0x9adde8, 1 + 0.11 * cos(i * 4.11) + 0.046 * sin(i + 3 * j)),
      24,
      true,
      false,
    )
    for (let i = 0; i < cols; i++) {
      let u = rand(-0.5, 0.5),
        a = rand(0, 0.55)
      b.skin(
        array(10, (j) => {
          const t = a + ((1 - a) * j) / 9
          return [at(u, t, 0.27), at(u + 0.016 * sin(j * 0.349), t, 0.27)]
        }),
        tint(0xd0ffff, rand(0.79, 1.067)),
        24,
        true,
        false,
      )
    }
    for (let j = 0; j < Math.ceil(w * 1.07); j++) {
      const p = at(rand(-0.55, 0.55), 1),
        r = rand(0.41, 1.94)
      b.ball(p.x, y + 0.38, p.z + rand(-0.6, 1.4), r * 1.8, r, r * 1.62, 0xc0ebe7, 24, 8)
    }
  }
  function lantern(x, z, y = 0, k = 1) {
    b.place(
      x,
      y,
      z,
      0,
      () => {
        b.lathe(
          0,
          0,
          0,
          [
            [0, 0.66],
            [0.23, 0.67],
            [0.42, 0.39],
            [0.57, 0.196],
            [1.24, 0.23],
            [1.39, 0.46],
            [1.55, 0.66],
            [1.72, 0.54],
          ],
          0x787777,
          STONE,
          8,
        )
        box(0, 2.1, 0, 0.773, 0.835, 0.773, 0xffb248, LIGHT)
        for (let a of sides)
          for (let d of sides) box(a * 0.397, 2.09, d * 0.397, 0.125, 0.86, 0.125, 0x423837)
        b.lathe(
          0,
          0,
          0,
          [
            [2.48, 1.03, 1.03],
            [2.61, 1.134, 1.134],
            [2.79, 0.663, 0.663],
            [3.073, 0.176, 0.176],
            [3.29, 0.228],
            [3.61, 0.034],
          ],
          0x485352,
          STONE,
          4,
          null,
          false,
          PI / 4,
        )
      },
      k,
    )
    disc(x, z, 0.41 * k, y + 3.06 * k)
  }
  function cord(x, y, z, w, sag, flags = 7) {
    const at = (t) => V(x + t * w, y + sag * t * t, z + 0.27 * sin(t * 4))
    const n = 36
    b.pipe(
      array(n + 1, (i) => at((2 * i) / n - 1)),
      0.114,
      0xac8648,
      WOOD,
      7,
    )
    for (let i = 0; i < flags; i++) {
      const p = at(((i + 0.5) * 2) / flags - 1)
      b.pipe([p, p.clone().add(V(0, -0.309, 0.06))], 0.11, 0x94724b, WOOD, 6)
      b.skin(
        array(6, (k) =>
          [-1, 1].map((s) =>
            p.clone().add(V(0.132 * s + 0.152 * (k % 2), -0.21 - k * 0.229, 0.12 + 0.04 * k)),
          ),
        ),
        0xfff3d9,
        CLOTH,
        true,
        false,
      )
    }
  }
  function gate(x, z, scale = 1, y = 0, c = rust) {
    b.place(
      x,
      y,
      z,
      0,
      () => {
        for (let s of sides) {
          const X = 4 * s
          b.lathe(
            X,
            0,
            0,
            [
              [0, 0.833],
              [0.33, 0.81],
              [0.44, 0.68],
              [1.13, 0.628],
              [1.26, 0.491],
            ],
            ink,
            STONE,
            10,
          )
          b.lathe(
            X,
            1,
            0,
            [
              [0, 0.505],
              [5.01, 0.46, 0.46, -s * 0.229],
              [7.395, 0.424, 0.424, -s * 0.386],
            ],
            c,
            WOOD,
            16,
          )
          for (let h of [1.32, 1.53, 7.89, 8.11])
            post(X - (h > 2 ? s * 0.36 : 0), h, 0, 0.125, 0.51, ink, METAL, 12)
          for (let h of [1.41, 7.97]) post(X - (h > 2 ? s * 0.36 : 0), h, 0, 0.069, 0.522, gold, GOLD, 12)
        }
        box(0, 6.51, 0, 11.4, 0.527, 0.47, c, WOOD)
        box(0, 7.46, 0, 0.92, 1.61, 0.578, c, WOOD)
        box(0, 7.48, 0.319, 1.063, 1.64, 0.148, ink, WOOD)
        b.ring(0, 7.48, 0.427, 0.314, 0.392, 0.052, gold, GOLD, 18)
        for (let i = -8; i <= 8; i++) {
          const a = i * 0.049
          b.place(i * 0.765, 8.52 + 0.021 * i * i, 0, [0, 0, a], () => {
            box(0, 0, 0, 0.83, 0.683, 0.865, c, WOOD, 0.022)
            box(0, 0.358, 0, 0.856, 0.165, 1.14, ink, METAL, 0.026)
          })
        }
        cord(0, 5.092, 0, 3.8, 0.912)
      },
      scale,
    )
    for (let s of sides) disc(x + s * 4 * scale, z, 0.51 * scale, y + 9.34 * scale)
  }
  return {
    b,
    site,
    solids,
    full,
    flush,
    hit,
    disc,
    post,
    beam,
    rail,
    box,
    steps,
    crag,
    rock,
    tree,
    pine,
    clump,
    trail,
    pool,
    falls,
    lantern,
    cord,
    gate,
  }
}
