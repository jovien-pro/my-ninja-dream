import { ShaderMaterial, DoubleSide } from 'three'
import { V, Batch, array, group, cos, sin, TAU, clamp } from './geo.js'

// Pigment carries (light, opacity, flutter). The moving highlights follow
// local coordinates so they stay anchored during a sprint or a turn.
const lacquer = 0x5ad300,
  shadow = 0x0ae900,
  facet = 0x91ce00,
  bone = 0x948e00,
  seam = 0xc4e900,
  gleam = 0xdaef00,
  eye = 0xffff00,
  vapour = 0x861cff
const palettes = {
  hagoromo: [V(0.055, 0.39, 0.91), V(0.31, 2.12, 2.52)],
  sasuke: [V(0.35, 0.036, 1.12), V(1.45, 0.53, 2.4)],
  itachi: [V(1.13, 0.089, 0.009), V(2.6, 0.79, 0.12)],
  kakashi: [V(0.022, 0.38, 0.84), V(0.23, 1.84, 2.26)],
  madara: [V(0.018, 0.11, 1.06), V(0.18, 0.94, 2.6)],
}
function light(key) {
  const [ink, ray] = palettes[key] ?? palettes.sasuke
  const mat = new ShaderMaterial({
    transparent: true,
    side: DoubleSide,
    uniforms: { ink: { value: ink }, ray: { value: ray }, time: { value: 0 } },
    vertexShader: `
    uniform float time;
    attribute vec4 pigment;
    varying vec3 p,n,view,style;
    void main(){
      p=position;
      style=pigment.rgb/255.;
      if(pigment.a>0.){
        float id=pigment.a;
        float age=fract(id*.641+time*(.34+.09*sin(id*4.)));
        p.y+=age*2.85;
        p.x+=.12*sin(2.4*time+id*13.+age*4.);
        p.z+=.17*cos(3.2*time+id*6.);
        style.y*=sin(3.14159*age);
      }else if(style.z>.0){
        float k=time*4.1-9.*p.y;
        p.x+=style.z*(.036*sin(k+3.*p.z)+.016*sin(2.1*k));
        p.z+=style.z*.064*cos(k+p.x);
        p.y+=style.z*.042*sin(k*.7+p.x);
      }
      n=normalMatrix*normal;
      vec4 mv=modelViewMatrix*vec4(p,1.);
      view=-mv.xyz;
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader: `
    varying vec3 p,n,view,style;
    uniform vec3 ink,ray;
    uniform float time;
    void main(){
      vec3 N=normalize(n),V=normalize(view);
      float rim=1.-min(1.,abs(dot(N,V)));
      rim=rim*rim;
      float wave=sin(p.x*11.+sin(p.z*8.)+p.y*6.-3.2*time);
      float streak=.5+.5*cos(p.x*42.+wave*3.+p.z*27.+p.y*4.-3.*time);
      float vein=pow(streak,10.)*(.46+.42*wave);
      // Warm edges and slow filaments ripple across the plates in their own
      // coordinate system, independent of the camera or the user's spin.
      vec3 u=p*vec3(3.4,2.7,3.8);
      u.y-=time*.74;
      u+=.26*sin(u.yzx*1.94+time*.53)+.17*cos(u.zxy*2.83-time*.42);
      float braid=dot(sin(3.4*u),cos(u.yzx*2.93));
      float fringe=1.-smoothstep(.0,.21,abs(braid+.13*cos(wave*5.)));
      float fleck=.5+.5*dot(sin(u*9.15+wave),cos(u.zxy*7.9))*.33;
      float k=style.x;
      float a=style.y;
      float lit=.54+.62*abs(dot(N,vec3(-.55,.8,.2)))+.135*wave+.2*fleck;
      lit+=.14*braid;
      vec3 c=ink*(.034+2.35*k*k)*lit;
      c+=ray*(k*(.72*rim+.42*vein)+3.*max(0.,k-.58));
      c+=ray*(.105*fringe*fleck+.06*pow(fleck,4.)+rim*.15)*(.23+.91*k);
      c*=.81+.21*smoothstep(-.4,.51,p.y);
      c=mix(c,vec3(3.1,2.84,2.1),smoothstep(.75,1.,k)*.88);
      a*=.92+.11*fleck;
      a+=rim*.26*min(1.,a*2.)+.07*vein+.046*fringe;
      gl_FragColor=vec4(c,clamp(a,0.,1.));
    }`,
  })
  mat.forceSinglePass = true
  return mat
}

const line = (b, ps, r, c = seam, n = 6) => b.pipe(ps, r, c, 0, n)
function shield(b, center, edges, color = lacquer, trim = 0.009) {
  edges.forEach((v, i) => b.tri(center, v, edges[(i + 1) % edges.length], i % 2 === 0 ? color : lacquer))
  if (trim) line(b, [...edges, edges[0]], trim, seam, 4)
}

function helm(b, key) {
  b.lathe(
    0,
    0,
    0.03,
    [
      [-0.4, 0.09, 0.13, 0, -0.08],
      [-0.29, 0.29, 0.26],
      [-0.02, 0.37, 0.325],
      [0.16, 0.386, 0.34],
      [0.32, 0.27, 0.25],
      [0.38, 0.03, 0.046],
    ],
    lacquer,
    0,
    14,
  )
  // Brow, hooked nose, jaw and two rows of fangs.
  b.ball(0, -0.038, -0.185, 0.31, 0.277, 0.179, shadow, 0, 14)
  b.ball(0, -0.245, -0.254, 0.223, 0.118, 0.098, shadow, 0, 12)
  shield(
    b,
    V(0, -0.112, -0.56),
    [V(0, 0.15, -0.393), V(0.08, -0.115, -0.39), V(0, -0.185, -0.44), V(-0.08, -0.115, -0.39)],
    facet,
    0.006,
  )
  shield(
    b,
    V(0, -0.382, -0.36),
    [V(-0.24, -0.26, -0.283), V(0, -0.318, -0.389), V(0.24, -0.26, -0.283), V(0, -0.469, -0.29)],
    facet,
  )
  shield(
    b,
    V(0, 0.231, -0.403),
    [V(0, 0.418, -0.247), V(0.146, 0.2, -0.328), V(0, 0.052, -0.427), V(-0.146, 0.2, -0.328)],
    facet,
  )
  b.ball(0, 0.206, -0.409, 0.037, 0.063, 0.022, eye, 0, 8)
  for (const s of [-1, 1]) {
    const v = (x, y, z) => V(s * x, y, z)
    const length = key === 'itachi' ? 0.82 : key === 'madara' ? 1.09 : 1
    const tip =
      key === 'itachi'
        ? v(0.684, 0.392, -0.21)
        : key === 'kakashi'
          ? v(0.465, 0.58, -0.234)
          : v(0.59, 0.57 * length, -0.2)
    const horn = [v(0.205, 0.143, -0.17), v(0.368, 0.224, -0.22), v(0.502, 0.362, -0.237), tip]
    line(b, horn, [0.102, 0.122, 0.063, 0.002], facet, 8)
    line(
      b,
      horn.map((p, i) => V(p.x, p.y, p.z - [0.106, 0.12, 0.064, 0][i])),
      [0.018, 0.024, 0.014, 0],
      gleam,
    )
    shield(
      b,
      v(0.216, 0.148, -0.405),
      [
        v(0.007, 0.065, -0.411),
        v(0.14, 0.269, -0.305),
        v(0.482, 0.238, -0.269),
        v(0.353, 0.119, -0.325),
        v(0.077, 0.012, -0.395),
      ],
      facet,
    )
    // A recessed lower lid and layered, swept-back ridges break up the mask.
    for (let i = 0; i < 5; i++) {
      const dz = 0.036 * i,
        x = 0.32 + 0.012 * i
      const plume = array(14, (j) => {
        const f = j / 13
        return v(
          x + 0.095 * f + 0.099 * sin(f * Math.PI),
          0.016 + 0.041 * i + 0.093 * f + 0.093 * f * f,
          -0.212 + dz + 0.61 * f,
        )
      })
      line(
        b,
        plume,
        array(14, (j) => 0.001 + 0.034 * (1 - j / 13) ** 0.7),
        i % 2 ? shadow : facet,
        7,
      )
      line(
        b,
        plume.map((pt) => pt.clone().add(V(0.026 * s, 0.001, 0))),
        array(14, (j) => 0.001 + 0.005 * (1 - j / 13)),
        seam,
        4,
      )
    }
    const orbit = [
      v(0.05, -0.015, -0.367),
      v(0.32, 0.095, -0.318),
      v(0.211, -0.014, -0.34),
      v(0.106, -0.055, -0.367),
    ]
    b.face(...orbit, eye)
    line(
      b,
      [v(0.046, -0.036, -0.372), v(0.108, -0.082, -0.376), v(0.212, -0.037, -0.354), v(0.366, 0.076, -0.286)],
      [0.005, 0.014, 0.013, 0.002],
      shadow,
    )
    for (let j = 0; j < 3; j++) {
      const q = 0.029 * j
      line(
        b,
        [v(0.24, -0.076 - q, -0.367), v(0.318, -0.016 - q, -0.331), v(0.381, 0.033 - q, -0.279)],
        [0.003, 0.009, 0.001],
        j === 0 ? seam : shadow,
        5,
      )
    }
    line(b, [orbit[0], orbit[1], v(0.4, 0.14, -0.27)], [0.016, 0.013, 0.002], eye)
    shield(
      b,
      v(0.263, -0.118, -0.359),
      [v(0.102, -0.103, -0.369), v(0.418, 0.069, -0.261), v(0.315, -0.167, -0.31), v(0.195, -0.271, -0.304)],
      facet,
    )
    line(
      b,
      [v(0.137, -0.179, -0.345), v(0.16, -0.237, -0.362), v(0.181, -0.33, -0.377)],
      [0.037, 0.023, 0],
      gleam,
    )
    for (let i = 0; i < 3; i++) {
      const x = 0.021 + i * 0.039
      line(
        b,
        [v(x, -0.18, -0.37), v(x, -0.224, -0.38), v(x, -0.24 - 0.009 * (i % 2), -0.38)],
        [0.019, 0.016, 0],
        gleam,
        5,
      )
      line(b, [v(x, -0.311, -0.377), v(x, -0.266, -0.384), v(x, -0.25, -0.386)], [0.019, 0.014, 0], seam, 5)
    }
    // Overlapping temple and neck guards continue around the helmet.
    for (let i = 0; i < 3; i++) {
      const y = 0.1 - 0.115 * i,
        w = 0.323 + 0.044 * i
      const rim = [v(w, y, -0.235), v(w + 0.067, y, 0.08), v(0.263, y, 0.291), v(0.02, y, 0.353)]
      const hem = rim.map((p, j) =>
        V(p.x + s * (j < 2 ? 0.092 : 0.01), p.y - 0.133 - (j === 0 ? 0.077 : 0), p.z + 0.04 * (i + 1)),
      )
      b.skin([rim, hem], i % 2 ? shadow : lacquer, 0, false, false)
      line(b, hem, 0.012, seam)
    }
    for (let i = 0; i < 4; i++) {
      const x = 0.11 + 0.069 * i,
        z = 0.2 - 0.071 * i
      line(
        b,
        [
          v(x, 0.09, z),
          v(x * 1.25, 0.226, z + 0.134),
          v(0.265 + 0.112 * i, 0.33 - 0.053 * i, 0.417),
          v(0.3 + 0.155 * i, 0.488 - 0.066 * i, 0.504),
        ],
        [0.107, 0.11, 0.075, 0],
        i % 2 ? lacquer : facet,
        7,
      )
    }
  }
  // An inset crest keeps the back view readable while running.
  b.ball(0, 0.122, 0.354, 0.217, 0.221, 0.112, shadow, 0, 14)
  b.ring(0, 0.122, 0.444, 0.181, 0.181, 0.012, seam)
  if (key !== 'sasuke') b.ring(0, 0.122, 0.47, 0.063, 0.063, 0.012, gleam)
  for (let i = 0; i < 3; i++) {
    b.place(0, 0.122, 0.473, [0, 0, (i * TAU) / 3], () => {
      if (key === 'sasuke') {
        b.ring(0, 0, 0, 0.15, 0.058, 0.009, gleam, 0, 24)
      } else if (key === 'madara') {
        b.ring(0.113, 0, 0, 0.03, 0.03, 0.012, gleam, 0, 12)
        line(b, [V(0.06, 0), V(0.093, 0)], 0.012, seam)
      } else if (key === 'kakashi') {
        b.face(V(0.151, 0), V(0.109, -0.061), V(0.018, -0.054), V(0.062, 0), gleam)
      } else
        line(
          b,
          [V(0.142, 0, 0), V(0.1, 0.049, 0), V(0.046, 0.098, 0), V(-0.069, 0.12, 0)],
          [0.009, 0.041, 0.015, 0],
          gleam,
        )
    })
  }
}

// Ribs terminate at the sides of the player so the reticle remains clear.
function chest(b) {
  for (const s of [-1, 1]) {
    const v = (x, y, z) => V(s * x, y, z)
    for (let i = 0; i < 5; i++) {
      const r = 0.73 + i * 0.084,
        h = 0.537 + 0.303 * i
      const path = array(22, (j) => {
        const f = j / 21,
          u = (f - 0.5) * 2.21
        return v(
          r * cos(u),
          h + 0.202 * cos(u * 2.33) + 0.059 * sin(u * 3),
          0.079 + (0.61 + i * 0.035) * sin(u),
        )
      })
      const size = array(
        path.length,
        (j) => 0.002 + (0.078 + 0.005 * i) * Math.pow(sin((Math.PI * j) / 21), 0.56),
      )
      line(b, path, size, bone, 9)
      line(
        b,
        path.map((p, j) => V(p.x, p.y + size[j] * 0.93, p.z)),
        size.map((r) => 0.117 * r),
        gleam,
        4,
      )
    }
    const arch = [v(0.053, 2.23, 0.192), v(0.477, 2.17, 0.146), v(0.896, 2.351, 0.056), v(1.233, 2.29, 0.027)]
    line(b, arch, [0.141, 0.163, 0.141, 0.15], bone, 9)
    for (const z of [-1, 1]) {
      const P = (x, y, d) => v(x, y, z * d + 0.08)
      shield(
        b,
        P(0.656, 2.31, 0.505),
        [P(0.192, 2.315, 0.33), P(0.81, 2.51, 0.255), P(1.11, 2.32, 0.375), P(0.57, 2.052, 0.5)],
        lacquer,
        0.016,
      )
      line(
        b,
        [P(0.284, 2.31, 0.36), P(0.594, 2.226, 0.53), P(0.946, 2.373, 0.424)],
        [0.001, 0.025, 0.002],
        gleam,
      )
    }
    // Wisps run past the shoulders. The opening at the centre is reserved
    // for the active fighter and the line of sight to the opponent.
    for (let i = 0; i < 13; i++) {
      const h = 1.65 + 0.55 * sin(31 * i),
        w = 0.024 + 0.036 * (0.5 + 0.5 * cos(i * 12))
      const trail = array(18, (j) => {
        const f = j / 17
        return v(
          0.84 + 0.055 * i + f * 0.42 + 0.104 * sin(f * 6.4 + i * 3.3),
          0.61 + 0.047 * i + f * h,
          0.27 + 0.34 * sin(i * 1.67) + 0.42 * f + 0.14 * cos(f * 6.28 + i),
        )
      })
      line(
        b,
        trail,
        array(18, (j) => 0.001 + w * sin((Math.PI * j) / 17) ** 0.8),
        vapour,
        6,
      )
    }
    for (let i = 0; i < 10; i++) {
      const x = 0.67 + 0.057 * i,
        z = sin(i * 1.863) * 0.63,
        y = 0.105 + ((i * 3) % 7) * 0.15,
        h = 1.62 + 0.51 * sin(i * 1.66)
      const path = array(13, (j) =>
        v(x + j * 0.022 + 0.06 * sin(j * 0.64 + i), y + (j * h) / 12, z + 0.067 * cos(j * 0.53 + i)),
      )
      const w = array(13, (j) => 0.116 * sin((j * Math.PI) / 12))
      line(b, path, w, vapour, 5)
    }
    for (let i = 1; i <= 38; i++) {
      const p = v(0.64 + 0.92 * Math.abs(sin(i * 7)), 0.131, 0.716 * cos(i * 27))
      const q = 0.009 + 0.007 * sin(i * 5)
      b.face(
        p.clone().add(V(0, -q * 2, 0)),
        p.clone().add(V(-q, 0, 0)),
        p.clone().add(V(0, q * 3, 0)),
        p.clone().add(V(q, 0, 0)),
        i % 4 ? gleam : eye,
        20 + i + (s + 1) * 20,
      )
    }
  }
}
function collar(b) {
  b.lathe(
    0,
    0,
    0.091,
    [
      [2.082, 0.127],
      [2.215, 0.331, 0.274],
      [2.437, 0.224],
      [2.553, 0.17],
    ],
    shadow,
    0,
    12,
  )
  for (const s of [-1, 1]) {
    const v = (x, y, z) => V(x, y, 0.091 + z * s)
    const crest = [
      v(0, 2.078, 0.225),
      v(0.262, 2.266, 0.206),
      v(0.198, 2.374, 0.199),
      v(0, 2.296, 0.318),
      v(-0.198, 2.374, 0.199),
      v(-0.262, 2.266, 0.206),
    ]
    shield(b, v(0, 2.215, 0.359), crest, facet, 0.011)
    b.ball(0, 2.22, 0.091 + s * 0.355, 0.037, 0.057, 0.032, eye, 0, 8)
  }
}
function arm(b, s, base, material) {
  const upper = group(base, s * 1.193, 2.296, 0.057)
  const elbow = group(upper, 0, -0.856),
    hand = group(elbow, 0, -0.742),
    fingers = group(hand, 0, -0.243),
    thumb = group(hand, -s * 0.078, -0.084, 0.111)
  const v = (x, y, z) => V(s * x, y, z)
  b.ball(0, 0, 0, 0.26, 0.267, 0.298, bone)
  for (const z of [-1, 1]) {
    line(
      b,
      [V(0, -0.059, z * 0.072), V(0, -0.456, z * 0.105), V(0, -0.778, z * 0.081)],
      [0.135, 0.088, 0.091],
      bone,
      9,
    )
    line(
      b,
      [v(0.101, -0.096, z * 0.113), v(0.092, -0.467, z * 0.116), v(0.082, -0.745, z * 0.08)],
      0.012,
      seam,
    )
  }
  for (let i = 0; i < 3; i++) {
    const y = 0.339 - i * 0.196
    const cap = [
      v(-0.226, y, 0),
      v(-0.17, y - 0.045, -0.218),
      v(0.15, y - 0.081, -0.369),
      v(0.306, y + 0.005, 0),
      v(0.15, y - 0.081, 0.369),
      v(-0.17, y - 0.045, 0.218),
    ]
    const hem = cap.map((p, j) =>
      V(p.x + s * (j < 2 || j === 5 ? -0.016 : 0.095), p.y - (j === 3 ? 0.323 : 0.233), p.z * 1.1),
    )
    b.skin([cap, hem], i % 2 ? shadow : lacquer, 0, false)
    if (i === 0) shield(b, v(0.102, y + 0.084, 0.02), cap, facet, 0.015)
    line(b, [...hem, hem[0]], 0.013, seam)
    const inset = hem.map((pt, j) =>
      pt
        .clone()
        .lerp(cap[j], 0.18)
        .add(v(0.01, 0.0, 0)),
    )
    line(b, [...inset, inset[0]], 0.009, shadow)
    for (let k = 1; k < 5; k++) {
      const a = cap[k],
        c = hem[k]
      const strap = [a.clone().lerp(c, 0.16), a.clone().lerp(c, 0.48), a.clone().lerp(c, 0.82)]
      line(b, strap, [0.009, 0.019, 0.009], facet)
      for (const pt of [strap[0], strap[2]]) b.ball(pt.x, pt.y, pt.z, 0.018, 0.018, 0.018, gleam, 0, 6)
    }
    for (const z of [-1, 1]) {
      const p = v(0.14, y - 0.203, z * 0.404)
      b.ball(p.x, p.y, p.z, 0.029, 0.03, 0.021, gleam, 0, 8)
      line(
        b,
        [v(-0.14, y - 0.162, z * 0.248), v(0.032, y - 0.211, z * 0.355), v(0.094, y - 0.192, z * 0.393)],
        [0, 0.016, 0.005],
        seam,
      )
    }
  }
  b.mesh(upper, material)
  b.ball(0, 0, 0, 0.194, 0.201, 0.19, lacquer)
  b.lathe(
    0,
    0,
    0,
    [
      [-0.753, 0.133],
      [-0.6, 0.176],
      [-0.246, 0.221],
      [-0.15, 0.236],
      [-0.08, 0.182],
    ],
    lacquer,
    0,
    12,
  )
  for (const [y, r] of [
    [-0.681, 0.164],
    [-0.585, 0.182],
    [-0.168, 0.233],
  ])
    line(
      b,
      array(19, (i) => V(r * sin((TAU * i) / 18), y, r * cos((TAU * i) / 18))),
      0.016,
      seam,
    )
  for (let i = 0; i < 6; i++) {
    const t = i / 5,
      y = -0.577 + t * 0.38,
      r = 0.181 + 0.052 * t
    const path = array(20, (k) => {
      const a = (k * TAU) / 19
      return v(r * sin(a), y + 0.023 * sin(a * 2), r * cos(a))
    })
    line(b, path, 0.009, shadow)
    line(
      b,
      path.map((pt) => pt.clone().add(V(0, 0.01, 0))),
      0.004,
      seam,
    )
  }
  shield(
    b,
    v(0.265, -0.245, 0),
    [v(0.26, 0.177, 0), v(0.142, -0.18, 0.199), v(0.189, -0.586, 0), v(0.142, -0.18, -0.199)],
    facet,
    0.012,
  )
  b.mesh(elbow, material)
  b.ball(0, -0.127, 0, 0.116, 0.174, 0.196, lacquer, 0, 10)
  for (let i = 0; i < 4; i++) {
    const z = 0.14 - 0.093 * i
    line(
      b,
      [v(0.082, -0.044, z * 0.5), v(0.114, -0.143, z * 0.87), v(0.051, -0.241, z)],
      [0.006, 0.017, 0.024],
      facet,
    )
    b.ball(0, -0.231, z, 0.061, 0.061, 0.051, facet, 0, 8)
  }
  b.mesh(hand, material)
  for (let i = 0; i < 4; i++) {
    const z = 0.14 - 0.093 * i,
      u = [0.93, 1, 0.91, 0.72][i]
    const path = [
      v(0, 0, z),
      v(-0.022, -0.129 * u, z * 1.082),
      v(-0.112, -0.212 * u, z * 1.16),
      v(-0.215, -0.251 * u, z * 1.13),
      v(-0.251, -0.217 * u, z * 1.1),
    ]
    line(b, path, [0.045, 0.044, 0.036, 0.027, 0.001], facet, 8)
    for (const p of path.slice(1, 3)) b.ball(p.x, p.y, p.z, 0.044, 0.042, 0.044, bone, 0, 8)
    line(
      b,
      path.slice(1).map((p, j) => V(p.x + s * (j === 0 ? 0.033 : 0), p.y - 0.023, p.z)),
      [0.009, 0.013, 0.012, 0],
      gleam,
    )
  }
  b.mesh(fingers, material)
  line(
    b,
    [V(), v(-0.088, -0.032, 0.104), v(-0.172, -0.143, 0.102), v(-0.182, -0.22, 0.059)],
    [0.077, 0.066, 0.049, 0],
    facet,
    8,
  )
  b.mesh(thumb, material)
  return { s, upper, elbow, hand, fingers, thumb }
}

export function spectralGuard(parent, a) {
  const root = group(parent),
    head = group(root, 0, 2.745, 0.022),
    ribs = group(root)
  const material = light(a.key),
    veil = light(a.key),
    b = new Batch()
  veil.depthWrite = false
  helm(b, a.key)
  b.mesh(head, material)
  collar(b)
  b.mesh(root, material)
  chest(b)
  b.mesh(ribs, veil).renderOrder = 1
  const arms = [-1, 1].map((s) => arm(b, s, root, material))
  const majestic = a.label?.includes('majestueuse')
  function update(t, dt, release) {
    material.uniforms.time.value = veil.uniforms.time.value = t
    const breath = sin(t * 2.35)
    root.position.y = 0.044 * breath
    root.rotation.y = 0.047 * sin(1.48 * t)
    ribs.scale.x = (majestic ? 1.046 : 1) + 0.022 * breath
    ribs.scale.z = 1 + 0.016 * breath
    head.rotation.set(-0.064 + 0.03 * breath, 0.103 * sin(t * 1.412), 0.015 * sin(t))
    for (const { s, upper, elbow, hand, fingers, thumb } of arms) {
      const f = sin(t * 2.31 + s * 0.63)
      const reach = release?.sword
        ? s === (release.swing % 2 ? 1 : -1)
          ? sin(Math.PI * clamp(release.phase ?? 0))
          : 0
        : clamp(release?.push ?? 0)
      upper.rotation.set(0.16 + 0.115 * f + reach * 1.13, 0.14 * s, s * (0.291 + 0.033 * f - 0.247 * reach))
      elbow.rotation.set(1.49 + 0.107 * s + 0.116 * breath - 1.11 * reach, 0.27 * s, 0.14 * s)
      hand.rotation.set(-0.081 - 0.13 * f, -0.083 * s, s * (0.2 + 0.102 * f))
      fingers.rotation.z = -s * (0.45 + 0.292 * f + reach)
      thumb.rotation.y = -s * (0.34 + 0.16 * f + 0.53 * reach)
    }
  }
  update(0, 0)
  return {
    update,
    dispose() {
      root.removeFromParent()
      root.traverse((o) => o.geometry?.dispose())
      material.dispose()
      veil.dispose()
    },
  }
}
