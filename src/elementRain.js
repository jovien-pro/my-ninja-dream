import { V, PI, TAU, sin, cos, tint, mix, WATER, METAL, GOLD, GLASS, LIGHT, STONE } from './geo.js'
import { both, iron, red, line } from './elementCraft.js'

const cobalt = 0x284456,
  patina = 0x43888a,
  steel = 0x70858d,
  carbon = 0x192a38,
  blue = 0x275474,
  copper = 0xac5131,
  amber = 0xe88039,
  lime = 0x4fc9c3,
  rust = 0xb64022,
  basalt = 0x455362
const panels = [0x394959, 0x394d60, 0x3c5960, 0x446171, 0x587282, 0x567976]
const glowing = [0x31677e, 0x62a698, 0xeb7627, 0xb45627, 0xd78e55]
export function ame(a) {
  const {
    b,
    rnd,
    pick,
    place,
    box,
    post,
    turn,
    pipe,
    ring,
    solid,
    deck,
    round,
    plate,
    radial,
    beam,
    braced,
    seal,
    cloth,
    crate,
    cable,
    pier,
    flush,
  } = a
  // Hollow ferrules and riveted belts. Both open edges are buried in the
  // wall or pipe, so no extra caps are needed on these short sections.
  function belt(x, y, z, r, h, c, n, flared = 0.03) {
    const row = (dy, depth) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i * TAU) / n
        return V(x + sin(a) * depth, y + dy, z + cos(a) * depth)
      })
    const shoulder = r * (1 - flared)
    const rows = [row(-h * 0.366, shoulder), row(0, r), row(0.812 * h, r), row(h, shoulder)]
    b.skin(rows, (i, j) => (j === 1 ? c : tint(c, j === 0 ? 0.73 : 1.148)), METAL, true)
  }
  function bands(x, y, z, r, c, n = 18) {
    belt(x, y - 0.053, z, r * 1.091, 0.139, c, n, 0.12)
  }
  // Opposite rooflines alternate between cooling shrouds, flared
  // exhaust manifolds and stepped radio equipment, all within the
  // existing playable envelope at the top of the shaft.
  function exhaust(y, h, r, tone, key, detail) {
    const kind = (key >> 3) % 4
    const n = detail ? 12 : 9
    const H = h - y
    const shell =
      kind === 0
        ? [
            [0.013, 0.61],
            [0.143, 0.584],
            [0.386, 0.377],
            [0.802, 0.355],
            [0.89, 0.44],
            [0.93, 0.44],
            [1, 0.385],
          ]
        : kind === 1
          ? [
              [0.017, 0.54],
              [0.229, 0.617],
              [0.324, 0.597],
              [0.434, 0.417],
              [0.712, 0.38],
              [0.833, 0.453],
              [1, 0.349],
            ]
          : [
              [0.026, 0.523],
              [0.095, 0.535],
              [0.24, 0.472],
              [0.449, 0.47],
              [0.473, 0.36],
              [0.901, 0.356],
              [1, 0.341],
            ]
    turn(
      shell.map(([j, s]) => [y + H * j, r * s]),
      (i, j) =>
        j === 2 ? carbon : j === 1 && kind === 1 ? copper : j === 5 ? steel : tint(tone, i % 3 ? 1 : 0.71),
      METAL,
      n,
      false,
    )
    if (kind === 1 || kind === 0) {
      const size = (kind === 1 ? 0.311 : 0.359) * r
      post(0, h + 0.016, 0, size, 0.071, carbon, METAL, n)
      if (detail)
        radial(4, size * 0.61, h + 0.062, (i) => {
          const a = 0.104 * r
          box(0, 0.134, 0, a, 0.291, a * 1.527, i === 0 ? amber : iron, i === 0 ? LIGHT : METAL)
        })
    } else {
      for (let q of both) {
        const x = r * 0.214 * q
        const top = h + (kind === 2 && q === 1 ? 1.732 : 4.794)
        pipe([V(x, h - 0.272, 0), V(x, top, 0)], [0.232, 0.119], iron, METAL, 5)
        post(x, top - 0.161, 0, 0.142, 0.239, rust, LIGHT, 5)
        if (detail) box(x, h + 1.263, 0, 1.237, 0.109, 0.133, steel, METAL)
      }
    }
  }
  // Side-mounted rainwater separators and service ducts. The plate
  // widths are measured along chords so the housings can sit flush.
  function ribs(radius, y, n, shape, key, paint, detail) {
    const mode = key % 5
    const start = shape === 4 ? 0.578 : 0.241
    const stop = shape === 0 ? 0.57 : shape === 1 ? 0.627 : shape === 2 ? 0.774 : shape === 3 ? 0.914 : 0.909
    const h = (stop - start) * y
    const t = y * (stop + start) * 0.5
    const wall = radius(t)
    const rim = wall * cos(PI / n)
    const w = 2 * wall * sin(PI / n)
    const count = detail ? 4 : 3
    if (mode === 0 || mode === 2) {
      radial(
        count,
        wall - 0.045,
        start * y,
        (i) => {
          const d = h * (i % 2 ? 0.786 : 1)
          const r = detail ? 0.56 : 0.397
          if (detail)
            b.lathe(
              0,
              0,
              0,
              [
                [0, r],
                [0.476, r * 1.43],
                [d - 0.527, r * 1.37],
                [d, r],
              ],
              (i, j) => (j === 1 ? paint : iron),
              METAL,
              6,
            )
          else pipe([V(0, 0, 0), V(0, d, 0)], r * 1.362, paint, METAL, 5)
          if (detail && d > 4) {
            if (detail === 2)
              for (const z of [0.154, 0.73]) belt(0, z * d, 0, r * 1.63, 0.244, steel, 6, 0.24)
            plate(0, d * 0.493, r * 1.47, 0.089, d * 0.271, mode === 2 ? amber : lime, LIGHT)
          }
        },
        PI / n,
      )
    } else {
      const k = (key >> 5) % n
      radial(
        n,
        rim,
        t,
        (i) => {
          if ((i + k) % (mode === 1 ? 3 : 5)) return
          const rise = h * 0.484
          const X = w * (mode === 3 ? 0.198 : 0.337)
          b.skin(
            [
              [V(-X, -rise, -0.31), V(-X, -rise, 0.181), V(X, -rise, 0.181), V(X, -rise, -0.31)],
              [
                V(-X, -rise + 0.793, -0.31),
                V(-X, -rise + 0.793, 0.893),
                V(X, -rise + 0.793, 0.893),
                V(X, -rise + 0.793, -0.31),
              ],
              [
                V(-X, rise - 0.793, -0.31),
                V(-X, rise - 0.793, 0.893),
                V(X, rise - 0.793, 0.893),
                V(X, rise - 0.793, -0.31),
              ],
              [V(-X, rise, -0.31), V(-X, rise, 0.181), V(X, rise, 0.181), V(X, rise, -0.31)],
            ],
            (i, j) => (i === 1 && j === 1 ? paint : iron),
            METAL,
            !detail,
            false,
          )
          if (detail) {
            plate(0, 0, 0.902, X * 0.86, h * 0.766, carbon, METAL)
            for (let j = -1; j <= 1; j++)
              plate(
                0,
                h * 0.241 * j,
                0.913,
                X * 0.24,
                h * 0.178,
                j === 1 ? amber : steel,
                j === 1 ? LIGHT : METAL,
              )
          }
        },
        PI / n,
      )
    }
    if (mode === 4 || (mode === 3 && detail)) {
      const level = y * stop - 0.468
      const r = radius(level)
      const lip = mode === 4 ? 1.471 : 0.746
      turn(
        [
          [level - 1.026, r - 0.14],
          [level - 0.371, r + lip],
          [level - 0.211, r + lip],
          [level + 0.018, r + 0.451],
          [level + 0.073, r - 0.074],
        ],
        (i, j) => (j === 0 ? iron : j === 1 ? paint : steel),
        METAL,
        n,
        false,
      )
    }
  }
  function stack(x, y, z, r, h, c, quality = false) {
    b.lathe(
      x,
      y,
      z,
      [
        [0, r],
        [h * 0.716, r * 0.89],
        [h - 0.796, r * 0.798],
        [h - 0.655, r * 0.92],
        [h - 0.107, r * 0.923],
        [h, r * 0.863],
        [h, r * 0.62],
        [h - 1.11, r * 0.591],
      ],
      (i, j) => (j === 6 || j === 7 ? carbon : j === 3 ? tint(c, 0.712) : c),
      METAL,
      quality ? 16 : 8,
    )
    if (quality) {
      bands(x, y + h * 0.671, z, r * 0.946, copper)
      for (let q = 1; q <= 2; q++)
        post(x, y + h * 0.294 * q, z, r * (1.027 - 0.033 * q), 0.379, carbon, METAL, 12)
    }
  }
  // Chamfered elbows in the pressurised intake network.
  function conduit(points, r, c, steps = 9) {
    const path = [points[0]]
    for (let i = 1; i < points.length - 1; i++) {
      const a = points[i - 1],
        p = points[i],
        d = points[i + 1]
      const s = Math.min(2.31 * r, a.distanceTo(p) * 0.458, p.distanceTo(d) * 0.458)
      const f = p.clone().lerp(a, s / a.distanceTo(p)),
        g = p.clone().lerp(d, s / p.distanceTo(d))
      const bends = steps >= 9 ? 4 : 2
      for (let j = 0; j <= bends; j++) {
        const t = j / bends
        path.push(f.clone().lerp(p, t).lerp(p.clone().lerp(g, t), t))
      }
    }
    path.push(points.at(-1))
    pipe(path, r, c, METAL, steps === 7 ? 6 : steps)
  }
  function tower(x, z, r, h, phase, detail, shape) {
    const c = pick(panels),
      rich = detail === 2,
      n = detail === 0 ? 12 : 20
    const pipeColor = pick([patina, copper, steel, 0x447178])
    const y = h * 0.823
    const key = Math.floor(Math.abs(sin(x * 1.253 + z * 79.44 + h * 11.57)) * 21343)
    const paint = [pipeColor, 0x437177, 0x8c4334, 0x405e75, 0x3e5363, 0x96633f][(key >> 3) % 6]
    const metal = [0x213a4b, c, 0x355d64, c, 0x3f5069, 0x72594d][(key >> 6) % 6]
    const neon = [amber, lime, 0xff5831, 0x64b9ce][key % 4]
    place(x, 0, z, phase, () => {
      const profile =
        shape === 0
          ? [
              [-0.425, 1.09],
              [2.116, 1.089],
              [4.622, 1],
              [y * 0.58, 0.982],
              [y * 0.61, 0.698],
              [y * 0.811, 0.694],
              [y * 0.861, 1.154],
              [y, 1.097],
              [y + 0.977, 0.89],
            ]
          : shape === 1
            ? [
                [-0.5, 1.112],
                [3.41, 1.075],
                [5.275, 0.834],
                [y * 0.63, 0.815],
                [y * 0.672, 0.951],
                [y * 0.887, 0.914],
                [y, 0.74],
                [y + 1.317, 0.619],
              ]
            : shape === 2
              ? [
                  [-0.5, 0.9],
                  [3.142, 0.916],
                  [6.536, 0.736],
                  [y * 0.78, 0.732],
                  [y * 0.83, 1.221],
                  [y, 1.215],
                  [y + 1.266, 0.69],
                ]
              : shape === 3
                ? [
                    [-0.5, 0.99],
                    [2.116, 1.067],
                    [4.462, 0.901],
                    [y - 0.784, 0.894],
                    [y, 1.048],
                    [y + 0.754, 0.934],
                  ]
                : [
                    [-0.5, 1.171],
                    [4.01, 1.072],
                    [6.543, 0.993],
                    [y * 0.5, 0.962],
                    [y * 0.553, 0.681],
                    [y, 0.671],
                    [y + 0.823, 0.49],
                  ]
      const shell = profile.map(([u, f]) => [u, f * r])
      const radius = (t) => {
        const j = shell.findIndex((row) => row[0] >= t)
        if (j <= 0) return shell.at(-1)[1]
        const [p, a] = shell[j - 1],
          [q, d] = shell[j]
        return mix(a, d, (t - p) / (q - p))
      }
      turn(
        shell,
        (i, j) => {
          const skin =
            j === 0
              ? carbon
              : j === 1 || j === profile.length - 2
                ? paint
                : j >= profile.length - 3
                  ? tint(metal, 1.188)
                  : metal
          return tint(skin, 0.949 + 0.073 * cos(i * 27.3) + (i % 4 === 0 ? 0.088 : 0))
        },
        METAL,
        n,
        false,
      )
      ribs(radius, y, n, shape, key, paint, detail)
      // Narrow service lights follow each vertical bay, leaving blank
      // panels for lift shafts and the machinery on every third floor.
      const bandCount = Math.max(2, Math.floor(y / 5.042))
      const offset = PI / n
      for (let j = 1; j <= bandCount; j++) {
        const v = (j * (y - 1.761)) / bandCount,
          rad = radius(v)
        const width = rad * sin(offset) * 1.354
        const wall = rad * cos(offset) + 0.057
        const pattern = Math.floor(rnd(2, 6))
        if (Math.abs(radius(v - 1.161) - rad) < 0.371) {
          radial(
            n,
            wall,
            v,
            (i) => {
              if ((i + pattern) % 5 === 0) return
              const bright = rnd() < 0.255
              const glass = bright ? pick(glowing) : 0x304455
              const slit = j % 4 === 0
              const ribbon = (shape === 0 || shape === 2) && j >= bandCount - 1
              const W = width * (ribbon ? 1.313 : key % 3 === 1 ? 0.79 : 0.997)
              const H = slit ? 0.594 : ribbon ? 1.34 : key % 3 === 1 ? 2.135 : 1.519
              const near = (detail && (j < 7 || ribbon)) || rich
              if (near) plate(0, 0, 0.003, W + 0.24, H + 0.246, carbon, METAL)
              plate(0, 0, 0.033, W, H, glass, bright ? LIGHT : GLASS)
              if (!near) {
                if (bright) plate(0, H * 0.073, 0.054, W, 0.111, carbon, METAL)
                return
              }
              if (slit) {
                plate(0, 0, 0.049, W + 0.028, 0.123, iron, METAL)
                return
              }
              plate(0, 0, 0.066, ribbon ? 0.141 : 0.08, H + 0.061, iron, METAL)
              if (rich || bright) plate(0, H * 0.228, 0.069, W, 0.098, iron, METAL)
              if (rich || ribbon) {
                const x = W * 0.5 + 0.186,
                  Y = -H * 0.5 - 0.103
                b.face(
                  V(-x, Y, 0.421),
                  V(x, Y, 0.421),
                  V(x, Y + 0.144, 0.421),
                  V(-x, Y + 0.144, 0.421),
                  iron,
                  METAL,
                )
                b.face(
                  V(-x, Y + 0.144, 0.421),
                  V(x, Y + 0.144, 0.421),
                  V(x, Y + 0.144, -0.061),
                  V(-x, Y + 0.144, -0.061),
                  paint,
                  METAL,
                )
              }
            },
            offset,
          )
        }
        if (detail && j % 2 === 0)
          belt(0, v + 1.048, 0, radius(v + 1.048) + 0.289, 0.32, j % 4 ? paint : carbon, n, 0.081)
      }
      bands(0, y - 0.48, 0, radius(y - 0.48), carbon, n)
      if (shape === 0 || shape === 2) {
        if (shape === 2) {
          // The observation crown encloses a radio mast and a ring of amber lights.
          turn(
            [
              [y + 0.43, r * 0.74],
              [y + 2.21, r * 0.56],
              [y + 2.729, r * 0.618],
              [y + 3.631, r * 0.627],
              [y + 4.855, r * 0.403],
              [h, r * 0.196],
              [h + 1.873, r * 0.17],
            ],
            (i, j) => (j === 2 ? carbon : j === 1 || j === 3 ? steel : pipeColor),
            METAL,
            n,
          )
          radial(14, r * 0.627, y + 3.126, (i) =>
            plate(0, 0, 0.014, r * 0.168, 0.41, i % 4 ? patina : amber, LIGHT),
          )
          post(0, h, 0, 0.152, 8.981, carbon, METAL, 8)
          post(0, h + 8.84, 0, 0.188, 0.469, 0xfe3113, LIGHT, 8)
        } else {
          turn(
            [
              [y + 0.664, r * 0.66],
              [y + 2.146, r * 0.52],
              [h, r * 0.209],
              [h + 0.62, 0.526],
              [h + 3.263, 0.042],
            ],
            pipeColor,
            METAL,
            n,
          )
          if (key % 3 !== 0) {
            const shift = (key % 2 ? 1 : -1) * 0.067
            const bot = y + 2.146
            radial(n, 0, 0, (i, a) => {
              if (i % 2 !== 0) return
              const u = r * 0.527,
                v = r * 0.221
              b.face(
                V(0, bot, u),
                V(v * shift, h, v),
                V(v * shift, h + 0.36, v + 0.172),
                V(0, bot, u + 0.652),
                paint,
                METAL,
              )
            })
          }
          if (detail)
            for (let f of [0.236, 0.418, 0.711, 0.904]) {
              const q = mix(y + 2.146, h, f)
              post(0, q, 0, mix(r * 0.52, r * 0.209, f) + 0.173, 0.32, iron, METAL, n)
            }
        }
        if (rich) radial(4, r * 0.617, y, () => stack(0, 0, 0, 0.721, rnd(4.131, 8.52), carbon))
      } else {
        const no = detail ? 4 : 2
        if (key % 4 !== 1) exhaust(y, h, r, paint, key, detail)
        else
          radial(
            no,
            r * 0.293,
            y,
            (i, ang) => {
              stack(
                0,
                -0.064,
                0,
                r * 0.207,
                (h - y) * (0.859 + 0.151 * cos(ang)),
                i % 2 ? paint : steel,
                rich,
              )
            },
            0.68,
          )
        if (detail) post(0, y + 0.021, 0, r * 0.526, 1.431, carbon, METAL, n)
      }
      if (detail) {
        if (shape === 1 || shape === 3 || rich) {
          const v = y * (rich ? 0.359 : 0.668),
            R = radius(v)
          post(0, v, 0, R + 1.44, 0.362, iron, METAL, n)
          for (let h of [1.507, 0.938]) {
            pipe(
              line(n, (t) => V((R + 1.337) * sin(t * TAU), v + h, (R + 1.337) * cos(t * TAU))),
              0.069,
              h > 1.3 ? amber : iron,
              METAL,
              4,
            )
          }
          radial(n, R + 1.343, v + 0.327, (i) => {
            pipe([V(0, 0, 0), V(0, 1.197, 0)], 0.076, steel, METAL, 4)
            if (i % 3 === 0) box(0, -0.478, 0, 0.394, 0.153, 0.309, lime, LIGHT)
          })
        }
        const offset = r * (shape === 2 ? 0.788 : 1.021)
        const number = rich ? 6 : 3
        radial(
          number,
          offset,
          0,
          (i, angle) => {
            const reach = y * rnd(0.477, 0.797)
            conduit(
              [V(0, 0.044, -1.47), V(0, 0.066, 0.59), V(0, reach, 0.59), V(0, reach, -r * 0.52)],
              r * (i % 2 ? 0.074 : 0.105),
              i % 2 ? iron : pipeColor,
              rich ? 9 : 7,
            )
            if (rich)
              for (let j of [0.16, 0.55, 0.842])
                bands(0, reach * j, 0.59, r * (i % 2 ? 0.083 : 0.119), steel, 10)
          },
          0.55,
        )
        const reach = radius(3) + 0.112
        a.doorway(x, z, phase, reach + 0.92, rich ? 'forge' : 'shop')
        box(0, 2.284, reach, 3.83, 4.633, 0.391, carbon, METAL, 0.078)
        for (let j = -1; j <= 1; j++) {
          box(j * 1.052, 2.042, reach + 0.239, 0.976, 3.836, 0.094, steel, METAL)
          plate(j * 1.052, 2.611, reach + 0.322, 0.773, 0.477, neon, LIGHT)
          for (let t = 0; t < 3; t++)
            plate(j * 1.052, 0.827 + t * 0.184, reach + 0.303, 0.644, 0.095, carbon, METAL)
        }
        box(0, 4.637, reach + 0.114, 4.59, 0.281, 2.648, paint, METAL)
        if (rich)
          for (let f of both) {
            beam(
              V(f * 1.894, 3.643, reach + 0.28),
              V(f * 1.894, 4.522, reach + 1.213),
              0.153,
              0.183,
              steel,
              METAL,
            )
            for (let i = 0; i < 5; i++)
              place(f * (0.552 + i * 0.361), 4.637, reach + 1.441, [0, 0, -0.415], () =>
                plate(0, 0, 0, 0.166, 0.243, iron, METAL),
              )
          }
        if (rich) {
          post(1.626, 0.091, reach + 0.79, 0.082, 4.481, amber, METAL, 6)
          post(-1.626, 0.091, reach + 0.79, 0.082, 4.481, amber, METAL, 6)
          plate(0, 4.256, reach + 0.326, 2.55, 0.205, amber, LIGHT)
          for (let q of both)
            cable(
              V(1.728 * q, 4.611, reach + 0.819),
              V(2.324 * q, 6.385, reach - 0.474),
              0.17,
              0.071,
              bronzeColor,
            )
        }
      }
    })
    const body = r * [1.028, 0.914, 0.808, 0.964, 1.013][shape]
    const crown = r * [1.12, 0.776, 1.19, 0.982, 0.678][shape]
    round(x, z, r * [1.077, 1.075, 0.909, 1.033, 1.088][shape], 3.115)
    round(x, z, body, shape === 4 ? y * 0.562 : y + 0.35)
    round(x, z, Math.min(body, crown), y + 0.86)
    round(x, z, r * 0.384, h * 0.968)
    flush()
  }
  const bronzeColor = 0x855536
  function turbine(x, z, yaw, scale) {
    // A tidal gate on driven piles, with radial guide vanes inside the
    // copper bellmouth and two overhead pressure collectors.
    const k = scale
    place(
      x,
      0,
      z,
      yaw,
      () => {
        post(0, -0.482, 0, 8.16, 1.024, basalt, STONE, 22)
        for (let s of both) {
          stack(s * 5.16, 0.41, -2.16, 1.316, 18.414, copper, true)
          post(s * 5.16, 1.37, -2.16, 1.522, 0.761, iron, METAL, 14)
          conduit(
            [
              V(s * 5.178, 2.034, -2.13),
              V(s * 5.178, 13.43, -2.13),
              V(s * 1.728, 13.43, -2.13),
              V(s * 1.728, 9.246, -2.13),
            ],
            0.677,
            steel,
            10,
          )
          for (let j = 0; j < 4; j++) bands(s * 5.16, 4.284 + 3.812 * j, -2.16, 1.335, carbon, 12)
        }
        place(0, 6.153, 0, [PI * 0.5, 0, 0], () =>
          turn(
            [
              [-5.144, 5.148],
              [-4.311, 5.554],
              [1.84, 5.492],
              [2.774, 6.086],
              [3.492, 6.12],
              [3.778, 5.718],
              [3.498, 5.21],
              [2.314, 4.982],
            ],
            (i, j) => (j > 2 ? copper : carbon),
            METAL,
            40,
          ),
        )
        ring(0, 6.153, 3.711, 5.879, 0.14, amber, METAL, 38, 7)
        ring(0, 6.153, 3.573, 5.182, 0.13, steel, METAL, 38, 7)
        for (let j = 0; j < 18; j++) {
          const t = (j * TAU) / 18
          place(0, 6.153, 2.864, [0, 0, t], () => {
            const rows = line(6, (u) => {
              const v = u * 3.872 + 1.139,
                m = u * u * 1.289
              return [V(-0.361 + m, v, -0.081 - 0.457 * u), V(0.31 + m + 0.838 * u, v, 0.313 + 0.118 * u)]
            })
            b.skin(rows, (i, j) => (j === 5 ? amber : patina), METAL, true, false)
            b.ball(0, 5.644, 0.867, 0.123, 0.123, 0.117, iron, METAL, 6)
          })
        }
        place(0, 6.153, 3.743, [PI * 0.5, 0, 0], () =>
          turn(
            [
              [-1.331, 1.43],
              [-0.118, 1.2],
              [0.071, 0.716],
              [0.31, 0.642],
            ],
            carbon,
            METAL,
            22,
          ),
        )
        ring(0, 6.153, 3.715, 1.182, 0.174, amber, GOLD, 22, 6)
        for (let i of both) box(i * 5.719, 2.618, -0.062, 1.121, 5.141, 4.566, basalt, STONE, 0.242)
      },
      k,
    )
    round(x, z, k * 8.16, 0.543 * k)
    round(x, z, k * 6.112, 10.386 * k)
    round(x, z, k * 3.222, 12.152 * k)
    for (let f of both) {
      const u = 5.16 * f * k,
        v = -2.16 * k
      round(x + u * cos(yaw) + v * sin(yaw), z + v * cos(yaw) - u * sin(yaw), 1.297 * k, 18.824 * k)
    }
  }
  function effigy() {
    // Original monumental mask, assembled from hammered metal sheets.
    // The closed eyes overhang four vertical, fluted spillways.
    const alloy = 0x698482,
      verdigris = 0x436969
    turn(
      [
        [-10.1, 3.336, 2.24, 0, 0.733],
        [-8.37, 5.157, 3.296, 0, 1.442],
        [-4.56, 7.416, 3.74, 0, 1.541],
        [-1.76, 8.271, 4.821, 0, 1.279],
        [4.186, 8.733, 4.087, 0, 0.871],
        [7.014, 7.774, 3.961, 0, 0.738],
        [9.381, 6.013, 3.627],
        [10.824, 2.728, 2.265],
      ],
      (i, j) => tint(alloy, 0.879 + 0.124 * cos(0.751 * i + j * 0.481)),
      METAL,
      22,
      false,
    )
    for (let s of both) {
      const u = (x, y, z) => V(s * x, y, z)
      const brow = [
        u(0.47, 1.67, 5.694),
        u(2.18, 1.919, 5.739),
        u(4.161, 2.688, 5.161),
        u(6.133, 3.371, 4.151),
        u(8.736, 3.542, 2.014),
      ]
      pipe(brow, [0.811, 0.992, 1.087, 0.926, 0.632], verdigris, METAL, 9)
      const eyelid = [
        u(1.268, 0.091, 5.961),
        u(2.663, -0.183, 5.887),
        u(4.129, -0.061, 5.482),
        u(6.55, 1.115, 4.237),
      ]
      pipe(eyelid, [0.831, 0.981, 1.119, 0.427], carbon, METAL, 10)
      pipe(
        eyelid.map((p) => p.clone().add(V(0, -0.038, 0.78))),
        0.126,
        amber,
        LIGHT,
        8,
      )
      pipe(
        [u(1.473, -1.475, 5.944), u(3.691, -1.811, 5.772), u(5.89, -1.301, 4.615), u(7.814, 0.042, 3.261)],
        [0.222, 0.576, 0.866, 0.515],
        steel,
        METAL,
        8,
      )
      for (let j = 0; j < 3; j++) {
        const x = 2.993 + j * 1.343
        const end = u(9.49 + j * 2.15, -29, 2.039)
        conduit(
          [
            u(x, -1.591, 6.031 - j * 0.57),
            u(x, -5.414 - j, 6.031 - j * 0.57),
            u(9.49 + j * 2.15, -14.327 - j, 3.988),
            end,
          ],
          0.423 + j * 0.083,
          j % 2 ? bronzeColor : patina,
          10,
        )
      }
      b.ball(8.39 * s, -0.152, 1.153, 1.41, 2.631, 1.938, bronzeColor, METAL, 10)
      ring(8.456 * s, -3.527, 2.363, 1.672, 0.286, copper, METAL, 16, 6)
      for (let j = 0; j < 5; j++)
        box(
          s * (j * 0.741 + 0.346),
          -6.561,
          5.081 - 0.134 * j,
          0.489,
          3.514 - 0.29 * j,
          0.746,
          carbon,
          METAL,
          0.148,
        )
      pipe(
        [u(0, 1.96, 5.371), u(0.798, -2.64, 6.191), u(1.574, -3.927, 6.16), u(0.213, -4.238, 6.481)],
        [0.728, 0.917, 0.712, 0.935],
        alloy,
        METAL,
        7,
      )
      for (let j = 0; j < 5; j++)
        pipe(
          [
            u(2.474 + j, 5.141, 4.924 - 0.301 * j),
            u(2.394 + j, 9.32, 3.46 - 0.18 * j),
            u(3.141 + j, 13.746 + 0.772 * j, 1.36),
          ],
          [0.413, 0.391, 0.099],
          verdigris,
          METAL,
          6,
        )
    }
    box(0, -6.228, 4.141, 7.94, 3.126, 0.985, iron, METAL)
    pipe([V(-4.077, -8.25, 4.239), V(0, -9.434, 5.067), V(4.077, -8.25, 4.239)], 0.586, bronzeColor, METAL, 7)
    seal(0, 6.903, 5.011, 2.479, 'ame', carbon, amber)
  }
  function reservoir() {
    const x = 0,
      z = -73
    place(x, 0, z, 0, () => {
      turn(
        [
          [-0.345, 25.418],
          [3.287, 25.669],
          [5.471, 24.817],
          [12.031, 23.631],
          [17.519, 21.671],
          [22.689, 20.835],
          [26.846, 18.676],
          [45.486, 17.812],
          [55.187, 17.74],
          [59.321, 20.226],
          [61.514, 20.326],
          [66.037, 16.477],
          [72.72, 13.461],
          [73.671, 15.711],
          [76.713, 15.267],
          [78.026, 11.413],
          [88.643, 9.143],
          [90.394, 6.068],
          [99.537, 3.492],
          [116.674, 0.41],
        ],
        (i, j) =>
          tint(
            [
              carbon,
              steel,
              basalt,
              cobalt,
              carbon,
              steel,
              carbon,
              cobalt,
              steel,
              iron,
              patina,
              blue,
              steel,
              iron,
              carbon,
              cobalt,
              steel,
              patina,
              carbon,
            ][j] ?? cobalt,
            1 + 0.067 * cos(i * 7),
          ),
        METAL,
        48,
        false,
      )
      for (let [y, r] of [
        [4, 25.517],
        [16, 22.641],
        [25, 19.371],
        [51, 17.946],
        [59, 20.25],
        [61, 20.287],
        [74, 15.691],
        [77, 13.799],
      ]) {
        bands(0, y, 0, r, carbon, 46)
        radial(42, r * 1.032, y - 0.556, (i) =>
          box(0, 0, 0, 0.436, 0.894, 0.411, i % 4 ? steel : amber, i % 4 ? METAL : LIGHT),
        )
      }
      radial(12, 13.823, 63.372, (i) => {
        const q = 15.16 + 9.228 * (1 + sin(i * 5.481))
        stack(0, 0, 0, 1.81, q, i % 2 ? steel : bronzeColor, true)
        post(0, q, 0, 0.18, 4.522, carbon, METAL, 8)
        b.ball(0, q + 4.553, 0, 0.331, 0.312, 0.317, red, LIGHT, 8)
      })
      for (let f of both) {
        // The side intakes form the shoulders of the effigy.
        for (let j = 0; j < 4; j++) {
          const u = f * (14.237 + j * 3.861),
            v = 9.468 - j * 4.793,
            h = 57.38 + 10.446 * cos(1.933 * j)
          stack(u, -0.28, v, 2.677, h, j === 1 ? patina : cobalt, true)
          for (let k = 0; k < 8; k++) bands(u, k * 4.177 + 6.037, v, 2.663, k % 2 ? copper : carbon, 12)
        }
        for (let j = 0; j < 4; j++) {
          const y = 30.043 + j * 6.381
          conduit(
            [
              V(5.594 * f, y, 13.148),
              V(11.714 * f, y, 19.826),
              V((30 + j * 2) * f, y, 19.826),
              V((30 + j * 2) * f, 0.214, 9.861),
            ],
            0.94,
            j % 2 ? copper : steel,
            10,
          )
        }
        // Side halls are separated by a tall, recessed nave.
        for (let j = 0; j < 6; j++) {
          const u = f * (6.024 + 2.176 * j)
          box(u, 11.145, 22.773, 1.576, 20.48, 2.771, iron, METAL, 0.317)
          plate(u, 12.141, 24.202, 0.464, 15.777, 0x82c9bf, LIGHT)
        }
      }
      place(0, 40.551, 17.326, 0, effigy, 1.226)
      box(0, 10.155, 24.692, 10.113, 20.326, 1.313, carbon, METAL)
      for (let i = -3; i <= 3; i++)
        box(i * 1.179, 8.887, 25.521, 1.092, 17.76, 1.162, i % 2 ? steel : basalt, METAL, 0.139)
      for (let i = 0; i < 5; i++)
        box(
          0,
          18.466 + i * 0.428,
          25.431,
          10.194,
          0.197,
          0.327,
          i % 2 ? copper : amber,
          i % 2 ? METAL : LIGHT,
        )
      seal(0, 13.785, 26.317, 2.944, 'ame', iron, steel)
      for (let j = 0; j < 8; j++) {
        box(0, 0.12 + j * 0.209, 31.046 - j * 0.644, 16.47 - j * 0.536, 0.257, 1.039, basalt, METAL)
        solid(0, z + 31.046 - j * 0.644, 8.234 - j * 0.268, 0.516, 0.248 + j * 0.209)
      }
    })
    for (const [r, h] of [
      [25.111, 8.44],
      [23.189, 14.184],
      [20.511, 23.791],
      [18.166, 60.647],
      [15, 75.91],
      [10.657, 85.033],
      [6.781, 90.372],
      [3.41, 99.671],
    ])
      round(x, z, r, h)
    for (let f of both)
      for (let j = 0; j < 4; j++)
        round(f * (14.237 + j * 3.861), z + 9.468 - j * 4.793, 2.677, 57.38 + 10.446 * cos(1.933 * j))
    flush(true)
  }
  function gantry(z, y, half, r) {
    // Curved service mains arch high above the pedestrian deck.
    for (let j = 0; j < 3; j++) {
      const col = [copper, cobalt, steel][j]
      const yy = y + j * r * 1.91
      conduit(
        [
          V(-half, 0, z),
          V(-half, yy - 3.277, z),
          V(-half * 0.532, yy, z),
          V(half * 0.546, yy, z),
          V(half, yy - 3.277, z),
          V(half, 0, z),
        ],
        r * (1.1 - 0.17 * j),
        col,
        12,
      )
      for (let f of both)
        for (let i = 0; i < 3; i++) {
          place(f * (i + 0.48) * half * 0.159, yy, z, [0, 0, PI / 2], () =>
            post(0, -0.112, 0, r * (1.219 - 0.17 * j), 0.263, carbon, METAL, 12),
          )
        }
    }
    for (let f of both) {
      round(half * f, z, r * 1.091, y + 2.278)
      for (let j = 0; j < 5; j++) bands(half * f, 1.018 + (j * (y - 4.517)) / 5, z, r * 1.217, iron, 12)
      post(half * f, -0.392, z, r * 1.52, 1.346, basalt, STONE, 12)
    }
    cable(V(-half, y - 3.354, z), V(half, y - 3.353, z), 1.677, 0.087, carbon, 3)
  }
  // The hoist galleries link lift shafts over the deep navigable channels.
  function gallery(p, q, depth, rich) {
    const f = q.clone().sub(p)
    const len = f.length(),
      yaw = Math.atan2(f.x, f.z)
    const n = Math.ceil(len / 3.298)
    deck((p.x + q.x) / 2, (p.z + q.z) / 2, 1.69, len * 0.5, p.y + 0.141, yaw)
    place((p.x + q.x) / 2, p.y, (p.z + q.z) / 2, yaw, () => {
      const point = (i, x, y = 0) => V(x, y, (i / n - 0.5) * len)
      box(0, 0, 0, 3.396, 0.282, len, basalt, METAL)
      for (let s of both) {
        const x = 1.521 * s
        for (let v of [-1.479, 1.156]) {
          braced(point(0, x, v), point(n, x, v), v < 0 ? 0.254 : 0.086, v < 0 ? copper : amber, METAL, 7)
        }
        for (let i = 0; i < n; i++) {
          beam(point(i, x, -1.47), point(i, x, 1.211), 0.148, 0.142, steel, METAL)
          beam(point(i, x, i % 2 ? 0 : -1.47), point(i + 1, x, i % 2 ? -1.47 : 0), 0.191, 0.191, steel, METAL)
          if (i % 2 === 0) box(x, -0.097, (i / n - 0.5) * len, 0.411, 0.298, 0.492, amber, LIGHT)
        }
        const path = cable(point(0, x, depth + 1.589), point(n, x, depth + 1.589), depth, 0.086, iron)
        if (rich)
          for (let j = 2; j < path.length - 2; j += 2) {
            const v = path[j]
            pipe([v, V(x, 0.116, v.z)], 0.047, steel, METAL, 5)
          }
      }
      if (rich) {
        for (let s of both)
          conduit(
            [
              V(s * 3.873, -1.312, -0.5 * len),
              V(s * 3.873, -1.312, -0.233 * len),
              V(s * 2.351, -2.16, -0.089 * len),
              V(s * 2.351, -2.16, 0.5 * len),
            ],
            0.419,
            patina,
            7,
          )
      }
    })
  }
  function gauge(x, z, y, yaw, size) {
    place(
      x,
      y,
      z,
      yaw,
      () => {
        place(0, 0, 0, [PI * 0.5, 0, 0], () =>
          turn(
            [
              [-1.627, 1.073],
              [-0.241, 1.092],
              [-0.126, 1.162],
              [-0.034, 1.176],
              [0.063, 1.041],
            ],
            (i, j) => (j === 3 ? carbon : copper),
            METAL,
            22,
          ),
        )
        ring(0, 0, 0.07, 1.042, 0.059, steel, METAL, 26, 6)
        for (let j = 0; j <= 32; j++)
          place(0, 0, 0.086, [0, 0, (j - 16) * 0.136], () => {
            box(0, 0.846, 0, j % 4 ? 0.025 : 0.043, j % 4 ? 0.09 : 0.18, 0.053, j < 6 ? amber : lime, LIGHT)
            if (j % 4 === 0) b.ball(0, 1.117, 0, 0.051, 0.051, 0.041, steel, METAL, 6)
          })
        place(0, 0, 0.149, [0, 0, x * 0.419], () =>
          pipe([V(0, -0.265, 0), V(0, 0.872, 0)], [0.081, 0.018], 0xe45221, LIGHT, 5),
        )
        b.ball(0, 0, 0.177, 0.14, 0.14, 0.076, steel, METAL, 9)
      },
      size,
    )
  }
  // Two former loading bays are open to the causeway. The welder faces
  // the south entrance, with a gauge repairer on the opposite quay.
  function machineShop(x, z, side) {
    const yaw = -side * 0.921,
      y = 0.183
    const boiler = side > 0,
      paint = boiler ? copper : patina
    const glow = boiler ? 0xff912e : 0x6adbca
    a.workshops.push({ x, z, a: yaw, y, k: 1, num: 1 })
    solid(x, z, 1.843, 1.174, y + 3.033, false, 0, false, yaw)
    // Grated catwalks rise over the cross-street delivery pipes. The
    // landings line up with breaks in the rails on the main causeway.
    const start = V(6.14 * side, 0, boiler ? 81.68 : 42.775)
    const end = V(x - side * 1.49, 0, z + 1.231)
    const mid = start.clone().lerp(end, 0.5)
    const span = start.distanceTo(end)
    const angle = Math.atan2(start.x - end.x, start.z - end.z)
    solid(mid.x, mid.z, 0.82, span / 2, 0.424, false, 0, false, angle)
    place(mid.x, 0, mid.z, angle, () => {
      box(0, 0.287, 0, 1.711, 0.189, span, carbon, METAL)
      const count = Math.ceil(span / 0.193)
      for (let i = 0; i < count; i++) {
        const u = ((i + 0.5) / count - 0.5) * span
        box(0, 0.398, u, 1.51, 0.052, (span * 0.79) / count, steel, METAL)
        if (i % 4 === 0) for (const q of both) box(q * 0.772, 0.455, u, 0.084, 0.026, 0.241, glow, LIGHT)
      }
      for (const q of both) box(q * 0.772, 0.388, 0, 0.111, 0.112, span, paint, METAL)
    })
    place(x, y, z, yaw, () => {
      box(0, 1.373, -0.99, 3.54, 2.746, 0.158, carbon, METAL, 0.063)
      box(0, 1.528, -0.884, 3.274, 2.058, 0.083, tint(paint, 0.62), METAL)
      for (const s of both) {
        const u = s * 1.691
        post(u, 0, -0.923, 0.124, 2.794, steel, METAL)
        post(u, 0, 0.936, 0.072, 2.516, steel, METAL)
        box(u, 0.414, 0, 0.094, 0.828, 1.906, paint, METAL)
        beam(V(u, 2.133, 0.93), V(u, 2.752, 0.233), 0.071, 0.084, copper, METAL)
        for (let i = 0; i < 5; i++) {
          const x = s * (0.591 + i * 0.226)
          post(x, 0.64, -0.786, 0.067, 1.866, i % 2 ? steel : carbon, METAL, 7)
          post(x, 1.042 + 0.091 * (i % 3), -0.786, 0.081, 0.153, paint, METAL, 7)
        }
        conduit([V(u, 0, -0.629), V(u, 2.583, -0.627), V(s * 0.296, 2.583, -0.627)], 0.089, paint, 7)
      }
      // Barrel-vaulted zinc roof with standing seams and a rolled gutter.
      const sheet = line(24, (t, i) =>
        line(9, (q) =>
          V((t - 0.5) * 4.049, 2.651 + 0.361 * sin(PI * q) - 0.139 * q + 0.031 * (i % 2), q * 2.83 - 1.304),
        ),
      )
      b.skin(sheet, (i, j) => tint(steel, j % 2 ? 0.93 : 1.137), METAL, true, false)
      for (let j = 0; j <= 24; j += 4) pipe(sheet[j], 0.041, paint, METAL, 5)
      pipe(
        sheet.map((r) => r.at(-1)),
        0.082,
        carbon,
        METAL,
        7,
      )
      box(0, 2.388, 1.327, 3.854, 0.249, 0.17, paint, METAL, 0.036)
      for (let k = -1; k <= 1; k++) box(1.197 * k, 2.362, 1.425, 1.128, 0.061, 0.043, glow, LIGHT)
      cable(V(-1.703, 2.516, 1.099), V(1.703, 2.516, 1.099), 0.32, 0.028, carbon)
      cloth(-side * 1.476, 2.33, 1.42, 0.563, 0.976, paint, 19)
      box(0, 0.448, 0.769, 3.45, 0.897, 0.699, carbon, METAL, 0.049)
      box(0, 0.932, 0.779, 3.628, 0.134, 0.87, steel, METAL, 0.059)
      for (let i = -1; i <= 1; i++)
        for (let j = 0; j < 3; j++) {
          box(i * 1.104, 0.191 + 0.251 * j, 1.138, 1.065, 0.219, 0.069, j === 2 ? paint : blue, METAL, 0.024)
          box(i * 1.104, 0.214 + 0.251 * j, 1.191, 0.342, 0.041, 0.048, steel, METAL)
        }
      // Keep the space behind the bench and above the anvil unobstructed.
      box(0, 1.034, 0.829, 0.657, 0.07, 0.372, carbon, METAL)
      pipe([V(-0.251, 1.111, 0.84), V(0.22, 1.111, 0.764)], 0.039, copper, METAL, 6)
      box(0.214, 1.118, 0.776, 0.101, 0.099, 0.272, iron, METAL, 0.016)
      if (boiler) {
        post(-1.113, 1, 0.727, 0.313, 0.563, paint, METAL)
        post(-1.113, 1.492, 0.727, 0.339, 0.133, carbon, METAL)
        post(-1.113, 1.624, 0.727, 0.291, 0.031, glow, LIGHT)
        for (let i = -2; i <= 2; i++) box(-1.113 + i * 0.101, 1.302, 1.022, 0.036, 0.232, 0.057, glow, LIGHT)
        for (let i = 0; i < 4; i++) {
          const u = 0.671 + i * 0.226
          post(u, 1, 0.783, 0.093, 0.37 + 0.092 * i, steel, METAL, 8)
          post(u, 1.264 + 0.092 * i, 0.783, 0.111, 0.094, copper, METAL, 8)
        }
        gauge(0.986, -0.512, 1.959, 0, 0.329)
      } else {
        for (const s of both) {
          const u = s * 1.029
          post(u, 1, 0.77, 0.226, 0.312, paint, METAL)
          gauge(u, 1.036, 1.423, 0, 0.212)
          ring(u, 1.875, -0.539, 0.354, 0.047, rust, METAL, 16, 5)
          for (let j = 0; j < 3; j++)
            place(u, 1.875, -0.539, [0, 0, (j * PI) / 3], () =>
              box(0, 0, 0, 0.049, 0.714, 0.052, copper, METAL),
            )
          b.ball(u, 1.875, -0.528, 0.093, 0.093, 0.091, steel, METAL, 7)
        }
      }
    })
  }
  function causeway() {
    box(0, -0.197, 35, 12.863, 0.523, 170.329, carbon, METAL)
    for (let j = -23; j <= 61; j++) {
      box(0, 0.038, j * 1.939, 12.104, 0.087, 1.883, tint(0x69717a, rnd(0.827, 1.024)), METAL)
      for (let f of both) {
        box(f * 4.417, 0.087, j * 1.939, 0.091, 0.022, 1.887, j % 4 ? amber : iron, METAL)
        if (j % 2 === 0) {
          for (let i = 0; i < 6; i++)
            box(f * 5.287, 0.081, j * 1.939 + i * 0.282 - 0.743, 1.034, 0.073, 0.138, carbon, METAL)
        }
      }
    }
    for (let f of both) {
      for (let i = 0; i < 3; i++)
        box(f * (1.984 + i * 0.154), 0.089, 35, 0.056, 0.059, 170.226, i === 1 ? carbon : steel, METAL)
      for (let j = 0; j < 8; j++) {
        const z = -32.524 + j * 19.714
        const x = 6.131 * f
        solid(x, z + 6.409, 0.119, 6.409, 1.429)
        for (let i = 0; i < 5; i++) {
          const t = z + i * 3.197
          box(x, 0.697, t, 0.181, 1.471, 0.175, carbon, METAL)
          box(x, 1.407, t, 0.189, 0.178, 0.181, amber, LIGHT)
        }
        for (let h of [0.624, 1.287]) pipe([V(x, h, z), V(x, h, z + 12.818)], 0.076, rust, METAL, 6)
        conduit([V(x, 0, z + 0.31), V(x, 4.044, z + 0.31), V(x - f * 1.142, 4.044, z + 0.31)], 0.089, steel)
        box(x - 0.942 * f, 3.944, z + 0.31, 0.794, 0.163, 0.501, iron, METAL)
        box(x - 0.942 * f, 3.858, z + 0.31, 0.59, 0.049, 0.309, 0xffa646, LIGHT)
        if (j % 2 === 0) cloth(x, 3.737, z + 0.76, 1.091, 1.843, patina, 4)
      }
      for (const z of [-35, 4, 43, 82, 121]) {
        const width = z === 121 ? 188 : 289
        const x = f * (3.174 + width * 0.25)
        box(x, -0.11, z, width * 0.5 - 6.317, 0.413, 6.424, basalt, METAL)
        for (let s of both) {
          box(x, 0.111, z + s * 3.044, width * 0.5 - 6.32, 0.074, 0.237, steel, METAL)
          pipe(
            [V(7 * f, 0.049, z + s * 3.526), V(f * (width * 0.5), 0.049, z + s * 3.526)],
            0.342,
            s === 1 ? patina : copper,
            METAL,
            7,
          )
        }
      }
      for (let j = 0; j < 47; j++) {
        const width = rnd(0.198, 0.714),
          x = rnd(7.312, 15.81) * f,
          z = rnd(-31, 116)
        box(x, 0.034, z, width, 0.009, rnd(0.084, 0.329), j % 3 ? 0x295a71 : 0x9d522c, WATER)
      }
    }
  }
  post(0, -0.452, 0, 195, 0.48, 0x294757, WATER, 84)
  reservoir()
  causeway()
  for (let f of both) {
    turbine(f * 18, 8, -f * 0.626, 1.217)
    turbine(f * 40, -94, (f * PI) / 2, 1.131)
    for (let [x, z, r, h, t] of [
      [26, 29, 9.62, 48, 1],
      [32, 61, 11.421, 67, 0],
      [22, 92, 7.672, 56, 4],
      [33, -15, 8.774, 43, 3],
      [36, -37, 8.24, 75, 1],
    ]) {
      h *= rnd(0.914, 1.18)
      tower(x * f, z, r, h, (-f * PI) / 2, 2, t)
    }
    const anchor = new Map()
    for (let i = 0; i < 5; i++) {
      const x = 54.6 + i * 25.232
      for (let j = -6; j <= 6; j++) {
        const z = j * 24.281 + 13.566 * (i % 2)
        if (Math.hypot(x, z) > 164.213) continue
        const rad = rnd(6.527, 10.863),
          h = rnd(34, 66) + i * 10 + rnd(0, 19)
        const u = (x + rnd(-2, 2)) * f,
          v = z + rnd(-2.374, 2.376)
        post(u, -0.336, v, rad + 2.945, 0.649, basalt, METAL, 16)
        tower(u, v, rad, h, (-f * PI) / 2, i === 0 || j % 3 === 0 ? 1 : 0, Math.floor(rnd(0, 4.99)))
        anchor.set(i + ',' + j, { u, v, h })
        const previous = anchor.get(i - 1 + ',' + j)
        if (previous && (i + j) % 3 === 0) {
          const h = Math.min(previous.h, anchor.get(i + ',' + j).h) * 0.398
          gallery(V(u, h, v), V(previous.u, h, previous.v), 7.286, false)
        }
        if (previous && j % 3 === 0)
          for (let k = 0; k < 3; k++) {
            const y = 14.75 + k * 1.724 + 4 * i
            conduit(
              [
                V(u, y, v),
                V(u - f * 13, y + 1.27, v),
                V(u - f * 13, y + 1.27, previous.v),
                V(previous.u, y + 1.27, previous.v),
              ],
              0.713,
              k % 2 ? iron : patina,
              7,
            )
          }
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = f * (8.4 + i * 12.67)
      tower(x, -125 - rnd(-11, 11), 5.8, rnd(73, 116), 0, 1, i)
      if (i > 0) tower(x, 132 + rnd(-8, 8), 6.37, rnd(23, 56), PI, 1, i)
    }
    for (let [x, z, u, v, h] of [
      [22, 92, 32, 61, 24],
      [32, 61, 26, 29, 17],
      [26, 29, 33, -15, 22],
      [36, -37, 33, -15, 13],
      [36, -37, 0, -73, 28],
      [22, 92, 54.6, 96, 11],
    ]) {
      gallery(V(f * x, h, z), V(f * u, h, v), 7.824, true)
    }
    for (let [x, z, y, yaw, r] of [
      [26, 29, 10.329, 0.59, 2.291],
      [32, 61, 15.711, 0.961, 3.44],
      [33, -15, 8.832, 0.922, 2.524],
    ]) {
      const R = x === 26 ? 8.576 : x === 32 ? 11.235 : 7.874
      gauge(f * (x - R * sin(yaw)), z + R * cos(yaw), y, -f * yaw, r)
    }
    // The southern pump yards and service goods lift.
    for (let j = 0; j < 4; j++) {
      const z = 24 + j * 16.36,
        x = 11.6 * f
      pier(x, z, 6.57, 9.264, basalt, 0.183, METAL)
      const workshop = j === (f > 0 ? 3 : 1)
      if (workshop) machineShop(x - f * 0.452, z - 2.139, f)
      else
        for (let k = 0; k < 4; k++) {
          crate(
            f * (10.212 + (k % 2) * 1.6),
            0.171,
            z + Math.floor(k / 2) * 1.616 - 2.67,
            1.469,
            1.437,
            1.38,
            k % 3 ? blue : copper,
            METAL,
          )
        }
      post(x, 0.139, z + 2.128, 1.46, 2.76, steel, METAL, 16)
      for (let y of [0.413, 2.526]) bands(x, y, z + 2.128, 1.498, carbon, 14)
      conduit(
        [
          V(x, 2.906, z + 2.128),
          V(x, 5.377, z + 2.128),
          V(f * 21, 5.377, z + 2.128),
          V(f * 21, 0.8, z + 2.128),
        ],
        0.284,
        copper,
        8,
      )
      gauge(x, z + 3.563, 1.463, 0, 0.873)
      if (!workshop) solid(x, z - 2.1, 1.611, 1.495, 1.62)
      round(x, z + 2.128, 1.562, 2.922)
    }
  }
  for (let z of [-29.44, 25.74, 69.116]) {
    const y = z > 45 ? 27.241 : z > 0 ? 34.141 : 42.684
    gantry(z, y, 14.671, 1.149)
  }
  for (let j = 0; j < 9; j++) {
    const h = rnd(20.3, 36.73)
    const onTower = () => (rnd() < 0.72 ? V(rnd(28, 36), h, rnd(56, 65)) : V(rnd(23, 29), h, rnd(27, 31)))
    const p = onTower(),
      q = onTower()
    p.x = -p.x
    q.y += 1.482
    cable(p, q, rnd(5.19, 8.35), 0.061, iron)
  }
  return { x: 0, z: 82, yaw: 0.006, pitch: -0.241 }
}
