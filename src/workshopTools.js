import { V, array, tint, sin, cos, PI, TAU, CLOTH, METAL, WOOD } from './geo.js'

const bronze = 0xc98a40,
  rice = 0xffe6bd,
  cork = 0xb98452,
  wood = 0x632d21,
  red = 0xc2352b,
  ink = 0x302334,
  steel = 0xc4ccd0,
  grip = 0xa8713f

// Turned pieces are stacked one by one, so every colour stops on a clean edge.
function turned(b, n, pieces) {
  for (const [color, mat, rows] of pieces)
    b.lathe(
      0,
      0,
      0,
      rows,
      typeof color === 'function' ? color : (i, j) => tint(color, j === 0 || j === rows.length - 1 ? 0.86 : 1),
      mat,
      n,
    )
}
// Cord wound around the shaft where the fingers close.
const binding = (from, to, turns) =>
  array(2 * turns + 1, (i) => [from + ((to - from) * i) / (2 * turns), i % 2 ? 0.0116 : 0.0102])

function float(b, v, n) {
  // A lacquered float with a length of line ready to cast.
  turned(b, n, [
    [
      cork,
      WOOD,
      v.hi || v.host
        ? [
            [-0.093, 0.004],
            [-0.089, 0.0092],
            [-0.05, 0.0106],
            [0.03, 0.0106],
            [0.034, 0.007],
          ]
        : [[-0.093, 0.008], [0.034, 0.0106]],
    ],
    [
      red,
      CLOTH,
      v.hi || v.host
        ? [
            [0.03, 0.009],
            [0.036, 0.0128],
            [0.045, 0.0128],
            [0.05, 0.01],
          ]
        : [[0.032, 0.012], [0.048, 0.012]],
    ],
    [rice, WOOD, [[0.046, 0.009], [0.06, 0.0178], [0.076, 0.0242], [0.092, 0.0262]]],
    [red, WOOD, [[0.092, 0.0262], [0.111, 0.0248], [0.127, 0.0176], [0.141, 0.0056]]],
  ])
  if (!v.mid) return
  turned(b, n, [
    [ink, WOOD, [[0.089, 0.0258], [0.09, 0.0272], [0.097, 0.0272], [0.098, 0.026]]],
    [bronze, METAL, [[0.137, 0.0046], [0.172, 0.0038]]],
    [rice, WOOD, [[0.17, 0.0036], [0.173, 0.0058], [0.184, 0.003]]],
  ])
  const m = v.hi ? 34 : v.host ? 18 : 10
  // Turns of one coil, held flat where they meet the cork.
  const loops = [[0.059, 0, -0.151], [0.054, 0.12, -0.146], [0.064, -0.09, -0.156]]
  for (const [r, lean, y] of loops.slice(0, v.hi ? 3 : 1))
    b.pipe(
      array(m + 1, (i) => {
        const a = (i * TAU) / m,
          x = (v.hi ? 0.66 : 0.47) * r * sin(a)
        return V(x * cos(lean), y + r * cos(a), -0.43 * x + x * sin(lean))
      }),
      0.0015,
      bronze,
      METAL,
      v.hi ? 5 : 4,
    )
}
function mallet(b, v, n) {
  // Wrapped felt mallet with a red silk lanyard.
  turned(b, n, [
    [
      bronze,
      METAL,
      v.hi || v.host
        ? [
            [-0.127, 0.001],
            [-0.124, 0.0096],
            [-0.117, 0.0112],
            [-0.11, 0.0086],
          ]
        : [[-0.125, 0.0112], [-0.11, 0.0112]],
    ],
    [wood, WOOD, [[-0.112, 0.0088], [-0.066, 0.0094]]],
    [ink, CLOTH, v.hi ? binding(-0.068, 0.044, 9) : [[-0.068, 0.0108], [0.044, 0.0108]]],
    [wood, WOOD, [[0.042, 0.0094], [0.146, 0.0098]]],
  ])
  const rings = v.hi ? 13 : v.host ? 8 : 5
  b.lathe(
    0,
    0.17,
    0,
    array(rings, (j) => {
      const a = (PI * j) / (rings - 1)
      return [-0.037 * cos(a), 0.0355 * sin(a) + 0.0006]
    }),
    (i, j) => tint(rice, 0.94 + 0.07 * cos(1.9 * i + 2.3 * j)),
    CLOTH,
    n,
  )
  if (!v.mid) return
  turned(b, n, [
    [bronze, METAL, [[0.092, 0.0098], [0.094, 0.0122], [0.106, 0.0122], [0.108, 0.0098]]],
    [v.obi, CLOTH, [[0.161, 0.0348], [0.163, 0.0366], [0.175, 0.0366], [0.177, 0.0348]]],
  ])
  b.pipe([V(0, -0.122, 0), V(-0.009, -0.146, 0), V(-0.003, -0.176, 0)], 0.0024, red, CLOTH, v.hi ? 7 : 3)
  b.lathe(
    -0.003,
    -0.18,
    0,
    [
      [-0.05, 0.0128],
      [-0.034, 0.0116],
      [-0.014, 0.0072],
      [-0.012, 0.0084],
      [-0.006, 0.0088],
      [0.002, 0.003],
    ],
    (i, j) => (j === 3 || j === 4 ? bronze : tint(red, 0.82 + (i % 2) * 0.3)),
    CLOTH,
    n,
  )
}
// A deep steel ladle: turned wooden grip, thin flattened neck riveted to the
// rim, and a hook to hang it from the edge of the pot.
function ladle(b, v, n) {
  turned(b, n, [
    [steel, METAL, [[-0.09, 0.0066], [-0.082, 0.0112], [-0.076, 0.0112]]],
    [grip, WOOD, v.hi ? [[-0.077, 0.0104], [-0.05, 0.0118], [0, 0.0106], [0.05, 0.0116], [0.07, 0.0092]] : [[-0.077, 0.0108], [0.07, 0.0104]]],
    [steel, METAL, [[0.069, 0.0098], [0.077, 0.0098], [0.084, 0.0056]]],
  ])
  b.place(0, 0, 0, [0, 0.62, 0], () => {
    const neck = [0.08, 0.12, 0.152, 0.164].map((y, i) => V(0, y, [0, 0.001, -0.003, -0.009][i]))
    b.skin(
      neck.map((p, i) => array(v.hi ? 8 : 5, (k) => {
        const a = (k * TAU) / (v.hi ? 8 : 5)
        return V(p.x + [0.0052, 0.0056, 0.008, 0.0105][i] * sin(a), p.y, p.z + 0.0028 * cos(a))
      })),
      tint(steel, 0.94),
      METAL,
    )
    if (v.mid) {
      b.pipe(
        array(v.hi ? 9 : 5, (i) => {
          const a = (i / (v.hi ? 8 : 4)) * PI * 1.25
          return V(0, -0.103 - 0.013 * sin(a), 0.013 - 0.013 * cos(a))
        }),
        0.0026,
        steel,
        METAL,
        v.hi ? 6 : 4,
      )
      for (const x of [-0.0045, 0.0045]) b.ball(x, 0.158, -0.0005, 0.0022, 0.0022, 0.0022, 0x7d868c, METAL, v.hi ? 6 : 4)
    }
    // The bowl is a continuous surface over the lip and inside.
    b.place(0, 0.218, -0.004, [-1.2, 0, 0], () => {
      const profile = [
        [-0.041, 0.001, 0x8b949a],
        [-0.039, 0.018, 0x98a2a8],
        [-0.03, 0.036, 0xaab4ba],
        [-0.014, 0.0485, 0xc0c9ce],
        [0.004, 0.054, 0xd3dadd],
        [0.0072, 0.0568, 0xf1f4f4],
        [0.0092, 0.0556, 0xf6f8f7],
        [0.006, 0.0518, 0xe4eaeb],
        [-0.013, 0.0462, 0xb5bfc5],
        [-0.028, 0.0338, 0x939da4],
        [-0.036, 0.0168, 0x7c868d],
        [-0.0378, 0.001, 0x727c83],
      ].filter((_, j) => v.hi || ![1, 5, 8, 10].includes(j))
      b.skin(
        profile.map(([y, r]) =>
          array(n, (i) => {
            const a = (i * TAU) / n
            return V(r * sin(a), y, r * cos(a))
          }),
        ),
        (i, j) => profile[j][2],
        METAL,
      )
    })
  })
}

// Handle axes are in wrist space. As a result the fingers, the shaft and
// the tool head move together, even on a bow or a turn towards the player.
export function workshopTool(b, v) {
  const n = v.hi ? 22 : v.host ? 12 : 6
  const draw = { fishing: float, music: mallet }[v.workshop] ?? ladle
  b.place(v.workshop === 'fishing' ? 0.012 : -0.012, -0.089, 0, [-PI / 2, 0, 0], () => draw(b, v, n))
}
