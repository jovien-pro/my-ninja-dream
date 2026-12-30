import { quad } from './ink.js'
import {
  V,
  array,
  tint,
  rand,
  pick,
  abs,
  max,
  min,
  clamp,
  sin,
  cos,
  TAU,
  mix,
  CLIFF,
  CLOTH,
  LEAF,
  WATER,
} from './geo.js'
import { sides } from './landmarkKit.js'
import { cedar } from './conifers.js'

const waterY = 0.204,
  lip = 43.24
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const ramp = (a, b, t) => ease((t - a) / (b - a))
const sq = (x) => x * x
const seam = (a, b, r) => max(a, b) + min(0.25 * r, min(a, b) * 0.43) * sq(max(0, 1 - abs(a - b) / r))
function grain(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    u = ease(x - i),
    v = ease(z - j)
  const hash = (a, b) => {
    let n = Math.imul(a, 1597334677) ^ Math.imul(b, 3812015801)
    n = Math.imul(n ^ (n >>> 16), 2246822519)
    return ((n ^ (n >>> 13)) >>> 0) / 2147483648 - 1
  }
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v)
}
// The escarpment, the eroded side walls and the forest floor are sampled
// on a single grid. The long faults continue through every bedding plane.
function height(x, z) {
  const X = abs(x),
    back = grain(x * 0.059, z * 0.058 + 4.8),
    fine = grain(0.245 * x, 0.231 * z)
  const fade = ramp(110, 90, X) * ramp(72, 52, z) * ramp(-108, -86, z)
  const channel = ramp(13.62, 23.71, X),
    open = ramp(4.05, 16, X)
  const coarse = grain(0.032 * x + 2.36, 0.028 * z)
  const bb = back + grain(0.096 * x, 0.147 * z) * 0.43 + fine * 0.21
  const d =
    (Math.hypot(x / 64, (z + 15) / 62.5) - 1) * 62.5 + open * (4.42 * back + 2.44 * coarse + 0.91 * fine)
  const coast = ramp(-3, 4, d)
  const beach = waterY + d * 0.166
  const hills = coast * (1.17 + 0.875 * bb + 1.01 * coarse + 4.2 * ramp(18, 53, X) * (0.732 + 0.65 * back))
  const shore = mix(beach, min(beach + 0.3, hills + 0.3), ramp(0.3, 8, d))
  // Cut the falls through the north wall. The two shoulders lift by
  // different amounts, breaking the skyline above the guardians.
  const edge = -58.71 + channel * (0.00139 * x * x + 5.73 * sin(0.126 * x) + 4.73 * bb)
  const high =
    lip -
    0.41 +
    6.84 * ramp(-71, -86, z) +
    channel * (10.71 + 10.98 * coarse + 7.82 * back + 3.68 * bb + 4.886 * sin(0.12 * x + 0.2))
  const north = high * ramp(-1.24 - 3.64 * channel, 3.98 + 5.7 * channel, edge - z)
  const west = 47.54 + 0.206 * (z + 25) + 3.71 * sin(z * 0.213 + x * 0.11) + 3.656 * bb
  const lateral =
    (26.14 + 10.63 * coarse + 6.53 * back + 4.32 * fine + 6.1 * sin(0.143 * z + x * 0.11)) *
    ramp(-11, 7, X - west) *
    ramp(55, -29, z)
  const flank = (13.25 + 5.88 * bb + 3.61 * cos(x * 0.17)) * ramp(-4, 8, X - west - 7) * ramp(67, 24, z)
  const notch = ramp(-69, -41, z) * ramp(43, 54, X) * ramp(95, 73, X)
  const side = seam(lateral, flank, 2.4) + notch * (6.71 + 7 * coarse + 3.29 * bb)
  const massif = seam(north, side, 4.87)
  const foot = massif > 1 ? seam(shore, massif, 2.74) : max(shore, massif)
  // A clear strip for the footpath approaching the paired stone lanterns.
  const path = 1 - ramp(49, 51, z) * ramp(9.46, 3.731, X)
  return max(-0.66, foot) * fade * path - 0.213 * (1 - fade * path)
}
function terrain(S) {
  const { b, solids } = S
  const nx = 174,
    nz = 144,
    w = 220,
    d = 180,
    scaleX = nx / w,
    scaleZ = nz / d
  const rows = array(nz + 1, (j) =>
    array(nx + 1, (i) => {
      const x = i / scaleX - 110,
        z = j / scaleZ - 108
      return V(x, height(x, z), z)
    }),
  )
  // Match Batch.skin's triangle diagonal exactly. Walking and shadow
  // projection both use the same ridgelines even where slopes turn steep.
  const surface = (x, z) => {
    const u = (x + 110) * scaleX,
      v = (z + 108) * scaleZ,
      i = Math.floor(u),
      j = Math.floor(v)
    if (i < 0 || j < 0 || i >= nx || j >= nz) return 0
    const fx = u - i,
      fz = v - j,
      A = rows[j],
      B = rows[j + 1]
    if (fx >= fz) return A[i].y * (1 - fx) + A[i + 1].y * (fx - fz) + B[i + 1].y * fz
    return A[i].y * (1 - fz) + B[i + 1].y * fx + B[i].y * (fz - fx)
  }
  solids.push({ x: 0, z: -18, w: 110, d: 90, h: 0, round: false, slope: 0, surface })
  b.skin(
    rows,
    (i, j) => {
      const p = rows[j][i],
        v = grain(p.x * 0.246, p.z * 0.221),
        t = grain(p.x * 0.061, p.z * 0.063)
      const steep = max(
        abs(rows[j][min(i + 1, nx)].y - rows[j][max(i - 1, 0)].y),
        abs(rows[min(j + 1, nz)][i].y - rows[max(j - 1, 0)][i].y),
      )
      const color = p.y < 0.826 ? 0x9a8b63 : steep > 2.42 ? 0x68706e : steep > 1.17 ? 0x777568 : 0x7d854d
      return tint(color, 0.926 + 0.15 * v + 0.163 * t)
    },
    CLIFF,
    true,
    false,
  )
  S.flush()
  return surface
}
function basin(S, surface) {
  const { b } = S
  // The lake is cut by the heightfield. Near-shore depth drives the foam
  // in the water shader and also follows the irregular stepping stones.
  const n = 176,
    m = 47
  const rim = array(n, (i) => {
    const a = (TAU * i) / n
    let lo = 22,
      hi = lo + 1
    while (hi < 74 && surface(hi * sin(a), hi * cos(a) - 15) < waterY) {
      lo = hi
      hi += 1
    }
    for (let q = 0; q < 10; q++) {
      const r = (lo + hi) * 0.5
      if (surface(r * sin(a), r * cos(a) - 15) < waterY) lo = r
      else hi = r
    }
    return cos(a) > 0 ? min(hi, 63.74 / cos(a)) : hi
  })
  const start = b.p.length / 3
  b.skin(
    array(m + 1, (j) =>
      array(n, (i) => {
        const a = (TAU * i) / n,
          r = 0.02 + (rim[i] + 0.37) * (1 - sq(j / m))
        return V(sin(a) * r, waterY, cos(a) * r - 15)
      }),
    ),
    0x4ca09b,
    WATER,
  )
  b.uvs ??= []
  while (b.uvs.length < start * 2) b.uvs.push(0, 0)
  for (let j = 0; j <= m; j++)
    for (let i = 0; i < n; i++) {
      const k = (start + j * n + i) * 3,
        x = b.p[k],
        z = b.p[k + 2]
      const bank = rim[i] - Math.hypot(x, z + 15)
      const splash = (z + 48.71) * 0.162 + max(0, abs(x) - 15) * 0.126
      const base = Math.hypot((abs(x) - 29.67) * 0.889, z + 28) - 14.84
      let depth = min(bank * 0.142, base * 0.229, ramp(-0.63, 1.05, splash))
      const step = clamp(Math.round((47 - z) / 5.77), 0, 14)
      for (let q = max(0, step - 1); q <= min(14, step + 1); q++) {
        const distance = Math.hypot(x - min(q * 0.74, 6.7) * sin(q * 0.637), z - 47 + q * 5.77)
        depth = min(depth, (distance - 2.37) * 0.352)
      }
      b.uvs.push(clamp(depth), 2)
    }
  S.flush()
  return (a) => rim[(Math.round((n * a) / TAU) + n) % n]
}
function curtain(S) {
  const { b } = S
  // A short upstream reach turns over the lip and breaks into braids. The
  // fall accelerates with t² while its horizontal momentum stays constant.
  const at = (u, t, push = 0) => {
    const rough = 0.23 * sin(43 * u + 0.8 * t) + 0.18 * cos(127 * u + t) + 0.43 * sin(19 * u)
    return V(
      u * (14.762 + 1.844 * t * t) + 0.13 * sin(7 * u + 4 * t),
      lip - (lip - 0.137) * max(0, t) ** 2 + 0.13 * cos(28 * u + 1.2 * t) + 0.087 * sin(72 * u + 17 * t),
      -57.942 + 10.372 * t + rough * (0.66 + t) + push,
    )
  }
  const surface = array(27, (j) => array(93, (i) => at(i / 46 - 1, (j - 3) / 23)))
  b.skin(
    surface,
    (i, j) => tint(0x74c9da, 0.851 + 0.079 * sin(i * 1.63) + 0.243 * ramp(18, 26, j)),
    24,
    true,
    false,
  )
  b.skin(
    array(9, (j) => array(93, (i) => V((i - 46) * 0.318, lip - 0.156, -59 - j * 2.35))),
    0x55a6a7,
    24,
    true,
    false,
  )
  for (let i = 0; i < 78; i++) {
    const u = rand(-1, 0.993),
      width = rand(0.004, 0.033),
      t0 = rand(-0.041, 0.51)
    b.skin(
      array(14, (j) => {
        const t = mix(t0, 1, j / 13),
          s = width * (0.43 + 0.64 * sin(t * 7.461 + u * 70))
        return [at(u, t, 0.21), at(u + s, t, 0.213)]
      }),
      tint(0xcdffff, rand(0.806, 1.02)),
      24,
      true,
      false,
    )
  }
  // Low irregular foam fans instead of rows of identical billows.
  for (let j = 0; j < 68; j++) {
    const x = rand(-17.41, 17.41),
      z = rand(-50.37, -46.52),
      r = rand(0.631, 2.11)
    b.ball(x, 0.149, z, r * 1.4, r * rand(0.39, 0.92), r * 1.31, 0xc0ebe7, 24, 8, (p, a, k) => {
      p.y += r * 0.175 * cos(5 * a + 0.773 * k)
      p.x += 0.22 * r * sin(4 * a - k * 0.67)
    })
  }
  for (let i = 0; i < 127; i++) {
    const x = rand(-18.5, 18.5),
      z = rand(-48.289, -42.48),
      h = rand(0.289, 1.79),
      r = rand(0.15, 0.769)
    b.tri(V(x - r, 0.237, z), V(x + r, 0.231, z), V(x + 0.24 * sin(x), h, z - 0.491), 0x92d3d9, 24)
  }
}
function scree(S, surface, rim) {
  const { b, disc, clump, tree } = S
  const stone = (x, z, r, aspect = 1, solid = false) => {
    const y = max(0.034, surface(x, z)),
      phase = rand(0, TAU),
      w = rand(0.766, 1.274) * r,
      d = r * rand(0.813, 1.19),
      h = r * aspect * rand(0.543, 0.941)
    const c = pick([0x646861, 0x69716b, 0x7d7a6a, 0x625e54, 0x6d7167])
    const tilt = rand(-0.173, 0.178)
    const steep = y > 4.8 && r > 1.15
    const foot = steep ? max(-y, -5.7 * h) : -0.65 * h
    const extra = steep ? h * 0.16 : 0
    const offset = steep ? -h * 0.76 : -h * 0.128
    b.lathe(
      x,
      y + offset,
      z,
      [
        [foot, 1.083 * w, 1.127 * d],
        [0.124 * h, w, d],
        [0.438 * h, 0.977 * w, 0.932 * d],
        [0.828 * h + extra, 0.716 * w, 0.746 * d],
        [h + extra, 0.463 * w, 0.492 * d],
      ],
      (i, j) => tint(c, 0.73 + 0.067 * j + 0.081 * sin(i * 1.239)),
      CLIFF,
      r > 1.82 ? 11 : 7,
      (p, a, j) => {
        let k = 1 + 0.184 * sin(3 * a + phase + 0.14 * j) + 0.114 * cos(5 * a - j * 0.28)
        p.x *= k
        p.z *= k
        p.y += tilt * p.x + 0.112 * h * cos(4 * a + j * 0.51)
      },
      true,
      phase,
    )
    if (solid && h > 0.429) disc(x, z, r * 0.747, y + offset + h * 0.941 + extra)
  }
  for (let s of sides) {
    for (let j = 0; j < 28; j++) {
      let a = s * rand(0.134, 1.77),
        d = rim(a) + rand(-1.6, 3.8),
        x = sin(a) * d,
        z = cos(a) * d - 15
      let r = rand(0.6, 2.71)
      stone(x, z, r, 1, true)
      for (let q = 0; q < 5; q++) {
        const X = x + rand(-2.223, 2.223),
          Z = z + rand(-2.154, 2.154)
        if (q < 2) stone(X, Z, rand(0.192, 0.723))
        else clump(X, Z, rand(0.23, 0.749), max(surface(X, Z), 0.168), pick([0x506923, 0x828944, 0x7d8f41]))
      }
    }
    for (let i = 0; i < 41; i++) {
      const x = s * rand(44, 81),
        z = rand(-48, 47)
      const h = surface(x, z)
      if (h < 0.13 || h > 29) continue
      stone(x, z, rand(1.46, 4.916), rand(0.821, 1.233), true)
    }
    for (let j = 0; j < 67; j++) {
      const x = s * rand(10.43, 91),
        z = rand(22, 67)
      const y = surface(x, z)
      if (y < 0.204) continue
      stone(x, z, rand(0.31, 1.457), 0.836, true)
      for (let i = 0; i < 4; i++) {
        const X = x + rand(-1.7, 1.9),
          Z = z + rand(-1.839, 1.921)
        clump(X, Z, rand(0.27, 0.789), surface(X, Z), 0x62783f)
      }
    }
    for (let j = 0; j < 93; j++) {
      const rear = j < 47
      const x = s * rand(rear ? 18 : 52, 101),
        z = rear ? rand(-94, -57) : rand(-54, 51),
        y = surface(x, z)
      if (y < 0.45 || abs(surface(x + 1.52, z) - y) > 3.4) continue
      cedar(b, x, y - 0.534, z, rand(6.39, 17.22), false, 0)
    }
    for (let j = 0; j < 13; j++) {
      let x = s * (j < 4 ? rand(13.71, 36) : rand(34, 99)),
        z = j < 4 ? rand(52, 64) : rand(14, 60),
        y = surface(x, z)
      if (y < 0.42 || abs(surface(x, z + 1) - y) > 1.932) continue
      tree(x, z, rand(5.43, 14.67), y - 0.459)
    }
    for (let j = 0; j < 39; j++) {
      const x = s * rand(18.61, 101),
        z = rand(43, 65),
        y = surface(x, z)
      if (y < 0.24) continue
      cedar(b, x, y - 0.313, z, rand(3.1, 10.8), false, 0)
    }
    S.flush()
  }
}
export function finalGorge(S, guardian) {
  const surface = terrain(S)
  const rim = basin(S, surface)
  curtain(S)
  S.flush()
  scree(S, surface, rim)
  understory(S, surface, rim)
  for (let s of sides) {
    S.lantern(s * 3.33, 51, 0.031, 1.32)
    guardian(S, s * 29.67, -28, s, 1.118, s === -1)
    S.flush()
  }
  for (let j = 0; j < 15; j++) {
    let x = min(j * 0.74, 6.7) * sin(j * 0.637),
      z = 47 - j * 5.77
    const y = 0.53 + 0.214 * sin(j * 0.91) + 0.46 * (j > 10)
    S.crag(x, z, 3.14, 2.94, y, 0x747870, j % 4 ? 0x7f908a : 0x63833e, -0.46, true, 9)
  }
  return { x: 0, z: 68, yaw: 0, pitch: -0.17 }
}
function understory(S, surface, rim) {
  const { b } = S
  // Loose leaf sprays under cedars, with a different scale and shape from
  // the sedges and iris beds growing directly on the lake margin.
  function scrub(x, z, k) {
    const y = surface(x, z)
    if (
      y < 0.19 ||
      abs(surface(x + 0.72, z) - surface(x - 0.72, z)) > 1.563 ||
      abs(surface(x, z + 0.72) - surface(x, z - 0.72)) > 1.671
    )
      return
    const c = pick([0x5c852e, 0x516e29, 0x6a913b, 0x718936])
    for (let j = 0; j < 21; j++) {
      const a = j * 2.399,
        r = k * rand(0.12, 0.79)
      const p = V(x + r * sin(a), y + k * 0.15 + 0.63 * (k - r), z + r * cos(a))
      const w = rand(0.36, 0.586) * k
      const u = V(cos(a), 0, -sin(a)).multiplyScalar(w),
        v = V(0.51 * sin(a), 0.84, 0.51 * cos(a)).multiplyScalar(w)
      const pts = [
        p.clone().sub(u).sub(v),
        p.clone().add(u).sub(v),
        p.clone().add(u).add(v),
        p.clone().sub(u).add(v),
      ]
      const n = V(sin(a), 0.91, cos(a)).normalize()
      quad(b, pts, n, tint(c, rand(0.811, 1.27)), LEAF, rand() > 0.5 ? 0.502 : 0.002, 0.002, 0.496)
    }
  }
  function tuft(x, z, k, reeds = false) {
    const y = surface(x, z)
    if (y < (reeds ? 0.01 : 0.153) || y > 12) return
    const c = pick([0x6c8734, 0x7d9139, 0x617f2e, 0x8a9e3f])
    for (let j = 0; j < 9; j++) {
      const a = 2.399 * j,
        h = k * rand(0.571, 1.071),
        w = h * (reeds ? 0.026 : 0.067)
      const p = V(x + sin(a) * 0.194 * k, y - 0.051, z + cos(a) * 0.194 * k)
      const reach = rand(0.14, reeds ? 0.283 : 0.714) * k
      const l = p.clone().add(V(reach * 0.237 * sin(a), 0.671 * h, reach * 0.237 * cos(a)))
      const tangent = V(w * cos(a), 0, -w * sin(a))
      const tip = p.clone().add(V(sin(a) * reach, h, cos(a) * reach))
      b.face(p, l.clone().sub(tangent), tip, l.clone().add(tangent), tint(c, rand(0.73, 1.34)), CLOTH)
      if (reeds && j === 0) b.pipe([tip, tip.clone().add(V(0, h * 0.151, 0))], w * 1.14, 0x733e27, CLOTH, 5)
    }
  }
  for (let s of sides) {
    for (let i = 0; i < 67; i++) {
      const x = s * rand(6.39, 77),
        z = rand(35, 68)
      scrub(x, z, rand(0.63, 1.92))
      for (let j = 0; j < 6; j++) tuft(x + rand(-2.87, 2.1), z + rand(-2.76, 2.53), rand(0.33, 0.86))
    }
    for (let i = 0; i < 93; i++) {
      const x = s * rand(39, 81),
        z = rand(-55, 42)
      scrub(x, z, rand(1.048, 3.911))
    }
    for (let j = 0; j < 29; j++) {
      let a = s * rand(0.101, 1.436),
        r = rim(a)
      for (let q = 0; q < 7; q++) {
        const delta = a + rand(-0.019, 0.02),
          d = r + rand(-1, 1.196)
        tuft(sin(delta) * d, cos(delta) * d - 15, rand(0.68, 1.251), true)
      }
    }
    for (let j = 0; j < 54; j++) {
      const x = s * rand(4.936, 15.683),
        z = rand(52.74, 69)
      tuft(x, z, rand(0.27, 0.746))
      if (j % 8 === 0) scrub(x, z, rand(0.51, 1.04))
    }
    S.flush()
  }
}
