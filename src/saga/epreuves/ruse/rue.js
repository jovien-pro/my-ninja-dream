import { sample } from '../../../relief.js'
import { Matrix4, Sphere, Vector3 } from 'three'
import { SOIL, WATER } from '../../../geo.js'

// Shared: the six action trials (epreuves/action/stage.js) read this file too.
// Keep the names, the arguments and the results as they are. Add, never change.

// The trunks standing around a place, in world metres. Reading the ground is not
// enough to find them: it only knows trees within a few steps of the hero.
// Returns [] where there is no village around, as at the bench.
export function trunks(ctx, at, reach) {
  const { game } = ctx, origin = game?.env?.origin, found = []
  if (!origin) return found
  const add = (x, z) => {
    if (Math.hypot(x - at.x, z - at.z) < reach && !found.some((o) => Math.hypot(o.x - x, o.z - z) < 0.6)) found.push({ x, z })
  }
  // Districts plant their trees one by one, and the collision keeps the list.
  for (const o of game.sim?.solids ?? []) if (o.kind === 'tree' || o.kind === 'pine') add(o.x + origin.x, o.z + origin.z)
  // The old streets are drawn in one piece: each leaf still remembers its root.
  const p = new Vector3(), ball = new Sphere(), here = new Vector3(at.x - origin.x, 0, at.z - origin.z), flat = new Matrix4()
  game.light?.staticWorld?.traverseVisible((o) => {
    const anchor = o.isMesh && !o.isInstancedMesh && o.geometry.attributes.anchor
    if (!anchor) return
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
    ball.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld)
    if (Math.hypot(ball.center.x - here.x, ball.center.z - here.z) > ball.radius + reach) return
    flat.copy(o.matrixWorld)
    let last = NaN
    for (let i = 0; i < anchor.count; i += 4) {
      const x = anchor.getX(i)
      if (x === last) continue
      last = x
      p.fromBufferAttribute(anchor, i)
      if (!p.lengthSq()) continue
      p.applyMatrix4(flat)
      add(p.x + origin.x, p.z + origin.z)
    }
  })
  return found
}

// Is this spot water? A river bed or a lake reads as level, open ground, and a
// kitchen was once built on one. In a dry town the same level is only a mirror.
export function wet(ctx) {
  const { game } = ctx, u = game?.light?.u, origin = game?.env?.origin
  if (!u?.waterY || !origin) return () => false
  const lake = game.env.leaf || u.lakeView?.value > 0, line = u.waterY.value + 0.03, pools = game.sim?.solids?.water ?? []
  return (x, z, y) => (lake && y < line) || pools.some((o) => Math.hypot((x - origin.x - o.x) / o.w, (z - origin.z - o.z) / o.d) < 1.1)
}

// The street is what lies lowest and dry around the meeting place.
export function street(s) {
  let low = Infinity
  for (const d of [0, 1.5, 3, 5]) for (let i = 0; i < (d ? 8 : 1); i++) {
    const x = s.at.x + d * Math.sin(i * 0.785), z = s.at.z + d * Math.cos(i * 0.785), y = s.floor(x, z)
    if (Number.isFinite(y) && !s.wet(x, z, y)) low = Math.min(low, y)
  }
  return Number.isFinite(low) ? low : s.floor(s.at.x, s.at.z)
}
// The same ground, where water and everything that stands there count as walls.
export function bare(s, reach = 60) {
  const things = relief(s.ctx, s.at, reach)
  return (x, z) => {
    const y = s.floor(x, z)
    return s.wet(x, z, y) || things.near(x, z) ? 99 : y
  }
}
// The same, for water and trunks only.
export function open(s, reach = 60) {
  const bark = s.trunks(s.at, reach)
  return (x, z) => {
    const y = s.floor(x, z)
    return s.wet(x, z, y) || bark.some((o) => Math.hypot(o.x - x, o.z - z) < 0.9) ? 99 : y
  }
}

// Where to build. A street is not a square: this looks round the meeting place for
// the spot, and the direction when turns > 1, where everything named in the plan
// stands on level ground: no wall, no roof, no river, no trunk.
//   plan: [forward, right, weight] for each thing that must not end inside a wall
// Returns { x, y, z, yaw, score }: 1 when nothing is in the way.
const cell = 0.6
export function site(s, plan, { reach = 34, step = 2, turns = 1, slack = 0.35, yaw = s.yaw(0) } = {}) {
  const { at } = s, far = Math.max(...plan.map(([f, r]) => Math.hypot(f, r))) + 1
  const n = Math.ceil((2 * (reach + far)) / cell) + 1, seen = new Float32Array(n * n).fill(NaN), low = street(s)
  const height = (x, z) => {
    const i = Math.round((x - at.x) / cell + n / 2), j = Math.round((z - at.z) / cell + n / 2), k = i * n + j
    if (i < 0 || j < 0 || i >= n || j >= n) return Infinity
    if (Number.isNaN(seen[k])) seen[k] = s.floor(at.x + (i - n / 2) * cell, at.z + (j - n / 2) * cell)
    return seen[k]
  }
  const bark = s.trunks(at, reach + far), all = plan.reduce((a, p) => a + p[2], 0), spots = []
  for (let a = -reach; a <= reach; a += step) for (let b = -reach; b <= reach; b += step) if (Math.hypot(a, b) <= reach) spots.push([a, b, Math.hypot(a, b) * 0.004])
  spots.sort((p, q) => p[2] - q[2])
  let best = null
  for (const [a, b, walk] of spots) {
    if (best && best.score >= 1 - walk) break
    const x = at.x + a, z = at.z + b, y = height(x, z)
    if (!Number.isFinite(y) || Math.abs(y - low) > 1.2 || s.wet(x, z, y)) continue
    const trees = bark.filter((o) => Math.hypot(o.x - x, o.z - z) < far + 1)
    for (let t = 0; t < turns; t++) {
      const turn = yaw + (t * 2 * Math.PI) / turns, u = -Math.sin(turn), w = -Math.cos(turn)
      let good = 0
      for (const [f, r, weight] of plan) if (Math.abs(height(x + u * f - w * r, z + w * f + u * r) - y) < slack) good += weight
      let score = good / all - walk - (t ? 0.01 : 0)
      if (best && score <= best.score) continue
      for (const o of trees) {
        const X = o.x - x, Z = o.z - z, f = X * u + Z * w, r = Z * u - X * w
        if (plan.some(([p, q]) => Math.hypot(p - f, q - r) < 1.3)) score -= 0.15
      }
      if (!best || score > best.score) best = { x, y, z, yaw: turn, score }
    }
  }
  return best ?? { x: at.x, y: s.floor(at.x, at.z), z: at.z, yaw, score: 0 }
}
export const disc = (r) => [[0, 0, 1], ...[0.35, 0.7, 1].flatMap((k) => Array.from({ length: 12 }, (_, i) => [k * r * Math.cos(i * 0.5236), k * r * Math.sin(i * 0.5236), 1]))]

// What stands on the ground, read from the drawn world itself. floor() alone misses
// a lamp post, a bench or low branches: it feels one point, at the height of a foot.
// Returns { at(x, z), near(x, z) }: the name of what is there, or nothing.
//   at     in this very half metre     near   there or right beside
//   peak   how high it stands above the ground there, with { peaks: true }
const half = 0.5, soft = new Set(['Terrain', 'Horizon']), pages = new WeakMap()
// The box around every thirty-two triangles, once per model: most are far, or high up.
function spans(g) {
  const { position, pigment } = g.attributes, known = pages.get(g)
  if (known?.version === position.version && known.length === position.array.length) return known.list
  const p = position.array, ink = pigment.array, ids = g.index?.array, last = ids ? ids.length : p.length / 3, list = []
  for (let from = 0; from < last; from += 96) {
    const to = Math.min(last, from + 96)
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity
    for (let i = from; i < to; i++) {
      const a = ids ? ids[i] : i, type = ink[4 * a + 3], x = p[3 * a], y = p[3 * a + 1], z = p[3 * a + 2]
      if (type === SOIL || type === WATER) continue
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
      if (z < z0) z0 = z
      if (z > z1) z1 = z
    }
    if (x1 >= x0) list.push(from, to, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2)
  }
  pages.set(g, { version: position.version, length: p.length, list })
  return list
}
export function relief(ctx, centre, reach, { low = 0.5, high = 3.4, peaks = false } = {}) {
  const { game } = ctx, origin = game?.env?.origin, side = half * Math.ceil(reach / half), n = (2 * side) / half + 3, x0 = centre.x - side - half, z0 = centre.z - side - half
  const seen = new Uint16Array(n * n), names = [''], ground = new Float32Array(n * n).fill(NaN), peak = new Float32Array(n * n)
  const index = (x, z) => { const i = Math.round((x - x0) / half), j = Math.round((z - z0) / half); return i < 0 || j < 0 || i >= n || j >= n ? -1 : j * n + i }
  const out = {
    at: (x, z) => names[seen[index(x, z)]] || null,
    peak: (x, z) => peak[index(x, z)] || 0,
    near(x, z) {
      const c = index(x, z)
      if (c < 0) return null
      for (const d of [0, 1, -1, n, -n, n + 1, n - 1, 1 - n, -1 - n]) if (seen[c + d]) return names[seen[c + d]]
      return null
    },
  }
  if (!origin || !game.light?.staticWorld) return out
  const earth = (c, x, z) => (Number.isNaN(ground[c]) ? (ground[c] = game.env.ground?.(x - origin.x, z - origin.z, 0) ?? 0) : ground[c])
  const here = new Vector3(centre.x - origin.x, 0, centre.z - origin.z), ball = new Sphere(), m = new Matrix4(), wide = reach + half
  let name = 0
  const beyond = (g) => { ball.copy(g.boundingSphere).applyMatrix4(m); return Math.hypot(ball.center.x - here.x, ball.center.z - here.z) > ball.radius + wide * 1.42 }
  const mark = (x, y, z) => {
    const c = index(x, z)
    if (c < 0 || (seen[c] && !peaks)) return
    const up = y - earth(c, x, z)
    if (up <= low || up >= high) return
    seen[c] = name
    if (up > peak[c]) peak[c] = up
  }
  const v = new Float64Array(9)
  function add(g) {
    const p = g.attributes.position.array, ids = g.index?.array, e = m.elements, runs = spans(g), X = centre.x, Z = centre.z
    for (let r = 0; r < runs.length; r += 8) {
      const cx = runs[r + 2], cy = runs[r + 3], cz = runs[r + 4], hx = runs[r + 5], hy = runs[r + 6], hz = runs[r + 7]
      const x = e[0] * cx + e[4] * cy + e[8] * cz + e[12] + origin.x, w = Math.abs(e[0]) * hx + Math.abs(e[4]) * hy + Math.abs(e[8]) * hz
      if (Math.abs(x - X) > w + wide) continue
      const z = e[2] * cx + e[6] * cy + e[10] * cz + e[14] + origin.z, d = Math.abs(e[2]) * hx + Math.abs(e[6]) * hy + Math.abs(e[10]) * hz
      if (Math.abs(z - Z) > d + wide) continue
      // Roofs and treetops, or what lies under the ground: nobody will bump into them.
      const y = e[1] * cx + e[5] * cy + e[9] * cz + e[13], h = Math.abs(e[1]) * hx + Math.abs(e[5]) * hy + Math.abs(e[9]) * hz, c = index(x, z)
      if (c >= 0 && w < 6 && d < 6) {
        const floor = earth(c, x, z), slope = 0.4 * Math.max(w, d)
        if (y - h > floor + high + slope || y + h < floor + low - slope) continue
        if (!peaks && w < 1.5 && d < 1.5 && full(x, z, w, d)) continue
      }
      for (let i = runs[r]; i < runs[r + 1]; i += 3) {
        for (let k = 0; k < 3; k++) {
          const a = 3 * (ids ? ids[i + k] : i + k), px = p[a], py = p[a + 1], pz = p[a + 2]
          v[3 * k] = e[0] * px + e[4] * py + e[8] * pz + e[12] + origin.x
          v[3 * k + 1] = e[1] * px + e[5] * py + e[9] * pz + e[13]
          v[3 * k + 2] = e[2] * px + e[6] * py + e[10] * pz + e[14] + origin.z
        }
        const wx = Math.max(v[0], v[3], v[6]) - Math.min(v[0], v[3], v[6]), wy = Math.max(v[1], v[4], v[7]) - Math.min(v[1], v[4], v[7]), wz = Math.max(v[2], v[5], v[8]) - Math.min(v[2], v[5], v[8])
        const k = Math.min(60, Math.max(1, Math.ceil(Math.sqrt(wx * wx + wy * wy + wz * wz) / half)))
        for (let u = 0; u <= k; u++) for (let t = 0; t <= k - u; t++) {
          const f = u / k, q = t / k, o = 1 - f - q
          mark(v[0] * o + v[3] * f + v[6] * q, v[1] * o + v[4] * f + v[7] * q, v[2] * o + v[5] * f + v[8] * q)
        }
      }
    }
  }
  const full = (x, z, w, d) => {
    for (let a = x - w; a <= x + w + half; a += half) for (let b = z - d; b <= z + d + half; b += half) { const c = index(a, b); if (c >= 0 && !seen[c]) return false }
    return true
  }
  game.light.staticWorld.updateMatrixWorld()
  game.light.staticWorld.traverseVisible((o) => {
    const g = o.geometry
    if (!o.isMesh || !g?.attributes.pigment || !g.drawRange.count || [...soft].some((x) => o.name.startsWith(x))) return
    if (!g.boundingSphere) g.computeBoundingSphere()
    names.push(o.name || o.parent?.name || 'décor')
    name = names.length - 1
    for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
      if (o.isInstancedMesh) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld) } else m.copy(o.matrixWorld)
      if (!beyond(g)) add(g)
    }
  })
  return out
}

// site() again, with eyes: the lamp posts, benches and branches of relief() count as
// walls, and when the corner is too crowded the search goes on further away.
// A clean place at sixty metres is better than a tree in the middle of the set.
// drop: how much lower the ground, or the water, may lie under a part of the plan.
// terrasse.js then builds the floor. y is the highest ground, low the lowest.
// The named characters of the towns stay where they are: the set goes around them.
// hint: { x, z, yaw, clear } a place that suited the last time, see sites.js.
const steps = [30, 62, 100]
export function settle(s, plan, { reach, step = 1.5, turns = 1, slack = 0.35, drop = 0, yaw = s.yaw(0), calm = 0.985, hint = null } = {}) {
  const { env } = s.ctx.game ?? {}, crowd = (env?.people ?? []).filter((p) => p.character && !p.dueling && Number.isFinite(p.x)).map((p) => ({ x: p.x + env.origin.x, z: p.z + env.origin.z }))
  const { at } = s, far = Math.max(...plan.map(([f, r]) => Math.hypot(f, r))) + 1, low = street(s), all = plan.reduce((a, p) => a + p[2], 0), wet = water(s.ctx), river = (s.ctx.game?.light?.u?.waterY?.value ?? 0) < -0.3
  let best = null
  for (const wide of [...(hint ? [0] : []), ...(reach ? [reach] : steps)]) {
    // A place known beforehand is only checked: that costs ten times less.
    const at = wide ? s.at : hint, things = relief(s.ctx, at, wide + far), n = 2 * Math.ceil((wide + far) / cell) + 2, seen = new Float32Array(n * n).fill(NaN)
    const height = (x, z) => {
      const i = Math.round((x - at.x) / cell + n / 2), j = Math.round((z - at.z) / cell + n / 2), k = i * n + j
      if (i < 0 || j < 0 || i >= n || j >= n) return Infinity
      if (Number.isNaN(seen[k])) {
        const X = at.x + (i - n / 2) * cell, Z = at.z + (j - n / 2) * cell, y = things.near(X, Z) || crowd.some((p) => Math.hypot(p.x - X, p.z - Z) < 1.4) ? Infinity : s.floor(X, Z)
        seen[k] = ((!drop || river) && wet(X, Z, y)) || (y < Infinity && fence(X, Z, y)) ? Infinity : y
      }
      return seen[k]
    }
    // The parapet of a bridge is thinner than a step of this grid, and only counts for
    // feet as high as itself: people end up on top of it.
    const fence = (X, Z, y) => {
      const tall = (x, z) => s.floor(x, z, y + 1.6), here = tall(X, Z)
      return here > y + 0.5 || [[1, 0], [0, 1]].some(([a, b]) => tall(X + (a * cell) / 2, Z + (b * cell) / 2) - 0.5 > Math.max(here, tall(X + a * cell, Z + b * cell)))
    }
    const spots = wide ? [] : [[0, 0, 0]]
    if (wide) for (let a = -wide; a <= wide; a += step) for (let b = -wide; b <= wide; b += step) if (Math.hypot(a, b) <= wide) spots.push([a, b, Math.hypot(a, b) * 0.0015])
    spots.sort((p, q) => p[2] - q[2])
    for (const [a, b, walk] of spots) {
      if (best && best.score >= 1 - walk) break
      const x = at.x + a, z = at.z + b, y = height(x, z)
      if (!Number.isFinite(y) || Math.abs(y - low) > 5) continue
      for (let t = 0; t < (wide ? turns : 1); t++) {
        const turn = wide ? yaw + (t * 2 * Math.PI) / turns : hint.yaw, u = -Math.sin(turn), w = -Math.cos(turn), aim = best ? best.score : -1
        let lost = 0, soaked = 0, score = 1 - walk - (t ? 0.01 : 0), top = y, foot = y
        for (const [f, r, weight] of plan) {
          const X = x + u * f - w * r, Z = z + w * f + u * r, h = height(X, Z)
          if (drop && Number.isFinite(h) && wet(X, Z, h)) soaked += weight
          if (Math.abs(h - y) < Math.max(slack, drop)) {
            top = Math.max(top, h)
            foot = Math.min(foot, h)
            if (top - foot < Math.max(2 * slack, drop)) continue
          }
          if (score - (lost += weight) / all <= aim) break
        }
        score -= lost / all + (drop && top - foot > 0.1 ? 0.02 + 0.02 * (top - foot) : 0) + (soaked ? 0.02 + 0.1 * soaked / all : 0)
        if (score > aim) best = { x, y: drop ? top : y, z, yaw: turn, score, clear: 1 - lost / all, low: foot, soaked }
      }
    }
    if (best && best.clear >= (wide ? calm : Math.min(calm, hint.clear - 0.03))) break
    if (!wide) best = null
  }
  best ??= { x: at.x, y: s.floor(at.x, at.z), z: at.z, yaw, score: 0, clear: 0, low: s.floor(at.x, at.z), soaked: 0 }
  // The paving is sometimes drawn a hand above what the feet know: a floor laid
  // there would vanish under the stones.
  if (drop && s.ctx.game?.light?.staticWorld) {
    const skin = relief(s.ctx, best, far, { low: 0.015, high: 0.3, peaks: true }), u = -Math.sin(best.yaw), w = -Math.cos(best.yaw), tops = []
    for (const [f, r] of plan) {
      const x = best.x + u * f - w * r, z = best.z + w * f + u * r, up = skin.peak(x, z)
      if (up) tops.push((env.ground?.(x - env.origin.x, z - env.origin.z, 0) ?? 0) + up)
    }
    // The planks lie a finger lower than the feet: with less than three fingers between
    // both, paving and planks fight for the same pixels as soon as the camera steps back.
    const laid = best.y - best.low > 0.07 || best.soaked > 0, above = tops.filter((y) => y > best.y - (laid ? 0.04 : -0.02) && y < best.y + (laid ? 0.06 : 0.32)).sort((a, b) => a - b)
    if (above.length > plan.length * (laid ? 0.01 : 0.12)) best.y = above[Math.floor(above.length * (laid ? 0.999 : 0.97))] + 0.04
  }
  // Over a canal the floor stays a good hand above the water.
  best.wet = !!drop && best.soaked > 0
  if (best.wet) best.y = Math.max(best.y, (s.ctx.game?.light?.u?.waterY?.value ?? 0) + 0.32)
  return best
}
// Every metre of a disc: a post slips between the points of disc().
export function field(r) {
  const list = []
  for (let f = -r; f <= r; f += 1) for (let q = -r; q <= r; q += 1) if (Math.hypot(f, q) <= r) list.push([f, q, 1])
  return list
}

// wet() takes the outer wards of Konoha for a lake: the mirror of the puddles is
// there above the ground, and the street is dry.
export function water(ctx) {
  const { game } = ctx, u = game?.light?.u, origin = game?.env?.origin
  if (!u?.waterY || !origin) return () => false
  const line = u.waterY.value, open = u.lakeView?.value > 0 || line < -0.3
  const pond = (x, z) => (game.sim?.solids?.water ?? []).some((o) => Math.hypot((x - origin.x - o.x) / o.w, (z - origin.z - o.z) / o.d) < 1.1)
  // Kiri and Ame: feet find the canals and the paving at the same height, one finger
  // under the mirror of the puddles. Only the map of the land knows which is which.
  // In the old centre everything is water, but for what is built above it.
  if (line >= 0 && line < 0.1) {
    const known = new Map()
    return (x, z, y) => {
      const key = Math.round(x * 2) + ',' + Math.round(z * 2)
      let land = known.get(key)
      if (land === undefined) {
        const q = sample(x, z)
        known.set(key, (land = q.water ? 2 : q.basin > 0 ? 1 : 0))
      }
      return land === 2 || (land === 1 && y < line + 0.03) || y < line - 0.1 || pond(x, z)
    }
  }
  return (x, z, y) => (open && y < line + 0.03) || pond(x, z)
}
