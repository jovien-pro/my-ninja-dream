import {
  V,
  array,
  PI,
  TAU,
  sin,
  cos,
  tint,
  mix,
  WOOD,
  WATER,
  CLOTH,
  METAL,
  GOLD,
  STONE,
  CLIFF,
} from './geo.js'
import { both, gold, red, paper, line } from './elementCraft.js'

const glaze = 0x218a85,
  bay = 0x23595d,
  bronze = 0xad6036,
  umber = 0x653c2d,
  amber = 0xe69142,
  deep = 0x342527,
  sand = 0xecc88c,
  clay = 0xd3874b,
  ochre = 0xc16e34
const adobe = [0xecaf6a, 0xe39c51, 0xefbc7c, 0xd78d4b, 0xe7a164, 0xe9b175]
const stripes = [red, amber, glaze, paper]
export function suna(a) {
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
    round,
    radial,
    beam,
    lantern,
    seal,
    cloth,
    cable,
    pail,
    pennants,
    flush,
  } = a
  const fronts = [],
    shops = []
  function hood(y, r, c, band) {
    turn(
      [
        [y - 0.23, r * 0.919],
        [y - 0.142, r * 1.028],
        [y + 0.21, r * 1.037],
        [y + 0.39, r * 0.974],
        [y + 0.41, 0.98 * r],
      ],
      (i, j) => (j === 1 ? band : c),
      14,
      24,
    )
  }
  function chimney(x, y, z, k) {
    place(
      x,
      y,
      z,
      0,
      () => {
        turn(
          [
            [0, 0.541],
            [2.011, 0.38],
            [2.363, 0.45],
            [2.681, 0.387],
            [2.746, 0.313],
            [2.61, 0.268],
          ],
          (i, j) => (j === 2 ? glaze : clay),
          14,
          10,
        )
        post(0, 2.638, 0, 0.3, 0.061, deep, STONE, 10)
      },
      k,
    )
  }
  function portal(w, h, c = umber) {
    const f = line(12, (t) => V(-0.5 * w * cos(PI * t), h - w * 0.5 + w * 0.5 * sin(PI * t), 0))
    const shape = [V(-w * 0.5, 0, 0), ...f, V(w * 0.5, 0, 0)]
    for (let j = 1; j < shape.length - 1; j++) b.tri(shape[0], shape[j], shape[j + 1], deep, WOOD)
    pipe(shape, 0.184, c, 14, 6)
    for (let f of both) {
      box(f * 0.207 * w, h * 0.386, 0.036, w * 0.397, h * 0.746, 0.118, 0x844425, WOOD)
      for (let t of [0.144, 0.544])
        box(f * w * 0.217, h * t, 0.16, w * 0.407, 0.173, 0.173, bronze, METAL, 0.021)
      ring(f * w * 0.12, h * 0.376, 0.228, 0.14, 0.037, gold, GOLD, 12, 5)
    }
  }
  // Recesses have a maximum radius at their centre, with a projecting
  // elliptical ceramic surround and deep-shadowed timber crosspieces.
  function eye(w, h, c, quality, façade = false) {
    if (!quality) {
      const edge = line(façade ? 7 : 10, (t) => V(w * sin(t * TAU), h * cos(t * TAU), 0.151))
      for (let i = 1; i < edge.length; i++) b.tri(edge[i - 1], edge[i], V(0, 0, 0.065), deep, STONE)
      const rim = edge.map((p) => V(p.x * 1.133, p.y * 1.113, -0.151))
      b.skin([edge, rim], c, STONE, true, false)
      if (!façade) box(0, 0, 0.136, 0.096, h * 1.976, 0.068, umber, WOOD)
      return
    }
    const n = quality ? 14 : 9
    b.place(0, 0, 0, [PI * 0.5, 0, 0], () =>
      b.lathe(
        0,
        0,
        0,
        [
          [-0.42, w * 1.115, h * 1.115],
          [0.021, w, h],
          [0.164, w * 0.859, h * 0.857],
          [0.065, w * 0.732, h * 0.724],
        ],
        (i, j) => (j === 3 ? 0x293734 : c),
        STONE,
        n,
      ),
    )
    if (quality) {
      const rows = line(12, (t) => V(w * 0.921 * sin(t * TAU), h * 0.921 * cos(t * TAU), 0.141))
      pipe(rows, 0.049, tint(c, 0.73), 14, 5)
      box(0, 0, 0.16, 0.084, h * 1.577, 0.091, umber, WOOD)
      box(0, 0, 0.16, w * 1.597, 0.097, 0.083, umber, WOOD)
    }
  }
  // Splayed reveals cut into the sunward face. Slatted shutters and
  // recessed glass share a single outline, even on the smallest towers.
  function screen(style, frame, trim, near, bars, light) {
    const w = style === 3 ? 0.46 : style === 2 ? 1.013 : 0.724
    const h = style === 2 ? 0.723 : style === 4 ? 1.113 : 0.994
    const path =
      style === 4
        ? [
            [-1, -1],
            [-0.747, 0.778],
            [0, 1.119],
            [0.747, 0.778],
            [1, -1],
          ]
        : style === 2
          ? [
              [-1, -1],
              [-1, 0.61],
              [-0.684, 0.962],
              [0.684, 0.962],
              [1, 0.61],
              [1, -1],
            ]
          : [
              [-1, -1],
              [-1, 0.255],
              [-0.79, 0.672],
              [0, 1.22],
              [0.79, 0.672],
              [1, 0.255],
              [1, -1],
            ]
    const outline = (scale, z) => path.map(([u, v]) => V(u * w * scale, v * h * scale, z))
    const glass = outline(1, 0.123)
    const rim = outline(1.194, 0.197)
    b.skin([glass, rim, outline(1.253, -0.311)], (i, j) => (j ? frame : trim), 14, !near)
    for (let i = 1; i < glass.length - 1; i++)
      b.tri(glass[0], glass[i], glass[i + 1], light ? 0xd28348 : 0x273136, 14)
    if (!bars) return
    const strip = (x, y, w, h, c, z = 0.15) =>
      b.face(V(x - w, y - h, z), V(x + w, y - h, z), V(x + w, y + h, z), V(x - w, y + h, z), c, WOOD)
    strip(0, -0.021, 0.067, h * 0.984, umber)
    strip(0, 0.176 * h, w, 0.056, near ? gold : umber, 0.161)
    if (!near) return
    if (style === 2 || style === 4) {
      for (let j = 0; j < 4; j++)
        strip(0, -h * (0.871 - 0.225 * j), w * 0.927, 0.055, tint(umber, 1 + 0.167 * j), 0.18)
    } else {
      for (const side of both) strip(side * w * 0.549, -h * 0.19, 0.036, h * 0.778, umber)
    }
    box(0, -1.167 * h, 0.088, w * 2.612, 0.126, 0.543, frame, 14)
  }
  function home(x, z, r, count, angle, detail = 1, plinth = 0) {
    // All choices are derived from the parcel, keeping the global sequence
    // of lots, chimney heights and objects at the thresholds untouched.
    const key = Math.floor(Math.abs(21711 * sin(x * 2.816 + z * 9.553)))
    const model = Math.abs(x) === 17 ? (x > 0 ? 2 : 1) : x === 15 ? 3 : key % 6
    const colour = pick(adobe),
      paint = pick([bronze, glaze, amber, umber])
    const c = [colour, 0xd78e58, 0xf5c384, 0xf1d1a2, 0xbc6c3e, 0xe29d64][model]
    const band = [paint, 0x964632, 0x1d7b79, 0x355468, 0x834227, 0x98803c][model]
    const y = count * 3.692 + 1.66
    const rich = detail === 2,
      n = rich ? 24 : detail ? 16 : 12
    const rise = rnd(0.53, 1.33),
      fat = rnd(0.142, 0.322)
    const width = (t) => r * (0.78 + fat * sin(PI * t) ** 0.72 + 0.047 * cos(t * 1.5 * PI))
    const word = [6, 12, 16, 19, 21, 5][model]
    if (!plinth) a.doorway(x, z, angle, width(2.16 / y) + 1, rich ? word : undefined)
    if (rich && !plinth && z > 0) fronts.push({ x, z, angle, r, depth: width(4 / y) + 1.201 })
    const cap = (t) => y + rise * 2.166 * (1 - t * t)
    // Keep the walkable roof envelope, changing the taper of the shoulders.
    const shell = (t) =>
      width(t) +
      r *
        Math.max(0, t - 0.425) *
        ([0, 0.076, -0.049, -0.142, 0.022, -0.093][model] + 0.092 * sin(4 * PI * t + model))
    const lip = shell(1)
    const levels = detail ? 12 : 9
    const profile = line(levels, (t) => [t * y, shell(t)])
    if (model === 1 || model === 4)
      profile.push([y + 0.393, 0.759 * r], [cap(0.453), 0.546 * r], [cap(0), 0.296 * r])
    else if (model === 2 || model === 3) profile.push([y + 0.118, 0.541 * r])
    else
      profile.push([y + 0.712, 0.694 * r], [cap(0.522), r * 0.534], [cap(0.301), r * 0.327], [cap(0), 0.21])
    place(x, plinth, z, angle, () => {
      turn(
        profile,
        (i, j) =>
          tint(j > levels && model !== 0 ? band : c, (j < 2 ? 0.783 : 1) + 0.044 * cos(i * 4.68 + j * 0.33)),
        STONE,
        n,
        true,
      )
      post(0, -0.331, 0, r * 0.908, 0.975, tint(ochre, 0.88), STONE, n)
      for (let f = 0; f < count; f++) {
        const v = 2.754 + 3.717 * f,
          R = shell(v / y)
        const no = rich ? (model === 3 ? 8 : 10) : detail ? (model === 3 ? 6 : 8) : 6
        const shifted = f && model % 2 && f % 2 ? PI / no : 0
        radial(
          no,
          R - 0.012,
          v,
          (i) => {
            if ((!f && !i) || (!detail && i % 3 === 2 && f % 2 === 0)) return
            const near = rich && (i < 3 || i >= no - 2)
            const shape =
              model === 0 || (model === 5 && f % 2) || (model === 1 && f === count - 1) ? 0 : model
            const slope = (shell((v - 0.13) / y) - shell((v + 0.13) / y)) / 0.26
            place(0, 0, 0, [-Math.atan(slope), 0, 0], () => {
              if (!shape) eye(rich ? 0.863 : 0.764, f ? 0.82 : 0.97, tint(c, 0.72), rich && i < 3, !detail)
              else if (shape === 3 && detail) {
                for (const s of both)
                  place(s * 0.674, 0, -0.015, 0, () =>
                    screen(shape, band, sand, false, true, (i + f) % 6 === 1),
                  )
              } else screen(shape, tint(c, 0.739), band, near, detail, (i + f + key) % 8 === 1)
            })
          },
          shifted,
        )
        if (f > 0 && (detail || f === count - 1)) {
          const level = v - 1.812
          const q = shell(level / y)
          const balcony = detail && model !== 0 && f % 2
          const eave = q + (balcony ? 0.388 : 0.141)
          // Small projecting shelves of baked clay cast hard horizontal
          // shadows and carry a thin enamel frieze underneath the windows.
          const rings = [
            [level - 0.22, q - 0.381],
            [level - 0.1, eave],
            [level + (balcony ? 0.17 : 0.077), eave],
            [level + 0.241, q - 0.379],
          ]
          b.skin(
            rings.map(([h, r]) => array(n, (i) => V(r * sin((i * TAU) / n), h, r * cos((i * TAU) / n)))),
            (i, j) => (j === 1 ? band : j === 0 ? umber : balcony ? sand : c),
            14,
            false,
          )
          if (rich && balcony) {
            radial(no * 2, eave - 0.211, level - 0.259, () => box(0, 0, 0, 0.172, 0.26, 0.731, umber, WOOD))
            for (const s of both)
              place(0, 0, 0, (s * TAU) / no, () => {
                const arch = line(8, (t) => {
                  const a = ((t - 0.5) * 4.08) / q
                  return V((q + 0.731) * sin(a), level + 0.931, (q + 0.731) * cos(a))
                })
                const bottom = arch.map((p) =>
                  V((p.x * (q + 0.332)) / (q + 0.731), level + 0.106, (p.z * (q + 0.332)) / (q + 0.731)),
                )
                b.skin([bottom, arch], (i) => (i % 2 ? band : tint(band, 0.828)), 14, false, false)
                pipe(arch, 0.068, gold, METAL, 4)
                for (let i = 0; i < 8; i += 2) {
                  const m = arch[i].clone().lerp(arch[i + 1], 0.5)
                  const foot = bottom[i].clone().lerp(bottom[i + 1], 0.5)
                  const lift = V(0, 0, 0.026)
                  b.face(
                    arch[i].clone().lerp(bottom[i], 0.5).add(lift),
                    m.add(lift),
                    arch[i + 1]
                      .clone()
                      .lerp(bottom[i + 1], 0.5)
                      .add(lift),
                    foot.add(lift),
                    paper,
                    14,
                  )
                }
              })
          }
        }
      }
      if (!detail) {
        const R = width(1.44 / y)
        place(0, 0, R + 0.079, 0, () => {
          const arch = line(7, (t) => V(-1.023 * cos(PI * t), 1.986 + 1.268 * sin(t * PI), 0))
          arch.unshift(V(-1.023, 0, 0))
          arch.push(V(1.023, 0, 0))
          for (let j = 1; j < arch.length - 1; j++) b.tri(arch[0], arch[j], arch[j + 1], deep, WOOD)
          pipe(arch, 0.132, band, 14, 4)
          box(0, 0.162, 0.065, 2.38, 0.323, 1.49, bronze)
        })
      } else {
        const w = 2.113 + r * 0.084
        place(0, 0, width(2.16 / y) + 0.129, 0, () => portal(w, 3.54, band))
        box(0, 0.248, width(2.16 / y) + 0.36, w + 0.814, 0.466, 1.237, ochre, STONE, 0.152)
        if (rich) {
          place(0, 4.117, width(4 / y) + 0.107, [0.189, 0, 0], () =>
            box(0, 0, 0, w + 1.612, 0.233, 2.759, band, 14, 0.061),
          )
          for (let f of both) {
            const u = f * (w * 0.5 + 0.421)
            post(u, 0, width(4 / y) + 1.104, 0.097, 3.913, umber, WOOD, 8)
            pail(u - f * 0.278, 0.065, width(4 / y) + 1.201, rnd(0.73, 1.66), band)
          }
          lantern(-1.217, 3.289, width(4 / y) + 1.128, 0.756)
          for (let j = -1; j <= 1; j++)
            cloth(
              j * 1.024,
              3.731,
              width(4 / y) + 1.364,
              0.983,
              0.763 + 0.124 * (model % 3),
              j && model === 3 ? paper : band,
              j === 0 ? word : null,
            )
        }
      }
      if (model === 1 || model === 4) {
        // A crenellated parapet atop the older windward towers.
        const h = model === 1 ? 1.327 : 0.837
        const battlements = array(3, (j) =>
          array(n * 2, (i) => {
            const a = (i * PI) / n
            const w = lip + (j === 0 ? 0.033 : j === 1 ? 0.203 : -0.116)
            return V(w * sin(a), j === 0 ? y - 0.55 : y + h - (i % 4 < 2 ? 0.581 : 0), w * cos(a))
          }),
        )
        b.skin(battlements, (i, j) => (j ? band : c), 14, false)
      } else if (model === 2 || model === 3) {
        const eave = lip + 0.738
        const roof = [
          [y - 0.517, lip - 0.265],
          [y - 0.082, eave],
          [y + 0.088, eave],
          [cap(0.509) + 0.121, r * 0.566],
          [cap(0.18) + 0.091, r * 0.298],
          [cap(0) + 0.064, 0.084],
        ]
        b.lathe(
          0, 0, 0, roof,
          (i, j) => (j === 0 ? umber : j === 1 ? gold : i % 4 === 0 ? tint(band, 1.337) : band),
          14,
          n,
          (point, a, j) => {
            if (j === 1 || j === 2) point.y += 0.167 * cos(a * 4)
          },
          false,
        )
      } else if (detail || model === 5) hood(y - 0.11, r * 0.843, clay, band)
      if (rich) radial(12, lip, y - 0.223, () => box(0, -0.321, 0, 0.263, 0.432, 1.022, umber, WOOD))
      if (detail) {
        const stacks = rich ? 3 : 2
        for (let j = 0; j < stacks; j++) {
          const k = rnd(1.09, 1.78)
          const q = j - (stacks - 1) / 2
          if ((model === 3 || model === 1) && j === 0) {
            // Breezecatcher, open to the prevailing wind with dark louvers.
            place(-r * 0.324, y, -0.132 * r, 0, () => {
              turn(
                [
                  [0, 1.103],
                  [k * 2.911, 0.817],
                  [k * 3.013, 1.154],
                  [k * 4.367, 1.074],
                  [k * 4.485, 1.244],
                  [k * 4.698, 0.782],
                ],
                (i, l) => (l === 2 ? deep : l === 3 ? band : c),
                14,
                8,
                false,
              )
              radial(8, 1.045, k * 3, () => box(0, 0.706 * k, 0, 0.113, k * 1.436, 0.127, c, STONE))
            })
          } else if (model === 2 || model === 5) {
            if (j === 0) {
              const h = cap(0)
              post(0, h - 0.232, 0, 0.093, 4.111, bronze, METAL, 6)
              b.skin(
                line(5, (t) => [
                  V(2.69 * t, h + 3.619 - 0.46 * t, 0.29 * sin(5 * t)),
                  V(2.69 * t, h + 2.331 + 0.665 * t, 0.192 * sin(5 * t)),
                ]),
                (i, j) => (j === 1 ? paper : model === 5 ? glaze : red),
                25,
                true,
                false,
              )
            } else chimney(0.29 * r, y + 0.134, -0.221 * r + j * 0.946, k * 0.856)
          } else chimney(q * 1.584, y + r * 0.036, -0.236 * r, k * (model === 4 ? 0.863 : 1))
        }
      }
    })
    round(x, z, width(0.438) - 0.236, plinth + y * 0.733)
    round(x, z, r * 0.803, plinth + y + 0.526)
    round(x, z, r * 0.565, plinth + cap(0.415))
    round(x, z, r * 0.286, plinth + cap(0))
    flush()
  }
  // Fluted sandstone and layers of softer, undercut rock are generated
  // from a common stratigraphy so ledges line up around each outcrop.
  function butte(x, z, w, h, depth, c, quality) {
    const n = quality ? 26 : 14
    const offset = rnd(0, 6.27)
    const profile = [
      [0, 1.127],
      [0.135, 1],
      [0.27, 0.982],
      [0.308, 0.923],
      [0.333, 0.936],
      [0.369, 0.891],
      [0.449, 0.881],
      [0.501, 0.933],
      [0.522, 0.916],
      [0.581, 0.793],
      [0.695, 0.747],
      [0.741, 0.757],
      [0.759, 0.813],
      [0.811, 0.737],
      [0.972, 0.72],
      [1, 0.632],
      [1.026, 0.513],
      [1.061, 0.274],
      [1.069, 0.084],
    ]
    const strata = profile.map(([u, r], j) =>
      array(n, (i) => {
        const a = (TAU * i) / n
        const erosion =
          r *
          (0.971 +
            0.091 * sin(3 * a + offset + u * 1.21) +
            0.073 * sin(7 * a + 0.292 * u) +
            0.059 * cos(13 * a + offset + 0.213 * u))
        return V(
          x + w * (erosion * sin(a) + u * 0.146 * cos(offset)),
          h * (u + 0.029 * cos(a * 3 + offset) + 0.012 * sin(a * 7) + 0.008 * cos(u * 18 + offset)) -
            0.681 -
            (j === 0 ? 3.5 : 0),
          z + depth * erosion * cos(a),
        )
      }),
    )
    strata.push(array(n, () => V(x + 0.16 * w * cos(offset), h * 1.072 - 0.65, z)))
    b.skin(
      strata,
      (i, j) =>
        tint(
          c,
          (1 + 0.054 * cos(i * 3.51)) *
            (j === 4 || j === 8 || j === 13 ? 0.704 : j === 5 || j === 12 ? 0.917 : 1),
        ),
      CLIFF,
      !quality,
    )
    const maxRadius = Math.min(w, depth)
    round(x, z, 0.875 * maxRadius, h * 0.49)
    round(x, z, 0.742 * maxRadius, h * 0.815)
    round(x, z, 0.621 * maxRadius, h * 0.99)
    round(x + 0.107 * w * cos(offset), z, 0.416 * maxRadius, h * 1.043)
  }
  function windOrgan(x, z, size, s) {
    // Weathered wind scoops with brass sounding tubes and a four-armed
    // collector set into a foot of glazed clay.
    const k = size
    place(
      x,
      0,
      z,
      -s * 0.563,
      () => {
        turn(
          [
            [0, 3.167],
            [0.538, 3.216],
            [1.266, 2.876],
            [1.356, 2.616],
            [2.367, 2.352],
            [2.751, 1.816],
            [10.61, 1.454],
            [11.742, 1.312],
          ],
          (i, j) => (j % 3 === 1 ? glaze : clay),
          STONE,
          16,
        )
        for (let j = -3; j <= 3; j++) {
          const y = 13.526 - j * 0.976,
            x = j * 0.676
          b.lathe(
            x,
            1.718,
            1.182,
            [
              [0, 0.331],
              [y * 0.86, 0.235],
              [y, 0.294],
              [y + 0.238, 0.368],
              [y + 0.387, 0.29],
              [y + 0.39, 0.257],
              [y + 0.119, 0.19],
            ],
            (i, k) => (k === 2 ? gold : k > 3 ? deep : bronze),
            METAL,
            12,
            (p, a, k) => {
              if (k >= 2) p.y += 0.286 * cos(a)
            },
          )
          for (let d of [4, 8.885, 11.1]) if (d < y) post(x, d, 1.182, 0.329, 0.152, glaze, 14, 10)
        }
        post(0, 9.3, 0, 0.412, 12.063, umber, WOOD, 10)
        for (let i = 0; i < 5; i++) {
          place(0, 19.316, 0.614, [0, 0, (TAU * i) / 5 + 0.247 * s], () => {
            beam(V(0, 0, 0), V(0.07, 5.138, 0.262), 0.172, 0.146, umber)
            const rows = line(5, (t) => [
              V(0.031, 0.908 + 4.034 * t, 0.16),
              V(1.022 + 0.829 * t, 0.79 + 4.037 * t, 0.102 + 0.903 * t),
            ])
            b.skin(rows, (i, j) => (j === 3 ? red : paper), CLOTH, true, false)
            pipe(
              rows.map((r) => r[1]),
              0.033,
              umber,
              WOOD,
              5,
            )
          })
        }
        b.ball(0, 19.31, 0.861, 0.619, 0.62, 0.48, gold, GOLD, 10)
      },
      k,
    )
    round(x, z, 2.617 * k, 2.19 * k)
    round(x, z, 1.686 * k, 12.161 * k)
  }
  function seat() {
    const x = 6,
      z = -37
    a.doorway(x, z, -0.112, 19.82, 'office', 'Palais du Kazekage', 0.35)
    place(x, 0, z, -0.112, () => {
      // The central ochre orb and scalloped lower ring of chambers.
      turn(
        [
          [0, 18.424],
          [1.346, 18.37],
          [1.86, 17.063],
          [5.53, 16.87],
          [6.76, 16.221],
          [10.733, 14.57],
          [11.311, 13.71],
        ],
        (i, j) => (j === 1 || j === 4 ? bronze : 0xd68143),
        STONE,
        42,
      )
      const shape = line(31, (t) => {
        const a = PI * (t * 0.747 - 0.292)
        return [18.235 + 17.894 * sin(a), 17.632 * cos(a)]
      })
      turn(
        shape,
        (i, j) => tint(0xf1af65, 1 + 0.019 * cos(i * 5.7) - 0.081 * Math.exp(-((j - 4) ** 2) / 16)),
        STONE,
        56,
      )
      const R = (y) => Math.sqrt(1 - ((y - 18.235) / 17.894) ** 2) * 17.632
      for (let y of [10.456, 16.657, 22.966, 29.168]) {
        radial(24, R(y) + 0.132, y, (j) => {
          if (j === 0 || j === 1 || j >= 23) return
          place(0, 0, 0, [-Math.asin((y - 18.235) / 17.894), 0, 0], () => eye(1.064, 1.494, 0x9e542d, true))
        })
      }
      for (const [y, c] of [
        [6.181, bronze],
        [12.414, glaze],
        [13.162, gold],
        [26.704, bronze],
        [27.308, glaze],
      ]) {
        const r = y < 7 ? 16.786 : R(y)
        const depth = y === 27.308 ? 0.693 : 0.436
        post(0, y, 0, r + 0.274, depth, c, 14, 54)
        if (y === 27.308 || y === 12.414)
          radial(42, r + 0.157, y, (j, a) => {
            place(0, -0.332, 0.079, [0.15, 0, PI * 0.25], () =>
              box(0, 0, 0, 0.515, 0.515, 0.207, gold, 14, 0.051),
            )
          })
      }
      seal(0, 19.514, 17.977, 5.343, 'suna', 0xfed48b, 0x84331e)
      for (let f of both) {
        cloth(f * 5.919, 24.329, 16.931, 1.714, 10.481, red, null, 0.634)
        box(f * 5.919, 24.406, 16.84, 2.238, 0.151, 0.22, bronze, METAL)
        turnSpire(f * 14.113, 1.482, 9.654, 12.137)
      }
      turn(
        [
          [34.172, 8.164],
          [35.284, 7.648],
          [35.661, 7.992],
          [36.037, 7.229],
          [36.321, 6.311],
          [36.954, 5.447],
          [37.711, 3.417],
          [38.324, 0.295],
        ],
        (i, j) => (j === 1 ? bronze : glaze),
        14,
        38,
      )
      radial(12, 6.361, 35.154, () => post(0, 0, 0, 0.178, 2.344, bronze, METAL, 8))
      post(0, 37.616, 0, 0.165, 5.87, bronze, GOLD, 12)
      b.ball(0, 43.616, 0, 0.548, 0.611, 0.548, gold, GOLD, 12)
      place(0, 0, 17.596, 0, () => portal(6.854, 9.272, bronze))
      for (let j = 0; j < 6; j++) {
        const scale = 1 - j * 0.041
        const d = 19.822 - j * 0.478
        box(0, 0.112 + 0.16 * j, d, 11.67 * scale, 0.241, 1.31, 0xcb8853, STONE, 0.052)
        solid(
          x + d * sin(-0.112),
          z + d * cos(-0.112),
          5.835 * scale,
          0.655,
          0.232 + 0.16 * j,
          false,
          0,
          false,
          -0.112,
        )
      }
      place(0, 10.82, 17.553, [0.17, 0, 0], () => box(0, 0, 0, 12.389, 0.642, 6.144, glaze, 14, 0.198))
      for (let j = -3; j <= 3; j++)
        cloth(j * 1.589, 9.902, 20.441, 1.526, 1.747, j === 0 ? bay : red, j === 0 ? 12 : null)
      for (let f of both) {
        post(f * 5.146, 0, 19.391, 0.261, 10.384, umber, WOOD)
        lantern(f * 4.391, 8.609, 19.217, 1.813)
      }
    })
    function turnSpire(x, z, r, h) {
      place(x, 0, z, 0, () => {
        const rows = line(12, (t) => [h * t, r * (0.711 + 0.281 * sin(t * PI))])
        rows.push([h + 0.663, r * 0.582], [h + 1.35, r * 0.514], [h + 2.812, r * 0.156])
        turn(rows, clay, STONE, 22)
        for (let y of [3.51, 8.41])
          radial(12, r * 0.949, y, (i) => {
            if (i < 4 || i > 8) eye(0.82, 1.144, umber, true)
          })
        hood(h, r * 0.794, bronze, glaze)
        for (let j = -1; j <= 1; j++) chimney(j * 1.891, h + 1.971, 0, 1.38)
      })
    }
    for (let s of both) {
      const u = x + s * 14.114 * cos(-0.112) + 1.482 * sin(-0.112),
        v = z + 1.482 * cos(-0.112) - s * 14.114 * sin(-0.112)
      round(u, v, 9.189, 10.471)
      round(u, v, 6.718, 12.784)
      round(u, v, 4.86, 14.311)
    }
    for (let i = 0; i < 24; i++) {
      const t = i * 0.061
      round(x, z, Math.max(1.14, 17.6 * cos(t)), 18.317 + 17.894 * sin(t))
    }
    round(x, z, 7.62, 36.371)
    round(x, z, 5.34, 37.361)
    round(x, z, 2.91, 38.17)
    flush(true)
  }
  function shadeShop(x, z, yaw, style) {
    shops.push({ x, z, yaw, style })
    if (style !== 3) {
      // Keep the worker behind the awning and clear of the counter.
      const px = x - 1.189 * sin(yaw),
        pz = z - 1.189 * cos(yaw)
      a.workshops.push({ x: px, z: pz, y: 0, a: yaw, k: 1, num: 1 })
      round(px, pz, 0.314, 1.732)
    }
    place(x, 0, z, yaw, () => {
      const c = [0xb83e2a, 0x177679, 0xbb682c, 0x4c4269][style]
      for (let s of both) {
        for (let f of both) post(s * 2.88, -0.129, f * 1.629, 0.104, 3.783 - 0.511 * f, umber, WOOD, 8)
        beam(
          V(-2.992, 3.656 - 0.511 * s, s * 1.633),
          V(2.992, 3.656 - 0.511 * s, s * 1.633),
          0.115,
          0.137,
          umber,
        )
        lantern(s * 2.65, 2.524, 1.54, 0.795)
      }
      const clothRows = line(8, (t) =>
        line(16, (u) =>
          V(
            6.63 * (u - 0.5),
            4.134 - 0.967 * t - 0.428 * sin(t * PI) + 0.086 * cos(41 * u) - 0.161 * sin(PI * u),
            3.857 * (t - 0.5),
          ),
        ),
      )
      b.skin(clothRows, (i, j) => (i % 4 === 0 ? paper : c), 25, true, false)
      pipe(clothRows.at(-1), 0.064, paper, 25, 5)
      box(0, 0.578, 0.283, 5.221, 1.173, 1.86, 0x805038, WOOD, 0.084)
      box(0, 1.212, 0.319, 5.617, 0.106, 2.089, sand, WOOD)
      for (let j = 0; j < 9; j++) {
        const x = (j - 4) * 0.581
        if (style === 3) {
          const y = 1.674 + 0.186 * cos(j * 3.17)
          b.ball(x, y, 0.779, 0.209, 0.266, 0.154, j % 2 ? paper : 0xd17532, STONE, 8)
          for (let f of both) b.ball(x + f * 0.08, y + 0.065, 0.923, 0.037, 0.039, 0.037, deep, STONE, 6)
          post(x, 1.258, 0.777, 0.046, y - 1.275, umber, WOOD, 7)
          pipe(
            [V(x - 0.16, y - 0.096, 0.91), V(x, y - 0.14, 0.926), V(x + 0.16, y - 0.096, 0.91)],
            0.023,
            red,
            METAL,
            4,
          )
        } else {
          pail(x, 1.266, 0.52, rnd(0.416, 0.838) * (j === 4 ? 0.31 : 1), pick([clay, glaze, amber]))
        }
      }
      for (let f of both) pail(f * 2.46, 0.01, 1.548, rnd(1.032, 1.454), c)
      for (let j = -2; j < 3; j++) cloth(j * 1.203, 3.108, 1.928, 1.169, 0.68, c, j === 0 ? 21 : null)
    })
    solid(x + 0.319 * sin(yaw), z + 0.319 * cos(yaw), 2.779, 1.02, 1.256, false, 0, false, yaw)
  }
  function oasis() {
    const x = -28,
      z = 22
    post(x, 0.015, z, 10.429, 0.416, 0xcf8653, STONE, 32)
    post(x, 0.424, z, 9.942, 0.208, 0x439297, WATER, 38)
    round(x, z, 10.36, 0.63)
    place(x, 0, z, 0, () => {
      pipe(
        line(38, (t) => V(10.169 * sin(t * TAU), 0.536, 10.169 * cos(t * TAU))),
        0.298,
        glaze,
        14,
        8,
      )
      turn(
        [
          [0.621, 3.176],
          [1.144, 3.012],
          [1.324, 2.658],
          [1.931, 2.013],
          [2.361, 1.096],
          [4.033, 0.722],
          [4.556, 1.244],
          [5.251, 2.061],
          [5.592, 2.173],
        ],
        (i, j) => (j % 3 === 1 ? glaze : sand),
        14,
        22,
      )
      radial(6, 2.059, 5.371, () => {
        const jet = line(12, (t) => V(0, 0.18 * t - 4.994 * t * t, 2.841 * t))
        pipe(jet, 0.082, 0x6abacc, WATER, 8)
      })
    })
    round(x, z, 2.381, 5.591)
    for (let j = 0; j < 5; j++) {
      const angle = (j * TAU) / 5,
        x1 = x + 11.622 * sin(angle),
        z1 = z + 11.622 * cos(angle)
      const h = rnd(8.161, 12.863)
      place(x1, 0, z1, angle, () => {
        turn(
          line(9, (t, i) => [
            h * t,
            0.226 + 0.144 * (1 - t) + 0.029 * (i % 2),
            0.255 + 0.041 * (1 - t),
            0.092 * t,
            0.839 * t * t,
          ]),
          (i) => tint(0x885738, 0.912 + 0.076 * cos(i)),
          WOOD,
          8,
          null,
        )
        for (let i = 0; i < 13; i++)
          place(0, h, 0.835, (TAU * i) / 13, () => {
            const rise = rnd(1.066, 3.97),
              length = rnd(3.008, 5.242)
            const rows = line(12, (t, k) => {
              const y = rise * sin(t * 2.59) - 1.316 * t * t
              const span = Math.max(0.017, sin(t * PI) * 0.772 * (k % 2 ? 0.785 : 1.12))
              return [
                V(-span, y - span * 0.39, t * length),
                V(0, y, t * length),
                V(span, y - span * 0.39, t * length),
              ]
            })
            b.skin(rows, i % 2 ? 0x788046 : 0x516438, CLOTH, false, false)
          })
      })
      round(x1, z1, 0.313, h)
    }
  }
  // Parcels fan out in a series of concentric courts, separated by three
  // radial passages through the natural sandstone wall.
  seat()
  windOrgan(-31, 53, 0.996, -1)
  windOrgan(31, 53, 1.063, 1)
  oasis()
  for (let f of both) {
    for (const [x, z, r, n] of [
      [14, 74, 7.1, 3],
      [22, 92, 8, 4],
      [17, 46, 6.9, 3],
      [15, 9, 6.36, 3],
      [39, -27, 8.4, 4],
      [26, -57, 8.1, 6],
      [12, -80, 9.4, 5],
    ]) {
      if (f === -1 && z === 9) continue
      home(f * x, z, r, n, -f * 1.32, 2)
    }
    for (let j = 0; j < 3; j++)
      shadeShop(f * (8.756 + j * 0.319), 55 - 17 * j, (-f * PI) / 2, (j + (f > 0 ? 1 : 0)) % 4)
    if (f === 1)
      for (let j = 0; j < 5; j++)
        shadeShop(48 + 12.7 * cos((j * TAU) / 5), -2 + 12.7 * sin((j * TAU) / 5), -PI / 2 - (j * TAU) / 5, 3)
  }
  for (let z of [29, 52, 80]) {
    const h = z === 80 ? 11.27 : 8.544
    const p = V(-11, h, z + 2),
      q = V(11, h + 1.167, z - 1.651)
    for (let v of [p, q]) {
      post(v.x, 0, v.z, 0.135, v.y + 0.211, umber, WOOD, 8)
      post(v.x, v.y - 0.883, v.z, 0.183, 0.596, glaze, 14, 8)
      round(v.x, v.z, 0.143, v.y + 0.211)
    }
    pennants(p, q, 2.259, stripes)
    cable(p.add(V(0, -0.418, 0)), q.add(V(0, -0.221, 0)), 2.952, 0.032, umber, 2)
  }
  const courts = [
    [-54, -11, 11, 0.617],
    [-46, 44, 10, 2.629],
    [44, 23, 9, -1.82],
    [57, 63, 9.4, -1.87],
    [-23, -11, 8.56, 0.965],
    [-70, 23, 10, 2.283],
    [47, -56, 9.2, -0.394],
    [51, 98, 8, -2.61],
  ]
  const blocks = []
  for (let i = 0; i < 4; i++) {
    const radius = 66 + 24 * i
    const count = Math.floor((TAU * radius) / 21.293)
    for (let j = 0; j < count; j++) {
      const a = (TAU * (j + i * 0.456)) / count
      if (Math.abs(sin(a)) * radius < 12 || (Math.abs(cos(a)) * radius < 8 && i > 1)) continue
      const x = sin(a) * radius + rnd(-2, 2),
        z = cos(a) * radius + rnd(-2, 2)
      if ((Math.abs(z) < 60 && Math.abs(x) < 67) || (Math.abs(z) < 100 && Math.abs(x) < 30)) continue
      if (blocks.some((p) => Math.hypot(x - p.x, z - p.z) < 15.8)) continue
      if (courts.some(([u, v, r]) => Math.hypot(u - x, v - z) < r + 7.86)) continue
      blocks.push({ x, z })
      const r = rnd(5.62, 8.872)
      home(x, z, r, Math.floor(rnd(2, 5.871)), PI + a, i === 0 ? 1 : i === 1 && j % 2 ? 1 : 0)
    }
  }
  for (let j = 0; j < 36; j++) {
    const angle = (j * TAU) / 36
    if (Math.min(Math.abs(sin(angle)), Math.abs(cos(angle))) < 0.163) continue
    const r = rnd(161, 170),
      x = r * sin(angle),
      z = r * cos(angle),
      h = rnd(34, 65.6)
    const c = pick([0xbe7443, 0xc17a42, 0xa65d32, 0xc98452])
    butte(x, z, 19.81, h, 20.42, c, true)
    if (j % 2) {
      const u = x * 0.882,
        v = z * 0.882
      butte(u, v, 10.78, h * 0.516, 11.637, tint(c, 1.08), false)
      home(u, v, 5.788, 3, PI + angle, 1, h * 0.51)
    }
    if (j % 3 === 0) home(x, z, 7.67, 4, PI + angle, 1, h * 1.023)
    flush()
  }
  // The caravan exchange. Canvas cut in low curves between the stakes.
  place(48, 0, -2, 0, () => {
    post(0, 0.01, 0, 9.24, 0.15, 0xc58245, STONE, 32)
    post(0, 0.16, 0, 8.29, 0.069, 0xdfa068, 14, 32)
    post(0, 0.17, 0, 0.259, 13.108, umber, WOOD)
    post(0, 12.531, 0, 0.453, 0.892, bronze, METAL)
    b.ball(0, 13.516, 0, 0.516, 0.791, 0.516, gold, GOLD, 14)
    turn(
      [
        [0.164, 1.083],
        [1.624, 1.195],
        [1.971, 0.537],
        [2.539, 0.368],
      ],
      glaze,
      14,
      12,
    )
    radial(12, 0, 0, (j, t) => {
      const h = 7.445 + 0.994 * cos(t * 3)
      const end = 7.445 + 0.994 * cos((t + TAU / 12) * 3)
      const canopy = line(10, (v) =>
        line(8, (u) => {
          const a = (u * TAU) / 12,
            r = v * (9.824 - 0.74 * sin(PI * u)) + 0.083
          const y = mix(12.761, mix(h, end, u) - 1.351 * sin(PI * u), v) - 1.161 * sin(PI * v)
          return V(sin(a) * r, y, cos(a) * r)
        }),
      )
      b.skin(
        canopy,
        (i, k) => (k === 8 ? amber : i === 3 || i === 4 ? paper : j % 2 ? red : bay),
        CLOTH,
        true,
        false,
      )
      pipe(
        canopy.map((v) => v[0]),
        0.043,
        umber,
        WOOD,
        6,
      )
      post(0, 0, 9.907, 0.14, h + 0.26, umber, WOOD, 9)
      b.ball(0, h + 0.421, 9.907, 0.183, 0.294, 0.183, bronze, METAL, 8)
      const edge = canopy.at(-1),
        fringe = edge.map((p, i) => p.clone().add(V(0, -0.353 - 0.223 * (i % 2), 0)))
      b.skin([edge, fringe], gold, CLOTH, true, false)
      lantern(0, h - 1.47, 9.242, 1.042)
      pipe([V(0, h, 9.872), V(0, h - 0.991, 9.242)], 0.044, umber)
    })
  })
  round(48, -2, 9.23, 0.158)
  round(48, -2, 0.895, 2.091)
  for (let j = 0; j < 12; j++) {
    const angle = (j * TAU) / 12
    round(48 + 9.907 * sin(angle), -2 + 9.907 * cos(angle), 0.133, 7.621 + 0.994 * cos(angle * 3))
  }
  // Short, curved, freestanding residential courtyards with a break at the gate.
  for (let [x, z, r, a] of courts) {
    home(x, z, r * 0.544, 2, a, 1)
    const arc = (t, r, y) =>
      V(x + r * sin(0.316 + t * (TAU - 0.632) + a), y, z + r * cos(0.316 + t * (TAU - 0.632) + a))
    const walls = line(36, (t) => {
      const h = 1.838 + 0.291 * sin(6.91 * t) + 0.488 * Math.abs(2 * t - 1) ** 12
      return [
        arc(t, r - 0.41, -0.09),
        arc(t, r - 0.291, h),
        arc(t, r - 0.181, h + 0.178),
        arc(t, r + 0.184, h + 0.178),
        arc(t, r + 0.293, h),
        arc(t, r + 0.429, -0.09),
      ]
    })
    b.skin(walls, (i, k) => (i === 2 ? bronze : clay), STONE, true, false)
    for (let j = 0; j <= 26; j++) {
      const v = arc(j / 26, r, 0)
      if (j === 0 || j === 26) post(v.x, 0, v.z, 0.513, 2.672, ochre, STONE, 9)
      round(v.x, v.z, 1.128, j === 0 || j === 26 ? 2.672 : 2.021)
    }
    place(x, 0, z, a, () => {
      const w = r * sin(0.316)
      const arch = line(16, (t) => V(-w * cos(PI * t), 2.651 + 2.276 * sin(PI * t), r * cos(0.316)))
      pipe(arch, 0.431, clay, STONE, 9)
      pipe(
        arch.map((p) => p.clone().add(V(0, 0.211, 0.342))),
        0.162,
        glaze,
        14,
        6,
      )
    })
  }
  flush(true)
  soukEdges(a, fronts, shops)
  return { x: -1, z: 66, yaw: -0.065, pitch: -0.144 }
}

// Ground objects are generated after the architecture, in a separate batch.
// Keep their random sequence independent of houses, shopkeepers and weather.
function soukEdges({ b, place, box, pipe, post }, fronts, shops) {
  let state = 42876
  function range(a = 0, d = 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return a + (d - a) * (state / 4294967296)
  }
  const tone = (colors) => colors[Math.floor(range(0, colors.length))]
  const spiral = 2.39996323
  const stoneColors = [0x976646, 0xc0864e, 0xdab281, 0xad7153, 0xcd9865]
  const grassColors = [0xc99445, 0x93933e, 0xc5a75f, 0xe3bb60, 0xbe853d]
  const leafColors = [0x657947, 0x708849, 0x8c9541, 0x487260, 0x8b994e]
  const radial = (a, r, y) => V(r * sin(a), y, r * cos(a))
  function tex(u, v) {
    b.uvs ??= []
    while (b.uvs.length < (b.p.length / 3) * 2) b.uvs.push(0, 0)
    b.uvs.push(u, v)
  }
  // An asymmetrical lee slope drifts against the masonry and ends below
  // grade. Its vertices sample the same sand material as the street margins.
  function drift(x, z, w, d, h, yaw) {
    const phi = range(0, TAU)
    place(x, 0, z, yaw, () => {
      const rows = [
        [1, -0.078, 0],
        [0.74, h * 0.25, 0.052],
        [0.44, h * 0.71, 0.18],
        [0.16, h * 0.98, 0.357],
      ]
      const n = 11
      const start = b.p.length / 3
      for (const [r, y, u] of rows) {
        for (let i = 0; i < n; i++) {
          const a = (TAU * i) / n
          const v = r * (1 + 0.114 * sin(3 * a + phi) + 0.097 * cos(5 * a))
          const Y = y * (1 + 0.084 * cos(2 * a + phi))
          const X = w * (v * sin(a) + u),
            Z = d * (v * cos(a) + 0.11 * u * sin(phi))
          const normal = V(((0.87 * r * h) / w) * sin(a), 1, ((1.8 * r * h) / d) * cos(a)).normalize()
          tex(10, 1)
          b.add(V(X, Y, Z), normal, 0xe5b376, 19)
        }
      }
      const top = b.p.length / 3
      tex(10, 1)
      b.add(V(w * 0.387, h * 1.022, d * 0.03), V(0, 1, 0), 0xe5b376, 19)
      for (let j = 0; j < rows.length; j++)
        for (let i = 0; i < n; i++) {
          const a = start + j * n + i,
            k = start + j * n + ((i + 1) % n)
          if (j === rows.length - 1) b.idx.push(a, k, top)
          else b.idx.push(a, k, k + n, a, k + n, a + n)
        }
    })
  }
  function grit(x, z, w, d, count, scale = 1) {
    for (let i = 0; i < count; i++) {
      const radius = range(0.021, 0.116) * scale * (i < 2 ? 1.54 : 0.75)
      const u = x + w * range(-1, 1),
        v = z + d * range(-1, 1),
        a = range(0, TAU)
      const c = tone(stoneColors)
      const ring = array(5, (j) => {
        const angle = a + (TAU * j) / 5
        return V(
          u + sin(angle) * radius * range(0.69, 1.19),
          range(-0.041, -0.015),
          v + cos(angle) * radius * range(0.53, 0.87),
        )
      })
      const peak = V(u + radius * 0.17, radius * range(0.22, 0.71), v + radius * 0.15)
      for (let j = 0; j < 5; j++) b.tri(ring[j], ring[(j + 1) % 5], peak, tint(c, range(0.85, 1.14)), STONE)
    }
  }
  function tuft(x, z, k, agave = false) {
    const phase = range(0, TAU)
    const col = agave ? tone(leafColors) : tone(grassColors)
    const count = agave ? 16 : 21
    place(x, 0, z, phase, () => {
      for (let i = 0; i < count; i++) {
        const a = i * spiral + range(-0.17, 0.17)
        const f = i / count
        const reach = k * (agave ? 0.51 : 0.32) * (1 - 0.73 * f) * range(0.75, 1.25)
        const h = k * (agave ? 0.73 : 0.51) * (0.33 + 0.75 * f) * range(0.6, 1.15)
        const half = k * (agave ? 0.086 : 0.022) * range(0.69, 1.23)
        const c = tint(col, range(0.76, 1.23))
        if (!agave && k < 0.815 && i % 4 === 0) continue
        const arm = V(cos(a), 0, -sin(a))
        const bend = radial(a, 0.56 * reach, h * (agave ? 0.74 : 0.83))
        const tip = radial(a + 0.074, reach, h)
        const root = radial(a, reach * 0.167, -0.067)
        const n = radial(a, -0.716, 0.69).normalize()
        const first = b.p.length / 3
        function point(p, width, u, t, color) {
          tex(u, t)
          b.add(p.clone().addScaledVector(arm, width * half), n, color, 18)
        }
        point(root, -0.5, 0, 0, tint(c, 0.44))
        point(root, 0.5, 1, 0, tint(c, 0.53))
        point(bend, -1, 0, 0.53, tint(c, 0.94))
        point(bend, 1, 1, 0.53, c)
        if (agave) {
          const fold = bend.clone().addScaledVector(n, 0.041 * k)
          point(fold, 0, 0.5, 0.53, tint(c, 1.12))
          point(tip, 0, 0.5, 1, 0xe2b955)
          for (const j of [0, 1]) {
            const edge = first + j
            b.idx.push(edge, edge + 2, first + 4, edge + 2, first + 5, first + 4)
          }
          b.idx.push(first, first + 1, first + 4)
        } else {
          point(tip, 0, 0.5, 1, tint(c, 1.41))
          b.idx.push(
            first,
            first + 1,
            first + 2,
            first + 1,
            first + 3,
            first + 2,
            first + 2,
            first + 3,
            first + 4,
          )
        }
      }
      if (agave && range() < 0.53) {
        const y = k * range(0.65, 1.05)
        pipe([V(0, 0, 0), V(0.09, y * 0.7, 0.02), V(0.17, y, 0)], 0.017 * k, col, WOOD, 4)
        for (let i = 0; i < 6; i++) {
          const v = i * spiral
          const start = V(0.157 - 0.014 * i, y - i * 0.043 * k, 0)
          const end = start.clone().add(radial(v, 0.086 * k, 0.081 * k))
          pipe([start, end], [0.035 * k, 0.016 * k], i % 2 ? 0xf9aa27 : 0xd24519, 14, 4)
        }
      }
    })
  }
  function clump(x, z, k, green) {
    if (green) tuft(x, z, k, true)
    for (let j = 0; j < 3; j++) {
      const dx = range(-0.39, 0.39) * k,
        dz = range(-0.34, 0.34) * k
      tuft(x + dx, z + dz, k * range(0.44, 0.94))
    }
    grit(x, z, 0.614 * k, 0.514 * k, 11, k)
  }
  // Worn chamfers and uneven bedding soften the kerb. Break it at shop
  // thresholds and cross streets rather than running a rail down the road.
  function kerb(side, z, length, end) {
    const x = side * range(4.434, 4.478)
    const height = range(0.065, 0.121) + (end ? 0.072 : 0)
    const w = range(0.109, 0.13)
    const d = length * 0.5
    const chipped = range(0.043, 0.106)
    const slope = range(-0.029, 0.026)
    const c = tone([0xd2a46a, 0xd9a670, 0xc08253, 0xbe8957])
    const ring = (y, cut) => {
      const W = w - cut,
        D = d - cut
      return [
        [-W, D - 0.046],
        [-W + 0.04, D],
        [W - 0.035, D],
        [W, D - 0.054],
        [W, -D + 0.047],
        [W - 0.038, -D],
        [-W + 0.048, -D],
        [-W, -D + chipped],
      ].map(([u, v]) => V(x + u, y + v * slope, z + v))
    }
    const crown = ring(height, 0.021)
    b.skin(
      [ring(-0.078, 0), ring(height - 0.049, 0), crown],
      (i, j) => tint(c, j ? 1.066 : 0.826),
      STONE,
      false,
    )
    for (let j = 1; j < 7; j++) b.tri(crown[0], crown[j], crown[j + 1], c, STONE)
  }
  for (const s of both) {
    for (const [a, d] of [
      [-8.6, -4.2],
      [1, 5.9],
      [8.6, 11.4],
      [17.71, 19.5],
      [22.77, 26.6],
      [32.5, 36.69],
      [39.61, 42.71],
      [48.71, 53.42],
      [56.58, 59.86],
      [62.29, 65.24],
      [69, 74.9],
      [83, 87.33],
      [93.7, 100.96],
    ]) {
      const start = a + range(-0.34, 0.11),
        end = d + range(-0.16, 0.41)
      const n = Math.max(2, Math.round((end - start) / 1.07))
      const stride = (end - start) / n
      for (let j = 0; j < n; j++) {
        if (j > 0 && j < n - 1 && range() < 0.14) continue
        const z = start + (j + 0.5) * stride
        kerb(s, z, stride - range(0.038, 0.081), j === 0 || j === n - 1)
      }
      const z = range(start + 0.19, end - 0.16)
      const k = range(0.65, 1.14)
      grit(s * 4.936, z, 0.41, 0.731, 13, k)
      if (range() < 0.89) {
        drift(s * 4.879, z, 0.91 * k, 0.421, range(0.071, 0.148), s * 1.571)
        tuft(s * 4.771, z + 0.45 * k, 0.701 * k)
        tuft(s * 4.893, z - 0.11 * k, 0.58 * k)
      }
    }
  }
  // Merchants lay woven runners over the sand and rest fruit baskets
  // against the counter. Keep the space behind each stall free for its owner.
  function runner(color, style) {
    const W = range(1.364, 1.692)
    const length = range(0.98, 1.29)
    const F = (x, z) => V(x, 0.031 + 0.008 * cos(6 * x + z * 2) + 0.008 * sin(z * 9 + x), 1.171 + z * length)
    const strip = (x1, x2, z1, z2, c) => b.face(F(x1, z2), F(x2, z2), F(x2, z1), F(x1, z1), c, CLOTH)
    const c = style % 2 ? red : bay
    const n = 11
    // Weave each lozenge into the cloth itself to avoid overlapping faces.
    for (let j = 0; j < n; j++) {
      const x = -W + (2 * W * j) / n,
        q = -W + (2 * W * (j + 1)) / n
      strip(x, q, 0, 0.183, c)
      if (j % 2) {
        const corners = [F(x, 0.71), F(q, 0.71), F(q, 0.183), F(x, 0.183)]
        const mid = corners.map((p, i) => p.clone().lerp(corners[(i + 1) % 4], 0.5))
        for (let i = 0; i < 4; i++) b.tri(corners[i], mid[i], mid[(i + 3) % 4], c, CLOTH)
        b.face(...mid, j % 4 === 1 ? paper : gold, CLOTH)
      } else strip(x, q, 0.183, 0.71, c)
      strip(x, q, 0.71, 0.773, c)
      strip(x, q, 0.773, 0.807, paper)
      strip(x, q, 0.807, 0.914, color)
      strip(x, q, 0.914, 0.945, gold)
      strip(x, q, 0.945, 1, umber)
      for (let k = 0; k < 3; k++) {
        const u = mix(x, q, (k + 0.5) / 3),
          v = range(1.051, 1.109)
        b.face(
          F(u - 0.021, 1),
          V(u - 0.013, 0.012, F(u, v).z),
          V(u + 0.012, 0.018, F(u, v).z),
          F(u + 0.021, 1),
          paper,
          CLOTH,
        )
      }
    }
  }
  function baskets(x, z, color) {
    place(x, 0, z, 0, () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.032, 0.267],
          [0.075, 0.334],
          [0.37, 0.415],
          [0.433, 0.444],
          [0.494, 0.428],
          [0.478, 0.384],
          [0.397, 0.376],
        ],
        (i, j) => (j === 3 ? color : i % 2 ? 0xae7139 : 0xe6a751),
        WOOD,
        12,
        null,
        false,
      )
      for (let f of [0.12, 0.261, 0.385]) post(0, f, 0, 0.314 + f * 0.328, 0.031, 0x865132, WOOD, 12)
      for (let i = 0; i < 11; i++) {
        const a = i * spiral,
          r = 0.301 * Math.sqrt(i / 11)
        b.ball(
          r * sin(a),
          0.489 - r * 0.13,
          r * cos(a),
          0.098,
          0.091,
          0.102,
          i % 3 ? 0xe17920 : 0x9d3e1a,
          14,
          6,
        )
      }
    })
  }
  for (const { x, z, yaw, style } of shops)
    place(x, 0, z, yaw, () => {
      const c = [red, glaze, amber, 0x544565][style]
      const main = Math.abs(x) < 12
      if (main || style < 3) runner(c, style)
      if (main) {
        box(0, 0.224, 1.234, 5.178, 0.128, 0.081, umber, WOOD)
        for (const s of both) box(s * 1.735, 0.595, 1.239, 0.091, 1.071, 0.102, bronze, WOOD)
        baskets(x > 0 ? 1.417 : -1.417, 1.624, c)
      }
      for (const s of both) {
        drift(2.804 * s, 1.637, 0.643, 0.672, 0.096 + range(0, 0.054), range(-0.4, 0.51))
        clump(s * 3.149, 1.451, main ? 0.99 : 0.681, s * x > 0 || style === 2)
        grit(s * 2.514, 2.081, 0.57, 0.27, 9, 0.712)
        tuft(s * 2.138, 1.994, 0.6)
        if (main) {
          clump(s * 2.886, -1.689, 0.884, s * x < 0)
          drift(s * 2.514, -1.355, 1.098, 0.678, 0.161, s * 1.73)
        }
      }
    })
  for (const { x, z, angle, r, depth } of fronts)
    place(x, 0, z, angle, () => {
      for (const s of both) {
        clump(s * 2.347, depth - 0.232, range(0.813, 1.132), true)
        grit(s * 1.977, depth + 0.154, 0.302, 0.277, 8, 0.846)
        for (let j = 0; j < 4; j++) {
          const a = s * (0.646 + j * 0.572 + range(-0.083, 0.095))
          const R = r * 0.912 + range(0.047, 0.214)
          const X = R * sin(a),
            Z = R * cos(a)
          drift(X, Z, range(1.354, 2.178), range(0.773, 1.344), range(0.191, 0.372), a)
          if (j < 2 || range() < 0.548)
            clump(X + 0.622 * sin(a), Z + 0.622 * cos(a), range(0.794, 1.44), j === 0 || j === 2)
        }
      }
    })
  // Small patches of reed and stone follow the outer lip of the oasis.
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10 + 0.062
    const X = -28 + 10.641 * sin(a),
      Z = 22 + 10.641 * cos(a)
    clump(X, Z, range(0.913, 1.514), i % 2 === 0)
    drift(X, Z, 1.551, 0.829, 0.194, a)
  }
}
