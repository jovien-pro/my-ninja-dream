import {
  Batch,
  V,
  array,
  PI,
  TAU,
  sin,
  cos,
  tint,
  mix,
  cylinder,
  STONE,
  WOOD,
  CLOTH,
  GLASS,
  METAL,
  GOLD,
  LIGHT,
} from './geo.js'
import { sign } from './ink.js'
import { doorway } from './doorways.js'
export const both = [-1, 1]
export const paper = 0xffe6bc,
  navy = 0x203644,
  gold = 0xd49d54,
  red = 0xb53423,
  iron = 0x283641
export const line = (n, f) => array(n + 1, (i) => f(i / n, i))
export function craft(parent, mat, solids, seed) {
  const b = new Batch(true)
  const rnd = (low = 0, high = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return mix(low, high, seed / 4294967296)
  }
  const pick = (a) => a[Math.floor(rnd(0, a.length))]
  const flush = (force = false) => {
    if (!b.p.length || (!force && b.p.length < 93000)) return
    b.mesh(parent, mat)
  }
  const place = (x, y, z, rot, fn, scale) => b.place(x, y, z, rot, fn, scale)
  const box = (x, y, z, w, h, d, c, m = STONE, k = 0) => b.box(x, y, z, w, h, d, c, k, m)
  const post = (x, y, z, r, h, c, m = STONE, n = 12) => cylinder(b, x, y, z, r, h, c, m, n)
  const turn = (profile, c, m = STONE, n = 24, smooth = true, warp = null) =>
    b.lathe(0, 0, 0, profile, c, m, n, warp, smooth)
  const pipe = (path, r, c, m = METAL, n = 7) => b.pipe(path, r, c, m, n)
  const ring = (x, y, z, r, thick, c, m = METAL, n = 24, k = 5) => b.ring(x, y, z, r, r, thick, c, m, n, k)
  const glyph = (x, y, z, w, h, id) => sign(b, x, y, z, w, h, id)
  const solid = (x, z, w, d, h, round = false, slope = 0, flip = false, a = 0) =>
    solids.push({ x, z, w, d, h, round, slope, flip, a })
  // Walkable from above only. Let the player take the street underneath.
  const deck = (x, z, w, d, h, a = 0, slope = 0) => solids.push({ x, z, w, d, h, a, slope, deck: true })
  const round = (x, z, r, h) => solid(x, z, r, r, h, true)
  const plate = (x, y, z, w, h, c, m = GLASS) => {
    b.face(
      V(x - w * 0.5, y - h * 0.5, z),
      V(x + w * 0.5, y - h * 0.5, z),
      V(x + w * 0.5, y + h * 0.5, z),
      V(x - w * 0.5, y + h * 0.5, z),
      c,
      m,
    )
  }
  const light = () =>
    rnd() < 0.17 ? pick([0xffc475, 0xe89248, 0xfcdb93]) : pick([0x1d343c, 0x293d45, 0x304f56, 0x213341])
  const radial = (count, radius, y, callback, angle = 0) => {
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count + angle
      place(radius * sin(a), y, radius * cos(a), a, () => callback(i, a))
    }
  }
  const beam = (p, q, w, h, c, m = WOOD) => {
    const u = p.clone().lerp(q, 0.5),
      v = q.clone().sub(p)
    place(u.x, u.y, u.z, Math.atan2(v.x, v.z), () =>
      place(0, 0, 0, [-Math.atan2(v.y, Math.hypot(v.x, v.z)), 0, 0], () =>
        box(0, 0, 0, w, h, v.length(), c, m),
      ),
    )
  }
  const braced = (a, d, r, c, m = METAL, n = 6) => {
    const lerp = (t) => a.clone().lerp(d, t)
    pipe(
      [a, lerp(0.04), lerp(0.06), lerp(0.08), lerp(0.92), lerp(0.94), lerp(0.96), d],
      [r, r, r * 1.25, r, r, r * 1.25, r, r],
      (i, j) => (j === 2 || j === 5 ? tint(c, 0.64) : c),
      m,
      n,
    )
  }
  function lantern(x, y, z, k = 1, c = 0xff702b) {
    place(
      x,
      y,
      z,
      0,
      () => {
        const rows = line(8, (u, j) => [
          (u - 0.5) * 0.873,
          0.292 * (1 - 0.28 * (2 * u - 1) ** 4) + (j % 2 ? 0.014 : 0),
        ])
        turn(rows, (i, j) => tint(c, j % 2 ? 0.57 : 0.94), LIGHT, 10)
        for (let f of both) post(0, f * 0.431 - 0.052, 0, 0.224, 0.103, iron, METAL, 8)
        pipe([V(0, -0.483, 0), V(0.034, -0.734, 0.014)], [0.014, 0.06], red, CLOTH, 6)
      },
      k,
    )
  }
  // The homonymous families of ornaments use the same bronze casting
  // technique, with different tracery, proportions and surface treatment.
  function seal(x, y, z, r, style, bg = paper, fg = navy) {
    place(
      x,
      y,
      z,
      0,
      () => {
        place(0, 0, 0, [PI * 0.5, 0, 0], () => post(0, -0.12, 0, 1, 0.184, bg, 14, 32))
        ring(0, 0, 0.065, 0.981, 0.062, gold, GOLD, 32, 7)
        ring(0, 0, 0.085, 0.871, 0.021, fg, METAL, 32, 5)
        const brush = (points) =>
          pipe(
            points.map(([x, y]) => V(x, y, 0.111)),
            0.069,
            fg,
            METAL,
            8,
          )
        if (style === 'suna') {
          brush([
            [-0.427, 0.568],
            [0.427, 0.568],
            [0.409, 0.34],
            [-0.385, -0.314],
            [-0.431, -0.568],
            [0.431, -0.568],
            [0.395, -0.326],
            [-0.393, 0.336],
            [-0.43, 0.568],
          ])
        } else if (style === 'kiri') {
          for (let i = -1; i <= 1; i++) {
            brush(line(12, (t) => [(t - 0.5) * 1.21, 0.346 * i + 0.074 * sin(t * PI * 3.1 - 0.58)]))
          }
        } else {
          for (let i of [-1.5, -0.5, 0.5, 1.5])
            brush([
              [i * 0.304, 0.585],
              [i * 0.304, -0.552],
            ])
        }
      },
      r,
    )
  }
  function cloth(x, y, z, w, h, c, id = null, wind = 0.19) {
    place(x, y, z, 0, () => {
      const rows = line(5, (t) =>
        line(8, (u) =>
          V(
            w * (u - 0.5) + wind * t * t * 0.35,
            -h * t + 0.062 * t * sin(u * 5.4),
            t * (wind * (0.54 * sin(t * 6) + 1) + 0.09 * sin(u * 13 + t)),
          ),
        ),
      )
      b.skin(rows, (i, j) => (j === 4 ? tint(c, 0.86) : c), 25, true, false)
      pipe(rows.at(-1), 0.026, paper, 25, 4)
      if (id != null)
        glyph(0.01, -0.463 * h, wind * 0.733 + 0.059, w * 0.78, Math.min(w * 1.38, h * 0.71), id)
    })
  }
  function cask(x, y, z, r, h, c = 0x93582f) {
    b.lathe(
      x,
      y,
      z,
      [
        [0, r * 0.91],
        [0.24 * h, r],
        [0.74 * h, r],
        [h, r * 0.91],
      ],
      (i) => tint(c, i % 2 ? 1 : 0.86),
      WOOD,
      10,
      null,
      false,
    )
    for (let a of [0.196, 0.761]) post(x, y + a * h, z, r * 1.027, h * 0.08, iron, METAL, 10)
  }
  function crate(x, y, z, w, h, d, c = 0xb47c48, m = WOOD) {
    box(x, y + h * 0.5, z, w, h, d, c, m, 0.029)
    for (let f of both) {
      box(x, y + h * 0.5, z + f * d * 0.485, w, h * 0.11, 0.069, tint(c, 0.68), m)
      box(x + f * w * 0.342, y + h * 0.5, z, w * 0.094, h + 0.032, d + 0.095, tint(c, 0.79), m)
    }
  }
  function cable(p, q, depth, r = 0.035, c = iron, period = 0) {
    const path = line(15, (t) => {
      const a = p.clone().lerp(q, t)
      a.y -= depth * sin(PI * t)
      return a
    })
    pipe(path, r, c, METAL, 4)
    if (period)
      for (let i = 1; i < path.length - 1; i += period) {
        const o = path[i]
        b.ball(o.x, o.y - 0.114, o.z, 0.118, 0.165, 0.118, period === 2 ? 0xff8a39 : 0xffcb71, LIGHT, 6)
      }
    return path
  }
  function pennants(p, q, depth, c) {
    const v = cable(p, q, depth, 0.028, 0x59432e)
    for (let i = 1; i < v.length - 1; i++) {
      const o = v[i]
      b.tri(
        o,
        v[i + 1],
        o
          .clone()
          .lerp(v[i + 1], 0.53)
          .add(V(0.155, -0.79, 0.166)),
        c[i % c.length],
        25,
      )
    }
  }
  function pier(x, z, w, d, color, height = 0.185, m = STONE) {
    box(x, height - 0.27, z, w, 0.54, d, color, m, 0.063)
    if (height > 0.077) solid(x, z, w / 2, d / 2, height)
  }
  function pail(x, y, z, k, c = 0x317275) {
    place(
      x,
      y,
      z,
      0,
      () => {
        turn(
          [
            [0, 0.24],
            [0.14, 0.344],
            [0.627, 0.394],
            [0.746, 0.207],
            [0.865, 0.188],
            [0.898, 0.218],
            [0.94, 0.207],
            [0.861, 0.147],
          ],
          c,
          14,
          10,
        )
        post(0, 0.582, 0, 0.397, 0.039, paper, 14, 10)
      },
      k,
    )
  }
  function slatted(x, y, z, w, h, c, ribs = 4) {
    plate(x, y, z, w, h, light())
    for (let i = 0; i <= ribs; i++)
      box(x + (i / ribs - 0.5) * w, y, z + 0.024, 0.076, h + 0.136, 0.087, c, WOOD)
    for (const f of both) box(x, y + f * h * 0.5, z + 0.031, w + 0.131, 0.085, 0.092, c, WOOD)
  }
  return {
    b,
    rnd,
    pick,
    flush,
    place,
    box,
    post,
    turn,
    pipe,
    ring,
    glyph,
    doorway: (...args) => doorway(solids, ...args),
    solid,
    deck,
    round,
    plate,
    light,
    radial,
    beam,
    braced,
    lantern,
    seal,
    cloth,
    cask,
    crate,
    cable,
    pennants,
    pier,
    pail,
    slatted,
  }
}
