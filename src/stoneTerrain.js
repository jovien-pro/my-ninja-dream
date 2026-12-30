import { tint, rand, pick, abs, max, min, sin, cos, PI, TAU, mix, CLIFF } from './geo.js'
import { sides, ink } from './landmarkKit.js'

import * as T from 'three'
// Each bed follows a common fault line. Rings are progressively displaced
// towards the crest, except beneath streets where the cap stays horizontal.
export function geology(S) {
  const { b, disc, hit } = S
  const cloud = S.site.style === 'kumo'
  const palette = cloud
    ? [0x766e60, 0x686b66, 0x747877, 0x656963, 0x777361]
    : [0xbc6c38, 0xc17b4c, 0xa7643f, 0xaf5931, 0xc47e4b]
  // Sandstone walls behind the town. Each buttress follows the same
  // broad dip of the formation, with its own local pattern of fractures.
  // Local random stream so that adding detail never moves a dwelling.
  function sandstone(x, z, y, h, w, d, cap, c, phase, heading, twist, solid) {
    const high = h - y,
      large = w > 14,
      outer = abs(x) > 101 || z < -113
    const mesa = outer && large
    const free = outer && !large

    const around = mesa ? 38 : free ? (abs(x) > 104 ? 22 : 17) : large ? 28 : 17
    const beds = mesa ? 8 : free ? 5 : large ? 5 : 3
    let seed = ((phase * 4613877) | 0) ^ ((x * 94183472) | 0) ^ ((z * 187381) | 0)
    const dice = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const spin = dice() * TAU
    const shoulder = free ? 0.428 + 0.29 * dice() : mesa ? 0.81 + 0.097 * dice() : 0.89
    const rise = free ? Math.min(high * 0.042, Math.min(w, d) * 0.164) : 0
    const bands = [
      [0, 0],
      [0.045, -0.021],
    ]
    const ledges = []
    for (let i = 1; i < beds; i++) {
      const t = (i + 0.413 * (dice() - 0.5)) / beds
      const gouge = dice() * 0.048 + 0.033
      const delta = (0.097 + 0.14 * dice()) / beds
      bands.push([t - delta, -gouge], [t, gouge * 0.59], [t + delta * 0.84, -gouge * 0.12])
      ledges.push(i * 3)
    }
    bands.push([0.935, 0.033], [0.982, free ? -0.065 : 0.009], [1, free ? -0.273 : -0.029])
    const n = bands.length
    const sections = bands.map(([t]) => [high * t, w, d])
    const tone = new Float32Array(around * n)
    const slopes = Array.from({ length: around }, (_, i) => {
      const a = (i / around) * TAU + phase
      const tilt = 0.074 * sin(a * 2 + phase) + 0.055 * cos(a * 3 + spin) + 0.018 * cos(7 * a - heading)
      const q = dice() - 0.5
      const flutes =
        0.078 * sin(a * 3 + phase) + 0.059 * cos(a * 5 - spin) + 0.068 * cos(a * 8 - heading) + q * 0.096
      const fissure = (i + Math.round(heading)) % 7 === 0 ? 0.084 + 0.099 * dice() : 0
      return { tilt, q, flutes, fissure }
    })
    const points = []
    b.lathe(
      x,
      y,
      z,
      sections,
      (i, j) => {
        const tinting = tone[j * around + i]
        const base = j === n - 1 ? cap : j % 3 === 0 ? 0xc47743 : c
        return tint(base, tinting)
      },
      CLIFF,
      around,
      (p, a, j, i) => {
        const [t, cut] = bands[j]
        const { tilt, q, flutes, fissure } = slopes[i]
        const twistAngle = twist * t + 0.134 * sin(6.11 * t + heading)
        const long = a + 0.25 * twistAngle
        const variation = 0.029 * cos(4 * long + 14.71 * t) + 0.019 * sin(11 * a + 23.47 * t + phase)
        // Thin, recessed fissures travel down through several layers. Allow
        // the transition to wander with height instead of tracing a cylinder.
        const groove = fissure * (0.678 + 0.334 * cos(t * 8.514 + spin))
        const fracture = 0.057 * sin(2 * long + phase) + 0.038 * sin(4 * long + t * 4.83) + flutes - groove
        const tapered = 1.006 - 0.074 * t - (1 - shoulder - 0.074) * t * t * t
        const toe = (1 - t) ** 10
        const lip = cut * (0.763 + 0.424 * cos(5 * long + t * 4.73 + heading))
        const scale = outer ? 1 : solid ? 0.65 : 0.411
        const scaleTop = free ? 1 : 1 - 0.56 * t ** 6
        const radius = tapered * (1 + scale * (scaleTop * (fracture + variation) + lip + 0.076 * toe))
        const norm = Math.min(high * 0.207, 6.2)
        const wander = (0.236 * sin(2 * a + spin) + 0.121 * cos(3 * a + heading)) * sin(PI * t)
        const drift = free ? 0.171 * t : 0.059 * sin(PI * t)
        p.x = w * (radius * sin(a) + drift * cos(heading) + 0.031 * sin(t * 7.884 + spin) * sin(PI * t))
        p.z = d * (radius * cos(a) + drift * sin(heading) + 0.022 * cos(t * 6.28 + heading) * sin(PI * t))
        const tip = rise * (tilt * 3.94 + flutes * 1.41 + 0.207 * sin(2 * a - heading)) * t ** 3
        p.y =
          high * t +
          tip +
          sin(PI * t) * norm * (tilt + q * 0.196 + 0.071 * cos(a * 3 + 4 * t)) +
          norm * scale * wander
        const sediment =
          0.054 * sin(p.y * 0.914 - 0.093 * p.z + 0.054 * p.x) + 0.051 * cos(0.39 * p.y + 0.028 * x)
        tone[j * around + i] =
          0.916 + sediment + 0.039 * sin(a * 2 + phase) - groove * 0.876 + lip * 1.66 + 0.079 * t
        points.push(new T.Vector3(x + p.x, y + p.y, z + p.z))
      },
      true,
      phase,
    )
    if (!solid) return
    // Loose plates and ledge plants grow on the outward side of beds.
    // They sit directly on a sampled lip, never in the streets.
    const facing = Math.atan2(-x, -z)
    // Short, broken arcs of resistant stone. Extrude along the sampled
    // wall so the root of each hard seam stays buried even at corners.
    for (let i = 0; i < ledges.length; i++) {
      if (dice() < (outer ? 0.274 : 0.618)) continue
      const row = ledges[i]
      const sweep = Math.round(
        ((facing - phase) * around) / TAU + around * 2 + (dice() - 0.5) * around * 0.53,
      )
      const width = Math.floor(3 + dice() * (mesa ? 8 : 4))
      const seam = []
      const depth = 0.035 + 0.071 * dice()
      for (let j = 0; j <= width; j++) {
        const u = (sweep + j - Math.floor(width / 2) + around) % around
        const base = points[row * around + u]
        const d0 = points[(row - 1) * around + u],
          d1 = points[(row + 1) * around + u]
        const a = phase + (u * TAU) / around
        const gain = (0.08 + 0.96 * sin((PI * j) / width)) * (0.261 + 0.813 * dice())
        const size = Math.min(w, d) * depth * gain
        const offset = new T.Vector3(sin(a), 0, cos(a))
        const foot = base
          .clone()
          .lerp(d0, 0.103 + 0.28 * gain)
          .addScaledVector(offset, -0.12)
        const top = base
          .clone()
          .lerp(d1, 0.094 + 0.08 * gain)
          .addScaledVector(offset, -0.12)
        const edge = base.clone().addScaledVector(offset, size)
        const upper = edge.clone().addScaledVector(offset, -size * 0.233)
        edge.y -= size * (0.16 + 0.213 * dice())
        upper.y += size * 0.057
        seam.push([foot, edge, upper, top])
      }
      b.skin(
        seam.reverse(),
        (j, k) => tint(c, [0.784, 0.918, 1.094, 1][j] * (0.953 + 0.079 * sin(k * 2.88 + spin))),
        CLIFF,
        false,
        false,
      )
    }
    if (!outer) return
    const count = mesa ? 7 : 3
    for (let j = 0; j < count; j++) {
      const t = facing + (dice() - 0.5) * 2.68
      const u = Math.round(((t - phase) / TAU) * around + around * 2) % around
      const row = ledges[Math.floor(dice() * ledges.length)]
      const p = points[row * around + u]
      const radius = Math.min(w, d) * (0.071 + 0.121 * dice())
      if (!p || (abs(p.x) < 105 && p.z > -114) || Math.hypot(p.x, p.z) > 198) continue
      const upper = radius * (0.29 + 0.374 * dice())
      const angle = phase + (u * TAU) / around
      b.lathe(
        p.x,
        p.y,
        p.z,
        [
          [-radius * 0.931, 0.423 * radius, 0.42 * radius, 0, -0.191 * radius],
          [-0.046 * radius, 1.08 * radius, 0.674 * radius],
          [upper, 0.911 * radius, 0.532 * radius],
        ],
        (i, k) => tint(c, 0.647 + 0.152 * k + 0.118 * sin(i * 2.83)),
        CLIFF,
        6,
        (v, a, k) => {
          v.y += 0.077 * radius * sin(a * 4 + spin)
          v.x += 0.051 * radius * cos(a * 3 + spin)
        },
        false,
        angle,
      )
      if (dice() < 0.295) continue
      const lo = radius * 0.452,
        x0 = p.x,
        y0 = p.y + upper,
        z0 = p.z
      const mat = dice() < 0.49 ? 0x87823d : 0x9a8b48
      for (let q = 0; q < 11; q++) {
        const a = 2.399 * q,
          r = lo * (1 + 1.11 * dice()),
          height = lo * (0.76 + 1.024 * dice())
        const base = new T.Vector3(x0 + 0.12 * r * sin(a), y0 - 0.163 * upper, z0 + 0.12 * r * cos(a))
        const mid = new T.Vector3(x0 + 0.56 * r * sin(a), y0 + 0.629 * height, z0 + 0.56 * r * cos(a))
        const tip = new T.Vector3(x0 + r * sin(a), y0 + height, z0 + r * cos(a))
        const delta = new T.Vector3(lo * 0.24 * cos(a), 0, -lo * 0.24 * sin(a))
        b.face(base, mid.clone().sub(delta), tip, mid.add(delta), tint(mat, 0.814 + 0.27 * dice()), 2)
      }
    }
    // Fragments shed from the base collect in clustered fans.
    if (!mesa || abs(x) < 122) return
    for (let j = 0; j < 7; j++) {
      const a = facing + (dice() - 0.5) * 2.762
      const p = points[Math.round(((a - phase) / TAU) * around + around * 2) % around]
      if (p && abs(p.x) > 111 && Math.hypot(p.x, p.z) < 192) {
        const r = 0.62 + 2.146 * dice()
        b.lathe(
          p.x,
          y,
          p.z,
          [
            [-0.919, r],
            [0.64 * r, r * 0.923],
            [r, r * 0.547],
          ],
          tint(c, 0.894 + 0.089 * dice()),
          CLIFF,
          7,
          (v, a, k) => {
            v.x += r * 0.135 * sin(4 * a + spin)
            v.y += r * 0.154 * cos(3 * a + phase)
          },
          false,
        )
        disc(p.x, p.z, r * 0.781, y + r)
      }
    }
  }
  function ridge(x, z, y, h, w, d = w, cap = 0, solid = true, n = 16, c = pick(palette)) {
    const flat = !!cap,
      phase = rand(0, TAU),
      heading = rand(0, TAU),
      slope = rand(0.07, 0.34),
      height = h - y
    const levels = flat
      ? [0, 0.157, 0.194, 0.311, 0.359, 0.515, 0.638, 0.682, 0.831, 0.856, 0.961, 1]
      : [0, 0.13, 0.193, 0.342, 0.413, 0.59, 0.614, 0.7, 0.818, 0.845, 0.933, 0.969, 0.994, 1]
    const width = flat
      ? [1.037, 1, 0.948, 0.977, 0.914, 0.932, 0.891, 0.961, 0.912, 0.95, 0.882, 0.855]
      : [1.144, 1.027, 1.041, 0.926, 0.893, 0.765, 0.689, 0.72, 0.574, 0.535, 0.421, 0.317, 0.204, 0.107]
    const radii = levels.map((f, i) => [height * f, width[i] * w, width[i] * d])
    const twist = rand(-0.4, 0.4)
    const chipped = (f, a) =>
      0.057 * sin(5 * a + phase + f * 0.41) + 0.034 * cos(a * 8 - twist) + 0.062 * sin(3 * a + heading)
    const neck = sin(x * 4.137) * cos(z * 2.39)
    if (!cloud && flat && (abs(x) > 36 || z < -59)) {
      sandstone(x, z, y, h, w, d, cap, c, phase, heading, twist, solid)
    } else
      b.lathe(
        x,
        y,
        z,
        radii,
        (i, j) => {
          let f = levels[j]
          return flat && f === 1
            ? tint(cap, 0.92 + 0.078 * cos(i))
            : tint(
                c,
                0.882 +
                  0.118 * f +
                  0.084 * cos(phase + i * 1.41) +
                  0.081 * sin(i * 3.54 + j * 0.58) +
                  0.067 * cos(j * 2.9),
              )
        },
        CLIFF,
        n,
        (p, a, j) => {
          let f = levels[j],
            t = a + twist * f
          const fault =
            0.126 * sin(t * 3 + phase) +
            0.083 * cos(t * 5 - 2 * phase) +
            0.074 * sin(t * 9 + phase * 3) +
            0.038 * sin(j * 2.331 + 5 * t)
          const taper = !flat ? 1 + 0.21 * neck * f : 0.999
          const r = taper * (1 + fault * (flat ? 0.67 : 1.04))
          const shift = flat ? 0.057 * sin(f * PI) : slope * f * f
          p.x = p.x * r + shift * cos(heading) * w
          p.z = p.z * r + shift * sin(heading) * d
          const grain =
            0.038 * sin(a * 3 + phase + 0.142 * j) +
            0.018 * cos(a * 7 + j * 0.217) +
            0.012 * sin(a * 5 - phase - j * 0.412)
          p.y += min(height, 39) * grain * (flat ? sin(f * PI) : 0.38 + 0.62 * sin(f * PI))
          if (!flat) p.y += min(height, 57) * chipped(f, a) * f * 0.498
        },
        false,
        phase,
      )
    if (solid) {
      if (abs(w - d) < w * 0.23) disc(x, z, ((flat ? 0.839 : 0.844) * (w + d)) / 2, h)
      else hit(x, z, w * 0.728, d * 0.734, h)
    }
  }
  function needles(x, z, h, w, c = pick(palette), y = 0) {
    ridge(x, z, y - 0.31, h, w, w * 0.91, 0, true, 19, c)
    for (let i = 0; i < 5; i++) {
      const a = (TAU * (i + 0.083)) / 5,
        r = rand(0.57, 0.987) * w,
        f = rand(0.37, 0.84)
      const X = x + r * sin(a),
        Z = z + r * cos(a),
        H = y + (h - y) * f
      ridge(X, Z, y - 0.291, H, w * rand(0.22, 0.474), w * 0.39, 0, true, 10, tint(c, rand(0.87, 1.142)))
    }
  }
  function dais(x, z, h, r, c = S.paving, base = 0) {
    if (h - base > 3) ridge(x, z, base - 0.417, h - 1.42, r * 0.986, r * 0.997, c, false, 24)
    b.lathe(
      x,
      h,
      z,
      [
        [max(base - h - 0.331, -3.47), r * 0.728],
        [-1.42, r * 0.948],
        [-1.24, r * 0.96],
        [-0.65, r],
        [-0.45, r],
        [0, r * 0.986],
      ],
      (i, j) => (j === 5 ? c : tint(S.edge, 0.847 + 0.17 * j + 0.069 * sin(i * 1.47))),
      CLIFF,
      40,
      null,
      false,
    )
    disc(x, z, r * 0.982, h)
  }
  return Object.assign(S, { ridge, needles, dais })
}
// Camera-facing clusters. Layer 2 keeps the broad translucent triangles
// out of terrain and character shadow maps.
export function addMist(parent, mat) {
  const p = [],
    uv = [],
    size = [],
    index = []
  const puff = (x, y, z, w, h) => {
    const i = p.length / 3
    for (let [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      p.push(x, y, z)
      uv.push(u, v)
      size.push(w, h)
    }
    index.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  for (let s of sides) {
    for (let [x, z, y, w] of [
      [106, -118, 23, 36],
      [69, -149, 63, 41],
      [54, -72, 9, 25],
      [141, -6, 37, 42],
      [86, 69, 26, 38],
      [81, -105, 71, 22],
      [38, -42, 34, 18],
      [36, -156, 88, 23],
      [118, 46, 74, 34],
      [66, 133, 33, 24],
      [33, 139, 7, 28],
    ]) {
      for (let i = 0; i < 4; i++) {
        const W = w * rand(0.56, 1.09)
        puff(
          (x + rand(-0.55, 0.55) * w) * s,
          y + rand(-0.16, 0.13) * w,
          z + rand(-8, 8),
          W,
          rand(0.146, 0.29) * W,
        )
      }
    }
  }
  const g = new T.BufferGeometry()
  for (let [name, a, d] of [
    ['position', p, 3],
    ['uv', uv, 2],
    ['spread', size, 2],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(a, d))
  g.setIndex(index)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      time: mat?.uniforms?.time || { value: 0 },
      night: mat?.uniforms?.night || { value: 0 },
      dusk: mat?.uniforms?.dusk || { value: 0 },
    },
    vertexShader: `
   attribute vec2 spread;
   varying vec2 coord;
   varying float fade;
   varying float phase;
   uniform float time;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    phase=position.x+position.z*.47;
    coord=uv;
    fade=smoothstep(4.,spread.x*.87+4.,-p.z);
    p.xy+=spread*uv;
    p.x+=sin(time*.057+phase)*spread.x*.13;
    gl_Position=projectionMatrix*p;
   }`,
    fragmentShader: `
   varying vec2 coord;
   varying float fade;
   varying float phase;
   uniform float time;
   uniform float night;
   uniform float dusk;
   float hash(vec2 p){
     vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
     a+=dot(a,a.yzx+33.33);
     return fract((a.x+a.y)*a.z);
   }
   float noise(vec2 p){
     vec2 a=floor(p),u=fract(p);
     u=u*u*(3.-2.*u);
     return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),u.x),u.y);
   }
   void main(){
    float f=1.-dot(coord,coord);
    if(f<.01 || fade<.001)discard;
    vec2 p=coord*vec2(3.2,1.6)+vec2(phase-time*.047,phase*.418);
    float d=noise(p)+.49*noise(p*2.14+.16*time)+.243*noise(p*4.29)+.124*noise(p*8.371);
    float fog=smoothstep(.04,1.,f-.43+.449*d)*fade;
    vec3 c=mix(vec3(.436,.619,.737),vec3(.99,.974,.897),.48+.38*coord.y+.192*d);
    c=mix(c,vec3(.874,.53,.324),dusk*.648);
    c=mix(c,vec3(.079,.116,.176),night*.953);
    gl_FragColor=vec4(c,.46*fog*min(1.,f*4.));
   }`,
  })
  material.userData.disposable = true
  const mesh = new T.Mesh(g, material)
  mesh.name = 'Kumo · nuages'
  mesh.layers.set(2)
  parent.add(mesh)
}
