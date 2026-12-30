import { distantGrid } from './renderDetail.js'
import { V, array, tint, clamp, mix, sin, cos, abs, PI, TAU, CLIFF } from './geo.js'

const { sqrt, exp, max, min } = Math
const falloff = (d, w) => exp((-d * d) / (w * w))
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const grain = (x, y) =>
  0.54 * sin(13 * x - 6 * y) +
  0.27 * sin(23 * y + 31 * x) +
  0.12 * sin(57 * x + 51 * y) +
  0.07 * cos(117 * x - 83 * y)
const profiles = [
  // Vault, jaw, chin, eye level slope, nose width, nose length, lip height,
  // mouth width, mouth slope, relative lip volume, age, glabella projection
  [0.71, 0.592, 0.32, 0.15, 1.05, 1.04, -0.529, 0.243, -0.019, 1.09, 0.29, 0.118],
  [0.747, 0.665, 0.382, 0.229, 1.15, 0.93, -0.496, 0.273, -0.039, 0.9, 0.82, 0.16],
  [0.719, 0.633, 0.371, 0.057, 1.14, 1.1, -0.531, 0.258, -0.055, 1, 0.97, 0.132],
  [0.674, 0.543, 0.303, 0.105, 0.883, 0.946, -0.494, 0.229, 0.013, 1.17, 0.06, 0.085],
  [0.687, 0.569, 0.302, 0.178, 0.961, 0.969, -0.516, 0.253, -0.009, 1.115, 0.312, 0.107],
]

// A carved ribbon has a triangular crest, secondary grooves and an undercut edge.
// The local frame follows the guide curve, allowing locks to curl around the temples.
function carving(b, anchors, radius, depth, color, tip = 0.07, grooves = 2, start = 0.38) {
  const intervals = anchors.length - 1,
    steps = intervals * 4
  const curve = array(steps + 1, (j) => {
    let t = j / 4,
      i = min(intervals - 1, Math.floor(t)),
      u = t - i
    return V(
      ...[0, 1, 2].map((k) => {
        const a = anchors[max(0, i - 1)][k],
          p = anchors[i][k],
          q = anchors[i + 1][k],
          d = anchors[min(intervals, i + 2)][k]
        return p + 0.5 * u * (q - a + u * (2 * a - 5 * p + 4 * q - d + u * (3 * (p - q) + d - a)))
      }),
    )
  })
  const cols = grooves ? grooves * 4 + 7 : 9
  let previous
  const rows = curve.map((p, j) => {
    let f = j / steps,
      v = sin(PI * f)
    const width = radius * mix(mix(start, tip, f), 1, v ** 0.84)
    const tangent = curve[min(steps, j + 1)]
      .clone()
      .sub(curve[max(0, j - 1)])
      .normalize()
    let direction = V(0.25 * p.x, 0.14 * p.y, 1)
    let right = tangent.clone().cross(direction).normalize()
    if (previous && right.dot(previous) < 0) right.negate()
    previous = right
    let out = right.clone().cross(tangent).normalize()
    if (out.z < 0) out.negate()
    return array(cols, (i) => {
      const t = i / (cols - 1),
        u = 2 * t - 1
      let x = u,
        z = 1 - abs(u) ** 1.79 + 0.02 * grain(u, f)
      if (grooves)
        z +=
          0.058 * cos((u + 0.129 * sin(6 * f)) * PI * grooves + 0.73 * f) -
          0.079 * falloff(u - 0.35 + 0.115 * sin(f * PI), 0.063)
      if (i === 0 || i === cols - 1) {
        x *= 0.93
        z = -0.71
      } else if (i === 1 || i === cols - 2) {
        x *= 1.108
        z = -0.06
      }
      return p
        .clone()
        .addScaledVector(right, width * x)
        .addScaledVector(out, width * z * depth)
    })
  })
  b.skin(
    rows,
    (i, j) =>
      tint(color, 0.797 + 0.206 * smooth(min(i, cols - 1 - i) / 3) + 0.052 * sin(i * 1.41 + j * 0.14)),
    CLIFF,
    true,
    false,
  )
}

// An engraved band wraps the head. All the patterns are carved directly into the stone.
function band(b, index, base, width) {
  const diagonal = index === 1,
    narrow = index === 4
  const y0 = diagonal ? 0.335 : narrow ? 0.349 : 0.356
  const thickness = diagonal ? 0.291 : narrow ? 0.244 : 0.251
  const point = (a, v, raise = 0) => {
    const y = y0 + thickness * v + 0.064 * (1 - cos(a * 2)) + (diagonal ? 0.05 * sin(a) : 0)
    return V((width + 0.031) * sin(a), y, (0.721 + 0.019 * cos(PI * v)) * cos(a) + raise)
  }
  const shade = tint(base, 0.83)
  const strip = (a, bv, lo, hi, r, c) => {
    let rows = array(7, (j) =>
      array(53, (i) =>
        point(mix(a, bv, i / 52), mix(lo, hi, j / 6), r + (j === 0 || j === 6 ? -0.041 : 0.004)),
      ),
    )
    b.skin(rows, c, CLIFF, true, false)
  }
  strip(-1.59, 1.59, -0.57, 0.57, -0.013, shade)
  strip(-0.628, 0.628, -0.503, 0.49, 0.032, base)
  for (let s of [-1, 1]) {
    for (let k = -1; k <= 1; k++) {
      let p = point(0.543 * s, k * 0.27, 0.039)
      b.ball(p.x, p.y, p.z, 0.019, 0.019, 0.016, shade, CLIFF, 8)
    }
    b.pipe(
      array(48, (j) => point(-1.44 + (2.88 * j) / 47, 0.555 * s, 0.006)),
      0.013,
      base,
      CLIFF,
    )
  }
  const depth = tint(base, 0.54)
  const pts = array(48, (i) => {
    let a = (i / 47) * PI * 3.17,
      r = 0.36 - (0.29 * i) / 47
    return point(0.041 + r * 0.372 * cos(a), r * sin(a), 0.04)
  })
  b.pipe(pts, 0.014, depth, CLIFF)
  b.pipe(
    [point(-0.094, 0.04, 0.039), point(-0.214, -0.283, 0.036), point(0.09, -0.33, 0.034)],
    0.014,
    depth,
    CLIFF,
  )
  b.pipe(
    [point(0.016, 0.313, 0.036), point(0.207, 0.304, 0.033), point(0.234, 0.401, 0.036)],
    0.014,
    depth,
    CLIFF,
  )
}
function coiffure(b, index, base, w) {
  const color = tint(base, [0.824, 0.859, 0.866, 0.823, 0.866][index])
  // Irregular domes fill transitions between the individual ridges.
  const dense = index !== 2
  b.ball(
    0,
    0.585,
    -0.082,
    w * 1.117,
    dense ? 0.52 : 0.449,
    dense ? 0.823 : 0.739,
    color,
    CLIFF,
    42,
    (p, a) => {
      p.y += 0.037 * sin(9 * a) * cos(p.y * 4)
      p.z += 0.021 * cos(19 * a + p.y)
    },
  )
  const lock = (pts, r, d = 0.93, k = 1, tip = 0.047, g = 3, start = 0.44) =>
    carving(b, pts, r, d, tint(color, k), tip, g, start)
  // Larger guide locks set the silhouette; smaller channels follow the changes of plane.
  if (index === 0) {
    // Off-centre part and shoulder-length, slightly dishevelled hair.
    for (const s of [-1, 1]) {
      b.ball(s * 0.725, -0.047, 0.113, 0.178, 0.887, 0.234, tint(color, 0.98), CLIFF, 22)
      const part = -0.134
      for (let j = 0; j < 4; j++) {
        const u = j / 3
        lock(
          [
            [part, 0.424 + 0.18 * u, 0.63 - 0.185 * u],
            [part + s * (0.18 + 0.055 * u), 0.581 + 0.308 * u + 0.051 * sin(j * 2.7), 0.658 - 0.122 * u],
            [s * (0.46 + 0.116 * u), 0.57 + 0.229 * u, 0.497 - 0.213 * u],
            [s * (0.636 + 0.176 * u), 0.313 + 0.215 * u, 0.412 - 0.17 * u],
            [s * (0.716 + 0.137 * u), -0.113 + 0.132 * u, 0.379 - 0.236 * u],
            [s * (0.684 + 0.131 * u), -0.523, 0.378 - 0.112 * u],
            [s * (0.739 + 0.071 * u), -0.946 + 0.086 * cos(4.391 * j + s), 0.151],
          ],
          0.181 + 0.047 * cos(4.37 * j + s),
          0.79,
          0.98 + 0.066 * cos(j * 2),
          0.148,
          2,
          0.087,
        )
      }
    }
    lock(
      [
        [-0.17, 0.679, 0.533],
        [0.186, 0.766, 0.655],
        [0.509, 0.539, 0.616],
        [0.589, 0.28, 0.515],
        [0.507, -0.086, 0.526],
      ],
      0.145,
      0.668,
    )
    lock(
      [
        [-0.18, 0.513, 0.521],
        [-0.373, 0.492, 0.708],
        [-0.535, 0.252, 0.58],
        [-0.596, 0.043, 0.461],
        [-0.523, -0.392, 0.501],
        [-0.657, -0.926, 0.365],
      ],
      0.097,
      0.792,
    )
    lock(
      [
        [0.226, 0.703, 0.537],
        [0.549, 0.458, 0.543],
        [0.66, 0.018, 0.451],
        [0.594, -0.307, 0.477],
        [0.537, -0.621, 0.416],
      ],
      0.085,
      0.84,
    )
    lock(
      [
        [-0.316, 0.477, 0.533],
        [-0.552, 0.177, 0.511],
        [-0.721, -0.152, 0.399],
        [-0.662, -0.659, 0.436],
      ],
      0.063,
      0.99,
    )
    b.ball(-0.112, 1.043, -0.081, 0.314, 0.214, 0.303, color, CLIFF, 21)
    for (let i = 0; i < 7; i++) {
      let a = (i * TAU) / 7
      lock(
        [
          [-0.091, 0.988, 0.197],
          [-0.106 + 0.246 * sin(a), 1.043 + 0.173 * cos(a), 0.163],
          [-0.103 + 0.281 * sin(a), 1.042 + 0.23 * cos(a), -0.051],
        ],
        0.079,
        0.796,
        0.98,
        0.37,
        1,
      )
    }
  } else if (index === 1) {
    // The shorter style follows an irregular, broken crest above the forehead plate.
    for (let i = 0; i < 10; i++) {
      let a = (i / 9 - 0.5) * 2.87,
        x = sin(a),
        z = cos(a),
        v = cos(i * 2.62)
      lock(
        [
          [x * 0.656, 0.413 + 0.115 * x, z * 0.471],
          [x * 0.712, 0.589 + 0.079 * x, z * 0.658],
          [x * 0.797 - 0.041, 0.72 + 0.056 * v, z * 0.622],
          [x * 0.828 - 0.074, 0.897 + 0.097 * v, z * 0.472],
          [x * 0.902 - 0.126 + 0.116 * sin(i * 2.04), 1.021 + 0.102 * v + 0.081 * sin(i * 2), z * 0.357],
        ],
        0.153 + 0.041 * sin(i * 2.09),
        0.72,
        1 + 0.059 * sin(i * 3),
        0.015,
        2,
        0.33,
      )
    }
    for (const s of [-1, 1]) {
      lock(
        [
          [s * 0.564, 0.331, 0.436],
          [s * 0.719, 0.26, 0.301],
          [s * 0.654, -0.106, 0.302],
        ],
        0.122,
      )
      lock(
        [
          [s * 0.427, 0.673, 0.317],
          [s * 0.637, 0.816, 0.413],
          [s * 0.741, 0.859, 0.287],
          [s * 0.943, 0.813, 0.112],
        ],
        0.138,
      )
      lock(
        [
          [s * 0.402, 0.74, 0.41],
          [s * 0.531, 0.989, 0.337],
          [s * 0.812, 1.047, 0.227],
        ],
        0.151,
      )
    }
    lock(
      [
        [-0.558, 0.612, 0.433],
        [-0.323, 0.679, 0.684],
        [-0.126, 0.817, 0.699],
        [0.078, 0.974, 0.562],
        [0.328, 1.021, 0.312],
      ],
      0.147,
      0.736,
    )
    lock(
      [
        [0.024, 0.472, 0.702],
        [0.247, 0.626, 0.727],
        [0.45, 0.735, 0.657],
        [0.623, 0.953, 0.48],
      ],
      0.12,
      0.737,
    )
    lock(
      [
        [-0.123, 0.721, 0.569],
        [-0.202, 0.932, 0.521],
        [-0.12, 1.166, 0.366],
      ],
      0.14,
      0.919,
    )
  } else if (index === 2) {
    // Broad curved temples, high exposed brow and forked beard on the oldest elder.
    for (const s of [-1, 1]) {
      lock(
        [
          [s * 0.233, 0.623, 0.45],
          [s * 0.427, 0.635, 0.539],
          [s * 0.653, 0.444, 0.518],
          [s * 0.782, 0.321, 0.18],
          [s * 0.804, 0.286, -0.199],
        ],
        0.183,
        0.755,
      )
      lock(
        [
          [s * 0.376, 0.469, 0.476],
          [s * 0.543, 0.489, 0.534],
          [s * 0.685, 0.389, 0.405],
          [s * 0.826, 0.127, 0.201],
          [s * 0.743, -0.058, 0.077],
        ],
        0.107,
        0.883,
      )
      lock(
        [
          [s * 0.334, 0.637, 0.385],
          [s * 0.51, 0.771, 0.437],
          [s * 0.692, 0.645, 0.298],
          [s * 0.759, 0.538, 0.121],
        ],
        0.148,
        0.831,
      )
      lock(
        [
          [s * 0.574, 0.321, 0.361],
          [s * 0.682, 0.142, 0.326],
          [s * 0.655, -0.16, 0.299],
        ],
        0.104,
      )
      for (let i = 0; i < 5; i++) {
        let u = i / 4,
          r = 0.167 + 0.042 * cos(i * 2.86 + s),
          buckle = 0.061 * sin(i * 2.68 + s)
        lock(
          [
            [s * (0.04 + 0.56 * u), -0.662 + 0.461 * u ** 3, 0.595 - 0.411 * u ** 3],
            [s * (0.026 + 0.46 * u + buckle), -0.753 + 0.334 * u * u, 0.726 - 0.216 * u ** 2],
            [s * (0.134 + 0.321 * u), -0.891 + 0.256 * u, 0.761 - 0.167 * u],
            [s * (0.085 + 0.258 * u + buckle), -1.024 + 0.238 * u, 0.61 - 0.059 * u],
            [s * (0.144 + 0.2 * u), -1.239 + 0.301 * u + 0.062 * sin(3 * i + s), 0.502 - 0.158 * u],
          ],
          r,
          0.722,
          1 + 0.067 * cos(i * 2.42),
          0.042,
          3,
        )
      }
      lock(
        [
          [s * 0.017, -0.424, 0.688],
          [s * 0.114, -0.411, 0.771],
          [s * 0.235, -0.482, 0.761],
          [s * 0.338, -0.612, 0.691],
          [s * 0.427, -0.689, 0.617],
          [s * 0.586, -0.637, 0.462],
        ],
        0.116,
        0.814,
      )
      lock(
        [
          [s * 0.047, -0.459, 0.76],
          [s * 0.147, -0.448, 0.812],
          [s * 0.251, -0.492, 0.798],
          [s * 0.317, -0.646, 0.727],
          [s * 0.383, -0.81, 0.573],
        ],
        0.063,
        0.711,
      )
      lock(
        [
          [s * 0.083, -0.656, 0.725],
          [s * 0.224, -0.711, 0.773],
          [s * 0.186, -0.922, 0.816],
          [s * 0.077, -1.082, 0.625],
        ],
        0.085,
        0.711,
      )
    }
    lock(
      [
        [-0.263, 0.647, 0.496],
        [0.004, 0.787, 0.612],
        [0.294, 0.815, 0.546],
        [0.59, 0.732, 0.263],
        [0.72, 0.657, -0.072],
      ],
      0.159,
      0.619,
    )
    lock(
      [
        [-0.538, 0.423, 0.451],
        [-0.346, 0.728, 0.551],
        [-0.105, 0.891, 0.48],
        [0.207, 0.943, 0.389],
        [0.446, 0.947, 0.069],
      ],
      0.176,
      0.726,
    )
    lock(
      [
        [-0.321, 0.648, 0.49],
        [-0.027, 0.763, 0.645],
        [0.264, 0.701, 0.617],
        [0.538, 0.492, 0.461],
      ],
      0.092,
      0.762,
    )
  } else if (index === 3) {
    // Asymmetric fringe, with overlapping triangular tips leaving one eyebrow clear.
    for (const s of [-1, 1]) {
      lock(
        [
          [s * 0.452, 0.691, 0.378],
          [s * 0.681, 0.476, 0.32],
          [s * 0.728, 0.196, 0.275],
          [s * 0.637, -0.213, 0.299],
          [s * 0.773, -0.634, 0.21],
        ],
        0.154,
        0.871,
      )
      lock(
        [
          [s * 0.44, 0.621, 0.391],
          [s * 0.574, 0.317, 0.436],
          [s * 0.689, 0.144, 0.406],
          [s * 0.61, -0.141, 0.312],
          [s * 0.512, -0.35, 0.373],
        ],
        0.105,
      )
      lock(
        [
          [s * 0.438, 0.713, 0.062],
          [s * 0.768, 0.539, 0.106],
          [s * 0.812, -0.063, 0.16],
          [s * 0.833, -0.443, 0.242],
        ],
        0.167,
      )
    }
    lock(
      [
        [0.249, 0.86, 0.216],
        [-0.167, 0.937, 0.469],
        [-0.596, 0.751, 0.505],
        [-0.756, 0.338, 0.357],
        [-0.639, 0.182, 0.345],
      ],
      0.262,
      0.879,
    )
    lock(
      [
        [0.264, 0.967, 0.052],
        [0.005, 0.939, 0.563],
        [-0.343, 0.697, 0.714],
        [-0.471, 0.431, 0.628],
        [-0.598, 0.084, 0.524],
      ],
      0.213,
      0.881,
    )
    lock(
      [
        [0.059, 0.909, 0.218],
        [0.393, 0.865, 0.491],
        [0.519, 0.639, 0.643],
        [0.482, 0.362, 0.49],
        [0.647, 0.163, 0.434],
      ],
      0.246,
      0.761,
    )
    lock(
      [
        [0.171, 0.971, 0.26],
        [0.346, 0.85, 0.67],
        [0.256, 0.586, 0.703],
        [0.396, 0.314, 0.721],
      ],
      0.173,
      0.96,
    )
    lock(
      [
        [0.273, 0.951, 0.128],
        [0.208, 0.938, 0.483],
        [-0.056, 0.744, 0.748],
        [-0.279, 0.438, 0.779],
        [-0.21, 0.163, 0.713],
      ],
      0.222,
      0.887,
    )
    lock(
      [
        [0.311, 0.842, 0.503],
        [0.23, 0.633, 0.773],
        [0.064, 0.489, 0.752],
        [0.022, 0.222, 0.715],
      ],
      0.113,
      0.85,
    )
    lock(
      [
        [0.437, 0.819, 0.408],
        [0.591, 0.716, 0.514],
        [0.699, 0.426, 0.482],
        [0.583, 0.023, 0.34],
      ],
      0.144,
      0.841,
    )
  } else {
    // Layered waves covering the ears, beneath a broad curved part.
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        let u = j / 3
        lock(
          [
            [s * 0.49, 0.643, 0.38 - 0.256 * u],
            [s * (0.672 + 0.121 * u), 0.422, 0.354 - 0.329 * u],
            [s * (0.672 + 0.205 * u), 0.031, 0.368 - 0.33 * u],
            [s * (0.672 + 0.156 * u), -0.311, 0.392 - 0.291 * u],
            [s * (0.727 + 0.172 * u), -0.578, 0.268 - 0.236 * u],
            [s * (0.619 + 0.248 * u), -0.813 + 0.186 * sin(j * 2 + s), 0.198 - 0.217 * u],
          ],
          0.167 + 0.037 * cos(4.518 * j + s),
          0.784,
          0.968 + 0.042 * sin(j * 2.39),
          0.104,
          3,
        )
      }
      lock(
        [
          [s * 0.619, 0.404, 0.268],
          [s * 0.641, 0.183, 0.432],
          [s * 0.582, -0.025, 0.422],
          [s * 0.581, -0.412, 0.427],
          [s * 0.733, -0.621, 0.38],
        ],
        0.099,
        0.878,
      )
    }
    lock(
      [
        [-0.682, 0.387, 0.212],
        [-0.692, 0.686, 0.289],
        [-0.452, 0.878, 0.379],
        [-0.094, 0.954, 0.393],
        [0.368, 0.937, 0.143],
      ],
      0.252,
      0.877,
    )
    lock(
      [
        [-0.586, 0.473, 0.431],
        [-0.363, 0.708, 0.586],
        [0.041, 0.823, 0.622],
        [0.389, 0.948, 0.389],
        [0.506, 1.143, 0.107],
      ],
      0.217,
      0.742,
    )
    lock(
      [
        [0.153, 0.392, 0.527],
        [0.469, 0.62, 0.532],
        [0.644, 0.773, 0.376],
        [0.666, 1.039, 0.094],
      ],
      0.213,
      0.816,
    )
    lock(
      [
        [-0.396, 0.46, 0.566],
        [-0.121, 0.596, 0.707],
        [0.252, 0.679, 0.73],
        [0.569, 0.843, 0.502],
        [0.547, 1.028, 0.304],
      ],
      0.141,
      0.762,
    )
    lock(
      [
        [0.364, 0.504, 0.529],
        [0.579, 0.564, 0.539],
        [0.697, 0.672, 0.267],
        [0.704, 0.904, 0.022],
      ],
      0.132,
      0.93,
    )
    lock(
      [
        [-0.176, 0.501, 0.522],
        [0.017, 0.568, 0.744],
        [0.296, 0.534, 0.72],
        [0.509, 0.602, 0.511],
      ],
      0.08,
      0.891,
    )
  }
}

// Each portrait starts its own batch with a regular relief, followed by
// brows, ears, hair and neck. Keep those details in both draw ranges.
const columns = 181, rings = 175
export function distantEffigy(mesh, distance = 105) {
  distantGrid(mesh, columns, rings, distance)
}

// A continuous sandstone surface follows the brow, zygomatic arch and mandible.
// Radius sections avoid a hard plane at the chin. Cavity tints remain legible
// even when the head is too far away for screen-space contact shadows.
export function effigy(b, index) {
  const [vault, jaw, chin, tilt, span, length, mouth, width, curve, volume, age, forehead] = profiles[index]
  const base = [0xd9ac84, 0xd7a37a, 0xe3b285, 0xe4b48a, 0xd5a57b][index]
  const g = falloff,
    eyeX = [0.269, 0.289, 0.277, 0.258, 0.262][index],
    eyeW = [0.148, 0.163, 0.149, 0.158, 0.147][index]
  const arc = (x, y) => 0.012 + tilt * (x - eyeX) + 0.011 * sin(8 * x + index) + 0.01 * y
  function silhouette(y) {
    let r = mix(vault, jaw, smooth((0.04 - y) / 0.568))
    r = mix(r, chin, smooth((-0.55 - y) / 0.388))
    return (
      r * (1 - 0.64 * smooth((-0.862 - y) / 0.161) - 0.79 * smooth((y - 0.51) / 0.53)) +
      0.02 * g(y + 0.177, 0.162)
    )
  }
  function relief(x, y) {
    let t = abs(x),
      u = (t - eyeX) / eyeW,
      h = arc(t, y),
      eyeY = y - h
    let k = y + 0.313 * length,
      noseT = t / span,
      noseY = y / length,
      mouthT = t / width
    const lipY = y - mouth - curve * mouthT ** 1.8 + 0.004 * g(t, 0.036) - 0.008 * g(t - 0.055, 0.039)
    let z = 0,
      dark = 0
    // Upper orbit, the glabella, and forehead creases
    const browY = eyeY - 0.125 + 0.036 * u * u - 0.021 * u
    z += forehead * g(browY, 0.073) * g(u, 1.67) + 0.048 * g(t, 0.107) * g(y - 0.133, 0.131)
    z -= 0.134 * g(eyeY, 0.118) * g(u, 1.42)
    z += 0.061 * g(eyeY + 0.017, 0.073) * g(u, 1.08)
    dark += 0.247 * g(eyeY, 0.105) * g(u, 1.49)
    let frown = g(t - 0.059 - 0.13 * y, 0.013) * g(y - 0.197, 0.12)
    let lines = (g(y - 0.278 + 0.066 * t, 0.012) + 0.67 * g(y - 0.342 + 0.061 * t, 0.014)) * g(t, 0.369)
    z -= age * (0.023 * frown + 0.019 * lines)
    dark += age * (0.141 * frown + 0.122 * lines)
    // Lids form an almond over the inset stone eye.
    const taper = smooth((1.141 - abs(u)) * 3.74),
      a = smooth(1 - abs(u) ** 1.75)
    const upper = eyeY - (0.036 * a - 0.003),
      lower = eyeY + 0.034 * a
    z +=
      taper *
      (0.039 * g(upper - 0.022, 0.024) + 0.026 * g(lower + 0.022, 0.027) - 0.029 * g(upper - 0.052, 0.012))
    dark += taper * (0.477 * g(upper, 0.013) + 0.216 * g(lower, 0.012) + 0.162 * g(upper - 0.052, 0.013))
    const bag = g(eyeY + 0.099 - 0.022 * u * u, 0.015) * g(u - 0.14, 1.31)
    z -= (0.013 + age * 0.016) * bag
    dark += (0.082 + age * 0.117) * bag
    // Cheekbones, hollow below, and folds from the ala to the mouth.
    z += 0.057 * g(t - 0.397, 0.231) * g(eyeY + 0.163, 0.122)
    z += 0.044 * g(t - 0.218, 0.127) * g(y + 0.196, 0.147)
    z -= (0.019 + age * 0.028) * g(t - 0.416, 0.137) * g(y + 0.41, 0.164)
    let naso = g(t - 0.163 * span + k * 0.469, 0.024) * g(k + 0.121, 0.171)
    z -= (0.009 + age * 0.025) * naso
    dark += (0.049 + age * 0.117) * naso
    // Secondary eye creases and the oblique breaks in the cheek plane.
    let cheek = g(eyeY + 0.228 - (t - 0.36) * 0.38, 0.098) * g(t - 0.433, 0.196)
    z += 0.018 * cheek
    let wrinkle = g(u - 1.13, 0.34) * (g(eyeY - 0.031 * u, 0.013) + g(eyeY + 0.044 * u, 0.017))
    dark += 0.18 * age * wrinkle
    z -= 0.023 * age * wrinkle
    // Planes of the bridge, septum, nasal tip, wing, and nostril.
    z += 0.137 * g(noseT, 0.109) * g(noseY + 0.071, 0.224)
    z += 0.104 * g(noseT, 0.134) * g(noseY + 0.165, 0.143)
    z += 0.161 * g(noseT, 0.101) * g(noseY + 0.263, 0.078)
    z += 0.047 * g(noseT, 0.048) * g(noseY + 0.335, 0.045)
    z += 0.09 * g(noseT - 0.12, 0.056) * g(noseY + 0.29, 0.057)
    let ala = g(noseT - 0.177, 0.012) * g(noseY + 0.31, 0.058)
    let nostril = g(noseT - 0.096, 0.046) * g(noseY + 0.329 - (noseT - 0.088) * 0.187, 0.019)
    z -= 0.069 * nostril + 0.024 * ala
    dark += 0.763 * nostril + 0.189 * ala + 0.139 * g(noseY + 0.34, 0.034) * g(noseT, 0.14)
    // Philtrum, lips and labiomental fold
    z += 0.055 * g(t, 0.309) * g(y + 0.527, 0.179) + 0.021 * g(t - 0.042, 0.026) * g(k + 0.11, 0.063)
    const lip = smooth((1.19 - mouthT) * 2.71)
    z +=
      volume *
      lip *
      (0.031 * g(lipY - 0.026, 0.034) + 0.043 * g(lipY + 0.047, 0.039) - 0.047 * g(lipY, 0.014))
    dark += lip * (0.54 * g(lipY, 0.015) + 0.114 * g(lipY - 0.041, 0.031))
    const corner = g(lipY + 0.013, 0.031) * g(mouthT - 1, 0.097)
    dark += 0.37 * corner
    z -= 0.028 * corner
    z -= 0.037 * g(t, 0.194) * g(lipY + 0.117, 0.039)
    z += 0.073 * g(t, 0.276) * g(y + 0.768, 0.125) - 0.015 * age * g(t, 0.027) * g(y + 0.779, 0.066)
    dark += 0.096 * g(t, 0.17) * g(lipY + 0.127, 0.039)
    return [z, dark]
  }
  function sample(a, y) {
    const c = cos(a),
      x = sin(a) * silhouette(y)
    let z = 0.688 * c
    z -=
      0.235 * smooth((-0.854 - y) / 0.104) +
      0.268 * smooth((-0.91 - y) / 0.108) +
      0.48 * smooth((y - 0.52) / 0.559)
    const [offset, shade] = c > 0 ? relief(x, y) : [0, 0]
    z += offset * smooth(c * 2.9)
    z += 0.006 * grain(x + index, y) + 0.002 * grain(4 * x, 4 * y)
    const shadow = clamp(shade + 0.23 * smooth((-0.84 - y) / 0.143) + 0.168 * smooth((0.58 - c) * 2), 0, 0.72)
    return [V(x, y, z), tint(base, (1 - shadow) * (1 + 0.036 * grain(x * 3, y * 3 + index)))]
  }
  const rows = array(rings, (j) =>
    array(columns, (i) => {
      let u = (2 * i) / (columns - 1) - 1
      // Concentrate samples on the lips and eyes, with coarser rings behind the ears.
      let t = j / (rings - 1)
      return sample(1.09 * u + 0.88 * u ** 5, -1.032 + t * 2.04 + 0.174 * sin(t * TAU))
    }),
  )
  b.skin(
    rows.map((r) => r.map(([v]) => v)),
    (i, j) => rows[j][i][1],
    CLIFF,
    true,
    false,
  )
  const surface = (x, y) => {
    const a = Math.asin(clamp(x / silhouette(y), -0.99, 0.99))
    return sample(a, y)[0]
  }
  for (let s of [-1, 1]) {
    const ear = tint(base, 0.92)
    b.ball(s * (vault - 0.022), -0.108, -0.011, 0.127, 0.21, 0.115, ear, CLIFF, 14)
    b.ball(s * (vault + 0.009), -0.103, 0.066, 0.081, 0.153, 0.071, tint(ear, 0.81), CLIFF, 14)
    b.pipe(
      array(21, (i) =>
        V(
          s * (vault + 0.016 + 0.093 * cos(-1.65 + i * 0.263)),
          -0.101 + 0.178 * sin(-1.65 + i * 0.263),
          0.125,
        ),
      ),
      0.021,
      base,
      CLIFF,
      7,
    )
    const eyebrow = array(19, (i) => {
      const u = i / 18,
        t = mix(0.091, eyeX + 0.244, u)
      const y = arc(t, 0.1) + 0.074 + 0.052 * sin(PI * u) + 0.043 * u
      return surface(t * s, y).add(V(0, 0, 0.009))
    })
    b.pipe(
      eyebrow,
      array(19, (i) => (0.015 + 0.009 * age + 0.014 * sin((PI * i) / 18)) * (1 - 0.96 * (i / 18) ** 3)),
      tint(base, 0.597),
      CLIFF,
      7,
    )
    // The cut iris and upper lash edge catch light from low viewing angles.
    let center = arc(eyeX, 0)
    b.pipe(
      array(21, (i) => {
        let u = i * 0.1 - 1,
          t = eyeX + eyeW * u
        let y = arc(t, 0) + 0.034 * smooth(1 - abs(u) ** 1.75) - 0.004
        return surface(s * t, y).add(V(0, 0, 0.006))
      }),
      0.008,
      tint(base, 0.45),
      CLIFF,
      6,
    )
    const inset = surface(s * eyeX, center)
    b.ball(inset.x, inset.y, inset.z + 0.004, 0.02, 0.021, 0.009, tint(base, 0.396), CLIFF, 8)
    b.pipe(
      array(27, (i) => {
        let a = (i * TAU) / 26
        return surface(s * (eyeX + 0.032 * cos(a)), center + 0.028 * sin(a)).add(V(0, 0, 0.004))
      }),
      0.007,
      tint(base, 0.51),
      CLIFF,
      5,
    )
  }
  if (index === 1 || index === 4) band(b, index, base, vault)
  coiffure(b, index, base, vault)
  // A fluted neck and a fractured, widening shelf tie the undercut chin to the escarpment.
  let neck = array(21, (j) =>
    array(59, (i) => {
      const a = (i / 58 - 0.5) * 3.94,
        t = j / 20
      let f = grain(a, t),
        k = 1 - smooth(t)
      return V(
        (0.495 + 0.55 * k + 0.048 * f) * sin(a),
        -1.819 + 1.348 * t,
        (0.61 + 0.083 * grain(a * 1.6, t * 0.45) - 0.21 * k) * cos(a) - 0.11 - 0.49 * k,
      )
    }),
  )
  b.skin(
    neck,
    (i, j) => tint(base, 0.59 + 0.179 * sin(j * 0.227) + 0.043 * sin(i * 1.473)),
    CLIFF,
    true,
    false,
  )
}
