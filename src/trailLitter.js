import { BufferAttribute, BufferGeometry, Mesh, DynamicDrawUsage, Sphere, Vector3 } from 'three'
import { TAU, sin, cos, tint, WOOD, CLOTH } from './geo.js'
import { sample, noise, hash } from './relief.js'

// Scree, secondary mineral, dry leaf and undergrowth. Pebble sides are
// shaded at their buried ends, independently of the real-time shadow map.
const land = {
  forest: [0x988875, 0xc0ad92, 0xb46830, 0x719036],
  jungle: [0x917563, 0xb6a27f, 0xae6a25, 0x548230],
  plains: [0xae9071, 0xcbb486, 0xc58637, 0x9ca241],
  rain: [0x6c675e, 0x99978c, 0x994735, 0x507547],
  mist: [0x75746e, 0x9da197, 0xaa6032, 0x56834e],
  marsh: [0x81705c, 0xa39b73, 0xa46e3b, 0x74833d],
  coast: [0xcaad7b, 0xf6d8a6, 0xc98444, 0x959242],
  alpine: [0x94755f, 0xc9a783, 0xa76339, 0x8c873e],
  cloud: [0x71747e, 0xb1b1a5, 0xb67448, 0x859247],
  desert: [0xc1834c, 0xedd19a, 0x97562a, 0xb68947],
  volcanic: [0x644d43, 0x95614d, 0x763e2f, 0x927039],
  snow: [0xa2afbf, 0xeaf0f3, 0x745140, 0x877456],
}

const cell = 5,
  radius = 2
function patch(i, j, height, x0, z0) {
  const x1 = i * cell,
    z1 = j * cell
  const p = [],
    n = [],
    c = []
  const center = sample(x1 + 2.5, z1 + 2.5)
  if (center.shore < -5 || (!center.urban && center.margin < -9)) return null
  let seed = (hash(i + 346, j - 532) * 4294967296) >>> 0
  function rnd() {
    return ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  }
  // Work with the rendered triangle heights, not a second approximation to
  // the terrain noise. Distances here include folded leaves a few mm thick.
  function point(x, z, lift) {
    return [x - x0, height(x, z) + lift, z - z0]
  }
  function tri(a, b, d, col, kind = 26) {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2]
    const vx = d[0] - a[0],
      vy = d[1] - a[1],
      vz = d[2] - a[2]
    let nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx
    const scale = (ny < 0 ? -1 : 1) / Math.sqrt(nx * nx + ny * ny + nz * nz + 1e-22)
    nx *= scale
    ny *= scale
    nz *= scale
    p.push(a[0], a[1], a[2], b[0], b[1], b[2], d[0], d[1], d[2])
    n.push(nx, ny, nz, nx, ny, nz, nx, ny, nz)
    const r = col >> 16,
      g = (col >> 8) & 255,
      k = col & 255
    if (kind === 26)
      c.push(r * 0.61, g * 0.61, k * 0.61, kind, r * 0.69, g * 0.69, k * 0.69, kind, r, g, k, kind)
    else c.push(r, g, k, kind, r, g, k, kind, r, g, k, kind)
  }
  // Three corners with their own normals and tones, for rounded shapes.
  function curved(points, normals, tones, col, kind) {
    for (let i = 0; i < 3; i++) {
      const k = tones[i]
      p.push(...points[i])
      n.push(...normals[i])
      c.push(
        Math.min(255, (col >> 16) * k),
        Math.min(255, ((col >> 8) & 255) * k),
        Math.min(255, (col & 255) * k),
        kind,
      )
    }
  }
  const unit = (x, y, z) => {
    const k = 1 / Math.hypot(x, y, z)
    return [x * k, y * k, z * k]
  }
  function gravel(x, z, r, hue, shard) {
    const a = TAU * rnd(),
      dx = cos(a),
      dz = sin(a)
    const ratio = 0.42 + 0.52 * rnd()
    const h = r * (0.273 + 0.339 * rnd()) * (shard ? 0.8 : 1)
    const apex = point(x + r * 0.16 * dx, z + r * 0.16 * dz, h)
    // Rolled pebbles swell above their buried rim. Scree keeps flat breaks.
    const facets = r > 0.051 ? 5 : 4
    let first, last
    for (let k = 0; k <= facets; k++) {
      const t = (TAU * (k + 0.28 * rnd())) / facets
      const u = r * sin(t),
        v = r * ratio * cos(t)
      const ax = dx * u - dz * v,
        az = dz * u + dx * v
      const swell = shard ? 0.62 : 0.86
      const q =
        k === facets
          ? first
          : {
              rim: point(x + ax, z + az, -0.006),
              brow: point(x + ax * swell + r * 0.07 * dx, z + az * swell + r * 0.07 * dz, h * (shard ? 0.78 : 0.6)),
              low: unit(ax, r * 0.12, az),
              high: unit(ax, r * 0.8, az),
            }
      if (!k) first = q
      else {
        const c = tint(hue, (shard ? 0.78 : 0.9) + (shard ? 0.46 : 0.3) * rnd())
        const broken = unit(last.high[0] + q.high[0], 0.9, last.high[2] + q.high[2])
        const normals = (...smooth) => (shard ? [broken, broken, broken] : smooth)
        curved([last.rim, q.rim, q.brow], normals(last.low, q.low, q.high), [0.6, 0.6, 0.92], c, 26)
        curved([last.rim, q.brow, last.brow], normals(last.low, q.high, last.high), [0.6, 0.92, 0.92], c, 26)
        const crown = shard ? unit(broken[0] * 0.5, 1, broken[2] * 0.5) : [0, 1, 0]
        curved(
          [last.brow, q.brow, apex],
          shard ? [crown, crown, crown] : [last.high, q.high, crown],
          [0.92, 0.92, 1.1],
          c,
          26,
        )
      }
      last = q
    }
  }
  function drift(x, z, r, hue, petal = false) {
    const a = TAU * rnd()
    const u = r * cos(a),
      v = r * sin(a),
      f = petal ? 0.59 : 0.219 + 0.223 * rnd()
    const lift = 0.006 + r * rnd() * 0.23
    // An oval blade folded along its midrib, with one margin curling higher.
    const rib = (s, y) => point(x + u * s, z + v * s, y)
    const root = rib(-1, 0.003),
      neck = rib(-0.35, 0.004),
      waist = rib(0.38, 0.004 + lift * 0.3),
      tip = rib(1, lift)
    for (const s of [-1, 1]) {
      const rise = lift * (s === 1 ? 0.55 : 0.83)
      const edge = (l, w, y) => point(x + u * l - v * s * f * w, z + v * l + u * s * f * w, 0.004 + y)
      const near = edge(-0.42, 0.82, rise * 0.7),
        far = edge(0.32, 0.9, rise)
      const c = tint(hue, s === 1 ? 1.06 : 0.84),
        end = tint(c, 0.87 + 0.28 * rnd())
      tri(root, neck, near, c, CLOTH)
      tri(neck, waist, far, c, CLOTH)
      tri(neck, far, near, c, CLOTH)
      tri(waist, tip, far, end, CLOTH)
    }
  }
  // An exposed, branching length of root, with both ends swallowed by soil.
  function root(x, z, angle, r, length) {
    const u = cos(angle),
      v = sin(angle)
    let previous
    const count = r < 0.03 ? 4 : 7
    for (let j = 0; j <= count; j++) {
      const t = j / count
      const sway = length * (0.044 * sin(t * 7 + angle) + 0.082 * rnd())
      const s = length * (t - 0.5)
      const px = x + s * u - sway * v,
        pz = z + s * v + sway * u
      const w = r * (1 - 0.67 * t) * (0.81 + 0.37 * rnd())
      const sunk = j === 0 || j === count
      const section = [-1, -0.68, 0, 0.68, 1].map((e) => {
        const rise = Math.sqrt(1 - e * e)
        return {
          at: point(px - v * w * e, pz + u * w * e, sunk ? -0.016 : -0.016 + w * 0.95 * rise),
          n: unit(-v * e, 0.12 + rise, u * e),
        }
      })
      if (j)
        for (let k = 0; k < 4; k++) {
          const [a, b, d, e] = [previous[k], section[k], section[k + 1], previous[k + 1]],
            tones = [0.78, 0.98, 1.1, 0.98, 0.78]
          curved([a.at, b.at, d.at], [a.n, b.n, d.n], [tones[k], tones[k], tones[k + 1]], 0x745942, WOOD)
          curved([a.at, d.at, e.at], [a.n, d.n, e.n], [tones[k], tones[k + 1], tones[k + 1]], 0x745942, WOOD)
        }
      if (j === 3 && count > 4) {
        const branch = angle + (0.54 + rnd() * 0.62) * (rnd() > 0.5 ? -1 : 1)
        root(px + 0.16 * cos(branch), pz + 0.16 * sin(branch), branch, 0.024, 0.41)
      }
      previous = section
    }
  }
  function rosette(x, z, r, hue, dry) {
    const a = TAU * rnd()
    for (let k = 0; k < 8; k++) {
      const t = a + 2.39996 * k
      const u = r * sin(t),
        v = r * cos(t),
        w = dry ? 0.054 : 0.121
      const foot = point(x + 0.071 * u, z + 0.071 * v, -0.012)
      const peak = r * (0.284 + 0.456 * rnd())
      const side = (l, s, y) => point(x + l * u + s * w * v, z + l * v - s * w * u, peak * y)
      const tip = point(x + u, z + v, peak * 0.42)
      const c = tint(hue, 0.75 + 0.34 * rnd())
      const [lowA, lowB, highA, highB] = [
        side(0.36, 0.86, 0.72),
        side(0.36, -0.86, 0.78),
        side(0.7, 0.8, 0.88),
        side(0.7, -0.8, 0.95),
      ]
      tri(foot, lowA, lowB, tint(c, 0.72), CLOTH)
      tri(lowA, highA, highB, tint(c, 0.96), CLOTH)
      tri(lowA, highB, lowB, tint(c, 0.96), CLOTH)
      tri(highA, tip, highB, tint(c, 1.173), CLOTH)
    }
  }
  for (let k = 0; k < 100; k++) {
    const x = x1 + ((k % 10) + rnd()) * 0.5,
      z = z1 + (Math.floor(k / 10) + rnd()) * 0.5
    const s = sample(x, z)
    if (s.shore < 0.96 || s.water || s.basin || (!s.urban && s.margin < -3)) continue
    if (s.urban && s.site?.kind === 'leaf' && s.dist < 218) continue
    const bio = s.biome,
      palette = land[bio]
    if (!palette) continue
    const [main, light, ochre, green] = palette
    const snow = bio === 'snow',
      dry = bio === 'volcanic' || bio === 'desert',
      coast = bio === 'coast'
    const barren = dry || snow || bio === 'alpine'
    const driftField = noise(x + 14, z, 2.1) * 0.66 + noise(x, z - 531, 7.88) * 0.34
    const lane = s.road
    const edge = lane > 1.56 && lane < 3.36
    const line = lane < 0.53
    const court = s.urban && (s.city > 0.6 || s.dist < 196)
    const cover = court ? 0.093 : edge ? 0.74 : line ? 0.37 : lane < 1.6 ? 0.19 : 0.39
    if (rnd() > cover * (0.45 + 1.034 * driftField) * (snow ? 0.66 : 1)) continue
    const q = rnd()
    const scale = (court ? 0.58 : edge ? 0.97 : lane < 1.61 ? 0.647 : 1.04) * (0.74 + 0.47 * rnd())
    if (q < (court ? 0.64 : dry ? 0.822 : snow ? 0.687 : barren ? 0.69 : coast ? 0.631 : 0.374)) {
      const radius = scale * (0.038 + 0.091 * rnd() ** 2)
      const count = 3 + Math.floor(5 * rnd())
      const hue = rnd() < 0.32 ? light : main
      for (let j = 0; j < count; j++) {
        const a = TAU * rnd(),
          d = j === 0 ? 0 : Math.sqrt(rnd()) * 0.39
        const r = radius * (j === 0 ? 1 : 0.25 + 0.59 * rnd())
        gravel(x + d * sin(a), z + d * cos(a), r, tint(j % 3 ? hue : main, 0.79 + 0.33 * rnd()), barren)
      }
    } else if (!court && lane > 2.65 && q > 0.971 && driftField > 0.404 && !dry && !snow) {
      root(x, z, TAU * rnd(), 0.036 + 0.033 * rnd(), 0.586 + 1.11 * rnd())
    } else if (!court && lane > 1.72 && q > 0.728 && !snow) {
      rosette(x, z, scale * (0.093 + 0.154 * rnd()), green, dry)
    } else {
      const petals =
        !barren &&
        !coast &&
        (noise(x + 8, z - 17, 11) > 0.628 || (bio === 'mist' && noise(x - 6, z + 3, 6) > 0.458))
      const count = petals ? 9 : 2 + Math.floor(5 * rnd())
      for (let j = 0; j < count; j++) {
        const a = rnd() * TAU,
          d = 0.469 * Math.sqrt(rnd())
        const size = scale * (0.038 + 0.072 * rnd()) * (petals ? 0.682 : 1)
        const hue = petals
          ? j % 2
            ? 0xf9b3b0
            : 0xffe6cf
          : snow
            ? 0xd4e3f3
            : dry
              ? main
              : j % 3 === 0
                ? 0x866234
                : ochre
        drift(x + d * cos(a), z + d * sin(a), size, tint(hue, 0.826 + 0.291 * rnd()), petals)
      }
    }
  }
  if (!p.length) return null
  return { p: new Float32Array(p), n: new Float32Array(n), c: new Uint8Array(c) }
}

// One draw, one streaming window. Retain the overlapping patches when the
// player crosses a 5 m line. Work in a nearby coordinate frame even on the
// farthest islands, where absolute Float32 positions round to 12.5 cm.
export function trailLitter(parent, mat, height) {
  let patches = new Map(),
    mesh,
    px,
    pz,
    x0,
    z0
  const sphere = new Sphere(new Vector3(), 1)
  return (x, z, rebuild) => {
    const i = Math.floor(x / cell),
      j = Math.floor(z / cell)
    if (!rebuild && i === px && j === pz) return
    if (rebuild || px === undefined) {
      x0 = Math.floor(x / 128) * 128
      z0 = Math.floor(z / 128) * 128
      patches.clear()
    }
    px = i
    pz = j
    const next = new Map()
    let count = 0
    for (let u = i - radius; u <= i + radius; u++)
      for (let v = j - radius; v <= j + radius; v++) {
        const id = u * 1000000 + v
        const a = patches.has(id) ? patches.get(id) : patch(u, v, height, x0, z0)
        next.set(id, a)
        if (a) count += a.p.length / 3
      }
    patches = next
    if (mesh) mesh.visible = count !== 0
    if (!count) return
    if (!mesh || mesh.geometry.attributes.position.count < count) {
      if (mesh) {
        parent.remove(mesh)
        mesh.geometry.dispose()
      }
      const g = new BufferGeometry()
      const size = Math.ceil(count * 1.35)
      g.setAttribute(
        'position',
        new BufferAttribute(new Float32Array(3 * size), 3).setUsage(DynamicDrawUsage),
      )
      g.setAttribute('normal', new BufferAttribute(new Float32Array(3 * size), 3).setUsage(DynamicDrawUsage))
      g.setAttribute('pigment', new BufferAttribute(new Uint8Array(4 * size), 4).setUsage(DynamicDrawUsage))
      mesh = new Mesh(g, mat)
      mesh.name = 'Au sol · litière et éboulis'
      g.boundingSphere = sphere
      parent.add(mesh)
    }
    mesh.position.set(x0, 0, z0)
    const base = height(x, z)
    sphere.center.set(x - x0, base, z - z0)
    let offset = 0,
      extent = 0
    const { position, normal, pigment } = mesh.geometry.attributes
    for (const a of next.values())
      if (a) {
        position.array.set(a.p, offset * 3)
        normal.array.set(a.n, offset * 3)
        pigment.array.set(a.c, offset * 4)
        for (let k = 1; k < a.p.length; k += 3) extent = Math.max(extent, Math.abs(a.p[k] - base))
        offset += a.p.length / 3
      }
    sphere.radius = Math.hypot(extent, 24)
    mesh.geometry.setDrawRange(0, count)
    for (const attr of [position, normal, pigment]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, count * attr.itemSize)
      attr.needsUpdate = true
    }
  }
}
