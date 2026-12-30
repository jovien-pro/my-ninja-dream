import { soils, trackAxis } from './groundTypes.js'
import * as T from 'three'
import {
  Batch,
  V,
  array,
  seedGeometry,
  tint,
  rand,
  sin,
  cos,
  TAU,
  CLIFF,
  WOOD,
  METAL,
  LIGHT,
  clamp,
  mix,
  packedNormals,
} from './geo.js'
import { studio } from './landmarkKit.js'
import { boat } from './landmarkCivil.js'
import { grove } from './trees.js'
import { quad } from './ink.js'
import { wayside, footprints } from './wayfarer.js'
import { palette, sample, nearRoads, hash, noise, bend } from './relief.js'
import { understory } from './understory.js'
import { verges } from './verges.js'
import { relay } from './relay.js'
import { cragHeight, wilderness, wildTemplate, scatterRock } from './wilderness.js'
import { cedar } from './conifers.js'

const { floor, max, min, abs, sqrt } = Math
const span = 128,
  key = (i, j) => i * 100000 + j
const lerpColor = (a, b, f) =>
  (mix(a >> 16, b >> 16, f) << 16) | (mix((a >> 8) & 255, (b >> 8) & 255, f) << 8) | mix(a & 255, b & 255, f)
function* terrainMesh(mat, X, Z, step) {
  const n = span / step,
    m = n + 1,
    l = m * m,
    k = l + 4 * m
  const g = new T.BufferGeometry(),
    pos = new Float32Array(k * 3),
    uv = new Float32Array(k * 2),
    ink = new Uint8Array(k * 4),
    biome = new Uint8Array(k * 4),
    guide = new Float32Array(k * 4)
  const index = new Uint16Array((n * n + n * 4) * 6)
  let cursor = 0
  function quad(a, b, c, d) {
    index[cursor++] = a
    index[cursor++] = b
    index[cursor++] = c
    index[cursor++] = a
    index[cursor++] = c
    index[cursor++] = d
  }
  for (let j = 0; j <= n; j++) {
    if (j && j % 6 === 0) yield
    for (let i = 0; i <= n; i++) {
      const u = j * m + i,
        x = X + i * step,
        z = Z + j * step,
        s = sample(x, z)
      pos[u * 3] = i * step
      let h = s.height - (s.basin || 0)
      if (x * x + z * z < 325 ** 2) h -= Math.abs(x) < 162 && z < 154 ? 1.86 : 0.033
      pos[u * 3 + 1] = h
      pos[u * 3 + 2] = j * step
      const p = palette[s.biome]
      let c = lerpColor(
        p[0],
        p[1],
        clamp(0.45 + 0.17 * sin(x * 0.047 + z * 0.06) + 0.16 * cos(z * 0.14) + 0.22 * hash(x, z)),
      )
      if (s.shore > 0 && s.shore < 53) c = lerpColor(0xe4cba3, c, clamp((s.shore - 9) / 36))
      if (s.bank < 17) c = lerpColor(c, 0xb6a17d, clamp((17 - s.bank) / 5))
      if (s.site?.style === 'iwa' && s.urban) {
        c = lerpColor(
          0xa05637,
          0xe6b479,
          clamp(
            0.53 +
              0.165 * sin(x * 0.082 + z * 0.06) +
              0.16 * cos(z * 0.14) +
              0.087 * sin(x * 0.469 + z * 0.167) +
              0.12 * hash(x, z),
          ),
        )
      }
      if (s.city > 0) {
        const base =
          {
            desert: 0xe5b376,
            rain: 0x758087,
            mist: 0x8e9e9a,
            cloud: 0xb8a797,
            alpine: s.site?.style === 'iwa' ? 0xc7976b : 0xbda288,
            snow: 0xe6eafa,
            volcanic: 0xae8c70,
          }[s.biome] || 0xc4a675
        c = lerpColor(c, base, s.city)
      }
      ink.set([c >> 16, (c >> 8) & 255, c & 255, 19], 4 * u)
      const blend = soils[s.biome]
      for (let j = 0; j < 4; j++) biome[u * 4 + j] = blend[j] * 255 + 0.5
      if (s.road < 12 && s.city < 0.99) trackAxis(x, z, X, Z, guide, u * 4)
      uv[2 * u] = s.road
      uv[2 * u + 1] =
        s.shore <= 0
          ? -0.56 - 0.44 * clamp((-s.shore + 6 * noise(x, z, 24)) / 62) * (0.76 + 0.24 * noise(x, z, 85))
          : s.water
            ? -0.57 - 0.36 * clamp((12 - s.bank) / 11)
            : s.city
      if (j < n && i < n) quad(u, u + m, u + m + 1, u + 1)
    }
  }
  // Skirts only meet the coarser rings. Preserve the normals on the top rim.
  for (let edge = 0; edge < 4; edge++)
    for (let a = 0; a < m; a++) {
      const i = [a, n + m * a, n * m + a, m * a][edge],
        j = l + edge * m + a
      pos.set(pos.subarray(i * 3, i * 3 + 3), j * 3)
      pos[3 * j + 1] -= 10
      ink.set(ink.subarray(i * 4, i * 4 + 4), j * 4)
      biome.set(biome.subarray(i * 4, i * 4 + 4), j * 4)
      guide.set(guide.subarray(i * 4, i * 4 + 4), j * 4)
      uv.set(uv.subarray(i * 2, i * 2 + 2), j * 2)
      if (a < n) {
        const next = i + (edge % 2 ? m : 1)
        quad(i, next, j + 1, j)
      }
    }
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  g.setAttribute('pigment', new T.BufferAttribute(ink, 4))
  g.setAttribute('soilKind', new T.BufferAttribute(biome, 4, true))
  g.setAttribute('trailFrame', new T.BufferAttribute(guide, 4))
  g.setAttribute('uv', new T.BufferAttribute(uv, 2))
  g.setIndex(new T.BufferAttribute(index, 1))
  g.computeVertexNormals()
  const normal = g.attributes.normal
  for (let a = 0; a < m; a++)
    for (const i of [a, n + m * a, n * m + a, m * a]) {
      const x = X + pos[3 * i],
        z = Z + pos[3 * i + 2]
      const dx = sample(x - 2, z).height - sample(x + 2, z).height,
        dz = sample(x, z - 2).height - sample(x, z + 2).height
      const f = 1 / sqrt(dx * dx + dz * dz + 16)
      normal.setXYZ(i, dx * f, 4 * f, dz * f)
    }
  g.setAttribute('normal', packedNormals(normal.array))
  const mesh = new T.Mesh(g, mat)
  mesh.name = 'Relief'
  function height(x, z) {
    const u = (x - X) / step,
      v = (z - Z) / step,
      i = clamp(floor(u), 0, n - 1),
      j = clamp(floor(v), 0, n - 1)
    const a = u - i,
      b = v - j,
      t = (i + j * m) * 3 + 1
    const p = pos[t],
      q = pos[t + 3 * m + 3]
    return mix(p, q, min(a, b)) + (a > b ? a - b : b - a) * ((a > b ? pos[t + 3] : pos[t + 3 * m]) - p)
  }
  return { mesh, height }
}

// Geometry templates are local, reused across all chunks and never generated
// again for the same species. Their material participates in the shadow passes.
const roadTypes = ['watch', 'cart', 'tent', 'inn', 'sign', 'torii', 'statue', 'bones']
// Place each station once in world coordinates, even on a tile boundary.
// The station faces back towards its road. An arch straddles the path.
const relayBounds = {
  tea: { w: 1.36, d: 1.08, h: 3.47 },
  fruit: { w: 1.36, d: 1.08, h: 3.47 },
  harvest: { w: 2.08, d: 0.48, h: 2.01 },
  ...footprints,
}
function stand(type, x, z, a, height, plant, obstacles) {
  const core = relayBounds[type],
    c = cos(a),
    s = sin(a)
  let y = height(x, z)
  const shelter = ['watch', 'inn', 'tea', 'fruit', 'tent'].includes(type)
  if (shelter) {
    const base = y
    const w = core.w + 0.08,
      d = core.d + 0.13
    for (const q of [-w, w])
      for (const r of [-d, d]) {
        const u = x + c * q + s * r,
          v = z - s * q + c * r
        const h = sample(u, v).height
        y = Math.max(y, Math.min(base + 0.963, h))
      }
    y += 0.033
    plant('deck', x, y, z, w, 1, a, d)
    const drop = y - sample(x + s * (d + 0.19), z + c * (d + 0.19)).height
    if (drop > 0.187) {
      const span = Math.min(1.37, 0.38 + drop * 0.52)
      const depth = Math.min(2.84, drop + 0.14)
      plant('steps', x + s * d, y, z + c * d, 1, depth, a, span)
      for (let j = 0; j < 6; j++) {
        const f = (j + 0.5) / 6,
          top = y - (depth * (j + 0.48)) / 6
        obstacles.push({
          x: x + s * (d + span * f),
          z: z + c * (d + span * f),
          w: 0.867,
          d: span / 12,
          top,
          c,
          s,
        })
      }
    }
  }
  plant(type, x, y, z, 1, 1, a)
  if (core) obstacles.push({ x, z, top: y + core.h, ...core, c, s })
  if (type === 'torii')
    for (const q of [-5, 5]) obstacles.push({ x: x + c * q, z: z - s * q, r: 0.53, top: y + 6.85 })
}
function stops(X, Z, plant, obstacles, height, clearings) {
  for (const e of nearRoads(X + 64, Z + 64)) {
    const length = 1 / sqrt(e.k),
      dx = e.dx / length,
      dz = e.dz / length
    const proj = (X + 64 - e.x) * dx + (Z + 64 - e.z) * dz
    const south = e.x === 0 && e.z === 940 && e.dx === 0 && e.dz === -940
    const stride = south ? 120 : length / max(1, Math.round(length / (176 + 51 * hash(e.x, e.z))))
    const center = floor(proj / stride)
    function put(l, type, offset) {
      if (l < 1 || l >= length) return
      const shift = offset + bend(e, l)
      const x = e.x + dx * l + dz * shift,
        z = e.z + dz * l - dx * shift
      if (x < X - 9 || z < Z - 9 || x >= X + span + 9 || z >= Z + span + 9) return
      if (type !== 'beacon' && type !== 'sign')
        clearings.push({ x, z, r: type === 'bones' ? 12 : type === 'inn' ? 7 : 5.7 })
      if (x < X || z < Z || x >= X + span || z >= Z + span) return
      const s = sample(x, z)
      if (
        s.urban ||
        s.dist < 215 ||
        s.shore < 12 ||
        s.bank < 20 ||
        (offset && s.road < Math.abs(offset) - 0.2)
      )
        return
      if (type === 'bones' && !['desert', 'volcanic', 'alpine'].includes(s.biome)) type = 'statue'
      const tangent = (bend(e, l + 1) - bend(e, l - 1)) * 0.5
      const a = Math.atan2(dx + dz * tangent, dz - dx * tangent) - Math.sign(offset) * Math.PI * 0.5
      if (
        type === 'torii' &&
        !south &&
        [-5, 5].some((d) => sample(x + d * cos(a), z - d * sin(a)).road < 3.86)
      )
        return
      stand(type, x, z, a, height, plant, obstacles)
    }
    for (let j = center - 1; j <= center + 1; j++) {
      const station = south ? j : floor(hash(e.x + j * 3, e.z - j) * roadTypes.length)
      const type = roadTypes[station % roadTypes.length]
      const side = j % 2 ? 1 : -1
      const distance =
        type === 'torii' ? 0 : type === 'sign' ? 4.93 : type === 'bones' ? 11.8 : type === 'inn' ? 9.4 : 7.96
      const l = (j + 0.45) * stride
      put(l, type, distance * side)
      if (!south && stride > 103 && l > 14 && l < length - 15) {
        const season = hash(e.x + j * 91, e.z - 866)
        const market = season > 0.526 ? 'tea' : 'fruit'
        const companion = {
          watch: 'tent',
          tent: 'cart',
          inn: market,
          bones: 'watch',
          cart: market,
          torii: market,
          sign: 'inn',
          statue: 'tent',
        }[type]
        put(l + 6.92, companion, -side * 8.21)
        if (season > 0.69) put(l - 11.71, 'cart', side * 6.971)
        else if (season < 0.28) put(l + 16.04, 'harvest', -side * 6.214)
        else put(l - 9.17, 'sign', -side * 4.92)
      }
      for (let i = 0; i < 4; i++) put((j + i * 0.25 + 0.087) * stride, 'beacon', i % 2 ? 4.07 : -4.07)
    }
  }
}
function template(type, mat, mobile) {
  if (['deck', 'steps', 'tea', 'harvest', 'fruit'].includes(type)) return relay(type, mat)
  if (
    type.startsWith('_') ||
    ['badland', 'schist', 'glacier', 'basalt', 'bluff', 'karst', 'reef', 'palm', 'bamboo', 'phare'].includes(
      type,
    )
  )
    return wildTemplate(type, mat)
  if (['boulder', 'bramble', 'brush', 'fern', 'wheatgrass', 'fescue'].includes(type))
    return understory(type, mat)
  if (type === 'cedar' || type === 'frost') {
    const b = new Batch(mobile),
      g = new T.Group()
    cedar(b, 0, -0.18, 0, 15, type === 'frost', 1)
    return b.mesh(g, mat).geometry
  }
  if (roadTypes.includes(type)) return wayside(type, mat)
  if (type === 'skiff') {
    const group = new T.Group()
    const kit = studio(group, mat, {}, [])
    boat(kit, 0, 0, 1, 0)
    kit.b.box(0, 1.04, 0, 2.4, 0.11, 6.8, 0x855634, 0, WOOD)
    kit.flush()
    return group.children[0].geometry
  }
  const b = new Batch(mobile),
    g = new T.Group()
  const seed = seedGeometry(12314 + type.charCodeAt(0) * 992 + type.length)
  if (type === 'green' || type === 'cherry' || type === 'maple') {
    grove(b, 0, 0, 0, type === 'maple' ? 6.89 : 5.8, type === 'cherry', false)
    if (type === 'maple')
      for (let i = 0; i < b.c.length; i += 4)
        if (b.c[i + 3] === 3) {
          b.c[i] = Math.min(243, b.c[i] * 1.12)
          b.c[i + 1] *= 0.904
        }
  } else if (type === 'pine' || type === 'snow') {
    b.pipe([V(0, -0.7, 0), V(0, 8, 0), V(0, 14, 0)], [0.48, 0.21, 0.08], 0x4c3a2f, 17, 7)
    for (let i = 0; i < 42; i++) {
      const h = i / 42,
        a = 2.4 * i,
        r = (3.5 - 2.9 * h) * rand(0.89, 1.22),
        y = 2.4 + h * 11
      const base = V(0, y + 0.61, 0),
        end = V(r * sin(a), y - 1.17 + h, r * cos(a))
      const shade = type === 'snow' && i % 3 ? 0xe0f3ff : 0x3c674e
      b.pipe([base, end], [0.078, 0.014], 0x503f35, 17, 3)
      for (let j = 0; j < 3; j++) {
        const c = base.clone().lerp(end, 0.26 * j + 0.47)
        const w = V(cos(a), 0, -sin(a)).multiplyScalar((1 - 0.18 * j) * r * 0.58)
        const v = V(0.51 * sin(a), -0.56, 0.51 * cos(a)).multiplyScalar(r * 0.64)
        const points = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([x, y]) => c.clone().addScaledVector(w, x).addScaledVector(v, y))
        quad(
          b,
          points,
          points.map((p) =>
            p
              .clone()
              .sub(c)
              .normalize()
              .add(V(0, 1.4, 0))
              .normalize(),
          ),
          tint(shade, rand(0.77, 1.24)),
          3,
          0.002,
          0.002,
          0.496,
        )
      }
    }
  } else if (type === 'rock' || type === 'mesa') {
    const col = type === 'mesa' ? 0xba7347 : 0x8d8981
    const rim = array(10, () => rand(0.81, 1.1))
    b.lathe(
      0,
      0,
      0,
      [
        [-1, 2.1],
        [0.08, 1.94],
        [0.26, 1.86],
        [1.33, 1.63],
        [1.72, 1.47],
        [1.92, 0.98],
        [1.98, 0.01],
      ],
      (i, j) => tint(col, 0.65 + j * 0.063 + 0.089 * sin(i)),
      CLIFF,
      10,
      (p, a, j) => {
        p.x *= rim[j % 10] * (1 + 0.17 * sin(a * 3))
        p.z *= 1 + 0.17 * cos(a * 3)
        p.y += 0.21 * p.x
      },
    )
  } else if (type === 'succulent') {
    for (let j = 0; j < 24; j++) {
      const a = 2.4 * j,
        r = 0.32 + 0.042 * j
      b.pipe(
        [
          V(0, -0.14, 0),
          V(r * sin(a) * 0.59, 0.48, r * cos(a) * 0.59),
          V(r * sin(a), 1.26 - 0.029 * j, r * cos(a)),
        ],
        [0.083, 0.137, 0.001],
        tint(0x728451, rand(0.78, 1.31)),
        2,
        4,
      )
    }
  } else if (type === 'beacon') {
    for (const s of [-1, 1]) b.box(s * 0.17, 0.76, 0, 0.13, 1.9, 0.13, 0x71442b, 0, WOOD)
    b.box(0, 1.66, 0, 0.87, 0.12, 0.87, 0x60432f, 0, WOOD)
    b.box(0, 1.96, 0, 0.53, 0.539, 0.53, 0xff9838, 0, LIGHT)
    for (const s of [-1, 1])
      for (const v of [-1, 1]) b.box(s * 0.27, 1.966, v * 0.27, 0.056, 0.55, 0.056, 0x552f21, 0, WOOD)
    b.lathe(
      0,
      0,
      0,
      [
        [2.21, 0.822],
        [2.28, 0.82],
        [2.43, 0.414],
        [2.6, 0.125],
        [2.73, 0.02],
      ],
      0x44404a,
      METAL,
      8,
    )
  }
  const mesh = b.mesh(g, mat)
  seedGeometry(seed)
  return mesh.geometry
}
export function terrain(parent, mat, mobile = false, limited = false) {
  const root = new T.Group(),
    tiles = new Map(),
    templates = new Map()
  parent.add(root)
  let lastI,
    lastJ,
    active = false
  const close = verges(root, mat, height)
  const bins = new Map()
  // For the outer ring only a few silhouettes are needed per tile. Submit
  // them as a single draw per family and re-use their GPU buffers.
  const skyline = new Map()
  function refreshSkyline() {
    const shapes = new Map()
    for (const tile of tiles.values())
      if (tile.horizon)
        for (const [type, matrices] of tile.horizon) {
          if (!shapes.has(type)) shapes.set(type, [])
          shapes.get(type).push(...matrices)
        }
    for (const mesh of skyline.values()) mesh.visible = false
    for (const [type, matrices] of shapes) {
      let mesh = skyline.get(type)
      if (!mesh || mesh.instanceMatrix.count < matrices.length) {
        if (mesh) {
          root.remove(mesh)
          mesh.dispose()
        }
        if (!templates.has(type)) templates.set(type, template(type, mat, mobile))
        mesh = new T.InstancedMesh(templates.get(type), mat, Math.ceil(matrices.length * 1.56))
        mesh.name = 'Horizon · ' + type
        skyline.set(type, mesh)
        root.add(mesh)
      }
      mesh.visible = true
      mesh.count = matrices.length
      matrices.forEach((m, i) => mesh.setMatrixAt(i, m))
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    }
  }
  function grow(tile, level) {
    const { X, Z, group, height } = tile
    const plants = new Map()
    function plant(type, x, y, z, size, h = size, a = hash(x, z) * TAU, depth = size) {
      if (!plants.has(type)) plants.set(type, [])
      const m = new T.Matrix4()
        .makeRotationY(a)
        .scale(V(size, h, depth))
        .setPosition(level ? x - X : x, y, level ? z - Z : z)
      plants.get(type).push(m)
    }
    const scene = wilderness(tile, plant, level)
    if (!level) {
      tile.horizon = plants
      return
    }
    if (scene) {
      const { x, z, choice, angle } = scene
      const put = (kind, q, r) => {
        const u = x + q * cos(angle) + r * sin(angle),
          v = z - q * sin(angle) + r * cos(angle)
        stand(kind, u, v, angle, height, plant, tile.obstacles)
      }
      put(choice, 0, 0)
      if (choice === 'torii') {
        put('statue', 0, -6)
      }
      if (choice === 'tent' || choice === 'watch') put('cart', 5.81, 2.7)
      for (const q of [-2.4, 2.4]) put('beacon', q, 3.8)
    }
    const shore = sample(X + 64, Z + 64).shore
    if (shore < -50 && !plants.size && hash(X + 9, Z + 27) < (shore < -1400 ? 0.163 : 0.28)) {
      const x = X + 26 + hash(X - 5, Z) * 76,
        z = Z + 24 + hash(X, Z + 52) * 73
      if (sample(x, z).shore < -19) {
        const a = hash(X, Z + 33) * TAU,
          size = 0.72 + hash(X - 27, Z + 18)
        plant('skiff', x, 0, z, size, size, a)
        tile.obstacles.push({ x, z, top: 1.15 * size, w: 1.43 * size, d: 4.7 * size, c: cos(a), s: sin(a) })
      }
    }
    if (shore >= -110) {
      const clearings = []
      stops(X, Z, plant, tile.obstacles, height, clearings)
      for (let j = 0; j < 130; j++) {
        const x = X + span * hash(X + j * 71, Z - 1),
          z = Z + span * hash(X + 33, Z - j * 87)
        const s = sample(x, z)
        if (s.shore < 1 && s.shore > -29 && j < 25 && s.road > 9) {
          const size = 0.21 + hash(x, z) ** 3 * 2.7
          plant('rock', x, -0.26 * size, z, size, 0.59 * size)
          if (size > 0.48) tile.obstacles.push({ x, z, r: size * 1.6, top: size * 0.89 })
        }
        if (s.shore < 1 || s.water || s.urban || s.margin < -3) continue
        const y = height(x, z),
          r = hash(x - 0.24, z + 0.4),
          v = hash(x + 94, z - 84)
        if (
          s.road < 4.56 ||
          (s.road < 25 && clearings.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < q.r * q.r)) ||
          (scene && (x - scene.x) ** 2 + (z - scene.z) ** 2 < 124)
        )
          continue
        const group = noise(x + 11, z + 19, 39)
        const dry = s.biome === 'desert' || s.biome === 'volcanic'
        const stony = dry || s.biome === 'cloud' || s.biome === 'alpine' || s.biome === 'snow'
        const climate = s.biome
        const montane = climate === 'cloud' || climate === 'snow' || climate === 'alpine'
        const rich =
          climate === 'plains'
            ? 0.14
            : climate === 'snow'
              ? 0.512
              : climate === 'alpine'
                ? 0.397
                : palette[climate][4]
        const density = rich * clamp((montane ? -0.57 : -0.17) + group * (montane ? 2.16 : 1.72))
        const scale = (0.47 + hash(x + 47, z - 13) * 0.86) * (0.83 + group * 0.34)
        const edge = clamp((s.margin + 2) / 26)
        if (j < 91 && r < density * (0.27 + 0.73 * edge) && s.road > 4.57 + scale * 1.53 && s.bank > 14) {
          const palms = climate === 'coast' || (climate === 'jungle' && v < 0.35)
          const reeds =
            climate === 'jungle' || climate === 'mist' || climate === 'marsh' || climate === 'rain'
          const bamboo = reeds && group > 0.52 && v > 0.44
          const conifer = montane || v < 0.27
          let tree = palms
            ? 'palm'
            : bamboo
              ? 'bamboo'
              : conifer
                ? s.biome === 'snow'
                  ? 'frost'
                  : 'cedar'
                : v < 0.31
                  ? 'cherry'
                  : v < 0.61
                    ? 'maple'
                    : 'green'
          if (level === 1) {
            tree = {
              green: '_wood',
              cherry: '_pink',
              maple: '_wood',
              cedar: '_spruce',
              frost: '_fir',
              palm: '_palm',
              bamboo: '_bamboo',
            }[tree]
          }
          const trunk = (montane || climate === 'jungle' ? 1.26 : 1) * scale
          plant(tree, x, y - 0.08, z, trunk, trunk * (0.86 + 0.44 * v))
          tile.obstacles.push({
            tree: true,
            x,
            z,
            r: (bamboo ? 0.745 : palms ? 0.292 : conifer ? 0.28 : 0.49) * trunk,
            top: y + (bamboo ? 6.25 : palms ? 6.5 : conifer ? 8 : 4.7) * trunk,
          })
          // Fill the shaded lower layer around the roots.
          if (level === 2 && j % 2 && !stony) plant('bramble', x, y - 0.08, z, 0.79 + scale * 0.52)
        } else if (j < (stony ? 35 : 28)) {
          const size = (0.49 + r ** 5 * (stony ? 2.982 : 1.94)) * (0.49 + 0.51 * edge)
          if (s.road < 4.8 + size * 2.15 || s.bank < 12 || (s.road < 24 && size > 2)) continue
          const h = size * (stony ? 0.43 + v ** 3 * 1.52 : 0.6)
          if (level === 2 && !stony && size < 2.36) {
            plant('boulder', x, y - 0.08 * size, z, size * 1.37, h * 1.42)
            if (size > 0.54) tile.obstacles.push({ x, z, r: size, top: y + h * 1.23 })
          } else {
            const kind = scatterRock[climate]
            const radius = 1.28 * size,
              h1 = h * 1.47
            const rock = (level === 2 && size > 1 ? '' : '_') + kind,
              a = hash(x, z) * TAU
            plant(rock, x, y - 0.12 * size, z, radius, h1, a)
            if (size > 0.42)
              tile.obstacles.push({
                x,
                y: y - 0.12 * size,
                z,
                r: radius * 1.61,
                width: radius,
                rock,
                h: h1,
                c: cos(a),
                s: sin(a),
              })
          }
        }
      }
      if (level === 2) {
        // Cosmetic ground cover is independent of trees, rocks and collision volumes.
        const tufts = mobile ? 480 : 1190
        for (let j = 0; j < tufts; j++) {
          const x = X + span * hash(X + j * 13, Z - 55),
            z = Z + span * hash(X + 44, Z - j * 107)
          const s = sample(x, z)
          if (s.shore < 0.1 || s.water || s.road < 3.845 || s.biome === 'snow') continue
          const iwa = s.site?.style === 'iwa'
          if (s.urban ? s.dist < (iwa ? 114 : 204) || s.city > 0.223 || s.road < 4.86 : s.margin < -4)
            continue
          const dry = s.biome === 'desert' || s.biome === 'volcanic' || iwa
          const v = hash(x + 64, z),
            patch = noise(x - 23, z, 17)
          if ((dry && v < 0.81) || v > patch + 0.62) continue
          const kind = dry
            ? v > 0.974
              ? 'succulent'
              : v > 0.961
                ? 'brush'
                : 'wheatgrass'
            : j % 27 === 0 && s.road > 5.47 && patch > 0.31
              ? 'bramble'
              : s.biome === 'plains' && !s.urban
                ? 'wheatgrass'
                : 'fescue'
          const r = (0.52 + hash(x, z) * (0.6 + patch)) * (s.urban ? 0.56 : 1)
          plant(kind, x, height(x, z) - 0.023, z, r, r * (0.58 + 0.5 * v))
        }
      }
    }
    for (const [type, matrices] of plants) {
      if (!templates.has(type)) templates.set(type, template(type, mat, mobile))
      const inst = new T.InstancedMesh(templates.get(type), mat, matrices.length)
      matrices.forEach((m, i) => inst.setMatrixAt(i, m))
      inst.name = type
      group.add(inst)
    }
  }
  function remove(tile) {
    for (const obj of tile.group.children) {
      if (obj.isInstancedMesh) obj.dispose()
      else obj.geometry.dispose()
    }
    root.remove(tile.group)
  }
  // Tile jobs yield between strips of the height field. An ordinary
  // approach has several dozen frames of lead time even when sprinting.
  // Never expose a partial surface to the renderer or the physics index.
  function* build(i, j, step, level) {
    const X = i * span,
      Z = j * span
    const ground = yield* terrainMesh(mat, X, Z, step)
    const group = new T.Group()
    group.add(ground.mesh)
    group.position.set(X, 0, Z)
    const tile = { i, j, X, Z, ...ground, step, level, group, obstacles: [] }
    grow(tile, level)
    return tile
  }
  const idOf = (id, step, level) => id * 32 + step + level * 5
  const prepared = new Map()
  const cacheLimit = limited ? 64 : mobile ? 112 : 192
  let queue = [],
    targetX,
    targetZ
  function retain(id, record) {
    prepared.set(id, record)
    if (prepared.size > cacheLimit) {
      const oldest = prepared.keys().next().value
      const tile = prepared.get(oldest).tile
      if (tile) remove(tile)
      prepared.delete(oldest)
    }
  }
  function detach(id, t, near) {
    if (near) {
      root.remove(t.group)
      retain(idOf(id, t.step, t.level), { tile: t })
    } else remove(t)
  }
  const reach = limited ? 5 : 6
  function cellsAt(i, j, each) {
    for (let a = -reach; a <= reach; a++)
      for (let b = -reach; b <= reach; b++) {
        const range = max(abs(a), abs(b))
        const step = range === 0 ? 1 : range < 2 ? 2 : range < 4 ? 4 : 16
        const level = range <= 1 ? 2 : range <= 2 ? 1 : 0
        const id = key(i + a, j + b),
          old = tiles.get(id)
        if (old && old.step === step && old.level === level) continue
        each(id, i + a, j + b, step, level, old)
      }
  }
  function advance(task) {
    if (task.tile) return true
    const result = task.job.next()
    if (!result.done) return false
    task.tile = result.value
    task.job = null
    return true
  }
  function prefetch(x, z) {
    const dx = Math.round((x / span - lastI - 0.5) * 1.59)
    const dz = Math.round((z / span - lastJ - 0.5) * 1.59)
    if (dx !== targetX || dz !== targetZ) {
      targetX = dx
      targetZ = dz
      queue = []
      const enqueue = (id, i, j, step, level) => {
        const k = idOf(id, step, level)
        if (!prepared.get(k)?.tile) queue.push({ k, i, j, step, level })
      }
      if (dx && dz) cellsAt(lastI + dx, lastJ + dz, enqueue)
      if (dx) cellsAt(lastI + dx, lastJ, enqueue)
      if (dz) cellsAt(lastI, lastJ + dz, enqueue)
    }
    if (!queue.length) return
    const end = performance.now() + 1.65
    do {
      const { k, i, j, step, level } = queue.at(-1)
      if (!prepared.has(k)) retain(k, { job: build(i, j, step, level) })
      if (advance(prepared.get(k))) queue.pop()
    } while (queue.length && performance.now() < end)
  }
  function update(x, z, origin, show) {
    root.visible = show
    if (!show) {
      if (active && limited) {
        for (const t of tiles.values()) remove(t)
        tiles.clear()
        for (const { tile } of prepared.values()) if (tile) remove(tile)
        prepared.clear()
        for (const mesh of skyline.values()) {
          root.remove(mesh)
          mesh.dispose()
        }
        skyline.clear()
        for (const g of templates.values()) g.dispose()
        templates.clear()
        bins.clear()
        queue = []
      }
      active = false
      return false
    }
    root.position.copy(origin).multiplyScalar(-1)
    const i = floor(x / span),
      j = floor(z / span)
    if (active && i === lastI && j === lastJ) {
      prefetch(x, z)
      close(x, z, false)
      return false
    }
    const near = active && max(abs(i - lastI), abs(j - lastJ)) <= 1
    targetX = targetZ = undefined
    queue = []
    if (!near) {
      for (const { tile } of prepared.values()) if (tile) remove(tile)
      prepared.clear()
    }
    lastI = i
    lastJ = j
    active = true
    for (const [id, t] of tiles) {
      if (abs(t.i - i) > reach || abs(t.j - j) > reach) {
        detach(id, t, near)
        tiles.delete(id)
      }
    }
    cellsAt(i, j, (id, u, v, step, level, old) => {
      const tag = idOf(id, step, level)
      const task = prepared.get(tag) ?? { job: build(u, v, step, level) }
      prepared.delete(tag)
      if (old) detach(id, old, near)
      // Fast travel can jump straight across the prefetch band.
      while (!advance(task)) continue
      root.add(task.tile.group)
      tiles.set(id, task.tile)
    })
    refreshSkyline()
    close(x, z, true)
    bins.clear()
    for (const tile of tiles.values())
      for (const o of tile.obstacles) {
        const b = (o.r || o.w + o.d) + 1.2
        for (let i = floor((o.x - b) / 16); i <= floor((o.x + b) / 16); i++)
          for (let j = floor((o.z - b) / 16); j <= floor((o.z + b) / 16); j++) {
            const id = i * 200000 + j
            if (!bins.has(id)) bins.set(id, [])
            bins.get(id).push(o)
          }
      }
    return true
  }
  // Return the streamed road structures near an impact, without exposing
  // live tile objects or keeping the old tile's meshes after travelling.
  function structures(x, z, radius) {
    const result = new Set()
    for (let i = floor((x - radius) / 16); i <= floor((x + radius) / 16); i++)
      for (let j = floor((z - radius) / 16); j <= floor((z + radius) / 16); j++)
        for (const o of bins.get(i * 200000 + j) || []) if (o.w && o.d && o.top !== undefined) result.add(o)
    return result
  }
  function floorAt(x, z, margin, removed, detailed = false) {
    let h = height(x, z)
    const objects = bins.get(floor(x / 16) * 200000 + floor(z / 16))
    if (objects)
      for (const o of objects) {
        // Nearby objects use the rendered triangles. Keep the terrain
        // profile for solid rock, including the interior of a crag.
        if (detailed && !o.rock) continue
        const dx = x - o.x,
          dz = z - o.z
        if (
          o.r
            ? dx * dx + dz * dz < (o.r + margin) ** 2
            : abs(o.c * dx - o.s * dz) < o.w + margin && abs(o.s * dx + o.c * dz) < o.d + margin
        ) {
          if (removed?.(o)) continue
          h = max(h, o.rock ? cragHeight(templates.get(o.rock), o, dx, dz) : o.top)
        }
      }
    return h
  }
  function height(x, z) {
    const tile = tiles.get(key(floor(x / span), floor(z / span)))
    return tile ? tile.height(x, z) : sample(x, z).height
  }
  return { update, height, floorAt, root, structures }
}
