// The rig faces local +Z. One batch per moving part, including each pair of eyelids.
import { Batch, V, group, array, tint, PI, TAU, sin, cos, clamp, METAL, GOLD, CLOTH } from './geo.js'

const brass = 0xe5ae55,
  shadow = 0x342638,
  ink = 0x1b1524,
  hide = 23
const palettes = {
  toad: [0x318e73, 0x114253, 0xf5c777, 0xf0af45, 0x944021, 0x7affbb],
  torrent: [0x2d98c2, 0x22397a, 0xd1fae8, 0x90f4ff, 0xd94533, 0x72ffff],
  guard: [0x985353, 0x382a47, 0xf6b866, 0xff9453, 0xa32638, 0xffab5b],
  alto: [0xf78e45, 0x9b363b, 0xffe6a8, 0x9beae4, 0x328577, 0xf9ffe3],
  tenor: [0x9071d5, 0x483274, 0xffd0aa, 0xfde876, 0x572a50, 0xffafe2],
}

// Restrict mottling to skin surfaces so that the painted bands and eye lines stay clean.
function skin(col) {
  return (i, j) => tint(col, 0.94 + 0.065 * sin(i * 3.4 + j * 4.2) + 0.07 * sin(i * 0.88 - j * 1.4))
}

function jewel(b, x, y, z, w, accent) {
  b.place(x, y, z, [0, 0, PI / 4], () => {
    b.box(0, 0, 0, w * 1.28, w * 1.28, w * 0.36, shadow, 0.02, METAL)
    b.box(0, 0, w * 0.1, w * 1.2, w * 1.2, w * 0.36, brass, 0.02, GOLD)
    b.box(0, 0, w * 0.25, w * 0.78, w * 0.78, w * 0.27, accent, w * 0.12, METAL)
    b.box(0, 0, w * 0.39, w * 0.31, w * 0.31, 0.012, 0xfffccc, 0.001, 24)
  })
}

function eyes(shell, kind, main, dark, belly, iris) {
  const b = new Batch()
  const little = kind === 'alto' || kind === 'tenor'
  for (const s of [-1, 1]) {
    const x = s * 0.669
    shell.ball(x, 1.752, 0.686, 0.41, 0.437, 0.472, skin(main), hide, 24)
    // Swept ridge behind the eye, tapering into the parotoid gland.
    shell.pipe(
      [
        V(0.32 * s, 1.91, 0.73),
        V(0.63 * s, 2.073, 0.64),
        V(0.84 * s, 2.025, 0.4),
        V(0.93 * s, 1.86, 0.02),
        V(0.94 * s, 1.66, -0.16),
      ],
      [0.025, 0.15, 0.126, 0.118, 0.007],
      dark,
      hide,
      12,
    )
    const tilt = [-0.05, s * 0.37, s * (little ? 0.03 : 0.24)]
    shell.place(x, 1.819, 0.967, tilt, () => shell.ball(0, 0, 0, 0.343, 0.315, 0.211, dark, hide, 24))
    b.place(x, 1.819, 0.967, tilt, () => {
      b.ball(0, 0, 0.064, 0.305, 0.278, 0.208, ink, 0, 24)
      b.ball(
        0,
        0,
        0.098,
        0.283,
        0.245,
        0.199,
        (i, j) => tint(iris, 0.84 + 0.065 * sin(i * 2.7) + 0.21 * cos(j * 0.33)),
        0,
        32,
      )
      b.ball(0, -0.004, 0.219, little ? 0.156 : 0.222, little ? 0.152 : 0.075, 0.098, ink, 0, 24)
      b.ball(-0.086, 0.066, 0.288, 0.046, 0.039, 0.013, 0xfffce9, 24, 10)
      b.ball(-0.137, 0.023, 0.289, 0.012, 0.014, 0.006, 0xfffce9, 24, 8)
      b.pipe(
        [
          V(-s * 0.327, 0.06, 0.113),
          V(-s * 0.192, 0.209, 0.179),
          V(0.05 * s, 0.243, 0.19),
          V(0.204 * s, 0.185, 0.16),
          V(0.33 * s, 0.045, 0.099),
        ],
        [0.03, 0.042, 0.049, 0.044, 0.008],
        dark,
        0,
        8,
      )
      b.pipe(
        [
          V(-s * 0.26, -0.103, 0.144),
          V(-s * 0.126, -0.229, 0.122),
          V(0.091 * s, -0.247, 0.091),
          V(0.283 * s, -0.16, 0.007),
        ],
        [0.007, 0.026, 0.023, 0.005],
        belly,
        0,
        6,
      )
    })
  }
  return b
}

// Build the upper and lower bill on the same ellipse to keep the lips touching at rest.
function muzzle(b, id, main, dark, belly, accent) {
  function bend(p, a, j) {
    p.y += (j < 3 ? 0.109 : 0.058) * sin(a) ** 2 + 0.02 * cos(4 * a)
  }
  b.lathe(
    0,
    1.172,
    0.391,
    [
      [0, 1.117, 0.99],
      [0.037, 1.147, 1.004],
      [0.135, 1.19, 0.986],
      [0.246, 1.15, 0.926],
      [0.403, 1.004, 0.763],
      [0.62, 0.874, 0.535],
      [0.68, 0.447, 0.321],
      [0.69, 0.184, 0.174],
    ],
    skin(main),
    hide,
    48,
    bend,
  )
  b.lathe(
    0,
    1.157,
    0.391,
    [
      [0, 1.12, 0.995],
      [0.042, 1.137, 1.01],
    ],
    0x461933,
    0,
    48,
    bend,
  )
  b.ball(0, 1.21, 0.525, 1.045, 0.085, 0.833, 0x672435, 0, 24)
  // Lip pigment, nose slits, tapered stripes and scale dots below the eyes.
  for (const s of [-1, 1]) {
    b.pipe(
      array(19, (i) => {
        let a = i * 0.102 * s
        return V(1.151 * sin(a), 1.234 + 0.109 * sin(a) ** 2 + 0.02 * cos(4 * a), 0.391 + 1.013 * cos(a))
      }),
      array(19, (i) => 0.022 + 0.011 * sin((PI * i) / 18)),
      belly,
      0,
      7,
    )
    b.place(0.191 * s, 1.436, 1.284, [-0.52, 0, 0.27 * s], () => {
      b.ball(0, 0, 0, 0.1, 0.104, 0.047, main, hide, 12)
      b.ball(0.019 * s, 0.007, 0.035, 0.032, 0.063, 0.021, ink, 0, 12)
    })
    for (let i = 0; i < 4; i++) {
      const a = s * (0.451 + 0.293 * i),
        y = 1.374 + 0.091 * sin(a) ** 2
      b.place(1.171 * sin(a), y, 0.391 + 0.975 * cos(a), [-0.44, a, s * 0.12], () => {
        b.ball(0, 0, -0.006, 0.061, 0.031, 0.021, belly, 0, 10)
        b.ball(0.1 * s, 0.053, -0.01, 0.023, 0.023, 0.014, belly, 0, 8)
      })
    }
    b.pipe(
      [
        V(0.453 * s, 1.555, 1.112),
        V(0.64 * s, 1.497, 1.129),
        V(0.92 * s, 1.489, 0.962),
        V(1.13 * s, 1.484, 0.674),
        V(1.158 * s, 1.48, 0.315),
      ],
      [0.009, 0.056, 0.075, 0.075, 0.013],
      dark,
      0,
      9,
    )
    b.ball(1.044 * s, 1.453, 0.029, 0.218, 0.193, 0.4, skin(dark), hide, 16)
    for (let i = 0; i < 5; i++) {
      const r = 0.036 + 0.026 * (1 + sin(i * 4))
      b.ball(
        (1.17 + 0.07 * sin(i * 0.86)) * s,
        1.5 + 0.081 * cos(i * 7),
        -0.29 + 0.122 * i,
        r,
        r,
        r,
        main,
        hide,
        10,
      )
    }
  }
  if (id === 'torrent') {
    for (const s of [-1, 1]) {
      const root = V(1.03 * s, 1.46, 0.306)
      let end
      for (let j = 0; j < 5; j++) {
        const a = 1.41 - j * 0.506,
          p = V((1.24 + 0.38 * cos(a)) * s, 1.62 + 0.49 * sin(a), -0.395 + 0.129 * j)
        if (end) {
          const mid = end.clone().lerp(p, 0.5).lerp(root, 0.261)
          b.tri(root, end, mid, 0x88eae0, 0)
          b.tri(root, mid, p, 0x3cc3cd, 0)
        }
        b.pipe([root, root.clone().lerp(p, 0.65), p], [0.062, 0.043, 0.005], dark, hide, 7)
        end = p
      }
    }
  }
  // Faceplate with a stepped crest framing the bridge of the nose.
  b.place(0, 1.916, 0.892, [-0.611, 0, 0], () => {
    b.pipe(
      [
        V(-0.53, 0, -0.14),
        V(-0.26, 0.033, 0.019),
        V(0, 0.026, 0.056),
        V(0.26, 0.033, 0.019),
        V(0.53, 0, -0.14),
      ],
      [0.081, 0.109, 0.137, 0.109, 0.081],
      dark,
      METAL,
      9,
    )
    jewel(b, 0, 0, 0.159, 0.171, accent)
  })
}

function hat(b, id, accent) {
  const straw = id === 'alto'
  const color = straw ? 0xffcc66 : 0x934063
  const w = (p, a) => {
    p.y += 0.072 * sin(a * 7) + 0.05 * cos(a * 3)
  }
  const rows = [
    [-0.056, 0.54],
    [0.02, 1.177],
    [0.095, 1.202],
    [0.175, 0.957],
    [0.365, 0.355],
    [0.4, 0.136],
  ]
  b.place(0, 2.241, 0.485, [0.06, 0, straw ? 0.103 : -0.113], () => {
    b.lathe(
      0,
      0,
      0,
      rows,
      (i, j) => tint(color, (j === 0 ? 0.37 : 1) * (i % 4 === 0 ? 0.87 : 1)),
      CLOTH,
      56,
      w,
    )
    b.pipe(
      array(57, (i) => {
        const a = (i / 56) * TAU
        return V(1.19 * sin(a), 0.053 + 0.072 * sin(a * 7) + 0.05 * cos(a * 3), 1.19 * cos(a))
      }),
      0.036,
      straw ? 0xae403d : brass,
      CLOTH,
      6,
    )
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU
      b.pipe(
        array(5, (j) => {
          let [y, r] = rows[j + 1]
          return V(r * sin(a), y + 0.05 * cos(a * 3), r * cos(a))
        }),
        [0.012, 0.025, 0.02, 0.018, 0.02],
        straw ? 0xd38647 : 0xf59886,
        0,
        5,
      )
    }
    b.ball(0, 0.44, 0, 0.138, 0.093, 0.138, accent, METAL)
  })
}

function shell(b, id, dark, sash, accent) {
  if (id === 'alto' || id === 'tenor') {
    // The pair carry small rope-laced drums. A different pitch for each voice.
    const r = id === 'alto' ? 0.471 : 0.55
    b.place(0, 1.04, -1.216, [-1.077, 0, 0], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.216, r],
          [0, r * 1.04],
          [0.18, r],
          [0.25, r * 0.94],
        ],
        sash,
        CLOTH,
        24,
      )
      b.lathe(
        0,
        0.248,
        0,
        [
          [0, r],
          [0.055, r * 0.971],
          [0.067, r * 0.894],
        ],
        0xffe6bc,
        0,
        24,
      )
      for (const y of [-0.156, 0.184, 0.284]) {
        b.pipe(
          array(25, (i) => V(r * sin((TAU * i) / 24), y, r * cos((TAU * i) / 24))),
          0.048,
          dark,
          METAL,
          7,
        )
      }
      for (let j = 0; j < 12; j++) {
        const a = (j * TAU) / 12
        b.place(0, 0, 0, a, () => {
          b.pipe([V(-0.129, -0.15, r), V(0, 0.165, r * 1.069), V(0.129, -0.15, r)], 0.021, brass, GOLD, 6)
          b.ball(0, 0.307, r * 0.871, 0.034, 0.028, 0.034, brass, GOLD, 8)
        })
      }
      b.place(0, 0.318, 0, [-PI * 0.5, 0, 0], () => jewel(b, 0, 0, 0, r * 0.527, sash))
    })
  } else if (id === 'torrent') {
    b.place(0, 1.442, -0.895, [-0.396, 0, -0.22], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.734, 0.329],
          [-0.601, 0.54],
          [-0.385, 0.688],
          [-0.11, 0.729],
          [0.192, 0.67],
          [0.431, 0.53],
          [0.516, 0.323],
          [0.557, 0.323],
          [0.577, 0.428],
          [0.697, 0.433],
          [0.715, 0.281],
          [0.701, 0.253],
        ],
        0xf8e3b4,
        hide,
        32,
      )
      for (const [y, r, w, c] of [
        [-0.527, 0.619, 0.027, dark],
        [-0.352, 0.72, 0.084, sash],
        [-0.255, 0.741, 0.026, brass],
        [0.006, 0.722, 0.027, dark],
        [0.24, 0.655, 0.041, dark],
        [0.657, 0.412, 0.048, brass],
        [0.712, 0.263, 0.032, dark],
      ]) {
        b.pipe(
          array(33, (i) => V(r * sin((TAU * i) / 32), y, r * cos((TAU * i) / 32))),
          w,
          c,
          CLOTH,
          8,
        )
      }
      b.lathe(
        0,
        0.706,
        0,
        [
          [0, 0.264],
          [0.028, 0.247],
        ],
        accent,
        24,
        24,
      )
      for (let i = 0; i < 12; i++) {
        b.place(0, 0, 0, (i * TAU) / 12, () => jewel(b, 0, 0.116, 0.694, 0.096, dark))
      }
    })
  } else if (id === 'guard' || id === 'toad') {
    // Layered saddle plates with thick, rolled edges.
    for (let i = 0; i < 4; i++) {
      const r = 0.812 - i * 0.067
      b.place(0, 1.64 - i * 0.154, -0.389 - i * 0.26, [0.322 + i * 0.137, 0, 0], () => {
        b.lathe(
          0,
          0,
          0,
          [
            [-0.33, r, 0.32],
            [-0.059, r * 1.21, 0.353],
            [-0.039, r * 1.228, 0.36],
            [-0.012, r * 1.23, 0.366],
            [0.009, r * 1.227, 0.362],
            [0.092, r * 1.198, 0.334],
            [0.18, r * 1.08, 0.24],
          ],
          (u, v) => (v === 2 || v === 3 ? brass : dark),
          METAL,
          24,
        )
        for (let s of [-1, 1]) {
          b.box(0.589 * s, 0.138, -0.123, 0.059, 0.127, 0.234, sash, 0.029, CLOTH)
          b.box(0.449 * s, 0.161, -0.193, 0.059, 0.094, 0.234, sash, 0.029, CLOTH)
        }

        b.place(0, 0.01, -0.362, PI, () => {
          jewel(b, 0, 0, 0.029, 0.159, accent)
          for (let s of [-1, 1]) {
            b.pipe(
              [
                V(0.073 * s, 0.02, 0.025),
                V(0.28 * s, 0.023, 0.002),
                V(0.415 * s, 0.011, -0.014),
                V(0.559 * s, 0.063, -0.043),
              ],
              [0.018, 0.024, 0.021, 0.005],
              brass,
              GOLD,
              6,
            )
          }
        })
      })
    }
    for (let s of [-1, 1]) {
      b.place(0.964 * s, 1.24, -0.488, [0.24, s * 0.27, -s * 1.1], () => {
        for (let j = 0; j < 3; j++) {
          b.box(0.324 * s * j, 0.084 - 0.032 * j * j, 0, 0.412, 0.161, 1.006 - 0.057 * j, dark, 0.084, METAL)
          b.place(0.324 * s * j, 0.195 - 0.032 * j * j, 0, [-PI * 0.5, 0, 0], () =>
            jewel(b, 0, 0, 0, 0.107, accent),
          )
          b.box(
            (0.151 + 0.324 * j) * s,
            0.089 - 0.032 * j * j,
            0,
            0.062,
            0.131,
            1.019 - 0.057 * j,
            brass,
            0.023,
            GOLD,
          )
          for (let t of [-1, 1])
            b.ball((0.082 + 0.324 * j) * s, 0.164 - 0.032 * j * j, 0.329 * t, 0.039, 0.036, 0.038, sash, 0, 8)
        }
      })
    }
  }
}

function crest(b, id, dark, sash, accent) {
  if (id === 'guard') {
    b.place(0, 2.055, 0.33, [0.169, 0, 0], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.247, 1.27, 0.899],
          [-0.131, 1.291, 0.936],
          [-0.056, 1.127, 0.918],
          [0.115, 1.004, 0.798],
          [0.222, 0.684, 0.591],
          [0.282, 0.171, 0.221],
        ],
        (i, j) => (j === 1 ? brass : dark),
        METAL,
        24,
        (p, a) => (p.y += 0.148 * cos(a)),
      )
      for (let s of [-1, 1]) {
        b.pipe(
          [
            V(0.084 * s, 0.054, 0.913),
            V(0.446 * s, 0.396, 0.902),
            V(0.669 * s, 0.55, 0.872),
            V(0.82 * s, 0.846, 0.807),
          ],
          [0.092, 0.107, 0.079, 0.003],
          brass,
          GOLD,
          6,
        )
      }
      for (let i = 0; i < 7; i++) {
        const z = 0.698 - i * 0.177
        b.pipe(
          [V(0, 0.102, z), V(0, 0.53 - 0.036 * i, z - 0.104), V(0, 0.839 - 0.061 * i, z - 0.494)],
          [0.143, 0.177, 0.005],
          i % 2 ? sash : 0xd43c35,
          CLOTH,
          10,
        )
      }
      jewel(b, 0, 0.2, 0.907, 0.204, sash)
    })
  } else if (id === 'toad') {
    // A formation of jade crystals on a bronze palanquin, visible from the player's side.
    for (let i = -2; i <= 2; i++) {
      const h = 1.06 - 0.268 * Math.abs(i)
      b.place(i * 0.326, 1.786, -0.677, [-0.215, 0, -0.235 * i], () => {
        b.lathe(
          0,
          0,
          0,
          [
            [0, 0.193],
            [0.243, 0.199],
            [h * 0.774, 0.176],
            [h, 0.005],
          ],
          (u, v) => (v === 3 ? 0xe0ffbf : u % 2 ? 0x2ec696 : 0x2a886f),
          METAL,
          6,
          null,
          false,
        )
        b.lathe(
          0,
          0,
          0,
          [
            [0.031, 0.22],
            [0.2, 0.213],
            [0.311, 0.198],
          ],
          (u, v) => (v === 1 ? dark : brass),
          GOLD,
          8,
        )
      })
    }
  } else if (id !== 'torrent') hat(b, id, accent)
}

// Splayed webbed digits and a folded tarsus give the hind limbs leverage in the jump.
function digits(b, main, belly) {
  b.ball(0, 0.132, 0.178, 0.232, 0.124, 0.326, main, hide, 14)
  for (let j = -1.5; j <= 1.5; j++) {
    const toe = V(j * 0.244, 0.046, 0.822 - 0.107 * Math.abs(j)),
      middle = V(j * 0.159, 0.098, 0.445)
    b.pipe([V(j * 0.061, 0.108, 0.216), middle, toe], [0.091, 0.066, 0.032], main, hide, 8)
    b.ball(toe.x, toe.y, toe.z, 0.079, 0.047, 0.107, belly, hide, 10)
    if (j > -1.5)
      b.tri(
        V(0, 0.114, 0.238),
        V(j * 0.208, 0.063, 0.611),
        V((j - 1) * 0.208, 0.063, 0.611),
        tint(main, 1.116),
        hide,
      )
  }
}

function limbs(b, s, fore, main, dark, belly, sash) {
  const x = s * (fore ? 1.052 : 1.168),
    z = fore ? 0.814 : -0.774
  b.place(x, 0, z, fore ? 0.261 * s : -0.162 * s, () => {
    if (fore) {
      digits(b, main, belly)
      b.pipe(
        [
          V(-0.316 * s, 1.073, -0.571),
          V(0.012 * s, 0.814, -0.472),
          V(0.066 * s, 0.475, -0.155),
          V(0, 0.156, 0.013),
        ],
        [0.284, 0.298, 0.247, 0.184],
        skin(main),
        hide,
        18,
      )
      b.place(0.026 * s, 0.461, -0.154, [-0.529, 0, 0], () => {
        b.lathe(
          0,
          0,
          0,
          [
            [-0.219, 0.205],
            [-0.172, 0.249],
            [0.171, 0.288],
            [0.211, 0.259],
          ],
          dark,
          METAL,
          16,
        )
        for (const y of [-0.143, 0.136])
          b.lathe(
            0,
            y,
            0,
            [
              [0, 0.287 + y * 0.143],
              [0.046, 0.29 + y * 0.143],
            ],
            brass,
            GOLD,
            16,
          )
        jewel(b, 0, 0.014, 0.27, 0.12, sash)
      })
    } else {
      b.place(-0.1 * s, 0.594, 0.412, [-0.475, -0.172 * s, -0.124 * s], () => {
        b.ball(0, 0, 0, 0.481, 0.473, 0.754, skin(main), hide, 22)
        for (let i = 0; i < 6; i++)
          b.ball(
            0.438 * s,
            0.13 * sin(i * 1.7),
            0.12 * i - 0.303,
            0.055,
            0.062,
            0.069,
            i % 2 ? belly : dark,
            hide,
            8,
          )
      })
      b.pipe(
        [V(-0.065 * s, 0.26, 0.974), V(0.058 * s, 0.241, 0.494), V(0.054 * s, 0.212, -0.267)],
        [0.201, 0.267, 0.158],
        skin(main),
        hide,
        16,
      )
      b.ball(0.054 * s, 0.212, -0.267, 0.186, 0.162, 0.198, main, hide, 14)
    }
  })
}

export function toadForm(root, mat, kind) {
  const [main, dark, belly, iris, sash, accent] = palettes[kind]
  const b = new Batch(),
    torso = group(root),
    head = group(torso)
  b.ball(0, 0.849, -0.282, 1.013, 0.762, 1.057, skin(main), hide, 28)
  b.ball(0, 0.548, 0.008, 0.921, 0.492, 0.896, belly, hide, 24)
  // Crossed braided cords, with a pair of bells on the singing companions.
  for (let s of [-1, 1]) {
    const path = array(17, (i) => {
      let a = (i * PI) / 16
      return V(s * (0.19 + 0.758 * sin(a)), 0.874 + 0.23 * sin(a), 1.023 * cos(a) - 0.213)
    })
    b.pipe(path, 0.134, sash, CLOTH, 9)
    b.pipe(
      path.map((p, i) => p.clone().add(V(0.078 * s * sin(i * 2), 0.077 * cos(i * 2), 0.068 * sin(i * 2)))),
      0.073,
      tint(sash, 1.27),
      CLOTH,
      8,
    )
    if (kind === 'alto' || kind === 'tenor') {
      b.ball(s * 0.864, 0.837, 0.799, 0.201, 0.232, 0.178, brass, GOLD, 14)
      b.ring(s * 0.864, 0.842, 0.951, 0.125, 0.11, 0.015, shadow, METAL, 14)
      b.box(s * 0.864, 0.754, 0.955, 0.034, 0.169, 0.049, ink, 0.012)
      b.pipe(
        [V(0.735 * s, 1.24, 0.519), V(0.87 * s, 1.053, 0.759), V(0.864 * s, 0.897, 0.81)],
        [0.056, 0.065, 0.044],
        sash,
        CLOTH,
        8,
      )
    }
  }
  shell(b, kind, dark, sash, accent)
  b.mesh(torso, mat)
  const sac = group(torso, 0, 0.704, 0.657)
  b.ball(0, 0, 0, 0.794, 0.494, 0.585, belly, hide, 28)
  for (let i = -3; i <= 3; i++) {
    const a = 0.307 * i
    b.pipe(
      array(13, (j) => {
        let l = (j - 6) * 0.196
        return V(0.799 * sin(a) * cos(l), 0.496 * sin(l), 0.588 * cos(a) * cos(l))
      }),
      0.011,
      tint(belly, 0.793),
      0,
      5,
    )
  }
  b.mesh(sac, mat)
  muzzle(b, kind, main, dark, belly, accent)
  crest(b, kind, dark, sash, accent)
  const gaze = eyes(b, kind, main, dark, belly, iris).mesh(head, mat)
  b.mesh(head, mat)
  const jaw = group(head, 0, 1.163, 0.044)
  b.lathe(
    0,
    0,
    0.346,
    [
      [-0.39, 0.326, 0.56],
      [-0.311, 0.736, 0.831],
      [-0.177, 0.99, 0.954],
      [-0.047, 1.102, 0.993],
      [0.009, 1.136, 1.003],
      [0.028, 1.098, 0.912],
    ],
    (i, j) => (j === 5 ? 0x8e3548 : belly),
    hide,
    40,
    (p, a) => (p.y += 0.109 * sin(a) ** 2 + 0.02 * cos(4 * a)),
  )
  b.ball(0, 0.001, 0.536, 1.033, 0.059, 0.79, 0x762038, 0, 24)
  b.ball(0, 0.027, 0.91, 0.53, 0.069, 0.358, 0xe27574, 0, 20)
  b.ball(0, 0.087, 0.584, 0.783, 0.169, 0.298, 0x56162d, 0, 24)
  b.mesh(jaw, mat)
  const feet = []
  for (let s of [-1, 1])
    for (let fore of [true, false]) {
      limbs(b, s, fore, main, dark, belly, sash)
      const mesh = b.mesh(root, mat)
      let ankle
      if (!fore) {
        ankle = group(mesh, 1.265 * s, 0.205, -1.03)
        b.place(0, -0.17, 0, 0.28 * s, () => digits(b, main, belly))
        b.mesh(ankle, mat)
      }
      feet.push({ s, fore, mesh, ankle })
    }
  return (t, squash, flight, effort, sing, lean, look, stride = 0) => {
    const breath = 0.018 * sin(t * 4.7),
      blink = clamp(1 - Math.abs(((t + 1.2) % 3.27) - 2.9) * 11)
    torso.scale.set(1 + 0.119 * squash, 1 - 0.226 * squash + breath, 1 + 0.07 * squash)
    torso.rotation.x = 0.16 * lean - 0.084 * flight
    torso.position.y = 0.108 * lean + 0.062 * flight
    head.rotation.y = 0.27 * look
    head.rotation.x = -0.072 * effort + 0.027 * sin(t * 3)
    head.position.y = 0.078 * effort
    gaze.scale.y = 1 - 0.925 * blink
    gaze.position.y = 1.819 * 0.925 * blink
    jaw.rotation.x = 0.33 * effort + 0.14 * sing
    sac.scale.set(
      1 + 0.17 * effort,
      1 - 0.331 * effort + breath,
      1 + 0.126 * sing + breath * 3 - 0.237 * effort,
    )
    sac.position.y = 0.69 - 0.143 * effort
    for (let { s, fore, mesh, ankle } of feet) {
      if (ankle) ankle.rotation.x = flight * 2.03
      mesh.scale.y = 1 - 0.199 * squash + 0.1 * flight
      mesh.position.x = s * (0.091 * squash + 0.11 * flight)
      mesh.position.z = (fore ? 0.441 * flight : -0.853 * flight) + 0.17 * s * stride * (fore ? 1 : -1)
      mesh.position.y = flight * (fore ? 0.026 : -0.459) + 0.138 * Math.max(0, stride * s * (fore ? 1 : -1))
      mesh.rotation.x = flight * (fore ? -0.454 : 0.373)
    }
  }
}
