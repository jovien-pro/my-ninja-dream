import * as T from 'three'
export const { sin, cos, sqrt, max, min, abs, PI, atan2, pow } = Math,
  TAU = 2 * PI
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  mix = (a, b, t) => a + (b - a) * t,
  clamp = (x, a = 0, b = 1) => max(a, min(x, b))
let seed = 1531
export function seedGeometry(value) {
  const state = seed
  seed = value >>> 0
  return state
}
export const rand = (a = 0, b = 1) => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return a + ((b - a) * seed) / 4294967296
}
export const pick = (a) => a[Math.floor(rand(0, a.length))]
export const tint = (c, k) =>
  (min(255, ((c >> 16) & 255) * k) << 16) | (min(255, ((c >> 8) & 255) * k) << 8) | min(255, (c & 255) * k)
export const STONE = 0,
  METAL = 1,
  CLOTH = 2,
  LEAF = 3,
  LIGHT = 4,
  SOIL = 5,
  WOOD = 6,
  GOLD = 7,
  GLASS = 8,
  FACE_INK = 30,
  FACE_SKIN = 31
export const group = (parent, x = 0, y = 0, z = 0) => {
  let g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
// Work vectors, used again for every corner: a village has millions of them, and new ones each time
// filled the memory of phones while the game opens. add() reads them at once and keeps none.
const P = V(), N = V(), A = V(), B = V()
// Static scenery can use four bytes per normal and UV
// instead of twelve and eight. Positions and tree roots retain full precision
// for climbing, projectile hits and destruction. Animated meshes stay writable.
export function packedNormals(values) {
  const out = new Int8Array(values.length / 3 * 4)
  const encode = (n) => Math.round(clamp(n, -1, 1) * 127)
  for (let i = 0, j = 0; i < values.length; i += 3, j += 4) {
    out[j] = encode(values[i])
    out[j + 1] = encode(values[i + 1])
    out[j + 2] = encode(values[i + 2])
  }
  return new T.BufferAttribute(out, 4, true)
}
function packedUV(values, count) {
  const out = new Uint16Array(count)
  for (let i = 0; i < values.length; i++) {
    // Some materials store extra data outside the atlas in this attribute.
    if (values[i] < 0 || values[i] > 1) return null
    out[i] = Math.round(values[i] * 65535)
  }
  return new T.BufferAttribute(out, 2, true)
}
export class Batch {
  constructor(compact = false) {
    this.compact = compact
    this.layoutOnly = false
    this.p = []
    this.n = []
    this.c = []
    this.idx = []
    this.mat = 0
    this.matrix = new T.Matrix4()
    this.rot = new T.Matrix3()
    this.id = true
  }
  place(x, y, z, r, fn, scale = 1) {
    const m = this.matrix,
      rot = this.rot,
      id = this.id
    this.matrix = m
      .clone()
      .multiply(
        new T.Matrix4().compose(
          V(x, y, z),
          new T.Quaternion().setFromEuler(new T.Euler(...(Array.isArray(r) ? r : [0, r, 0]))),
          typeof scale === 'number' ? V(scale, scale, scale) : V(...scale),
        ),
      )
    this.rot = new T.Matrix3().getNormalMatrix(this.matrix)
    this.id = false
    fn(this)
    this.matrix = m
    this.rot = rot
    this.id = id
  }
  add(p, n, c, m) {
    if (this.layoutOnly) return
    if (!this.id) {
      p = P.copy(p).applyMatrix4(this.matrix)
      n = N.copy(n).applyMatrix3(this.rot).normalize()
    }
    this.p.push(p.x, p.y, p.z)
    this.n.push(n.x, n.y, n.z)
    this.c.push((c >> 16) & 255, (c >> 8) & 255, c & 255, m)
  }
  face(a, b, c, d, col, mat = this.mat) {
    if (this.layoutOnly) return
    const n = A.subVectors(b, a).cross(B.subVectors(c, a)).normalize(),
      i = this.p.length / 3
    // Each facade pane has its own unit rectangle for the interior ray.
    if (mat === GLASS && d) {
      this.uvs ??= []
      while (this.uvs.length < i * 2) this.uvs.push(0, 0)
      this.uvs.push(0, 0, 1, 0, 1, 1, 0, 1)
    }
    this.add(a, n, col, mat)
    this.add(b, n, col, mat)
    this.add(c, n, col, mat)
    this.idx.push(i, i + 1, i + 2)
    if (d) {
      this.add(d, n, col, mat)
      this.idx.push(i, i + 2, i + 3)
    }
  }
  tri(a, b, c, col, mat) {
    this.face(a, b, c, null, col, mat)
  }
  // Sweep a closed section through arbitrary rings. Shared normals keep metal, fabric and carved stone smooth.
  skin(rows, c, m = this.mat, smooth = true, loop = true) {
    const cols = rows[0].length,
      h = rows.length,
      last = loop ? cols : cols - 1,
      base = this.p.length / 3
    // Planning a street still consumes procedural colour choices so
    // windows, doorways and roof shapes match the later render pass.
    if (this.layoutOnly) {
      if (typeof c === 'function')
        for (let j = 0; j < (smooth ? h : h - 1); j++)
          for (let i = 0; i < (smooth ? cols : last); i++) c(i, j)
      return
    }
    // Keep a coordinate along each lock so the streaks taper to its tip.
    // Three.js uses a single buffer for all the face and hair vertices.
    if (m === 21 && smooth) {
      this.locks ??= []
      this.locks.push([base, cols, h])
    }
    if (smooth)
      for (let j = 0; j < h; j++)
        for (let i = 0; i < cols; i++) {
          const row = rows[j],
            // The colour first: its function may draw with the same vectors.
            dye = typeof c === 'function' ? c(i, j) : c,
            t = A.subVectors(
              row[loop ? (i + 1) % cols : min(i + 1, cols - 1)],
              row[loop ? (i + cols - 1) % cols : max(i - 1, 0)],
            )
          const n = t.cross(B.subVectors(rows[min(j + 1, h - 1)][i], rows[max(0, j - 1)][i])).normalize()
          this.add(row[i], n, dye, m)
        }
    for (let j = 0; j < h - 1; j++)
      for (let i = 0; i < last; i++) {
        let k = (i + 1) % cols
        if (!smooth)
          this.face(
            rows[j][i],
            rows[j][k],
            rows[j + 1][k],
            rows[j + 1][i],
            typeof c === 'function' ? c(i, j) : c,
            m,
          )
        else {
          let a = base + j * cols + i,
            b = a - i + k
          this.idx.push(a, b, b + cols, a, b + cols, a + cols)
        }
      }
  }
  lathe(x, y, z, profile, col, mat = this.mat, steps = 12, warp = null, smooth = true, ang = 0) {
    if (this.layoutOnly && !warp && typeof col !== 'function') return
    const rows = profile.map(([dy, rx, rz = rx, dx = 0, dz = 0], j) =>
      Array.from({ length: steps }, (_, i) => {
        const a = ang + (i * TAU) / steps,
          p = V(rx * sin(a) + dx, dy, rz * cos(a) + dz)
        if (warp) warp(p, a, j, i)
        return p.add(V(x, y, z))
      }),
    )
    this.skin(rows, col, mat, smooth)
    for (const [j, sign] of [
      [0, -1],
      [rows.length - 1, 1],
    ]) {
      const b = this.p.length / 3,
        n = V(0, sign, 0)
      for (let i = 0; i < steps; i++)
        this.add(rows[j][i], n, typeof col === 'function' ? col(i, j) : col, mat)
      if (!this.layoutOnly) for (let i = 2; i < steps; i++) this.idx.push(b, b + i - 1, b + i)
    }
  }
  box(x, y, z, w, h, d, c, bevel = 0, mat = this.mat) {
    if (this.layoutOnly && typeof c !== 'function') return
    const a = w / 2,
      b = h / 2,
      e = d / 2,
      k = min(a * 0.84, b * 0.84, e * 0.84, bevel)
    let ring = (height, r) => [
      V(x - r, y + height, z + e - (a - r)),
      V(x + r, y + height, z + e - (a - r)),
      V(x + r, y + height, z - e + (a - r)),
      V(x - r, y + height, z - e + (a - r)),
    ]
    let low = ring(-b, a - k),
      high = ring(b, a - k)
    this.face(...low, c, mat)
    this.face(...high, c, mat)
    let rows = k ? [low, ring(-b + k, a), ring(b - k, a), high] : [low, high]
    this.skin(rows, c, mat, false)
  }
  ball(x, y, z, w, h, d, col, mat = this.mat, n = 12, warp = null) {
    let rows = []
    for (let j = 0; j <= n / 2; j++) {
      let a = (j / (n / 2) - 0.5) * PI
      rows.push([h * sin(a), w * max(0.001, cos(a)), d * max(0.001, cos(a))])
    }
    this.lathe(x, y, z, rows, col, mat, n, warp)
  }
  pipe(points, r, c, mat = this.mat, n = 6, smooth = true) {
    let prev = V(0, 0, 1)
    const rows = points.map((p, j) => {
      const axis = V()
        .subVectors(points[min(points.length - 1, j + 1)], points[max(j - 1, 0)])
        .normalize()
      if (abs(prev.dot(axis)) > 0.995) prev = V(1, 0, 0)
      const u = axis.clone().cross(prev).normalize(),
        v = (prev = u.clone().cross(axis).normalize())
      const width = Array.isArray(r) ? r[j] : r
      return Array.from({ length: n }, (_, i) =>
        p
          .clone()
          .addScaledVector(u, sin((i * TAU) / n) * width)
          .addScaledVector(v, cos((i * TAU) / n) * width),
      )
    })
    this.skin(rows, c, mat, smooth)
  }
  ring(x, y, z, rx, ry, r, c, mat = this.mat, n = 32, k = 5) {
    this.pipe(
      Array.from({ length: n + 1 }, (_, i) => V(x + rx * cos((i * TAU) / n), y + ry * sin((i * TAU) / n), z)),
      r,
      c,
      mat,
      k,
    )
  }
  strandCoords(uv) {
    if (!this.locks) return
    for (let [start, w, h] of this.locks) {
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const k = 2 * (start + j * w + i)
          uv[k] = i / w - 2
          uv[k + 1] = j / (h - 1)
        }
    }
    this.locks = null
  }
  mesh(parent, mat) {
    if (this.p.length === 0) return
    const g = new T.BufferGeometry()
    if (this.locks) {
      const uv = new Float32Array((this.p.length / 3) * 2)
      if (this.uvs) uv.set(this.uvs)
      this.strandCoords(uv)
      g.setAttribute('uv', new T.BufferAttribute(uv, 2))
      this.uvs = null
    } else if (this.uvs) {
      const count = (this.p.length / 3) * 2
      const packed = this.compact && packedUV(this.uvs, count)
      if (packed) g.setAttribute('uv', packed)
      else {
        const uv = new Float32Array(count)
        uv.set(this.uvs)
        g.setAttribute('uv', new T.BufferAttribute(uv, 2))
      }
      this.uvs = null
    }
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3))
    g.setAttribute('normal', this.compact ? packedNormals(this.n) : new T.Float32BufferAttribute(this.n, 3))
    g.setAttribute('pigment', new T.Uint8BufferAttribute(this.c, 4))
    // A batch may contain an entire street or a forest. Keep tree roots
    // separate so cutting one trunk also removes only its own canopy.
    if (this.roots?.length) {
      const anchors = new Float32Array(this.p.length)
      for (const [first, end, root] of this.roots) {
        for (let i = first; i < end; i += 3) root.toArray(anchors, i)
      }
      g.setAttribute('anchor', new T.BufferAttribute(anchors, 3))
      this.roots = null
    }
    g.setIndex(this.idx)
    const mesh = new T.Mesh(g, mat)
    parent.add(mesh)
    this.p = []
    this.n = []
    this.c = []
    this.idx = []
    return mesh
  }
}

export const array = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
export const cylinder = (b, x, y, z, r, h, c, m = 0, k = 12) =>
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
    k,
  )
export const ROOF = 9,
  SIGN = 10,
  WATER = 11,
  CLIFF = 12,
  TILE = 13,
  THATCH = 27
