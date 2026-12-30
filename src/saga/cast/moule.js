import * as T from 'three'

// What a sculptor needs: smooth tracks through a few values, soft bumps, and a
// mould that receives grids of points and gives back a mesh.
export const { sin, cos, abs, min, max, sqrt, hypot, exp, PI, atan2, asin, sign, floor, round } = Math
export const TAU = PI * 2
export const mix = (a, b, t) => a + (b - a) * t
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
export const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const bell = (x) => exp(-x * x)
export const array = (n, f) => Array.from({ length: n }, (_, i) => f(i))
// The same body every time: each builder owns its own suite of numbers.
export const dice = (seed) => (a = 0, b = 1) => {
  seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 374761393) | 0
  const t = Math.imul(seed ^ (seed >>> 13), 3266489917)
  return a + (b - a) * (((t ^ (t >>> 16)) >>> 0) / 4294967296)
}

// A smooth curve through rows of [key, value, value...]. No overshoot.
export function track(rows) {
  if (rows[0][0] > rows[rows.length - 1][0]) rows = rows.slice().reverse()
  const k = rows.map((r) => r[0]), n = rows.length, w = rows[0].length - 1
  const slope = array(n, (i) => array(w, (c) => {
    const v = (j) => rows[j][c + 1]
    if (!i || i === n - 1) { const a = i ? n - 2 : 0; return (v(a + 1) - v(a)) / (k[a + 1] - k[a]) }
    const l = (v(i) - v(i - 1)) / (k[i] - k[i - 1]), r = (v(i + 1) - v(i)) / (k[i + 1] - k[i])
    if (l * r <= 0) return 0
    const hl = k[i] - k[i - 1], hr = k[i + 1] - k[i]
    return (3 * (hl + hr)) / ((2 * hr + hl) / l + (hr + 2 * hl) / r)
  }))
  return (x) => {
    x = clamp(x, k[0], k[n - 1])
    let i = 0
    while (i < n - 2 && x > k[i + 1]) i++
    const h = k[i + 1] - k[i], t = (x - k[i]) / h, t2 = t * t, t3 = t2 * t
    return array(w, (c) => rows[i][c + 1] * (2 * t3 - 3 * t2 + 1) + slope[i][c] * h * (t3 - 2 * t2 + t) + rows[i + 1][c + 1] * (3 * t2 - 2 * t3) + slope[i + 1][c] * h * (t3 - t2))
  }
}
// A curve in space through points, evenly walked. Returns { at(t), length }.
export function thread(points, samples = 48) {
  const n = points.length, P = (i) => points[clamp(i, 0, n - 1)]
  const raw = (t) => {
    const x = clamp(t) * (n - 1), i = min(n - 2, floor(x)), u = x - i, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2)
    return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u))
  }
  const run = array(samples + 1, (i) => raw(i / samples)), far = [0]
  for (let i = 1; i <= samples; i++) far.push(far[i - 1] + hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1], run[i][2] - run[i - 1][2]))
  const length = far[samples]
  return {
    length,
    at(t) {
      const goal = clamp(t) * length
      let i = 1
      while (i < samples && far[i] < goal) i++
      const u = (goal - far[i - 1]) / (far[i] - far[i - 1] || 1)
      return [0, 1, 2].map((k) => mix(run[i - 1][k], run[i][k], u))
    },
  }
}
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const unit = (a) => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

export const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255]
export const blend = (a, b, t) => {
  const p = rgb(a), q = rgb(b)
  return (round(mix(p[0], q[0], t)) << 16) | (round(mix(p[1], q[1], t)) << 8) | round(mix(p[2], q[2], t))
}
export const css = (c, a = 1) => `rgba(${rgb(c).join()},${a})`

// Work cut in slices: all at once here, a few at a time in figure.js.
export const finish = (work) => { for (;;) { const { done, value } = work.next(); if (done) return value } }

// Everything is authored with z towards the viewer and turned at the end: the
// people of the game face -z.
//   points  { p, uv, c colour, kind, more, dir along the fibre, bone: [[index, weight], ...] }
//   more    [sway, painted shade, floats above 0 or inside of a cloth below, loose hair]; kind is one of matiere.js
// How much of a long loop goes in one breath.
const SLICE = 24000
// Keep the raster loop outside the generator, and give the frame budget
// a chance to expire between chunks of a dense costume. Preserve the same
// barycentric tests at triangle edges in every pose.
function depthSlice(idx, start, end, X, Y, Z, near, width) {
  for (let i = start; i < end; i += 3) {
    const a = idx[i], b = idx[i + 1], c = idx[i + 2]
    const x0 = X[a], x1 = Math.ceil(min(x0, X[b], X[c])), x2 = floor(max(x0, X[b], X[c]))
    if (x1 > x2) continue
    const y0 = Y[a], y1 = Math.ceil(min(y0, Y[b], Y[c])), y2 = floor(max(y0, Y[b], Y[c]))
    if (y1 > y2) continue
    const ux = X[b] - x0, uy = Y[b] - y0, vx = X[c] - x0, vy = Y[c] - y0
    const area = ux * vy - uy * vx
    if (abs(area) < 1e-6) continue
    const z0 = Z[a], dz1 = Z[b] - z0, dz2 = Z[c] - z0
    for (let y = y1; y <= y2; y++) {
      const row = y * width, sv = (y - y0) * vx, tu = (y - y0) * ux
      for (let x = x1; x <= x2; x++) {
        const s = ((x - x0) * vy - sv) / area
        if (s < 0 || s > 1) continue
        const t = (tu - (x - x0) * uy) / area
        if (t < 0 || s + t > 1) continue
        const z = z0 + s * dz1 + t * dz2, k = row + x
        if (z < near[k]) near[k] = z
      }
    }
  }
}

export class Mould {
  // fine: 1 for a figure seen up close, less for its shadow and for the distance.
  // bare: only places matter, for the other expressions of a face.
  // later: the pieces wait in `todo` and are cast one by one, between two pictures.
  constructor(fine = 1, later = false) {
    this.fine = fine
    this.count = 0
    this.todo = later ? [] : null
    this.bare = false
    this.p = []; this.uv = []; this.c = []; this.more = []; this.idx = []; this.skin = []; this.weight = []; this.t = []
  }
  // A piece of `count` points, made now or when its turn comes.
  piece(count, make) {
    if (!this.todo) return make()
    const bone = this.bone, base = this.count
    this.count += count
    this.todo.push(() => {
      const mine = this.bone, all = this.count, list = this.todo
      this.bone = bone
      this.count = base
      this.todo = null
      make()
      if (this.count !== base + count) throw new Error('piece: ' + (this.count - base) + ' points, not ' + count)
      this.bone = mine
      this.count = all
      this.todo = list
    })
  }
  point({ p, uv = [-999, 0], c = 0xffffff, kind = 0, sway = 0, shade = 1, more = null, bone = null, dir = null }) {
    if (this.todo) {
      const all = { p, uv, c, kind, sway, shade, more, bone: bone || this.bone, dir }
      return this.piece(1, () => this.point(all)), this.count - 1
    }
    this.p.push(p[0], p[1], p[2])
    if (this.bare) return this.count++
    this.uv.push(uv[0], uv[1])
    this.c.push(...rgb(c), kind)
    this.more.push(...(more || [sway, shade, 0, 0]))
    this.t.push(...(dir || [0, 1, 0]))
    const list = bone || this.bone || [[0, 1]]
    let sum = 0
    for (let i = 0; i < 4; i++) sum += list[i]?.[1] || 0
    for (let i = 0; i < 4; i++) {
      this.skin.push(list[i]?.[0] || 0)
      this.weight.push((list[i]?.[1] || 0) / sum)
    }
    return this.count++
  }
  many(n, least = 3) { return this.fine === 1 ? n : max(least, round(n * this.fine)) }
  join(o) {
    const base = this.count
    for (const k of ['p', 'uv', 'c', 'more', 'skin', 'weight', 't']) for (const v of o[k]) this[k].push(v)
    for (const i of o.idx) this.idx.push(i + base)
    this.count += o.count
    return this
  }
  // Clothes over clothes: what another piece hides from everywhere, and closely,
  // is left out. With fewer points it would only come through.
  //   p, also   where the points stand while they are looked at: what shows in
  //   either pose stays
  *bared({ px = 5, close = 34, p = this.p, also = null } = {}) {
    const { idx, count } = this, seen = new Uint8Array(count), under = new Uint8Array(count)
    yield* this.watched(p, px, close, seen, under)
    if (also) yield* this.watched(also, px, close, seen, under)
    // What touches something seen stays: an edge is never cut in the middle.
    for (let ring = 0; ring < 2; ring++) {
      const near = Uint8Array.from(seen)
      for (let i = 0; i < idx.length; i += 3) if (seen[idx[i]] || seen[idx[i + 1]] || seen[idx[i + 2]]) near[idx[i]] = near[idx[i + 1]] = near[idx[i + 2]] = 1
      seen.set(near)
    }
    const hidden = (i) => !seen[i] && under[i], keep = []
    for (let i = 0; i < idx.length; i += 3) if (!(hidden(idx[i]) && hidden(idx[i + 1]) && hidden(idx[i + 2]))) keep.push(idx[i], idx[i + 1], idx[i + 2])
    this.idx = keep
    return this
  }
  *watched(p, px, close, seen, under) {
    const { idx, count } = this, n = yield* this.normalsBy(0.01, p)
    let low = 1e9, high = -1e9, wide = 0
    for (let i = 0; i < p.length; i += 3) { low = min(low, p[i + 1]); high = max(high, p[i + 1]); wide = max(wide, hypot(p[i], p[i + 2])) }
    const mid = (low + high) / 2, w = 2 * Math.ceil(wide / px) + 8, h = 2 * Math.ceil((high - low) / 2 / px + (0.8 * wide) / px) + 8, near = new Float32Array(w * h), X = new Float32Array(count), Y = new Float32Array(count), Z = new Float32Array(count)
    for (const [turn, tip] of [...array(12, (i) => [(i * PI) / 6, 0.12]), ...array(4, (i) => [((i + 0.5) * PI) / 2, 0.95])]) {
      const ca = cos(turn), sa = sin(turn), cb = cos(tip), sb = sin(tip)
      near.fill(1e9)
      for (let i = 0, j = 0; i < count; i++, j += 3) {
        const a = p[j] * sa + p[j + 2] * ca, y = p[j + 1] - mid
        X[i] = (p[j] * ca - p[j + 2] * sa) / px + w / 2
        Y[i] = (y * cb - a * sb) / px + h / 2
        Z[i] = -(a * cb + y * sb)
      }
      for (let i = 0; i < idx.length; i += SLICE / 2) {
        depthSlice(idx, i, min(idx.length, i + SLICE / 2), X, Y, Z, near, w)
        yield
      }
      for (let i = 0, j = 0; i < count; i++, j += 3) {
        if (seen[i]) continue
        const flat = n[j] * sa + n[j + 2] * ca, face = flat * cb + n[j + 1] * sb
        if (abs(face) < 0.62) continue
        // Its own surface as it is at the middle of the dot, then what lies before it.
        const u = round(X[i]), v = round(Y[i]), lean = ((n[j] * ca - n[j + 2] * sa) * (u - X[i]) + (n[j + 1] * cb - flat * sb) * (v - Y[i])) / face
        const gap = Z[i] + lean * px - near[v * w + u]
        if (gap < 1.6) seen[i] = 1
        else if (gap < close) under[i] = 1
      }
      yield
    }
  }
  // The same thing seen from the end of the street: points of one piece that fall
  // in the same small box become one. box(y) is its side at that height.
  thin(box) { return finish(this.thinBy(box)) }
  //   at   where the points stand when they are sorted into boxes
  *thinBy(box, at = this.p) {
    const out = new Mould(this.fine), { p, c, uv, skin, weight, more, t, idx, count } = this, to = new Int32Array(count).fill(-1)
    let size = 1024
    while (size < count * 2) size *= 2
    // Boxes found by three whole numbers and a colour, in the order they are met.
    const cells = new Int32Array(size).fill(-1), next = [], X = [], Y = [], Z = [], W = [], sx = [], sy = [], sz = [], n = [], dark = []
    // Two legs side by side stay two legs.
    const limb = (k) => { let v = k; for (let i = k + 1; i < k + 4; i++) if (weight[i] > weight[v]) v = i; const b = skin[v]; return b > 5 && b < 9 ? 1 : b > 11 && b < 15 ? 2 : 0 }
    // Only what still shows has a say: a lining would darken the cloth over it.
    for (let e = 0; e < idx.length; e++) {
      if (e && e % SLICE === 0) yield
      const i = idx[e]
      if (to[i] >= 0) continue
      const j = i * 3, k = i * 4, s = box(at[j + 1], i), x = round(at[j] / s), y = round(at[j + 1] / s), z = round(at[j + 2] / s)
      const w = ((((((c[k + 3] * 4 + (c[k] >> 6)) * 4 + (c[k + 1] >> 6)) * 4 + (c[k + 2] >> 6)) * 2) + (uv[i * 2] < -900 ? 0 : 1)) * 3 + limb(k)) | 0
      const h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(w, 2654435)) & (size - 1)
      let q = cells[h]
      while (q >= 0 && (X[q] !== x || Y[q] !== y || Z[q] !== z || W[q] !== w)) q = next[q]
      if (q < 0) {
        q = X.length
        next.push(cells[h]); cells[h] = q
        X.push(x); Y.push(y); Z.push(z); W.push(w); sx.push(0); sy.push(0); sz.push(0); n.push(0); dark.push(0)
      }
      to[i] = q
      sx[q] += p[j]; sy[q] += p[j + 1]; sz[q] += p[j + 2]; n[q]++; dark[q] += more[k + 1]
    }
    yield
    const all = X.length, best = new Int32Array(all).fill(-1), away = new Float64Array(all)
    for (let i = 0; i < count; i++) {
      const q = to[i], j = i * 3
      if (q < 0) continue
      const d = hypot(p[j] - sx[q] / n[q], p[j + 1] - sy[q] / n[q], p[j + 2] - sz[q] / n[q])
      if (best[q] < 0 || d < away[q]) away[q] = d, best[q] = i
    }
    for (let q = 0; q < all; q++) {
      const i = best[q]
      out.p.push(sx[q] / n[q], sy[q] / n[q], sz[q] / n[q])
      for (const [list, from, of] of [[out.uv, uv, 2], [out.c, c, 4], [out.more, more, 4], [out.t, t, 3], [out.skin, skin, 4], [out.weight, weight, 4]]) for (let v = 0; v < of; v++) list.push(from[i * of + v])
      out.more[q * 4 + 1] = dark[q] / n[q]
    }
    out.count = all
    yield
    const known = new Set()
    for (let i = 0; i < idx.length; i += 3) {
      const a = to[idx[i]], b = to[idx[i + 1]], d = to[idx[i + 2]]
      if (a === b || b === d || a === d) continue
      const lo = min(a, b, d), hi = max(a, b, d), key = (lo * all + (a + b + d - lo - hi)) * all + hi
      if (known.has(key)) continue
      known.add(key)
      out.idx.push(a, b, d)
    }
    return out
  }
  quad(a, b, c, d) { if (!this.bare) this.idx.push(a, b, c, a, c, d) }
  tri(a, b, c) { this.idx.push(a, b, c) }
  // rows x cols of points. loop closes the columns on themselves.
  grid(rows, cols, make, { loop = false, flip = false } = {}) {
    const base = this.count
    // A large one waits in several pieces, so that none of them holds a picture up.
    const some = this.todo ? max(1, floor(300 / cols)) : rows
    for (let from = 0; from < rows; from += some) {
      const to = min(rows, from + some)
      this.piece((to - from) * cols, () => { for (let j = from; j < to; j++) for (let i = 0; i < cols; i++) this.point(make(i, j)) })
    }
    for (let j = 0; j < rows - 1; j++)
      for (let i = 0; i < (loop ? cols : cols - 1); i++) {
        const a = base + j * cols + i, b = base + j * cols + ((i + 1) % cols)
        flip ? this.quad(a, a + cols, b + cols, b) : this.quad(a, b, b + cols, a + cols)
      }
    return base
  }
  // Smooth normals. Points at the same place share theirs when weld is set.
  normals(weld = 0) { return finish(this.normalsBy(weld)) }
  *normalsBy(weld = 0, p = this.p) {
    const { idx } = this, n = new Float32Array(p.length), all = p.length / 3
    for (let i = 0; i < idx.length; i += 3) {
      if (i && i % SLICE === 0) yield
      const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3
      const x1 = p[b] - p[a], y1 = p[b + 1] - p[a + 1], z1 = p[b + 2] - p[a + 2], x2 = p[c] - p[a], y2 = p[c + 1] - p[a + 1], z2 = p[c + 2] - p[a + 2]
      const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2
      n[a] += x; n[a + 1] += y; n[a + 2] += z
      n[b] += x; n[b + 1] += y; n[b + 2] += z
      n[c] += x; n[c + 1] += y; n[c + 2] += z
    }
    yield
    if (weld) {
      // Boxes of the size of a weld, found by their three whole numbers.
      let size = 1024
      while (size < all * 2) size *= 2
      const box = new Int32Array(size).fill(-1), next = new Int32Array(all), first = new Int32Array(all), q = new Int32Array(all * 3)
      for (let v = 0; v < all; v++) {
        if (v && v % SLICE === 0) yield
        const k = v * 3, x = (q[k] = round(p[k] / weld)), y = (q[k + 1] = round(p[k + 1] / weld)), z = (q[k + 2] = round(p[k + 2] / weld))
        const h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (size - 1)
        let r = box[h]
        while (r >= 0 && (q[r * 3] !== x || q[r * 3 + 1] !== y || q[r * 3 + 2] !== z)) r = next[r]
        if (r < 0) { next[v] = box[h]; box[h] = first[v] = v; continue }
        first[v] = r
        n[r * 3] += n[k]; n[r * 3 + 1] += n[k + 1]; n[r * 3 + 2] += n[k + 2]
      }
      yield
      for (let v = 0; v < all; v++) if (first[v] !== v) for (let c = 0; c < 3; c++) n[v * 3 + c] = n[first[v] * 3 + c]
    }
    for (let k = 0; k < n.length; k += 3) {
      const l = hypot(n[k], n[k + 1], n[k + 2]) || 1
      n[k] /= l; n[k + 1] /= l; n[k + 2] /= l
    }
    return n
  }
  geometry(o) { return finish(this.geometryBy(o)) }
  *geometryBy({ normals = this.normals(), turn = true, scale = 1 } = {}) {
    const g = new T.BufferGeometry(), count = this.count, p = new Float32Array(count * 3), around = turn ? -1 : 1
    for (let k = 0; k < p.length; k += 3) { p[k] = this.p[k] * scale * around; p[k + 1] = this.p[k + 1] * scale; p[k + 2] = this.p[k + 2] * scale * around }
    g.setAttribute('position', new T.BufferAttribute(p, 3))
    yield
    // Packed: a crowd of these has to fit in a phone.
    const pack = (from, size, Kind, top, side = 1) => {
      const out = new Kind(count * 4)
      for (let i = 0; i < count; i++) for (let c = 0; c < size; c++) {
        const v = from[i * size + c] * (c === 1 ? 1 : side)
        out[i * 4 + c] = round((v < -1 ? -1 : v > 1 ? 1 : v) * top)
      }
      return new T.BufferAttribute(out, 4, true)
    }
    g.setAttribute('normal', pack(normals, 3, Int16Array, 32767, around))
    yield
    g.setAttribute('along', pack(this.t, 3, Int8Array, 127, around))
    yield
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('pigment', new T.Uint8BufferAttribute(this.c, 4))
    yield
    g.setAttribute('more', pack(this.more, 4, Int8Array, 127))
    yield
    g.setAttribute('skinIndex', new T.Uint8BufferAttribute(this.skin, 4))
    const w = new Uint8Array(this.weight.length)
    for (let i = 0; i < w.length; i += 4) {
      let left = 255
      for (let c = 1; c < 4; c++) left -= w[i + c] = round(this.weight[i + c] * 255)
      w[i] = max(0, left)
    }
    g.setAttribute('skinWeight', new T.BufferAttribute(w, 4, true))
    yield
    g.setIndex(this.idx)
    return g
  }
}
