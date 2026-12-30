import { V, PI, TAU, sin, cos, clamp, tint, CLOTH, METAL } from './geo.js'

const hosts = new Set(['roshi', 'bunpuku', 'utakata', 'han', 'fuu', 'yugito', 'yagura'])
const ink = 0x20202b,
  hide = 23,
  brass = 0xb88b5a
const sides = [-1, 1]
export function hostCloth(b, v, at, { path, panel, band }) {
  const k = v.character
  if (!hosts.has(k)) return
  const n = v.hi ? 33 : v.mid ? 18 : 8
  const thread = (fn, c, r = 0.0018, m = CLOTH) => b.pipe(path(n, fn), r, c, m, 5)
  const stud = (a, y, z, c, r = 0.006, m = METAL) => {
    const p = at(a, y, z)
    b.ball(p.x, p.y, p.z, r, r, r, c, m, v.hi ? 11 : 7)
  }
  function strip(point, c, m = CLOTH, wide = 12, high = 24) {
    panel(b, v, point, c, m, wide, high)
    if (v.mid) for (const edge of [0, 1]) thread((t) => point(edge, t), tint(c, 0.492), 0.0032, m)
  }
  function tail(a, bias, end, c, depth) {
    const point = (u, t) => {
      const p = at(
        a + bias * t + 0.145 * (u - 0.5),
        0.107 - end * t,
        depth + 0.008 * sin(4 * t) + 0.004 * cos(3 * u),
      )
      p.shade *= 0.956 + 0.138 * sin(6.6 * u + t * 0.47)
      return p
    }
    strip(point, c)
    thread((u) => point(u, 1), tint(c, 0.66), 0.003)
  }
  function sash(angle, height, lift, tilt, c) {
    const point = (u, t) =>
      at(
        (1 - u * 2) * angle,
        height + (t - 0.5) * 0.064 + tilt * sin((1 - u * 2) * angle),
        lift + 0.012 * sin(PI * t),
      )
    panel(b, v, point, c, CLOTH, 40, 9)
    for (const t of [0, 1]) thread((u) => point(u, t), tint(c, 0.61), 0.0045)
  }
  if (k === 'roshi') {
    // The front view shows a dark inner collar, mesh and a matte breastplate.
    // The buckles and side ties complete these layers around the shoulder.
    const grid = (u, t) => at((0.5 - u) * (0.44 + 0.61 * t), 0.36 + 0.161 * t, 0.026)
    strip(grid, 0x423e45, CLOTH, 16, 15)
    if (v.mid)
      for (const s of sides)
        for (let j = -4; j <= 4; j++) {
          const line = (t) => grid(0.5 + 0.1 * j + s * 0.26 * (t - 0.5), t)
          thread(line, 0x7d777a, 0.0015)
        }
    for (const s of sides) {
      strip((u, t) => at(s * (0.012 + t * 0.53) + (0.5 - u) * 0.229, 0.357 + t * 0.196, 0.033), 0x382844)
    }
    const plate = (u, t) => {
      const p = at((0.5 - u) * (2.06 - 0.371 * t), 0.146 + 0.261 * t, 0.041 + 0.015 * sin(PI * t))
      p.y += 0.007 * (1 - t) * cos(u * TAU)
      p.shade = 0.92 + 0.077 * sin(PI * u) + 0.033 * sin(t * 16)
      return p
    }
    strip(plate, 0x664a3c, hide, 35, 20)
    for (const t of [0, 0.064, 0.949, 1])
      thread((u) => plate(u, t), t === 1 ? 0x9e7756 : 0x372b2a, 0.0037, hide)
    for (const s of sides)
      for (const y of [0.177, 0.241, 0.316, 0.376])
        stud(s * (1.02 - 0.56 * (y - 0.132)), y, 0.051, brass, 0.0054)
    if (v.mid)
      for (const side of sides)
        for (let j = 0; j < 3; j++)
          thread(
            (u) => at(side * (0.91 + 2.2316 * u), 0.213 + j * 0.052 + 0.024 * sin(u * PI), 0.032),
            0x38253a,
            0.009,
          )
    band(b, v, at, 0.08, 0.037, 0x332139, 0.037)
    return
  }
  if (k === 'bunpuku') {
    const drape = (u, t) => {
      const a = 0.935 - u * 1.79
      const y = -0.69 + 0.223 * u + t * (0.96 - 0.422 * u)
      const p = at(a, y, 0.029 + 0.004 * sin(PI * t))
      p.shade = 0.915 + 0.081 * cos(u * 34 - 0.73 * t)
      return p
    }
    strip(drape, 0x573f2e, CLOTH, 30, 36)
    for (const t of [0, 0.023, 0.955, 1])
      thread((u) => drape(u, t), t === 0 || t === 1 ? 0x2d2322 : 0xb98c52, 0.0026)
    strip((u, t) => at(0.863 + 0.196 * (0.5 - u) - 0.176 * t, -0.707 + 1.245 * t, 0.043), 0x845d39)
    const arc = (t) => at((2 * t - 1) * 1.063, 0.263 + 0.246 * (2 * t - 1) ** 2, 0.056)
    thread(arc, 0x291e18, 0.004)
    for (let j = 0; j <= 32; j++) {
      const p = arc(j / 32),
        r = j === 16 ? 0.021 : 0.012
      b.ball(
        p.x,
        p.y,
        p.z,
        r,
        r,
        r,
        j === 16 ? brass : j % 3 === 0 ? 0x9d6943 : 0x59402c,
        hide,
        v.hi ? 14 : 7,
      )
    }
    const p = arc(0.5)
    for (let j = -3; j <= 3; j++)
      b.pipe(
        [
          p,
          V(p.x + 0.003 * j, p.y - 0.036, p.z - 0.003),
          V(p.x + 0.004 * j, p.y - 0.098 - 0.005 * cos(j), p.z - 0.004),
        ],
        [0.0016, 0.003, 0.0015],
        0xa45533,
        CLOTH,
        5,
      )
    return
  }
  if (k === 'utakata') {
    for (const s of sides) {
      strip((u, t) => at(s * (0.137 + 0.398 * t) + (0.5 - u) * 0.155, 0.132 + 0.412 * t, 0.037), 0x364572)
      const seam = (t) => at(0.123 + 0.018 * sin(5 * t) + s * 0.119, -0.686 + 0.743 * t, 0.019)
      thread(seam, 0x253760, 0.0054)
    }
    strip((u, t) => at(0.111 + 0.115 * (1 - 2 * u), -0.682 + 0.767 * t, 0.018), 0x293355, CLOTH, 11, 45)
    band(b, v, at, 0.087, 0.068, 0xc96a23, 0.039)
    tail(-0.317, -0.05, 0.433, 0xce6925, 0.049)
    tail(-0.28, 0.217, 0.34, 0xe68c37, 0.058)
    stud(-0.275, 0.096, 0.065, 0xe68632, 0.034, CLOTH)
    return
  }
  if (k === 'fuu') {
    band(b, v, at, 0.269, 0.106, 0x695748, 0.004)
    if (v.mid)
      for (const s of sides)
        for (let i = 0; i < 27; i++)
          thread((t) => at((TAU * i) / 27 + s * t * 0.658, 0.215 + 0.109 * t, 0.009), ink, 0.00135)
    for (const s of sides)
      strip(
        (u, t) => at(s * (1.014 - 2.043 * t) + (0.5 - u) * 0.18, 0.312 + 0.223 * t, 0.007 + 0.003 * (s + 1)),
        0xbf4225,
      )
    sash(PI, 0.055, 0.014, -0.032, 0xeae4da)
    if (v.mid) {
      b.place(0.045, 0.309, 0.181, [0, 0.034, -0.228], () => {
        b.lathe(
          0,
          0,
          0,
          [
            [-0.321, 0.069],
            [-0.317, 0.075],
            [0.314, 0.075],
            [0.322, 0.066],
          ],
          0xaf3829,
          CLOTH,
          22,
        )
        for (const y of [-0.305, -0.246, 0.204, 0.301])
          b.lathe(
            0,
            y,
            0,
            [
              [-0.009, 0.076],
              [0.009, 0.076],
            ],
            0x892428,
            hide,
            22,
          )
      })
    }
    return
  }
  if (k === 'yagura') {
    for (const s of sides)
      for (let i = 0; i < 3; i++) {
        const fn = (u, t) =>
          at(
            s * (0.105 + 1.832 * t),
            0.084 - 0.085 * i - 0.207 * t + 0.093 * (u - 0.5),
            0.022 + 0.004 * i + 0.01 * sin(PI * u),
          )
        strip(fn, i === 0 ? 0x869248 : 0x778140)
      }
    band(b, v, at, 0.104, 0.064, 0x5e793d, 0.049)
    tail(-0.276, 0.065, 0.285, 0x59784a, 0.058)
    b.place(0.003, 0.302, -0.146, [0.043, 0.045, -0.066], () => {
      b.box(0, 0, 0.002, 0.148, 0.054, 0.014, ink, 0.006, hide)
      b.box(0, 0, -0.006, 0.126, 0.046, 0.006, 0xa9a7a4, 0.005, METAL)
      for (const s of sides)
        for (const u of [-0.008, 0.008]) b.ball(0.051 * s, u, -0.009, 0.003, 0.003, 0.002, ink, METAL, 8)
      for (let i = -1; i <= 1; i++)
        b.pipe(
          path(10, (t) => V(0.014 * i + 0.003 * sin(TAU * t), -0.014 + 0.028 * t, -0.01)),
          0.0018,
          ink,
          METAL,
          5,
        )
    })
    return
  }
  if (k === 'yugito') {
    band(b, v, at, 0.321, 0.147, 0x948795, 0.012)
    band(b, v, at, 0.403, 0.043, 0x756474, 0.011)
    for (let i = 0; i < 3; i++) sash(PI, 0.069 + 0.019 * i, 0.019 + 0.003 * i, -0.032, 0x923956)
    for (let j = 0; j < 3; j++) stud(-1.156 + 0.073 * j, 0.128, 0.052, 0x493244, 0.008)
    return
  }
  if (k === 'han') {
    // A folded shinobi vest surrounds the red segmented bib.
    for (let i = 0; i < 4; i++) {
      const plate = (u, t) =>
        at((1 - 2 * u) * (0.29 + i * 0.036), 0.237 + i * 0.067 + 0.072 * t, 0.019 + 0.009 * (1 - t))
      panel(b, v, plate, i % 2 ? 0x9e2526 : 0x912222, METAL, 18, 8)
      thread((u) => plate(u, 0.076), 0x5c191d, 0.003, METAL)
      if (v.mid) for (let j = 1; j < 10; j++) thread((t) => plate(j / 10, t), 0x631c22, 0.0016, METAL)
    }
    for (const s of sides) {
      const fn = (u, t) =>
        at(
          s * (0.61 + 0.073 * t) + (0.5 - u) * (1.284 - 0.58 * t),
          0.013 + 0.481 * t + 0.031 * (u - 0.5) * s,
          0.032 + 0.008 * sin(u * PI),
        )
      strip(fn, 0x51513c, CLOTH, 21, 26)
    }
    // The tassets split at the crotch for high steps.
    for (const s of sides) {
      const tasset = (u, t) =>
        at(s * (0.41 + 0.082 * t) + (0.5 - u) * 0.705, -0.293 + 0.349 * t, 0.058 + 0.007 * sin(PI * u))
      strip(tasset, 0x8c2129, METAL, 14, 29)
      for (let j = 0; j < 11; j++) thread((u) => tasset(u, j / 11), 0x571b24, 0.003, METAL)
    }
    band(b, v, at, 0.086, 0.074, 0x2b2a23, 0.046)
    thread((t) => at(-0.52 + 0.975 * t, 0.071 + 0.418 * t, 0.056), 0x202222, 0.013, hide)
  }
}
