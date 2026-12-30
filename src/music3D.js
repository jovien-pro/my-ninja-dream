import {
  group,
  Batch,
  V,
  array,
  tint,
  clamp,
  sin,
  cos,
  PI,
  TAU,
  CLOTH,
  WOOD,
  GOLD,
  METAL,
  LIGHT,
} from './geo.js'

const brass = 0xffc15e,
  ink = 0x221930,
  red = 0xbf231b
const melody = [1, 2, 4, 3, 0, 1, 3, 2, 4, 1]
const tones = [392, 440, 494, 587, 659]
const dyes = [0x078783, 0xdf5222, 0x38458f, 0x8c2866, 0x248250]
const gap = 0.436
export function music3D({ scene, celMat, camera, music, bell }) {
  const b = new Batch()
  const root = group(scene, -49.6, 1.17, -20.32)
  root.name = 'Carillon de Mio'
  for (const s of [-1, 1]) {
    // Turned lacquer posts on a stepped foot, held by two raking struts.
    const x = 1.2 * s
    b.lathe(
      x,
      0,
      0,
      [
        [-1.06, 0.047],
        [-0.98, 0.047],
        [-0.96, 0.037],
        [-0.82, 0.035],
        [-0.5, 0.041],
        [-0.1, 0.041],
        [0.2, 0.035],
        [0.33, 0.035],
      ],
      (_, j) => tint(red, j < 2 ? 0.8 : 1),
      WOOD,
      16,
    )
    for (const [y, h, r] of [
      [-0.985, 0.03, 0.053],
      [-0.795, 0.05, 0.043],
      [0.2, 0.05, 0.043],
      [0.29, 0.022, 0.046],
    ])
      b.lathe(
        x,
        y,
        0,
        [
          [0, r - 0.004],
          [h * 0.25, r + 0.003],
          [h * 0.75, r + 0.003],
          [h, r - 0.004],
        ],
        brass,
        GOLD,
        14,
      )
    b.box(x, -1.135, 0, 0.2, 0.07, 0.62, ink, 0.018, WOOD)
    b.box(x, -1.08, 0, 0.15, 0.05, 0.44, tint(ink, 1.5), 0.014, WOOD)
    b.box(x, -1.146, 0, 0.206, 0.011, 0.626, brass, 0, GOLD)
    for (const e of [-1, 1])
      b.pipe(
        [V(x, -0.84, 0.03 * e), V(x, -0.95, 0.11 * e), V(x, -1.06, 0.19 * e)],
        [0.018, 0.02, 0.026],
        tint(red, 0.86),
        WOOD,
        8,
      )
  }
  // Crossbeam in one sweep, its ends lifting past the posts.
  const rise = (x) => 0.055 * Math.max(0, (Math.abs(x) - 0.95) / 0.41) ** 2
  const beam = (low, high, half, c, m) => {
    const stops = [-1.36, -1.27, -1.17, -1.06, -0.95, 0.95, 1.06, 1.17, 1.27, 1.36]
    const edge = 0.18 * (high - low)
    const rows = stops.map((x) =>
      [
        [low, -half + edge],
        [low + edge, -half],
        [high - edge, -half],
        [high, -half + edge],
        [high, half - edge],
        [high - edge, half],
        [low + edge, half],
        [low, half - edge],
      ].map(([y, z]) => V(x + (Math.abs(x) > 1.3 ? (y - 0.37) * 0.35 * Math.sign(x) : 0), y + rise(x), z)),
    )
    b.skin(rows, c, m, false)
    for (const end of [rows[0], rows.at(-1)])
      for (let i = 1; i < 7; i++) b.tri(end[0], end[i], end[i + 1], brass, GOLD)
  }
  beam(0.319, 0.405, 0.05, ink, WOOD)
  beam(0.4, 0.428, 0.064, red, WOOD)
  beam(0.426, 0.44, 0.052, brass, GOLD)
  b.pipe(
    [-1.19, -0.62, 0, 0.62, 1.19].map((x) => V(x, -0.77, 0)),
    [0.026, 0.031, 0.034, 0.031, 0.026],
    red,
    WOOD,
    12,
  )
  for (const x of [-0.62, 0, 0.62])
    b.pipe(
      [-0.03, -0.018, 0.018, 0.03].map((d) => V(x + d, -0.77, 0)),
      [0.034, 0.041, 0.041, 0.034],
      brass,
      GOLD,
      14,
    )
  b.mesh(root, celMat)
  const bells = dyes.map((color, i) => {
    const x = gap * (i - 2)
    const fulcrum = group(root, x, 0.33, 0)
    const body = group(fulcrum, 0, -0.335, 0)
    const r = 0.165 - 0.009 * i
    // Twisted cord, tied in a bow above the crown loop.
    for (const e of [0, PI])
      b.pipe(
        array(8, (k) => V(0.0065 * cos(k * 1.3 + e), 0.17 + k * 0.0235, 0.0065 * sin(k * 1.3 + e))),
        0.0085,
        red,
        CLOTH,
        4,
      )
    for (const s of [-1, 1]) {
      b.pipe(
        array(6, (k) =>
          V(s * (0.004 + 0.036 * sin((k * PI) / 5)), 0.197 + 0.016 * sin((k * TAU) / 5), 0.012),
        ),
        0.006,
        red,
        CLOTH,
        4,
      )
      b.pipe(
        [V(0, 0.197, 0.013), V(0.02 * s, 0.168, 0.03), V(0.026 * s, 0.14, 0.036)],
        [0.006, 0.006, 0.008],
        red,
        CLOTH,
        4,
      )
    }
    b.ring(0, 0.15, 0, 0.026, 0.034, 0.0095, brass, GOLD, 18, 5)
    // Cast in one piece: a hollow flared mouth, straight waist and domed
    // shoulder. Bands are part of the profile, so their edges stay crisp.
    b.lathe(
      0,
      0,
      0,
      [
        [-0.05, 0.8],
        [-0.143, 0.93],
        [-0.144, 1.07],
        [-0.137, 1.095],
        [-0.122, 1.05],
        [-0.1218, 1.045],
        [-0.108, 1.0],
        [-0.085, 0.965],
        [-0.03, 0.93],
        [0.02, 0.895],
        [0.0202, 0.915],
        [0.033, 0.905],
        [0.0332, 0.88],
        [0.056, 0.825],
        [0.08, 0.7],
        [0.0802, 0.712],
        [0.088, 0.66],
        [0.0882, 0.645],
        [0.105, 0.44],
        [0.115, 0.24],
        [0.119, 0.06],
      ].map(([y, k]) => [y, k * r]),
      (_, j) =>
        j < 2
          ? 0x4a3420
          : j < 5 || (j > 9 && j < 12) || (j > 14 && j < 17)
            ? brass
            : tint(color, 0.9 + 0.014 * j),
      METAL,
      28,
    )
    for (let j = 0; j < 12; j++)
      b.place(0, -0.03, 0, (j * TAU) / 12, () => {
        // Studs around the waist alternate with slim cast ribs.
        if (j % 2)
          b.pipe([V(0, -0.044, r * 0.957), V(0, 0, r * 0.932), V(0, 0.049, r * 0.9)], 0.0055, brass, GOLD, 5)
        else
          b.place(0, 0.002, r * 0.928, [PI / 2, 0, 0], () =>
            b.lathe(
              0,
              0,
              0,
              [
                [-0.004, 0.026],
                [0.004, 0.024],
                [0.012, 0.014],
                [0.016, 0.003],
              ],
              brass,
              GOLD,
              8,
            ),
          )
      })
    b.pipe([V(0, -0.06, 0), V(0, -0.12, 0)], 0.008, 0x4a3420, METAL, 6)
    b.ball(0, -0.146, 0, 0.044, 0.044, 0.044, brass, GOLD, 12)
    b.mesh(body, celMat)
    const tag = group(body, 0, -0.174, 0)
    b.pipe([V(0, 0.012, 0), V(0, -0.105, 0)], 0.0055, ink, CLOTH, 6)
    // Paper strip with a clipped foot and a silk tassel.
    const strip = (w, top, low, z, c) =>
      b.skin(
        [
          [top, w],
          [(top + low) / 2, w * 0.97],
          [low, w],
        ].map(([y, k], j) => [
          V(-k, y, z + 0.004 * j),
          V(0, y - (j > 1 ? 0.022 : 0), z + 0.004 * j),
          V(k, y, z + 0.004 * j),
        ]),
        c,
        CLOTH,
        true,
        false,
      )
    b.box(0, -0.097, 0, 0.098, 0.014, 0.014, ink, 0.004, WOOD)
    for (const z of [-0.003, 0.003]) strip(0.045, -0.1, -0.34, z, 0xffedcc)
    strip(0.033, -0.112, -0.322, 0.006, color)
    for (let k = 0; k <= i; k++)
      b.place(0, -0.137 - k * 0.036, 0.0095 + k * 0.0006, [PI / 2, 0, 0], () =>
        b.lathe(
          0,
          0,
          0,
          [
            [0, 0.0125],
            [0.0015, 0.0115],
          ],
          0xffedcc,
          CLOTH,
          8,
        ),
      )
    b.lathe(
      0,
      0,
      0.008,
      [
        [-0.44, 0.0125],
        [-0.384, 0.009],
        [-0.372, 0.012],
        [-0.362, 0.004],
      ],
      red,
      CLOTH,
      6,
    )
    b.mesh(tag, celMat)
    b.ring(0, 0, 0, 0.201, 0.201, 0.009, 0xffd33e, LIGHT)
    for (const dir of [-1, 1]) b.pipe([V(0.046 * dir, 0.31, 0.16), V(0, 0.25, 0.16)], 0.016, 0xffdf49, LIGHT)
    const guide = b.mesh(body, celMat)
    return { fulcrum, tag, guide, v: 0, x }
  })
  const mallet = group(root, 0, -0.69, 0.44)
  mallet.name = 'Maillet'
  // Turned handle with a corded grip under a padded head.
  b.lathe(
    0,
    0,
    0,
    [
      [-0.25, 0.014],
      [-0.243, 0.032],
      [-0.219, 0.04],
      [-0.195, 0.032],
      [-0.184, 0.028],
      [-0.155, 0.031],
      [-0.1, 0.034],
      [0.29, 0.034],
      [0.31, 0.028],
      [0.42, 0.025],
      [0.56, 0.027],
    ],
    (_, j) => (j < 4 ? 0x8a3c1c : 0xcb6930),
    WOOD,
    16,
  )
  b.lathe(
    0,
    0,
    0,
    [
      [-0.125, 0.036],
      [-0.12, 0.0415],
      [0.275, 0.0415],
      [0.28, 0.036],
    ],
    ink,
    CLOTH,
    16,
  )
  for (const e of [0, PI])
    b.pipe(
      array(43, (i) => V(0.0425 * cos(i * 0.8 + e), -0.111 + i * 0.009, 0.0425 * sin(i * 0.8 + e))),
      0.0048,
      red,
      CLOTH,
      4,
    )
  b.lathe(
    0,
    0,
    0,
    [
      [0.535, 0.03],
      [0.54, 0.042],
      [0.56, 0.046],
      [0.58, 0.044],
      [0.6, 0.052],
      [0.606, 0.048],
    ],
    brass,
    GOLD,
    20,
  )
  b.ball(0, 0.682, 0, 0.103, 0.086, 0.093, 0xffedc9, CLOTH, 16)
  for (let k = 0; k < 3; k++)
    b.place(0, 0.682, 0, [0, (k * PI) / 3, 0], () =>
      b.ring(0, 0, 0, 0.099 - 0.002 * k, 0.0865, 0.0052, red, CLOTH, 24, 4),
    )
  b.lathe(
    0,
    0.762,
    0,
    [
      [0, 0.02],
      [0.006, 0.019],
      [0.01, 0.006],
    ],
    brass,
    GOLD,
    12,
  )
  b.mesh(mallet, celMat)
  let index = 0,
    strength = 0,
    swing = 0,
    last = -1,
    echo = 0,
    hold = false,
    finish = 0
  function strike() {
    const i = Math.round(mallet.position.x / gap) + 2
    if (Math.abs(mallet.position.x - bells[i].x) > 0.188) {
      last = -2
      return
    }
    bells[i].v = -1.2 - strength * 2.7
    bell(tones[i])
    last = i
    if (i !== melody[index]) return
    music.string(tones[i] * 0.75, 0.12)
    music.string(tones[i] * 0.5, 0.27)
    index++
    echo = 0.48
    if (index === melody.length) music.string(tones[1] * 2, 0.51)
  }
  return {
    update(dt, time, input) {
      const fov = (2 * Math.atan(Math.max(0.45, 0.716 / camera.aspect)) * 180) / Math.PI
      if (camera.fov !== fov) {
        camera.fov = fov
        camera.updateProjectionMatrix()
      }
      camera.position.set(-49.6, 1.5, -18.34)
      camera.lookAt(-49.6, 1.151, -20.32)
      if (!swing && index < melody.length) {
        mallet.position.x = clamp(mallet.position.x + input.x * dt * 1.52, -2 * gap, 2 * gap)
        if (input.held) {
          hold = true
          strength = clamp(strength + dt * 2.2)
        } else if (hold) {
          swing = 0.292
          hold = false
        }
      }
      if (swing > 0) {
        const prev = swing
        swing = Math.max(0, swing - dt)
        if (prev > 0.18 && swing <= 0.18) strike()
        const t = swing > 0.18 ? (swing - 0.18) / 0.112 : (0.18 - swing) / 0.18
        mallet.rotation.x =
          -0.324 + (0.45 + (swing > 0.18 ? strength * 0.46 : 0)) * (1 - cos(t * Math.PI)) * 0.5
        if (!swing) strength = 0
      } else mallet.rotation.x = 0.126 + strength * 0.46
      echo = Math.max(0, echo - dt)
      bells.forEach(({ fulcrum, tag, guide }, i) => {
        const item = bells[i]
        item.v -= (fulcrum.rotation.x * 53 + item.v * 3) * dt
        fulcrum.rotation.x += item.v * dt
        tag.rotation.x = -0.52 * fulcrum.rotation.x + 0.086 * sin(time * 4 + i)
        tag.rotation.z = 0.09 * sin(time * 3 + i)
        guide.visible = i === melody[index] || (echo > 0 && last === i)
        guide.scale.setScalar(1 + 0.064 * sin(7 * time))
      })
      const done = index === melody.length
      if (done) finish += dt
      const diff = done ? 0 : bells[melody[index]].x - mallet.position.x
      return {
        progress:
          index +
          ' / ' +
          melody.length +
          ' notes  ·  ' +
          (done
            ? 'Mio te répond'
            : Math.abs(diff) < 0.186
              ? 'Bien en face'
              : diff < 0
                ? 'Vers la gauche'
                : 'Vers la droite'),
        action: done ? 'Bravo' : hold ? 'Relâche' : 'Armer',
        meter: strength,
        goal: done
          ? 'Le chant des deux rives'
          : 'Déplace le maillet sous la cloche dorée. Arme puis relâche pour frapper.',
        done: finish > 1,
      }
    },
    clear() {
      root.removeFromParent()
      root.traverse((o) => o.geometry?.dispose())
    },
  }
}
