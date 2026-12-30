import { CatmullRomCurve3 } from 'three'
import { Batch, V, group, array, tint, PI, TAU, sin, cos, METAL, GOLD, CLOTH, WOOD } from './geo.js'
import { createBeast } from './castBeasts.js'
import { toadForm } from './toadForm.js'

// All contracts face -Z. The caller handles targeting, world scale and lifetime.
// A moving part owns one local batch and shares the actor material.
const sides = [-1, 1],
  ink = 0x1d1928,
  ivory = 0xf2e5c4,
  red = 0xab3234,
  gold = 0xf3b24a
function draw(root, mat, make) {
  const b = new Batch()
  make(b)
  return b.mesh(root, mat)
}
function tube(b, points, width, color, material = 0, n = 12) {
  const path = points.map((p) => V(...p))
  b.pipe(path, width, color, material, n)
}
function eyes(b, x, y, z, r, color = gold) {
  for (const s of sides) {
    b.place(x * s, y, z, [0, -s * 0.25, 0.27 * s], () => {
      b.ball(0, 0, 0, r, r * 0.75, r * 0.46, ink)
      b.ball(0, 0, -r * 0.15, r * 0.83, r * 0.59, r * 0.42, color)
      b.ball(-s * r * 0.12, 0, -r * 0.48, r * 0.16, r * 0.48, r * 0.12, ink)
      b.ball(r * 0.25, r * 0.27, -r * 0.5, r * 0.13, r * 0.13, r * 0.1, 0xffffff)
    })
  }
}

// The belly spiral is stationary. Only the raised neck and jaw sway.
function serpent(root, mat, key, slug = false) {
  const scale = slug
    ? 0xf9f3dc
    : ({ anko: 0x9b6244, kabuto: 0xc2b7ae, mitsuki: 0x90b9be, boruto: 0x325699 }[key] ?? 0x775299)
  const mark = slug ? 0x49acc7 : tint(scale, 0.49)
  draw(root, mat, (b) => {
    if (slug) {
      b.lathe(
        0,
        0,
        0,
        [
          [0.02, 0.58, 1.31, 0, 0.24],
          [0.14, 0.68, 1.32, 0, 0.24],
          [0.34, 0.61, 1.14, 0, 0.2],
          [0.52, 0.47, 0.77],
          [0.73, 0.34, 0.43, 0, -0.31],
        ],
        scale,
        0,
        32,
      )
      for (const s of sides)
        tube(
          b,
          [
            [s * 0.34, 0.57, -0.2],
            [s * 0.38, 0.53, 0.2],
            [s * 0.27, 0.44, 0.74],
            [s * 0.08, 0.32, 1.23],
          ],
          [0.11, 0.12, 0.1, 0.02],
          mark,
        )
    } else {
      const spine = new CatmullRomCurve3([
        V(1.34, 0.07, 0.45),
        V(0.7, 0.12, 0.87),
        V(-0.6, 0.15, 0.78),
        V(-0.91, 0.2, -0.44),
        V(0.13, 0.21, -0.86),
        V(0.81, 0.23, -0.27),
        V(0.37, 0.32, 0.5),
        V(-0.3, 0.47, 0.29),
        V(0, 0.68, -0.31),
      ]).getPoints(100)
      b.pipe(
        spine,
        spine.map((_, j) => 0.012 + 0.204 * Math.min(j / 39, 1)),
        (i, j) => (j % 8 < 2 ? mark : scale),
        0,
        18,
      )
    }
  })
  const neck = group(root, 0, 0.58, -0.32)
  const head = group(neck, 0, 0.92, 0)
  draw(neck, mat, (b) => {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.17, 0.23, 0.21],
        [0.08, 0.22, 0.21],
        [0.32, 0.2, 0.17, 0, 0.06],
        [0.55, 0.28, 0.19, 0, 0.1],
        [0.75, 0.31, 0.23, 0, 0.07],
        [0.93, 0.23, 0.21],
      ],
      (i, j) => (Math.abs(i - 14) < (slug ? 2 : 4) ? (slug ? mark : ivory) : j === 3 && !slug ? mark : scale),
      0,
      28,
    )
  })
  const jaw = group(head, 0, -0.068, -0.025)
  draw(head, mat, (b) => {
    b.ball(0, 0.035, -0.11, 0.34, 0.232, 0.404, scale, 0, 24)
    if (slug) {
      for (const s of sides) {
        tube(
          b,
          [
            [0.13 * s, 0.13, 0],
            [0.23 * s, 0.39, 0.01],
            [0.28 * s, 0.54, -0.055],
          ],
          [0.083, 0.054, 0.04],
          scale,
        )
        b.ball(0.28 * s, 0.54, -0.055, 0.084, 0.085, 0.081, ink)
        b.ball(0.26 * s, 0.58, -0.115, 0.019, 0.019, 0.017, ivory)
        b.ball(0.3 * s, 0.05, -0.187, 0.076, 0.068, 0.168, mark)
      }
      tube(
        b,
        [
          [-0.107, 0.01, -0.493],
          [0, -0.018, -0.508],
          [0.107, 0.01, -0.493],
        ],
        0.009,
        ink,
      )
      return
    }
    b.ball(0, -0.009, -0.313, 0.254, 0.156, 0.286, scale, 0, 20)
    eyes(b, 0.219, 0.069, -0.398, 0.082)
    for (const s of sides) {
      tube(
        b,
        [
          [0.106 * s, 0.071, -0.528],
          [0.218 * s, 0.135, -0.373],
          [0.307 * s, 0.1, -0.16],
        ],
        [0.015, 0.043, 0.009],
        mark,
      )
      tube(
        b,
        [
          [s * 0.14, -0.066, -0.49],
          [s * 0.133, -0.242, -0.473],
        ],
        [0.043, 0.003],
        ivory,
      )
      b.ball(0.072 * s, 0.009, -0.585, 0.021, 0.024, 0.014, ink)
    }
  })
  if (!slug)
    draw(jaw, mat, (b) => {
      b.ball(0, -0.063, -0.266, 0.253, 0.063, 0.286, ivory)
      b.ball(0, -0.034, -0.26, 0.235, 0.047, 0.282, 0x752039)
      for (const s of sides)
        tube(
          b,
          [
            [0, 0, -0.42],
            [0, -0.041, -0.69],
            [s * 0.061, 0.024, -0.8],
          ],
          [0.022, 0.018, 0.002],
          red,
        )
    })
  return (t) => {
    neck.rotation.z = 0.139 * sin(t * 2.15)
    neck.rotation.x = -0.063 + 0.063 * cos(t * 3.1)
    head.rotation.set(0.062 * sin(t * 4), -0.167 * sin(t * 2.15), -neck.rotation.z * 0.7)
    jaw.rotation.x = -0.26 - 0.2 * sin(5 * t)
  }
}

function flyer(root, mat, kind, delay = 0) {
  const dragon = kind === 'dragon',
    clay = kind === 'clay' || dragon,
    black = kind === 'crow',
    owl = kind === 'owl',
    hawk = kind === 'hawk' || owl
  const color = owl ? 0x847361 : clay ? ivory : black ? 0x242336 : hawk ? 0xab7247 : 0xf9f8ee
  const trim = clay ? 0xccb9a2 : black ? 0x404961 : hawk ? 0x653d27 : ink
  const flight = group(root)
  draw(flight, mat, (b) => {
    b.ball(0, 0, 0, 0.217, 0.22, 0.468, color, 0, 18)
    if (dragon) {
      // The clay wyrm has a ridged tail, double horns and a hollow mouth.
      const tail = new CatmullRomCurve3([
        V(0, 0, 0.225),
        V(0, -0.153, 0.687),
        V(0.172, -0.331, 1.121),
        V(0.589, -0.248, 1.481),
        V(0.735, 0.145, 1.38),
      ])
      const path = tail.getPoints(32)
      b.pipe(
        path,
        path.map((p, i) => 0.158 - 0.0047 * i),
        (i, j) => (j % 4 === 0 ? trim : ivory),
        0,
        14,
      )
      for (let j = 1; j < 25; j += 4) {
        const p = path[j]
        b.ball(p.x, p.y + 0.138 - j * 0.0036, p.z, 0.108 - j * 0.002, 0.092 - j * 0.002, 0.091, ivory)
      }
      tube(
        b,
        [
          [0, 0.013, -0.225],
          [0, 0.246, -0.529],
          [0, 0.206, -0.854],
        ],
        [0.17, 0.155, 0.188],
        ivory,
      )
      b.ball(0, 0.201, -0.857, 0.266, 0.221, 0.319, ivory)
      b.ball(0, 0.071, -1.033, 0.212, 0.126, 0.184, 0x542a3f)
      b.ball(0, -0.014, -1.015, 0.212, 0.088, 0.234, ivory)
      b.ball(0, 0.162, -1.05, 0.223, 0.118, 0.218, ivory)
      eyes(b, 0.189, 0.246, -1.031, 0.057, red)
      for (const s of sides) {
        tube(
          b,
          [
            [s * 0.116, 0.307, -0.857],
            [s * 0.188, 0.451, -0.762],
            [s * 0.27, 0.571, -0.589],
          ],
          [0.087, 0.052, 0.002],
          ivory,
        )
        b.ball(s * 0.082, 0.182, -1.25, 0.021, 0.027, 0.014, ink)
        for (let i = 0; i < 3; i++)
          tube(
            b,
            [
              [s * (0.047 + i * 0.054), 0.104, -1.198 + i * 0.015],
              [s * (0.048 + i * 0.051), 0.015, -1.217 + i * 0.016],
            ],
            [0.028, 0.002],
            ivory,
          )
        tube(
          b,
          [
            [s * 0.178, 0.25, -0.872],
            [s * 0.349, 0.31, -0.716],
            [s * 0.461, 0.337, -0.544],
          ],
          [0.097, 0.068, 0.001],
          ivory,
        )
      }
    } else if (owl) {
      b.ball(0, 0.14, -0.329, 0.243, 0.227, 0.21, color, 0, 18)
      b.ball(0, -0.031, -0.163, 0.184, 0.174, 0.262, ivory, 0, 15)
      for (const s of sides) {
        b.ball(0.102 * s, 0.146, -0.494, 0.136, 0.143, 0.044, ivory, 0, 16)
        b.ball(0.102 * s, 0.165, -0.524, 0.084, 0.093, 0.028, 0x573f2e, 0, 16)
        tube(
          b,
          [
            [0.068 * s, 0.203, -0.489],
            [0.176 * s, 0.299, -0.429],
            [0.254 * s, 0.412, -0.322],
          ],
          [0.053, 0.06, 0.001],
          trim,
        )
        for (let i = 0; i < 4; i++) {
          const z = 0.389 - 0.018 * i
          b.ball(0.064 * s, 0.012 - 0.046 * i, -z, 0.025, 0.015, 0.013, color, 0, 9)
        }
      }
      eyes(b, 0.103, 0.166, -0.548, 0.057, 0xeabc39)
      tube(
        b,
        [
          [0, 0.135, -0.532],
          [0, 0.091, -0.599],
          [0, 0.034, -0.592],
        ],
        [0.041, 0.033, 0.001],
        gold,
      )
      for (let i = -1; i <= 1; i++)
        tube(
          b,
          [
            [0, 0, 0.31],
            [i * 0.075, 0, 0.532],
            [i * 0.124, 0.079, 0.644],
          ],
          [0.073, 0.066, 0.007],
          i ? trim : color,
        )
    } else {
      b.ball(0, 0.127, -0.38, 0.18, 0.161, 0.219, color)
      if (hawk) b.ball(0, 0.059, -0.408, 0.156, 0.129, 0.19, ivory)
      eyes(b, 0.104, 0.169, -0.541, 0.038, black ? red : gold)
      tube(
        b,
        [
          [0, 0.106, -0.516],
          [0, 0.089, -0.73],
          [0, 0.037, -0.748],
        ],
        [0.107, 0.038, 0.002],
        black ? ink : gold,
      )
      for (let i = -2; i <= 2; i++)
        tube(
          b,
          [
            [0, 0, 0.24],
            [i * 0.054, -0.02, 0.574],
            [i * 0.116, 0.022, 0.91 - 0.061 * Math.abs(i)],
          ],
          [0.052, 0.073, 0.015],
          i % 2 ? trim : color,
        )
    }
    for (const s of sides)
      tube(
        b,
        [
          [s * 0.103, -0.129, 0],
          [s * 0.119, -0.256, 0.08],
          [s * 0.134, -0.301, -0.05],
        ],
        [0.042, 0.035, 0.005],
        gold,
      )
    if (clay)
      for (let i = 0; i < 6; i++)
        b.ring(0, 0, 0.025 + i * 0.052, 0.206 - i * 0.012, 0.211 - i * 0.01, 0.011, trim)
  })
  const wings = sides.map((s) => {
    const wing = group(flight, s * 0.117, 0.049, 0)
    draw(wing, mat, (b) => {
      tube(
        b,
        [
          [0, 0, 0],
          [s * 0.33, 0.079, -0.065],
          [s * 0.698, 0.056, 0.055],
          [s * 1.04, 0.01, 0.208],
        ],
        [0.143, 0.156, 0.111, 0.008],
        color,
      )
      if (dragon) {
        for (let j = 0; j < 7; j++) {
          const x = j * 0.145
          tube(
            b,
            [
              [s * x, 0.058, 0.018],
              [s * (x + 0.175), -0.016, 0.341],
              [s * (x + 0.269), -0.086, 0.786 - 0.257 * x],
            ],
            [0.131, 0.109, 0.006],
            j % 2 ? ivory : tint(ivory, 0.931),
          )
        }
        tube(
          b,
          [
            [s * 0.635, 0.071, 0.016],
            [s * 0.733, 0.217, -0.123],
            [s * 0.751, 0.245, -0.281],
          ],
          [0.086, 0.041, 0.002],
          ivory,
        )
        return
      }
      for (let j = 0; j < 10; j++) {
        const w = j / 10
        b.place(
          s * (0.139 + 0.875 * w),
          0.062 * sin(PI * w),
          0.178 + w * 0.082,
          [0, s * (0.092 + w * 0.94), 0],
          () => {
            b.ball(0, 0, 0.081, 0.099, 0.042, 0.28 + w * 0.08, j % 2 ? color : tint(color, 0.921))
            b.ball(0, -0.002, 0.263 + w * 0.073, 0.066, 0.032, 0.113, trim)
            b.ball(0, 0.039, 0.096, 0.011, 0.007, 0.236, trim)
          },
        )
      }
    })
    return wing
  })
  return (t) => {
    const q = t * 6 + delay
    flight.position.y = 1.36 + 0.117 * sin(q + 0.5)
    flight.rotation.set(0.05 + 0.071 * cos(q), 0.13 * sin(t + delay), 0.144 * sin(t * 2 + delay))
    wings.forEach((g, i) => (g.rotation.z = sides[i] * (0.23 + 0.654 * cos(q))))
  }
}

function shark(root, mat) {
  const body = group(root),
    tail = group(body, 0, 0, 0.57),
    slate = 0x497ba2
  draw(body, mat, (b) => {
    b.place(0, 0, 0, [PI * 0.5, 0, 0], () =>
      b.lathe(
        0,
        0,
        0,
        [
          [-1.2, 0.018],
          [-0.95, 0.22, 0.136],
          [-0.59, 0.334, 0.27],
          [0.05, 0.364, 0.384],
          [0.46, 0.232, 0.24],
          [0.67, 0.114, 0.132],
        ],
        (i, j) => (cos((i * TAU) / 24) > 0.4 ? ivory : slate),
        0,
        24,
      ),
    )
    eyes(b, 0.233, 0.025, -0.88, 0.047)
    tube(
      b,
      [
        [0, 0.22, -0.015],
        [0, 0.51, 0.077],
        [0, 0.785, 0.261],
      ],
      [0.165, 0.096, 0.003],
      slate,
    )
    for (const s of sides) {
      tube(
        b,
        [
          [s * 0.234, -0.048, -0.131],
          [s * 0.519, -0.136, -0.057],
          [s * 0.871, -0.243, 0.199],
        ],
        [0.102, 0.098, 0.003],
        slate,
      )
      for (let i = 0; i < 3; i++)
        tube(
          b,
          [
            [s * 0.32, 0.147, -0.45 + i * 0.085],
            [s * 0.353, -0.134, -0.521 + i * 0.083],
          ],
          [0.015, 0.003],
          ink,
        )
      for (let i = 0; i < 6; i++)
        tube(
          b,
          [
            [s * i * 0.041, -0.082, -0.994 + i * 0.022],
            [s * i * 0.042, -0.16, -0.998 + i * 0.022],
          ],
          [0.031, 0.001],
          ivory,
        )
    }
  })
  draw(tail, mat, (b) => {
    tube(
      b,
      [
        [0, 0, 0],
        [0, 0, 0.41],
        [0, 0.423, 0.744],
      ],
      [0.165, 0.096, 0.002],
      slate,
    )
    tube(
      b,
      [
        [0, 0, 0.386],
        [0, -0.321, 0.683],
      ],
      [0.089, 0.001],
      slate,
    )
  })
  return (t) => {
    body.position.y = 1.157 + 0.167 * sin(t * 2)
    body.rotation.y = 0.183 * sin(t * 5)
    tail.rotation.y = 0.527 * sin(t * 5 - 0.86)
  }
}

// A segmented mask and four suspended arms for puppets. Carved guardians
// get a halo of palms, the spirit court an array of violet eyes.
function sentinel(root, mat, kind, accent) {
  const wood = kind === 'wood',
    puppet = kind === 'puppet',
    stone = kind === 'stone',
    human = kind === 'echo'
  const base = stone ? 0x806454 : wood ? 0x97633e : puppet ? 0xb97749 : human ? 0x678497 : 0x5c4657
  const trim = stone ? 0xb0987c : wood ? 0x3e613e : puppet ? red : human ? 0xcbdfe0 : 0xb78acf
  const torso = group(root, 0, 0.81, 0)
  const head = group(torso, 0, 0.82, 0)
  draw(torso, mat, (b) => {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.756, 0.5, 0.317],
        [-0.65, 0.43, 0.306],
        [-0.26, 0.343, 0.215],
        [0, 0.218, 0.193],
        [0.397, 0.361, 0.226],
        [0.578, 0.416, 0.247],
        [0.617, 0.256, 0.213],
        [0.726, 0.119, 0.122],
      ],
      (i, j) => (j === 1 || j === 3 || j === 5 ? trim : tint(base, 0.88 + 0.14 * sin(i * 3))),
      wood ? WOOD : CLOTH,
      18,
    )
    for (let j = 0; j < 4; j++)
      b.box(
        0,
        0.086 + j * 0.125,
        -0.205 - j * 0.015,
        0.467 + j * 0.034,
        0.102,
        0.069,
        tint(base, 1.26),
        0.018,
        WOOD,
      )
    b.ring(0, 0.372, -0.29, 0.135, 0.135, 0.022, gold, GOLD)
    b.ball(0, 0.372, -0.286, 0.106, 0.106, 0.034, accent)
    if (wood || (!puppet && !human)) {
      b.ring(0, 0.686, 0.35, 0.904, 0.869, 0.076, base, WOOD, 48)
      for (let j = -7; j <= 7; j++) {
        const a = j * 0.298
        b.place(0.831 * sin(a), 0.686 + 0.789 * cos(a), 0.36, [0, 0, -a], () => {
          if (wood) {
            b.ball(0, 0.17, 0, 0.128, 0.203, 0.07, tint(base, 1.25))
            for (let f = -2; f <= 2; f++)
              tube(
                b,
                [
                  [0.048 * f, 0.261, 0],
                  [0.052 * f, 0.487 - Math.abs(f) * 0.048, -0.033],
                ],
                [0.029, 0.015],
                tint(base, 1.19),
              )
          } else {
            tube(
              b,
              [
                [0, 0.01, 0],
                [0, 0.321, -0.162],
              ],
              [0.091, 0.002],
              ivory,
            )
            b.ball(0, 0.057, -0.09, 0.088, 0.055, 0.039, trim)
          }
        })
      }
    }
  })
  draw(head, mat, (b) => {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.206, 0.098, 0.13],
        [-0.138, 0.19, 0.174],
        [0.02, 0.244, 0.21],
        [0.211, 0.222, 0.195],
        [0.317, 0.123, 0.119],
      ],
      puppet ? ivory : tint(base, 1.16),
      0,
      18,
    )
    eyes(b, 0.101, 0.027, -0.19, 0.058, trim)
    b.box(0, -0.091, -0.174, 0.301, 0.067, 0.042, ink, 0.01)
    for (let i = -3; i <= 3; i++) b.box(0.038 * i, -0.083, -0.198, 0.032, 0.022, 0.021, ivory)
    for (let i = -3; i <= 3; i++)
      tube(
        b,
        [
          [0.047 * i, 0.168, -0.089],
          [0.06 * i, 0.269, -0.093],
          [0.079 * i, 0.501 - 0.066 * Math.abs(i), 0.103],
        ],
        [0.064, 0.079, 0.002],
        i % 2 ? tint(base, 0.56) : trim,
      )
    b.box(0, 0.13, -0.202, 0.396, 0.057, 0.024, trim, 0.006)
    if (!human && !wood) {
      b.ball(0, 0.134, -0.221, 0.056, 0.05, 0.035, ink)
      b.ball(0, 0.134, -0.252, 0.039, 0.037, 0.015, accent)
    }
  })
  const arms = array(puppet ? 4 : 2, (i) => {
    const s = sides[i % 2],
      arm = group(torso, s * 0.31, i < 2 ? 0.467 : 0.289, 0.026)
    draw(arm, mat, (b) => {
      tube(
        b,
        [
          [0, 0, 0],
          [s * 0.27, -0.29, -0.097],
          [s * 0.331, -0.109, -0.577],
        ],
        [0.139, 0.083, 0.086],
        base,
        WOOD,
      )
      for (const p of [
        [0, 0, 0],
        [s * 0.27, -0.29, -0.097],
        [s * 0.331, -0.109, -0.577],
      ])
        b.ball(...p, 0.128, 0.122, 0.134, trim)
      for (let j = -1; j < 3; j++)
        tube(
          b,
          [
            [s * 0.34 + j * 0.041, -0.076, -0.651],
            [s * 0.329 + j * 0.064, 0.04, -0.754],
            [s * 0.31 + j * 0.069, 0.053, -0.826],
          ],
          [0.03, 0.024, 0.009],
          ivory,
        )
      if (puppet)
        tube(
          b,
          [
            [s * 0.333, -0.12, -0.539],
            [s * 0.339, -0.16, -1.13],
          ],
          [0.057, 0.001],
          0xc2cccf,
          METAL,
        )
    })
    return arm
  })
  return (t) => {
    torso.position.y = 0.81 + 0.022 * sin(t * 3) + (puppet ? 0.316 + 0.098 * sin(t * 5) : 0)
    head.rotation.set(0.062 * sin(t * 4), 0.183 * cos(t * 2), 0)
    arms.forEach((g, i) =>
      g.rotation.set(
        (i < 2 ? 0.225 : -0.559) + 0.46 * sin(t * 3 + i * 1.94),
        sides[i % 2] * (0.197 * sin(t * 4 + i)),
        sides[i % 2] * (i < 2 ? 0.364 : -0.316),
      ),
    )
  }
}

function sacredTree(root, mat) {
  const branch = group(root, 0, 0.49, 0)
  draw(root, mat, (b) => {
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8
      tube(
        b,
        [
          [0, 0.54, 0],
          [0.44 * sin(a), 0.141, 0.46 * cos(a)],
          [1.0 * sin(a + 0.29), 0.032, 1.0 * cos(a + 0.29)],
        ],
        [0.157, 0.143, 0.018],
        0x725441,
        WOOD,
      )
    }
    b.lathe(
      0,
      0,
      0,
      [
        [0, 0.31],
        [0.45, 0.206],
        [0.72, 0.192],
      ],
      0x886653,
      WOOD,
    )
  })
  draw(branch, mat, (b) => {
    tube(
      b,
      [
        [0, 0, 0],
        [-0.064, 0.51, 0.041],
        [0.068, 0.885, 0.076],
        [0, 1.62, 0.023],
      ],
      [0.222, 0.191, 0.135, 0.041],
      0x886653,
      WOOD,
    )
    for (let i = 0; i < 10; i++) {
      const a = i * TAU * 0.382
      const x = (0.89 - i * 0.062) * sin(a),
        z = (0.89 - i * 0.062) * cos(a),
        y = 0.641 + i * 0.105
      tube(
        b,
        [
          [0, y - 0.48, 0],
          [x * 0.69, y - 0.311, z * 0.647],
          [x, y, z],
        ],
        [0.116, 0.079, 0.031],
        0x755745,
        WOOD,
      )
      b.ball(x, y, z, 0.404, 0.239, 0.381, i % 2 ? 0x58823c : 0x7f9d4b)
      b.ball(x - 0.1, y + 0.117, z + 0.076, 0.295, 0.171, 0.266, 0x809e51)
    }
    b.place(0, 0.388, 0, [PI * 0.5, 0, 0], () => b.ring(0, 0, 0, 0.247, 0.245, 0.031, gold))
    for (const s of sides) b.box(s * 0.131, 0.276, -0.207, 0.083, 0.194, 0.013, ivory)
  })
  return (t) => {
    branch.rotation.z = 0.048 * sin(t * 3)
    branch.rotation.x = 0.034 * cos(t * 4)
  }
}

function staffKeeper(root, mat) {
  const dark = 0x48424b,
    hide = 0xb57b66,
    fur = 0xaaa19b
  const body = group(root, 0, 0.89, 0),
    head = group(body, 0, 0.647, -0.15)
  draw(root, mat, (b) => {
    for (const s of sides) {
      tube(
        b,
        [
          [0.146 * s, 0.849, 0],
          [0.319 * s, 0.467, -0.182],
          [0.339 * s, 0.097, 0],
        ],
        [0.17, 0.142, 0.085],
        dark,
      )
      b.ball(0.339 * s, 0.074, -0.07, 0.108, 0.073, 0.198, hide)
    }
    tube(
      b,
      [
        [0, 0.771, 0.079],
        [0, 0.537, 0.416],
        [0.366, 0.64, 0.738],
        [0.44, 1.03, 0.633],
        [0.189, 1.11, 0.676],
      ],
      [0.092, 0.078, 0.065, 0.044, 0.01],
      dark,
    )
  })
  draw(body, mat, (b) => {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.183, 0.314, 0.204],
        [0, 0.252, 0.186],
        [0.28, 0.302, 0.238],
        [0.443, 0.41, 0.209],
        [0.574, 0.178, 0.134],
      ],
      (i, j) => (j === 1 ? red : dark),
      CLOTH,
      21,
    )
    for (const s of sides) {
      const x = s > 0 ? 0.775 : -0.684
      tube(
        b,
        [
          [s * 0.34, 0.417, 0],
          [s * 0.555, 0.076, 0.01],
          [x, s > 0 ? 0.168 : -0.468, -0.169],
        ],
        [0.182, 0.125, 0.11],
        fur,
      )
      b.ball(x, s > 0 ? 0.168 : -0.468, -0.17, 0.126, 0.112, 0.156, hide)
      tube(
        b,
        [
          [0, 0.073, -0.193],
          [s * 0.26, 0.405, -0.161],
        ],
        [0.043, 0.056],
        gold,
      )
    }
    tube(
      b,
      [
        [0.772, -0.827, -0.23],
        [0.772, 1.18, -0.23],
      ],
      0.056,
      ink,
      METAL,
    )
    for (const y of [-0.856, 1.143])
      b.lathe(
        0.772,
        y,
        -0.23,
        [
          [0, 0.062],
          [0.101, 0.073],
          [0.161, 0.062],
        ],
        gold,
        GOLD,
      )
  })
  draw(head, mat, (b) => {
    b.ball(0, 0, 0, 0.304, 0.329, 0.279, dark)
    for (const s of sides) {
      b.ball(s * 0.264, 0.001, -0.059, 0.129, 0.114, 0.072, hide)
      b.ball(s * 0.094, 0.005, -0.221, 0.133, 0.119, 0.078, hide)
      tube(
        b,
        [
          [s * 0.196, 0.008, -0.186],
          [s * 0.222, -0.209, -0.227],
          [s * 0.252, -0.346, -0.178],
        ],
        [0.068, 0.065, 0.004],
        fur,
      )
    }
    b.ball(0, -0.116, -0.249, 0.14, 0.118, 0.123, hide)
    b.ball(0, -0.062, -0.344, 0.062, 0.032, 0.031, ink)
    eyes(b, 0.101, 0.022, -0.288, 0.057)
    b.box(0, 0.138, -0.264, 0.43, 0.077, 0.034, red, 0.013)
    b.box(0, 0.14, -0.284, 0.126, 0.094, 0.027, gold, 0.013, METAL)
    tube(
      b,
      [
        [-0.087, -0.15, -0.353],
        [0, -0.159, -0.368],
        [0.087, -0.15, -0.353],
      ],
      0.008,
      ink,
    )
  })
  return (t) => {
    head.rotation.set(0.086 * cos(t * 4), 0.183 * sin(t * 2), 0)
    body.rotation.y = 0.061 * cos(t * 3)
  }
}

function guardian(root, mat, kind) {
  const turtle = kind === 'turtle',
    carved = kind === 'wood',
    armored = kind === 'salamander',
    trunk = kind === 'tapir'
  const fur =
    { turtle: 0x7d996a, tapir: 0x9a6d54, wood: 0xa57948, ink: ivory, salamander: 0xb68b53 }[kind] ?? 0x775389
  const body = group(root, 0, 0.704, 0),
    head = group(body, 0, 0.206, -0.682)
  draw(body, mat, (b) => {
    b.ball(0, 0, 0, 0.488, 0.393, 0.769, fur, 0, 20)
    if (turtle || armored) {
      b.ball(0, 0.108, 0.073, 0.656, 0.577, 0.787, 0x76513a, 0, 24)
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4
        b.place(0.47 * sin(a), 0.332, 0.574 * cos(a) + 0.082, [0, a, 0], () =>
          b.box(0, 0, 0, 0.364, 0.289, 0.144, i % 2 ? 0xa57448 : 0x966f4b, 0.043),
        )
      }
      b.place(0, 0.047, 0.061, [PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.639, 0.766, 0.043, ivory))
    } else {
      for (let i = 0; i < 7; i++)
        tube(
          b,
          [
            [0, 0.326, 0.089 * i - 0.126],
            [0, 0.711 - 0.045 * i, 0.164 * i + 0.058],
          ],
          [0.12, 0.003],
          i % 2 ? ink : tint(fur, 0.63),
        )
    }
    for (const s of sides)
      for (const z of [-0.356, 0.422]) {
        tube(
          b,
          [
            [s * 0.247, 0.038, z],
            [s * 0.421, -0.306, z + 0.084],
            [s * 0.431, -0.559, z],
          ],
          [0.225, 0.143, 0.112],
          fur,
        )
        b.ball(s * 0.431, -0.567, z - 0.067, 0.168, 0.126, 0.236, fur)
        for (let j = -1; j <= 1; j++)
          tube(
            b,
            [
              [s * 0.431 + j * 0.084, -0.56, z - 0.203],
              [s * 0.431 + j * 0.079, -0.641, z - 0.315],
            ],
            [0.047, 0.003],
            ivory,
          )
      }
    if (kind === 'ink' || carved)
      for (const side of sides)
        for (let i = 0; i < 4; i++) {
          tube(
            b,
            [
              [side * 0.324, 0.284, -0.204 + i * 0.157],
              [side * 0.48, 0.072, -0.25 + i * 0.157],
              [side * 0.403, -0.141, -0.19 + i * 0.163],
            ],
            [0.025, 0.032, 0.003],
            carved ? 0x6a4830 : ink,
          )
        }
    if (turtle || armored) {
      tube(
        b,
        [
          [0, 0.039, 0.644],
          [0, 0.05, 0.891],
          [0, -0.204, 1.191],
        ],
        [0.154, 0.093, 0.003],
        fur,
      )
      return
    }
    tube(
      b,
      [
        [0, 0.081, 0.58],
        [0.122, 0.023, 0.946],
        [0.304, 0.424, 1.063],
        [0.297, 0.713, 0.787],
      ],
      [0.148, 0.091, 0.069, 0.021],
      fur,
    )
  })
  draw(head, mat, (b) => {
    b.ball(0, 0, 0, 0.414, 0.366, 0.426, fur, 0, 22)
    if (!turtle && !armored) {
      for (let j = 0; j < 15; j++) {
        const a = (j * TAU) / 15
        tube(
          b,
          [
            [0.313 * sin(a), 0.293 * cos(a), 0.051],
            [0.441 * sin(a), 0.406 * cos(a), 0.174],
            [(0.655 + 0.06 * sin(j * 3)) * sin(a), 0.607 * cos(a), 0.28],
          ],
          [0.126, 0.138, 0.002],
          carved ? (j % 2 ? 0x506433 : 0x68884a) : j % 3 === 0 ? ink : tint(fur, 0.68),
        )
      }
      for (const s of sides) b.ball(0.342 * s, 0.256, -0.006, 0.116, 0.129, 0.072, ink)
    }
    b.ball(0, -0.093, -0.352, 0.245, 0.164, 0.186, turtle ? fur : ivory)
    b.ball(0, -0.032, -0.501, 0.111, 0.065, 0.052, ink)
    eyes(b, 0.175, 0.057, -0.372, 0.084, turtle ? gold : red)
    if (trunk) {
      for (const s of sides) {
        b.ball(0.412 * s, 0.141, 0.009, 0.247, 0.258, 0.088, fur)
        b.ball(0.438 * s, 0.127, -0.048, 0.171, 0.208, 0.056, 0xbc8068)
        tube(
          b,
          [
            [s * 0.2, -0.144, -0.351],
            [s * 0.187, -0.263, -0.62],
            [s * 0.22, -0.109, -0.858],
          ],
          [0.068, 0.053, 0.003],
          ivory,
        )
      }
      b.ball(0.122, -0.415, -1.004, 0.095, 0.089, 0.073, ink)
      tube(
        b,
        [
          [0, -0.052, -0.45],
          [0, -0.364, -0.613],
          [0.122, -0.533, -0.832],
          [0.122, -0.415, -1.004],
        ],
        [0.139, 0.107, 0.079, 0.097],
        fur,
      )
    }
    if (!turtle && !trunk)
      for (const s of sides)
        tube(
          b,
          [
            [s * 0.18, -0.147, -0.444],
            [s * 0.148, -0.372, -0.389],
          ],
          [0.049, 0.002],
          ivory,
        )
    if (armored) b.box(0, 0.249, -0.314, 0.618, 0.131, 0.118, ink, 0.024, METAL)
    if (carved) for (const s of sides) b.ball(s * 0.214, -0.036, -0.372, 0.064, 0.053, 0.058, 0x7a5125)
    if (kind === 'ink')
      for (const s of sides) {
        for (let j = 0; j < 3; j++)
          tube(
            b,
            [
              [s * 0.332, 0.001 - 0.069 * j, -0.193],
              [s * 0.204, -0.096 - 0.048 * j, -0.368],
            ],
            [0.021, 0.003],
            ink,
          )
        tube(
          b,
          [
            [s * 0.233, 0.299, -0.055],
            [s * 0.201, 0.474, 0.019],
          ],
          [0.101, 0.002],
          ink,
        )
      }
    if (turtle) {
      tube(
        b,
        [
          [-0.207, -0.152, -0.463],
          [0, -0.189, -0.545],
          [0.207, -0.152, -0.463],
        ],
        0.009,
        ink,
      )
      b.ball(0, 0.202, -0.115, 0.432, 0.061, 0.324, red)
      b.box(0, 0.202, -0.417, 0.276, 0.105, 0.044, 0xb6b8bf, 0.016, METAL)
    }
  })
  return (t) => {
    head.rotation.set(0.136 * sin(t * 3), 0.172 * sin(t * 2), 0.069 * cos(t * 4))
    body.scale.y = 1 + 0.026 * cos(t * 4)
  }
}

function swarm(root, mat, blades) {
  const ring = group(root, 0, 1.16, 0)
  draw(ring, mat, (b) => {
    const count = blades ? 16 : 56
    for (let i = 0; i < count; i++) {
      const a = 2.39996 * i,
        r = 0.94 + 0.239 * sin(i * 6.129)
      b.place(r * sin(a), 0.627 * cos(i * 4.32), r * cos(a), [0.241 * sin(a), a + 0.65, 0], () => {
        if (blades) {
          tube(
            b,
            [
              [0, 0, 0.24],
              [0, 0, -0.064],
              [0, 0, -0.126],
              [0, 0, -0.423],
            ],
            [0.027, 0.023, 0.084, 0.002],
            0xb0c3ce,
            METAL,
            5,
          )
          b.place(0, 0, 0.223, [0, PI / 2, 0], () => b.ring(0, 0, 0, 0.071, 0.071, 0.013, ink, METAL, 12))
        } else {
          b.ball(0, 0, 0, 0.049, 0.051, 0.089, ink, 0, 8)
          for (const s of sides) b.ball(0.053 * s, 0.034, 0, 0.066, 0.015, 0.037, 0x9abdb9, 0, 8)
        }
      })
    }
  })
  return (t) => {
    ring.rotation.set(0.134 * sin(t * 3), t * 2.7, 0.143 * cos(t * 2))
    ring.position.y = 1.173 + 0.063 * sin(t * 4)
  }
}

// The hinge sits at the rear edge so the clam can breathe out its mist
// without the two valves moving through the sand.
function giantClam(root, mat) {
  const hinge = group(root, 0, 0.39, 0.69)
  for (const side of sides) {
    const valve = side === 1 ? hinge : group(root, 0, 0.39, 0.69)
    draw(valve, mat, (b) => {
      b.place(0, 0, -0.69, side === 1 ? 0 : [Math.PI, 0, 0], () => {
        b.lathe(
          0,
          0,
          0,
          [
            [0, 0.96, 0.73],
            [0.054, 0.994, 0.741],
            [0.091, 0.976, 0.723],
            [0.246, 0.788, 0.613],
            [0.313, 0.443, 0.361],
            [0.346, 0.008, 0.003],
          ],
          (i, j) => (j === 0 ? ivory : j === 1 ? 0x412b37 : i % 3 === 0 ? 0xc09480 : 0xa77b6c),
          CLOTH,
          42,
        )
        for (let i = -9; i <= 9; i++) {
          const a = i * 0.182
          tube(
            b,
            [
              [0.206 * sin(a), 0.292, 0.135],
              [0.609 * sin(a), 0.247, -0.414 * cos(a)],
              [0.965 * sin(a), 0.065, -0.721 * cos(a)],
            ],
            [0.016, 0.031, 0.019],
            0xf1cfa0,
            CLOTH,
            7,
          )
        }
        b.ball(0, -0.004, 0, 0.925, 0.029, 0.693, 0xdb91a4)
      })
    })
  }
  draw(root, mat, (b) => {
    for (const s of sides) {
      tube(
        b,
        [
          [0.32 * s, 0.391, 0.046],
          [0.616 * s, 0.317, -0.175],
          [0.932 * s, 0.237, -0.401],
        ],
        [0.129, 0.087, 0.143],
        0xcfafa5,
      )
      b.ball(0.943 * s, 0.244, -0.476, 0.094, 0.097, 0.084, 0x502e40)
    }
  })
  return (t) => {
    hinge.rotation.x = 0.265 + 0.091 * sin(t * 3.283)
  }
}

export function spiritAlly(parent, mat, a) {
  const { key, label = '', style, color = gold } = a
  const root = group(parent)
  const swarmOf = (n, make, scale) => {
    const motions = array(n, (i) => {
      const g = group(root, (i - (n - 1) / 2) * 0.856, 0, -0.179 * (i % 2))
      g.scale.setScalar(scale)
      g.rotation.y = 0.164 * (i - (n - 1) / 2)
      return make(g, i)
    })
    return (t, dt) => motions.forEach((f, i) => f(t + i * 0.24, dt))
  }
  let pose,
    height = 1.13
  const doll = /marionn|pantins|puppet/.test(label)
  if (/reincarnation des ames|ame morte|pantins cadaveriques|pain rikudo/.test(label)) {
    pose = swarmOf(3, (g) => sentinel(g, mat, 'echo', color), 0.77)
  } else if (/chikushodo|expansive/.test(label)) {
    pose = guardian(root, mat, 'chimera')
  } else if (/statue|jigokudo|rinnegan/.test(label)) {
    pose = sentinel(root, mat, 'statue', color)
    height = 1.68
  } else if ((key === 'tenten' && !doll) || /creation d.armes/.test(label)) {
    pose = swarm(root, mat, true)
  } else if (doll || ['kankuro', 'sasori', 'toneri'].includes(key)) {
    if (label.includes('salamandre')) pose = guardian(root, mat, 'salamander')
    else if (label.includes('100')) pose = swarmOf(5, (g) => sentinel(g, mat, 'puppet', red), 0.59)
    else {
      pose = sentinel(root, mat, 'puppet', color)
      height = 1.71
    }
  } else if (key === 'motoi') {
    pose = flyer(root, mat, 'owl')
    height = 1.27
  } else if (key === 'gengetsu') {
    pose = giantClam(root, mat)
    height = 0.617
  } else if (key === 'toroi') {
    pose = swarm(root, mat, true)
  } else if (key === 'hanzo') {
    pose = guardian(root, mat, 'salamander')
  } else if (key === 'onoki' || key === 'kurotsuchi') {
    pose = sentinel(root, mat, 'stone', 0xf3a365)
    height = 1.54
  } else if (key === 'momoshiki') {
    pose = swarmOf(3, (g) => guardian(g, mat, 'wood'), 0.664)
  } else if (label.includes('quatre monstres')) {
    pose = swarmOf(4, (g) => guardian(g, mat, 'chimera'), 0.47)
    height = 0.832
  } else if (['mubi', 'tayuya', 'sakon', 'jirobo'].includes(key)) {
    const count = key === 'sakon' ? 2 : key === 'jirobo' ? 1 : 3
    pose = swarmOf(count, (g) => sentinel(g, mat, 'echo', color), count === 1 ? 0.96 : 0.726)
  } else if (key === 'shino' || key === 'kidomaru') {
    pose = swarm(root, mat, false)
  } else if (key === 'sakura' || key === 'tsunade') {
    pose = serpent(root, mat, key, true)
    height = 1.49
  } else if (['kabuto', 'anko', 'orochimaru', 'mitsuki', 'boruto'].includes(key)) {
    if (/myriades|grande poigne/.test(label)) pose = swarmOf(3, (g) => serpent(g, mat, key), 0.744)
    else {
      pose = serpent(root, mat, key)
      height = 1.51
    }
  } else if (key === 'kisame' || style === 'water') {
    pose = shark(root, mat)
  } else if (key === 'kakashi' && label.includes('crocs')) {
    const pack = [
      ...sides.map((s) => {
        const actor = createBeast(root, mat, { character: 'akamaru' })
        // Reuse the large dog's rig for two trackers with distinct coats.
        actor.root.traverse((node) => {
          const pigment = node.geometry?.attributes.pigment
          if (!pigment) return
          for (let j = 0; j < pigment.count; j++) {
            if (pigment.getX(j) === 255 && pigment.getY(j) === 235 && pigment.getZ(j) === 223) {
              if (s < 0) pigment.setXYZ(j, 163, 112, 73)
              else pigment.setXYZ(j, 91, 97, 109)
            }
          }
        })
        draw(actor.root, mat, (b) => {
          b.place(0, 1.05, -0.433, [PI * 0.5 - 0.329, 0, 0], () =>
            b.ring(0, 0, 0, 0.219, 0.216, 0.047, 0x35425e, CLOTH),
          )
          b.box(0, 1.028, -0.675, 0.137, 0.071, 0.023, 0xd1d5df, 0.009, METAL)
        })
        actor.root.position.set(0.654 * s, 0, 0.327)
        actor.root.rotation.y = s * 0.164
        actor.root.scale.setScalar(0.924)
        return actor
      }),
      createBeast(root, mat, { character: 'pakkun' }),
    ]
    pack[2].root.position.z = -0.413
    pack[2].root.scale.setScalar(1.48)
    pose = (t, dt) =>
      pack.forEach((v, i) =>
        v.update(t + i * 0.23, dt, true, 0.216 + 0.158 * sin(t * 4 + i), 0.184 * cos(t * 2 + i)),
      )
    height = 0.87
  } else if (key === 'temari' || key === 'kakashi') {
    const animal = createBeast(root, mat, { character: key === 'temari' ? 'kamatari' : 'pakkun' })
    root.scale.setScalar(key === 'temari' ? 1.11 : 2.03)
    pose = (t, dt) => animal.update(t, dt, true, 0.126 + 0.114 * sin(t * 4), 0.178 * cos(t * 2))
    height = key === 'temari' ? 1.13 : 0.9
  } else if (['naruto', 'minato', 'jiraiya', 'koji', 'konohamaru', 'shima', 'fukasaku'].includes(key)) {
    root.rotation.y = PI
    root.scale.setScalar(0.817)
    const move = toadForm(root, mat, key === 'koji' ? 'torrent' : key === 'jiraiya' ? 'guard' : 'toad')
    pose = (t) => move(t, 0.034 + 0.03 * sin(t * 4), 0, 0.28 + 0.26 * cos(t * 3), 0, 0, 0.33 * sin(2 * t))
    height = 1.33
  } else if (key === 'deidara' || key === 'itachi' || key === 'shisui') {
    const clay = key === 'deidara'
    if (clay && label === 'c2') pose = flyer(root, mat, 'dragon')
    else pose = swarmOf(3, (g, i) => flyer(g, mat, clay ? 'clay' : 'crow', i), 0.746)
  } else if (key === 'danzo' && style === 'wood') {
    pose = sacredTree(root, mat)
  } else if (key === 'hiruzen') {
    pose = staffKeeper(root, mat)
    height = 1.38
  } else if (key === 'hashirama') {
    pose = sentinel(root, mat, 'wood', color)
    height = 1.55
  } else if (key === 'sasuke' || (key === 'sai' && label.includes('divinit'))) {
    pose = flyer(root, mat, key === 'sasuke' ? 'hawk' : 'ink')
    height = 1.4
  } else if (['nagato', 'obito', 'madara', 'kaguya', 'jigokudo', 'hagoromo', 'hamura'].includes(key)) {
    pose = sentinel(root, mat, 'statue', color)
    height = 1.68
  } else {
    const kind =
      { guy: 'turtle', danzo: 'tapir', yamato: 'wood', sai: 'ink', inojin: 'ink' }[key] ?? 'chimera'
    pose = guardian(root, mat, kind)
  }
  if (/statue|jigokudo|rinnegan/.test(label) || key === 'hashirama' || (doll && !label.includes('100'))) {
    root.scale.multiplyScalar(0.905)
    height *= 0.905
  }
  const update = (t, dt = 1 / 60) => pose(t, dt)
  update(0, 0)
  return {
    height,
    update,
    dispose() {
      root.removeFromParent()
      root.traverse((node) => node.geometry?.dispose())
    },
  }
}
