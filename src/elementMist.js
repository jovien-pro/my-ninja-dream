import {
  V,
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
  ROOF,
  GLASS,
  LIGHT,
  STONE,
} from './geo.js'
import { both, gold, iron, red, navy, paper, line } from './elementCraft.js'

const bronze = 0xab7948,
  slate = 0x405e66,
  jade = 0x288176,
  dusk = 0x173645,
  wood = 0x714029
const tiles = [0x287266, 0x346d60, 0x277879, 0x387560, 0x477f67, 0x286566]
const whites = [0xe7dcbf, 0xbbd8cd, 0xe5e5d6, 0xc3cbc3, 0xe9e0ca]
export function kiri(a) {
  const {
    b,
    rnd,
    pick,
    place,
    box,
    post,
    turn,
    pipe,
    solid,
    deck,
    round,
    plate,
    light,
    radial,
    beam,
    lantern,
    seal,
    cloth,
    cask,
    crate,
    cable,
    slatted,
    pail,
    flush,
  } = a
  function lid(y, r, h, c, rich) {
    const n = rich ? 40 : 18
    // Layered green ceramic skirts, one copper finial at the crown.
    turn(
      [
        [y - 0.23, r * 0.79],
        [y - 0.192, r],
        [y + 0.008, r + 0.033],
        [y + 0.11, r * 0.978],
        [y + h * 0.31, r * 0.593],
        [y + h * 0.755, r * 0.31],
        [y + h, r * 0.237],
      ],
      (i, j) => (j < 2 ? dusk : tint(c, 1 + 0.046 * sin(i * 7))),
      ROOF,
      n,
    )
    post(0, y - 0.178, 0, r + 0.069, 0.087, rich ? bronze : slate, METAL, n)
    if (rich) {
      for (let i = 0; i < 32; i++) {
        const t = (i * TAU) / 32
        pipe(
          [
            [r, y + 0.03],
            [r * 0.593, y + h * 0.31],
            [r * 0.31, y + h * 0.755],
            [r * 0.238, y + h],
          ].map(([s, y]) => V(s * sin(t), y + 0.052, s * cos(t))),
          0.062,
          tint(c, 1.26),
          ROOF,
          5,
        )
      }
    }
  }
  // Upper storeys of the harbour houses sit on stepped rain skirts. The
  // gallery is open between its posts, with a second low roof over it.
  function cap(y, r, h, c, k, rich) {
    const type = k % 5
    if (type === 1) return lid(y, r * 1.162, h, c, rich)
    const n = type === 4 ? 12 : rich ? 24 : 16
    const lacquer = k % 2 ? dusk : 0x874632
    const lifted = type === 0 || type === 3
    const glazed = type === 2 || type === 3
    const rows = glazed
      ? [
          [-0.055, 1],
          [0, 1.176],
          [0.055, 1.169],
          [0.291, 0.769],
          [0.326, 0.689],
          [0.544, 0.683],
          [0.562, 0.862],
          [0.621, 0.831],
          [0.797, 0.497],
          [1, 0.303],
        ]
      : [
          [-0.071, 0.987],
          [-0.046, 1.112],
          [0, 1.196],
          [0.056, 1.176],
          [0.273, 0.799],
          [0.651, 0.561],
          [0.731, 0.536],
          [0.826, 0.43],
          [1, 0.343],
        ]
    const profile = rows.map(([t, s]) => [y + t * h, s * r])
    function lift(i, j) {
      return lifted && j <= 3 ? 0.278 * cos((8 * PI * i) / n) : 0
    }
    turn(
      profile,
      (i, j) => {
        if (j < 2 || (glazed && j === 5)) return lacquer
        if (glazed && j === 4) return 0x223d4c
        if (!glazed && j === 6) return bronze
        return tint(c, 0.91 + 0.11 * sin(i * 7) + 0.018 * j)
      },
      ROOF,
      n,
      !glazed,
      (p, a, j, i) => {
        p.y += lift(i, j)
      },
    )
    for (let i = 0; i < n; i += rich && type === 4 ? 1 : 2) {
      const a = (i * TAU) / n
      const pt = (j) => V(profile[j][1] * sin(a), profile[j][0] + lift(i, j) + 0.058, profile[j][1] * cos(a))
      if (glazed) {
        pipe([pt(2), pt(3), pt(4), pt(5)], 0.077, bronze, METAL, 4)
        if (rich) pipe([pt(6), pt(7), pt(8), pt(9)], 0.072, tint(c, 0.73), 14, 4)
      } else if (rich || i % 4 === 0) pipe([pt(3), pt(4), pt(5), pt(8)], 0.086, tint(c, 0.747), 14, 4)
    }
  }
  function sash(width, height, c, color, index, mid, rich) {
    const x = width * 0.5,
      y = height * 0.5
    const ring = (w, h, z) => [V(-w, -h, z), V(w, -h, z), V(w, h, z), V(-w, h, z)]
    b.skin([ring(x + 0.127, y + 0.108, 0), ring(x, y, 0.111)], color, WOOD, false)
    plate(0, 0, 0.097, width, height, c)
    if (mid || index % 2 === 0) plate(0, 0, 0.121, 0.076, height, dusk, WOOD)
    if (mid) {
      plate(0, height * 0.223, 0.126, width, 0.074, dusk, WOOD)
      const ledge = ring(x + 0.156, y + 0.101, 0.332)
      b.face(
        ledge[0],
        ledge[1],
        V(x + 0.156, -y + 0.035, 0.332),
        V(-x - 0.156, -y + 0.035, 0.332),
        color,
        WOOD,
      )
      b.face(
        V(-x - 0.156, -y + 0.035, 0.332),
        V(x + 0.156, -y + 0.035, 0.332),
        V(x + 0.156, -y + 0.035, 0),
        V(-x - 0.156, -y + 0.035, 0),
        color,
        WOOD,
      )
      if (index % 3 === 0) {
        const shade = index % 2 ? 0xa4764a : 0x557268
        plate(0, y * 0.649, 0.168, width, y * 0.69, shade, WOOD)
        for (let j = 0; j < 3; j++)
          plate(0, y * (0.33 + j * 0.212), 0.177, width, 0.045, tint(shade, 0.61), WOOD)
      } else if (rich) for (let s of both) plate(s * x * 0.623, 0, 0.124, 0.047, height, dusk, WOOD)
    }
  }
  function washline(v, r, n, k) {
    const w = 2 * r * sin(PI / n)
    radial(
      n,
      r * cos(PI / n) + 0.042,
      v,
      (i) => {
        if ((i + k) % 7 > 1) return
        const color = [paper, red, 0x53817c, navy, 0xc3894a][(i + k) % 5]
        const P = (u, t) =>
          V(u * w * 0.339, -t * (0.86 + 0.069 * sin(i)), 0.057 + 0.181 * t + 0.078 * sin(u * 4 + i))
        b.face(P(-1, 1), P(0, 1), P(0, 0), P(-1, 0), color, 25)
        b.face(P(0, 1), P(1, 1), P(1, 0), P(0, 0), tint(color, 0.931), 25)
      },
      PI / n,
    )
  }
  function pod(x, z, r, floors, face = 0, grade = 1, kind) {
    const rich = grade === 2,
      mid = grade > 0,
      n = rich ? 20 : 14
    const c = pick(whites),
      glaze = pick(tiles),
      base = pick([slate, 0x516965, 0x516157])
    const key = Math.floor(Math.abs(sin(r * 63.1 + x * 1.253 + z * 79.44)) * 21343)
    const tile = [glaze, 0x286275, 0x376f60, 0x3e5962, glaze, 0x36726d, 0x315070, 0x7d4630][(key >> 4) % 8]
    const fleet = (key >> 2) % 4
    const trim = [wood, dusk, 0x425955, 0x813428][fleet]
    const type = Math.abs(Math.floor(z * 0.77 + x * 0.199)) % 5
    const y = floors * 3.47 + 1.09,
      h = r * [0.285, 0.468, 0.268, 0.654, 0.509][type] + 0.956
    place(x, 0, z, face, () => {
      const boards = fleet === 0 || fleet === 3
      const shadow = boards ? (fleet === 0 ? 0x704739 : 0x4e6361) : base
      const lower = fleet === 1 ? Math.ceil(floors * 0.4) : 1
      const joint = lower * 3.47 + 0.744
      // The broad lower drum and the attic use different construction.
      // Set the seams at the gallery levels and keep the window chords exact.
      const shell = [
        [-0.338, r * 1.03],
        [1.174, r * 1.03],
        [1.408, r],
        [joint - 0.178, r],
        [joint - 0.123, r + 0.38],
        [joint + 0.118, r + 0.39],
        [joint + 0.182, r],
        [y - 0.18, r],
        [y, r * 0.989],
      ]
      const pale = fleet === 2 ? tint(c, 0.877) : c
      turn(
        shell,
        (i, j) =>
          j < 2 ? base : j === 2 ? shadow : j < 6 ? trim : boards && i % 5 === 1 ? tint(pale, 0.878) : pale,
        STONE,
        n,
        false,
      )
      if (mid)
        radial(n, r - 0.023, 0, (i) => {
          if (i > 0 && i !== n - 1 && (boards || i % 3 === 0)) box(0, y * 0.5, 0, 0.148, y, 0.273, trim, WOOD)
        })
      for (let f = 0; f < floors; f++) {
        const v = 2.286 + f * 3.47
        if (f > 0 && (mid || f % 2 === 0)) post(0, v - 1.566, 0, r + 0.131, 0.205, base, STONE, n)
        // Glass follows the true chords of the circular wall.
        radial(
          n,
          r * cos(PI / n) + 0.021,
          v,
          (i) => {
            if (f === 0 && (i < 2 || i === n - 1)) return
            const w = 2 * r * sin(PI / n) * 0.692
            if (i % 4 === 2 || (!mid && i % 2 === 0)) return
            const sample = light()
            const glass =
              sample > 0xa00000 ? sample : [0x527684, 0x4f706b, 0x567582, 0x345368][(i + f + key) % 4]
            const upper = f === floors - 1
            sash(
              w * (upper ? 1.159 : fleet === 2 ? 0.729 : 0.961),
              fleet === 2 ? 2.104 : upper ? 1.875 : 1.591,
              glass,
              trim,
              i + f + key,
              mid,
              rich,
            )
          },
          PI / n,
        )
      }
      if (mid) {
        radial(rich ? 6 : 4, r + 0.071, 0, (i) => {
          if (i > 0) post(0, 0.279, 0, 0.088, y - 0.14, slate, METAL, 6)
        })
        // Storm doors below a little tiled canopy.
        a.doorway(x, z, face, r + 0.88, kind ?? (rich ? 'tea' : undefined))
        box(0, 1.63, r - 0.018, 2.536, 3.012, 0.347, wood, WOOD)
        box(0, 1.587, r + 0.169, 2.134, 2.941, 0.091, dusk, WOOD)
        for (let f of both) {
          box(f * 1.206, 1.562, r + 0.202, 0.142, 3.148, 0.294, bronze, WOOD)
          slatted(0.528 * f, 1.85, r + 0.231, 0.849, 1.721, wood, 2)
        }
        box(0, 0.174, r + 0.436, 3.266, 0.365, 1.113, base)
        place(0, 3.327, r + 0.284, [0.135, 0, 0], () => box(0, 0, 0, 3.886, 0.235, 2.142, tile, ROOF))
        if (rich) {
          lantern(1.626, 2.614, r + 0.479, 0.862)
          for (let j = 0; j < 3; j++)
            cloth((j - 1) * 0.858, 3.061, r + 0.974, 0.836, 0.627, j === 1 ? red : jade, j === 1 ? 6 : null)
          for (let j of both) box(j * 1.444, 2.881, r + 0.341, 0.094, 0.556, 0.291, wood, WOOD)
        }
        if (floors > 2) {
          if (fleet === 1 || fleet === 3) {
            for (let f = floors - 1; f > 1; f -= 3) {
              const v = f * 3.47 + 0.838
              turn(
                [
                  [v - 0.317, r],
                  [v - 0.241, r + 1.66],
                  [v - 0.067, r + 1.7],
                  [v + 0.39, r],
                ],
                (i, j) => (j < 2 ? trim : tile),
                14,
                n,
                false,
              )
            }
          } else lid(y - 3.414, r + 1.081, 1.141, tile, false)
        }
      }
      if (!mid) {
        box(0, 1.609, r - 0.076, 2.536, 3.151, 0.477, trim, WOOD)
        for (const s of both) {
          plate(s * 0.537, 1.576, r + 0.182, 0.976, 2.873, wood, WOOD)
          plate(s * 0.537, 2.052, r + 0.209, 0.762, 1.064, dusk, GLASS)
          plate(s * 0.537, 2.123, r + 0.216, 0.791, 0.092, trim, WOOD)
        }
        place(0, 3.253, r + 0.526, [0.233, 0, 0], () => box(0, 0, 0, 3.266, 0.193, 1.594, tile, 14))
      }
      if (mid) {
        // Laced shutters and painted wooden ventilation covers occupy the
        // blank bays between the harbour-facing shopfronts and apartments.
        radial(
          n,
          r * cos(PI / n) + 0.033,
          0,
          (i) => {
            if (i % 4 !== 2) return
            const v = 2.286 + 3.47 * ((i + key) % floors)
            const w = 2 * r * sin(PI / n) * 0.59
            const color = (key + i) % 3 ? trim : wood
            plate(0, v, 0, w, 1.283, color, WOOD)
            for (let j = 0; j < 4; j++)
              plate(0, v - 0.411 + j * 0.276, 0.029, w * 0.878, 0.136, tint(color, 1.384), WOOD)
            box(0, v + 0.663, 0.112, w + 0.254, 0.13, 0.373, tile, 14)
          },
          PI / n,
        )
      }
      if (type === 0) {
        turn(
          [
            [y - 0.55, r],
            [y - 0.267, r * 1.109],
            [y + 0.083, r * 1.094],
          ],
          slate,
          STONE,
          n,
        )
        post(0, y + 0.031, 0, r * 0.486, h * 0.77, c, STONE, n)
        lid(y + h * 0.733, r * 0.579, h * 0.43, tile, false)
        radial(10, r * 1.012, y + 0.097, () => post(0, 0, 0, 0.074, 0.884, iron, METAL, 5))
        pipe(
          line(20, (t) => V(r * 1.012 * sin(t * TAU), y + 0.961, r * 1.012 * cos(t * TAU))),
          0.067,
          dusk,
          METAL,
          5,
        )
      } else {
        cap(y, r, h, tile, key, rich)
        if (type === 3 || (type === 1 && floors > 4)) {
          post(0, y + h, 0, r * 0.326, 1.58, c, STONE, n)
          lid(y + h + 1.55, r * 0.486, h * 0.433, tile, false)
        }
      }
      if (type === 1 && mid && floors > 2) {
        // A glazed upper belvedere, projecting over the tiled roof.
        const k = y + h + (floors > 4 ? 1.521 : 0.139)
        turn(
          [
            [k - 0.13, 0.264 * r],
            [k + 0.442, 0.415 * r],
            [k + 3.724, 0.391 * r],
          ],
          0x345865,
          GLASS,
          16,
        )
        radial(8, 0.409 * r, k + 0.144, () => post(0, 0, 0, 0.097, 3.664, wood, WOOD, 6))
        lid(k + 3.653, r * 0.631, 2.553, tile, false)
        post(0, k + 6.116, 0, 0.113, 2.428, bronze, METAL, 8)
        round(x, z, r * 0.422, k + 4.452)
      }
      if (type === 2 || type === 4) {
        // More domestic, outward-facing balconies and hanging laundry.
        for (let v = 4.225; v < y - 1.6; v += 6.94) {
          post(0, v, 0, r + 1.089, 0.201, slate, STONE, n)
          pipe(
            line(n, (t) => V((r + 0.891) * sin(t * TAU), v + 1.12, (r + 0.891) * cos(t * TAU))),
            0.076,
            red,
            WOOD,
            4,
          )
          radial(n, r + 0.9, v, () => pipe([V(0, 0, 0), V(0, 1.127, 0)], 0.084, wood, WOOD, 4))
          if (mid) washline(v + 1.127, r + 0.9, n, key + Math.floor(v))
        }
      }
      post(0, y + h - 0.032, 0, r * 0.259, 0.214, dusk, METAL, n)
      if (mid) {
        turn(
          [
            [y + h, 0.32],
            [y + h + 0.56, 0.266],
            [y + h + 1.812, 0.049],
          ],
          bronze,
          GOLD,
          8,
        )
        if (r > 7 && floors > 3)
          radial(4, r * 0.436, y + h * 0.653, () => post(0, 0, 0, 0.197, 1.539, dusk, METAL, 8))
      }
    })
    round(x, z, r + 0.045, y + (type === 0 ? 0.092 : 0.483))
    if (type !== 0) {
      round(x, z, r * 0.838, y + h * 0.246)
      round(x, z, r * 0.662, y + h * 0.396)
      round(x, z, r * 0.438, y + h * 0.667)
    } else round(x, z, r * 0.489, y + h * 0.734)
    round(x, z, r * 0.374, y + h + (type === 3 || (type === 1 && floors > 4) ? 1.55 + h * 0.357 : 0.208))
    flush()
  }
  function quay(x, z, w, d) {
    const r = (w + d) * 0.276
    b.lathe(
      x,
      0,
      z,
      [
        [-0.507, r * 0.987],
        [0.137, r + 0.247],
        [0.221, r + 0.123],
        [0.218, r - 0.151],
        [0.207, r - 0.267],
      ],
      (i, j) => (j > 2 ? 0xa9aea3 : slate),
      STONE,
      24,
    )
    round(x, z, r + 0.076, 0.207)
  }
  function mooring(x, z, h = 1.074) {
    post(x, -0.1, z, 0.203, h + 0.12, wood, WOOD, 8)
    post(x, h * 0.73, z, 0.214, 0.16, 0xcfac77, CLOTH, 8)
    post(x, h - 0.069, z, 0.233, 0.119, dusk, METAL, 8)
  }
  function rail(x, z, n, d, col = red) {
    solid(x, z + n * d * 0.5, 0.087, n * d * 0.5, 1.348)
    for (let j = 0; j <= n; j++) {
      const y = j * d
      box(x, 0.63, z + y, 0.172, 1.238, 0.182, col, WOOD)
      box(x, 1.294, z + y, 0.225, 0.124, 0.234, dusk, METAL)
      if (j < n) {
        for (let v of [0.42, 1.041]) box(x, v, z + y + d / 2, 0.154, 0.108, d, col, WOOD)
        for (let t = 1; t <= 3; t++) box(x, 0.732, z + y + (d * t) / 4, 0.061, 0.581, 0.072, wood, WOOD)
      }
    }
  }
  function sampan(x, z, yaw, scale, sail = false) {
    place(
      x,
      0.066,
      z,
      yaw,
      () => {
        const bow = (t, y, w) => V(w * (1 - 0.82 * t ** 4), y + 0.522 * t ** 4, t * 4.77)
        const hull = line(16, (u) => {
          const t = 2 * u - 1
          return [
            [0.191, -0.73],
            [0.834, -1.23],
            [0.721, -1.337],
            [-0.39, -0.756],
            [-0.39, 0.756],
            [0.721, 1.337],
            [0.834, 1.23],
            [0.191, 0.73],
          ].map(([y, w]) => bow(t, y, w))
        })
        b.skin(hull, (i, j) => (i === 1 || i === 5 ? red : tint(wood, j % 2 ? 0.87 : 1)), WOOD, false, false)
        for (let s of both) {
          pipe(
            hull.map((r) => r[s < 0 ? 1 : 6]),
            0.074,
            0xd19a58,
            WOOD,
          )
        }
        for (let j = -2; j <= 2; j++) box(0.022, 0.431, j * 1.414, 1.957, 0.082, 0.478, 0xbb8b54, WOOD)
        if (sail) {
          post(0, 0.365, 0, 0.106, 9.842, wood, WOOD, 10)
          const c = pick([0x91482d, 0xc06236, 0xe2c08c])
          const sailRows = line(8, (t) =>
            line(9, (u) =>
              V(
                (u - 0.5) * (4.415 - 1.628 * t) + 0.567 * t,
                2.142 + 6.891 * t + u * (0.128 + 1.143 * t),
                0.051 + 0.781 * sin(PI * u) + 0.05 * sin(t * 16),
              ),
            ),
          )
          b.skin(sailRows, (i, j) => tint(c, 0.944 + 0.087 * cos(j * 2.844)), CLOTH, true, false)
          for (let row of sailRows) pipe(row, 0.046, 0x69402a, WOOD, 5)
          for (let f of both) cable(V(0, 10.031, 0), V(0, 1.36, 4.633 * f), 0.327, 0.029)
          for (let j of [-2.59, 2.36]) cask(0.238, 0.495, j, 0.458, 0.961)
        } else {
          crate(-0.091, 0.484, -1.638, 1.51, 0.717, 1.482)
          cask(0.219, 0.451, 1.078, 0.5, 0.884)
          beam(V(-1.532, 0.345, -2.671), V(1.373, 0.931, 2.113), 0.091, 0.093, wood)
        }
      },
      scale,
    )
    // Oblong hull represented by overlapping circles to avoid a rotated AABB.
    for (let v of [-2.539, 0, 2.539])
      round(x + v * scale * sin(yaw), z + v * scale * cos(yaw), scale * 1.137, scale * 0.826)
  }
  function viaduct(x, z, az, length, y) {
    deck(x, z, 1.56, length * 0.5, y + 0.81, az, 0.53)
    place(x, 0, z, az, () => {
      const pt = (t, s) => V(s * 1.48, y + 0.631 * sin(PI * t), length * (t - 0.5))
      for (let i = 0; i < 12; i++) {
        const p = i / 12,
          q = (i + 1) / 12
        beam(between(p), between(q), 3.127, 0.356, slate)
        for (let f of both) {
          beam(pt(p, f), pt(p, f).add(V(0, 1.145, 0)), 0.092, 0.106, red)
          beam(pt(p, f).add(V(0, 1.104, 0)), pt(q, f).add(V(0, 1.104, 0)), 0.081, 0.087, red)
        }
      }
      function between(t) {
        return pt(t, 0)
      }
      for (let f of both) {
        pipe(
          line(14, (t) => V(f * 1.421, y - 0.623 - 5.668 * (t * 2 - 1) ** 2, (t - 0.5) * length)),
          0.484,
          slate,
          STONE,
          7,
        )
      }
    })
  }
  function palace() {
    // Lighthouse-like administrative hall rising out of the visitor lagoon.
    const x = -9,
      z = -38
    post(x, -0.2, z, 21.88, 0.49, 0x97aaa2, STONE, 44)
    round(x, z, 21.88, 0.29)
    a.doorway(x, z, 0.113, 18.63, 'office', 'Palais du Mizukage', 0.56)
    place(x, 0, z, 0.113, () => {
      for (let j = 0; j < 3; j++) {
        const y = [0, 12.242, 24.12][j],
          r = [16.409, 13.726, 9.342][j],
          h = j < 2 ? 11.526 : 9.246
        const c = j === 1 ? 0xddd4b0 : 0xc2ded4
        turn(
          [
            [y, r + 0.46],
            [y + 1.275, r + 0.46],
            [y + 1.772, r],
            [y + h, r],
            [y + h + 0.379, r + 0.237],
          ],
          (i, k) => (k < 2 ? slate : c),
          STONE,
          36,
        )
        radial(24, r + 0.031, y, (i) => {
          if ((j === 0 || j === 1) && (i < 2 || i > 22)) return
          const w = r * 0.186
          slatted(0, h * 0.59, 0.037, w, h * 0.429, dusk, 2)
          box(0, h * 0.766, 0.12, w + 0.191, 0.218, 0.348, jade, 14)
          box(w * 0.628, h * 0.489, 0.007, 0.19, h * 0.92, 0.178, 0x597878)
        })
        for (let k of [1.617, h - 1.217, h - 0.841]) post(0, y + k, 0, r + 0.233, 0.208, bronze, METAL, 36)
        lid(y + h, r + 2.214, j === 2 ? 5.765 : 3.638, j === 2 ? 0x186c63 : 0x267767, true)
        round(x, z, r + 0.319, y + h + 0.79)
        if (j === 2) {
          round(x, z, r * 0.642, y + h + 3.482)
          round(x, z, r * 0.28, y + h + 5.886)
        }
        radial(12, r + 1.868, y + h - 0.333, () => {
          box(0, -0.022, 0, 0.328, 0.271, 0.893, dusk, WOOD)
          post(0, -0.321, 0.192, 0.209, 0.441, gold, GOLD, 10)
        })
      }
      post(0, 38.792, 0, 3.119, 0.671, dusk, METAL, 24)
      turn(
        [
          [39.35, 1.881],
          [40.11, 1.225],
          [40.347, 1.669],
          [41.18, 0.384],
          [46.49, 0.082],
        ],
        gold,
        GOLD,
        20,
      )
      seal(0, 18.998, 14.344, 4.34, 'kiri')
      for (let s of both) {
        cloth(s * 5.614, 22.96, 12.857, 1.473, 8.376, red, null, 0.522)
        box(3.802 * s, 4.238, 16.889, 0.592, 8.218, 0.778, dusk, WOOD)
        slatted(s * 1.737, 4.468, 16.655, 3.252, 6.011, wood, 5)
        lantern(s * 3.193, 6.726, 17.713, 1.8)
      }
      box(0, 8.469, 17.01, 10.305, 0.48, 5.51, dusk, WOOD)
      place(0, 9.144, 16.916, [0.177, 0, 0], () => box(0, 0, 0, 11.75, 0.521, 6.71, jade, ROOF))
      for (let i = 0; i < 4; i++) {
        const t = 19.151 - 0.495 * i
        box(0, 0.325 + 0.138 * i, t, 9.838, 0.154, 1.916, slate)
        solid(x + t * sin(0.113), z + t * cos(0.113), 4.919, 0.958, 0.402 + 0.138 * i, false, 0, false, 0.113)
      }
      for (let j = 0; j < 7; j++)
        cloth((j - 3) * 1.074, 8.174, 19.11, 1.037, 1.184, 0x326172, j === 3 ? 12 : null)
    })
    // Twin archive compounds flanking the main rotunda.
    for (let [X, Z, r, n] of [
      [-36, -51, 9.3, 6],
      [20, -47, 8.5, 5],
    ]) {
      post(X, -0.356, Z, r + 3.8, 0.618, 0x889f99, STONE, 26)
      round(X, Z, r + 3.8, 0.262)
      pod(X, Z, r, n, 0, 2, 'library')
      viaduct((X + x) / 2, (Z + z) / 2, Math.atan2(X - x, Z - z), Math.hypot(X - x, Z - z), 13.432)
    }
    flush(true)
  }
  function beacon() {
    const x = 49,
      z = -11
    post(x, -0.171, z, 10.184, 0.467, slate, STONE, 22)
    round(x, z, 10.184, 0.296)
    round(x, z, 6.528, 5.617)
    round(x, z, 4.03, 27.218)
    round(x, z, 3.299, 31.866)
    round(x, z, 2.01, 33.928)
    place(x, 0, z, 0, () => {
      turn(
        [
          [0, 6.6],
          [4.121, 6.141],
          [6.423, 4.152],
          [25.667, 3.267],
          [26.464, 4.936],
          [27.291, 4.968],
        ],
        (i, j) => (j === 2 ? paper : slate),
        STONE,
        22,
      )
      for (let j = 0; j < 4; j++) post(0, 7.36 + 4.72 * j, 0, 4.217 - 0.209 * j, 1.048, red, WOOD, 22)
      post(0, 27.219, 0, 3.107, 3.714, 0xffc15e, LIGHT, 24)
      radial(12, 3.19, 27.21, () => post(0, 0, 0, 0.162, 3.834, dusk, METAL, 7))
      lid(30.942, 5.052, 3.524, jade, true)
      post(0, 34.21, 0, 0.134, 3.611, bronze, METAL, 9)
    })
  }
  // A continuous surface for water running. A separate slab at the axis
  // covers the water and sits within a few centimetres of the crowd rig.
  post(0, -0.338, 0, 195, 0.366, 0x397d82, WATER, 84)
  box(0, -0.224, 23, 10.68, 0.555, 217, 0x77523c, WOOD)
  for (let j = -54; j <= 208; j++) {
    const z = j * 0.617
    box(0, 0.036, z, 10.417, 0.075, 0.596, tint(0xa67247, rnd(0.824, 1.118)), WOOD)
    for (let f of both) if (j % 3 === 0) box(4.541 * f, 0.079, z, 0.091, 0.022, 0.088, dusk, METAL)
  }
  for (let s of both) {
    for (const [z, n] of [
      [-12, 7],
      [13.2, 6],
      [39, 9],
      [72.84, 8],
      [100, 11],
    ])
      rail(5.067 * s, z, n, 2.813)
    for (let z of [-10.266, 8.731, 32.061, 40.061, 64.717, 73.439, 96.124]) {
      const x = 5.032 * s
      post(x, -0.1, z, 0.182, 3.949, wood, WOOD, 9)
      round(x, z, 0.185, 3.91)
      box(x - 0.322 * s, 3.686, z, 1.432, 0.139, 0.149, red, WOOD)
      lantern(x - 0.807 * s, 3.077, z, 0.973, 0xff7537)
      box(x, 3.878, z, 0.417, 0.14, 0.416, jade, ROOF)
    }
  }
  // The cross streets follow the fish market, lock and naval basin.
  for (let z of [-96, -15, 35, 69, 126]) {
    const w = z === 126 ? 193 : z === -96 ? 223 : 311
    for (let s of both) {
      const x = s * (w / 4 + 2.636)
      box(x, -0.167, z, w * 0.5 - 5.246, 0.531, 7.788, 0x865b3d, WOOD)
      for (let j = 0; j < Math.floor((w * 0.5 - 5.3) / 0.964); j++) {
        const u = (j + 0.5) * 0.964 + 5.3
        box(s * u, 0.1, z, 0.941, 0.024, 7.526, tint(0x92603e, 1 + 0.059 * sin(u * 47)), WOOD)
      }
      for (let f of both) box(x, 0.114, z + 3.71 * f, w * 0.5 - 5.109, 0.141, 0.184, wood, WOOD)
      for (let i = 10; i < w * 0.5; i += 6.96) for (let f of both) mooring(s * i, z + 3.421 * f, 0.83)
    }
  }
  palace()
  beacon()
  // Staggered islands, with alleys that terminate directly at the docks.
  for (let side of both) {
    const anchors = new Map()
    const townPhase = side > 0 ? -PI / 2 : PI / 2
    for (let [x, z, r, f] of [
      [24, 19, 7.31, 5],
      [21, 52, 6.14, 3],
      [32, 86, 8, 7],
      [21, 111, 6.96, 4],
      [32, -111, 9.26, 7],
      [36, -142, 8.34, 4],
      [64, -136, 7.75, 6],
    ]) {
      if (side < 0 && z === 19) {
        x = 28
        z = 21
      }
      if (side < 0 && z === 52) x = 31.64
      const X = x * side
      quay(X, z, r * 2 + 9.217, r * 2 + 10)
      pod(X, z, r, f, townPhase, 2)
      for (let f of both) mooring(X - side * (r + 2.146), z + f * (0.57 * r + 2.233), 1.371)
      if (z > 0) {
        const end = z < 28 ? 35 : z < 86 ? 69 : 126
        box(X, -0.154, (z + end) * 0.5, 4.612, 0.581, Math.abs(z - end), wood, WOOD)
        for (let f of both) for (let j = 1; j <= 4; j++) mooring(X + 2.132 * f, mix(z, end, j / 4), 1.025)
      }
    }
    for (let i = 0; i < 4; i++) {
      const bx = (63 + i * 30) * side
      for (let row = -5; row <= 5; row++) {
        const z = row * 25 + 8 + (i % 2) * 2.1
        if (Math.hypot(bx, z) > 164 || (i === 0 && ((z < 0 && z > -32) || (z > 19 && z < 82)))) continue
        const x = bx + rnd(-4.6, 4.6)
        anchors.set(i + ',' + row, { x, z })
        const r = rnd(5.9, 9.613)
        quay(x, z, 2 * r + 7.61, 2 * r + 8)
        pod(x, z, r, Math.floor(rnd(2, 8.52)), townPhase, i < 2 ? 1 : 0)
      }
    }
    for (let j = -1; j < 3; j++)
      for (let i = 0; i < 2; i++) {
        const p = anchors.get(i * 2 + ',' + (j * 2 - 3)),
          q = anchors.get(i * 2 + 1 + ',' + (j * 2 - 3))
        if (!p || !q) continue
        viaduct(
          (p.x + q.x) / 2,
          (p.z + q.z) / 2,
          Math.atan2(q.x - p.x, q.z - p.z),
          Math.hypot(q.x - p.x, q.z - p.z),
          7.469,
        )
      }
  }
  // Moorings at the yards. Narrow, open rowing boats lie between the larger junks.
  for (const args of [
    [-12.14, 51, -0.175, 1.31, true],
    [10.732, 16, -0.084, 1.241, true],
    [15.973, 91, 0.034, 1.92, true],
    [-16.235, 13, 0.157, 1.124, false],
    [10.592, 52, 0.064, 0.832, false],
    [-22.44, 89, 0.094, 1.42, true],
    [58.522, 55.047, 0.33, 1.86, true],
    [69.677, 46.243, -0.58, 1.971, true],
    [44.648, 43.849, 0.721, 1.034, false],
    [-61.255, 57.024, 0.895, 1.94, true],
    [30.532, -9.327, -0.417, 1.231, true],
  ])
    sampan(...args)
  quay(45.664, 58.239, 15.77, 12.958)
  for (let s of both) {
    const X = s * 11.522,
      Z = s > 0 ? 34.86 : 69.109
    quay(X, Z, 10.04, 8.667)
    a.workshops.push({ x: X - 0.973 * s, z: Z + 1.393, y: 0.207, a: 0, k: 1, num: 1 })
    round(X - 0.973 * s, Z + 1.393, 0.29, 1.932)
    for (let j = 0; j < 4; j++) {
      crate(X + s * 0.823 * j, 0.216, Z + 2.528, 1.131, 0.69, 1.147)
      cask(X - s * 0.788 * (j + 0.21), 0.207, Z + 2.622, rnd(0.315, 0.43), 0.865)
      pail(X + s * j * 0.764, 0.913, Z + 2.459, 0.711)
    }
    solid(X, Z + 2.568, 3.429, 0.629, 1.173)
    for (let f of both) {
      post(X + f * 3.517, 0, Z + 1.571, 0.134, 4.332, wood, WOOD)
      post(X + f * 3.517, 0, Z + 3.816, 0.132, 3.859, wood, WOOD)
    }
    place(X, 3.906, Z + 2.616, [0.202, 0, 0], () => box(0, 0, 0, 8.034, 0.162, 3.448, navy, ROOF))
    for (let j = -2; j <= 2; j++)
      cloth(X + 1.281 * j, 3.531, Z + 3.991, 1.245, 0.936, red, j === 0 ? 27 : null)
  }
  for (let i = 0; i < 10; i++) {
    let x = 40.874 + (i % 5) * 2.31,
      z = 60.039 + Math.floor(i / 5) * 1.797
    if (i % 2) cask(x, 0.21, z, 0.597, 1.26)
    else crate(x, 0.196, z, 1.5, 1.27, 1.586)
  }
  for (let z of [49.94, 105.49]) {
    const from = V(-5.174, 8.562, z),
      to = V(5.171, 8.528, z + 1.16)
    for (let p of [from, to]) {
      post(p.x, 0, p.z, 0.143, p.y + 0.153, wood, WOOD, 8)
      round(p.x, p.z, 0.145, p.y + 0.943)
      for (let v of [0.33, 1.171, 7.614, 8.48]) post(p.x, v, p.z, 0.163, 0.189, gold, GOLD, 8)
      post(p.x, 8.653, p.z, 0.194, 0.283, dusk, METAL, 8)
    }
    const path = cable(from, to, 0.893, 0.032, iron)
    for (let i = 2; i < 14; i += 2) {
      const u = path[i]
      lantern(u.x, u.y - 0.38, u.z, 0.761, i % 4 ? 0xff5421 : 0xffc15e)
    }
  }
  // Outriggers and square lift nets along the tidal channel.
  for (let [x, z, face] of [
    [37, 55, -0.318],
    [-48, 38, -1.89],
    [26, -21, -1.331],
    [-45, -16, 0.819],
    [96, 74, -1.29],
  ]) {
    place(x, 0, z, face, () => {
      const r = 4.514
      const net = (u, v) =>
        V(r * (2 * u - 1), 1.449 + 0.841 * ((2 * u - 1) ** 2 + (2 * v - 1) ** 2), r * (2 * v - 1))
      const pole = V(0.018, 5.793, 0.017)
      for (let i = 0; i < 17; i++) {
        for (let swap of [true, false]) {
          const cord = line(9, (t) => (swap ? net(t, i / 16) : net(i / 16, t)))
          pipe(cord, i % 16 ? 0.023 : 0.072, i % 16 ? 0x9a7848 : 0xe6b46d, CLOTH, 4)
        }
      }
      for (let u of [0, 1])
        for (let v of [0, 1]) {
          const p = net(u, v)
          pipe(
            line(9, (t) =>
              p
                .clone()
                .lerp(pole, t)
                .add(V(0, 0.582 * sin(t * PI), 0)),
            ),
            0.088,
            wood,
            WOOD,
            5,
          )
        }
      post(0, -0.335, -5.368, 0.251, 7.846, wood, WOOD, 8)
      beam(V(0, 4.817, -7.648), V(0, 8.116, 0.561), 0.216, 0.268, wood)
      cable(V(0, 7.817, 0), pole, 0.121, 0.046, paper)
      beam(V(0, 2.742, -5.353), V(0, 6.759, -2.671), 0.154, 0.18, red)
      box(0, 0.538, -5.416, 3.918, 0.183, 2.647, wood, WOOD)
      for (let f of both) mooring(1.663 * f, -5.51, 1.241)
    })
    round(x - 5.368 * sin(face), z - 5.368 * cos(face), 0.294, 7.581)
  }
  return { x: 0, z: 70, yaw: 0.078, pitch: -0.117 }
}
