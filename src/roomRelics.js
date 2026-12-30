import * as T from 'three'
import { Batch, V, TAU, PI, array, sin, cos, clamp, GOLD, LIGHT, group } from './geo.js'

const gold = 0xffbc41,
  red = 0xcc2130,
  black = 0x341e2b,
  ivory = 0xffe6ae,
  jade = 0x077477
const sides = [-1, 1]
const circle = (b, y, r, w, c = gold) =>
  b.place(0, y, 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, r, r, w, c, GOLD))
function tassel(b, y) {
  b.ball(0, y, 0, 0.033, 0.036, 0.033, red)
  b.lathe(
    0,
    y,
    0,
    [
      [-0.128, 0.042],
      [-0.088, 0.029],
      [-0.037, 0.018],
    ],
    red,
    0,
    16,
    (p, a) => (p.y += 0.007 * sin(a * 5)),
  )
  circle(b, y - 0.034, 0.019, 0.008)
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8
    b.pipe(
      [V(0.019 * sin(a), y - 0.037, 0.019 * cos(a)), V(0.041 * sin(a), y - 0.13, 0.041 * cos(a))],
      0.003,
      0xff7040,
    )
  }
}
function bell(b) {
  b.ring(0, 0.224, 0, 0.059, 0.073, 0.018, gold, GOLD)
  b.lathe(
    0,
    0,
    0,
    [
      [-0.143, 0.21],
      [-0.126, 0.21],
      [-0.092, 0.173],
      [-0.043, 0.152],
      [0.076, 0.134],
      [0.13, 0.113],
      [0.172, 0.057],
      [0.174, 0.025],
    ],
    gold,
    GOLD,
    40,
  )
  b.lathe(
    0,
    0,
    0,
    [
      [-0.148, 0.188],
      [-0.143, 0.193],
    ],
    black,
    0,
    32,
  )
  b.ball(0, -0.153, 0, 0.056, 0.069, 0.056, gold, GOLD)
  for (const [y, r] of [
    [-0.124, 0.207],
    [-0.083, 0.165],
    [0.077, 0.134],
  ])
    circle(b, y, r, 0.009)
  circle(b, 0.046, 0.14, 0.018, red)
  circle(b, 0.024, 0.143, 0.009, red)
  for (let i = 0; i < 12; i++) {
    b.place(0, 0, 0, (i * TAU) / 12, () => b.ball(0, -0.038, 0.151, 0.014, 0.014, 0.011, ivory, GOLD, 8))
  }
  for (const s of sides)
    b.pipe(
      [
        V(0, 0.259, 0),
        V(0.116 * s, 0.303, 0),
        V(0.138 * s, 0.254, 0),
        V(0, 0.25, 0),
        V(0.114 * s, 0.191, 0.047),
        V(0.188 * s, 0.127, 0.066),
      ],
      [0.016, 0.016, 0.02, 0.016, 0.024, 0.008],
      red,
    )
  b.ball(0, 0.267, 0.021, 0.038, 0.029, 0.03, red)
}
function scroll(b) {
  b.place(0, 0, 0, [0.1, 0, -0.88], () => {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.31, 0.04],
        [0.31, 0.04],
      ],
      black,
      0,
      22,
    )
    b.lathe(
      0,
      0,
      0,
      [
        [-0.254, 0.093],
        [0.254, 0.093],
      ],
      ivory,
      0,
      32,
    )
    b.lathe(
      0,
      0,
      0,
      [
        [-0.228, 0.098],
        [0.228, 0.098],
      ],
      jade,
      0,
      32,
    )
    for (const s of sides) {
      for (const y of [0.178, 0.219]) circle(b, y * s, 0.098, 0.006)
      circle(b, 0.301 * s, 0.042, 0.008)
      circle(b, 0.263 * s, 0.069, 0.012, black)
      b.box(0, 0.117 * s, 0.098, 0.078, 0.099, 0.009, ivory)
      for (let j = 0; j < 4; j++)
        b.box(0, (0.084 + j * 0.02) * s, 0.104, 0.033 + 0.015 * sin(j * 3.8), 0.007, 0.005, black)
    }
    for (let i = -1; i < 2; i++) circle(b, i * 0.027, 0.102, 0.016, red)
    b.ball(0, 0, 0.117, 0.052, 0.054, 0.021, gold, GOLD)
    b.ball(0, 0, 0.129, 0.038, 0.038, 0.018, red)
    b.pipe([V(0, 0, 0.119), V(0.095, -0.027, 0.1), V(0.195, -0.097, 0.05)], 0.012, red)
    b.place(0.195, -0.097, 0.05, [0, 0, 0.89], () => tassel(b, 0))
  })
}
function seal(b) {
  b.place(0, 0, 0, [PI / 2, 0, 0], () => {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.06, 0.175],
        [-0.044, 0.205],
        [0.044, 0.205],
        [0.06, 0.175],
      ],
      red,
      0,
      8,
      null,
      false,
      PI / 8,
    )
    b.lathe(
      0,
      0,
      0,
      [
        [-0.064, 0.148],
        [0.064, 0.148],
      ],
      black,
      0,
      36,
    )
  })
  for (const s of sides) {
    b.ring(0, 0, s * 0.062, 0.149, 0.149, 0.012, gold, GOLD)
    b.ring(0, 0, s * 0.062, 0.173, 0.173, 0.004, ivory, GOLD)
    b.ball(0, 0, s * 0.071, 0.036, 0.036, 0.015, red)
    for (let i = 0; i < 8; i++)
      b.place(0, 0, s * 0.07, [0, 0, (i * PI) / 4], () => {
        b.pipe([V(0, 0.035, 0), V(-0.01, 0.077, 0), V(0, 0.129, 0)], [0.004, 0.026, 0.002], gold, GOLD, 8)
        b.ball(0.076, 0.031, 0, 0.009, 0.009, 0.009, ivory, GOLD, 8)
      })
  }
  b.ring(0, 0.211, 0, 0.034, 0.045, 0.009, gold, GOLD)
  tassel(b, -0.217)
}
function map(b) {
  // The ink and the river follow the bowed paper between two rollers.
  const sheet = (x, y) => V(x, y, 0.043 * cos(x * 8) - 0.023)
  b.skin(
    array(2, (j) => array(31, (i) => sheet((i - 15) * 0.021, (j - 0.5) * 0.454))),
    ivory,
    0,
    true,
    false,
  )
  for (const s of sides) {
    b.place(s * 0.314, 0, -0.02, 0, () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.284, 0.021],
          [0.284, 0.021],
        ],
        black,
      )
      b.lathe(
        0,
        0,
        0,
        [
          [-0.235, 0.048],
          [0.235, 0.048],
        ],
        0xeabb69,
        0,
        24,
      )
      for (const y of sides) circle(b, 0.263 * y, 0.022, 0.006)
    })
    b.pipe(
      array(21, (i) => sheet((i - 10) * 0.027, s * 0.199)),
      0.004,
      0x964d27,
    )
  }
  const river = (y) => 0.054 * sin(y * 22) + y * 0.59
  const path = (pts, w, c, d = 0.005) =>
    b.pipe(
      pts.map(([x, y]) => {
        const p = sheet(x, y)
        p.z += d
        return p
      }),
      w,
      c,
    )
  path(
    array(28, (i) => {
      const y = (i - 13.5) * 0.015
      return [river(y), y]
    }),
    0.024,
    0x3e9ba8,
  )
  path(
    array(22, (i) => {
      const y = (i - 10.5) * 0.019
      return [river(y) + 0.007, y]
    }),
    0.005,
    0xa5fcf6,
    0.029,
  )
  for (const [x, y] of [
    [-0.212, 0.098],
    [-0.149, 0.124],
    [-0.094, 0.088],
    [0.183, -0.09],
    [0.227, -0.128],
    [0.124, -0.141],
  ]) {
    path(
      [
        [x - 0.028, y - 0.025],
        [x, y + 0.026],
        [x + 0.026, y - 0.025],
      ],
      0.008,
      0x336347,
    )
  }
  for (let i = 0; i < 16; i++) {
    const x = (i - 8) * 0.026,
      p = sheet(x, 0.085 * sin(x * 8))
    b.ball(x, p.y, p.z + 0.033, 0.007, 0.007, 0.005, red, 0, 6)
  }
  for (const s of sides) {
    const p = sheet(0.21 * s, 0.088 * s)
    b.ring(p.x, p.y, p.z + 0.032, 0.032, 0.032, 0.007, red, 0, 18)
    b.ball(p.x, p.y, p.z + 0.03, 0.016, 0.016, 0.011, red)
  }
}
function lantern(b) {
  b.ring(0, 0.22, 0, 0.108, 0.13, 0.008, black)
  const radius = (u) => 0.182 * Math.sqrt(1 - 0.68 * u * u)
  b.lathe(
    0,
    0,
    0,
    array(23, (i) => {
      const u = (i - 11) / 11
      return [0.2 * u, radius(u)]
    }),
    (i, j) => (j < 4 || j > 18 ? 0xff5320 : 0xffb039),
    LIGHT,
    28,
  )
  for (let i = -6; i <= 6; i++) circle(b, i * 0.028, radius(i * 0.14) + 0.001, 0.0045, 0xb9311d)
  for (const s of sides) {
    b.lathe(
      0,
      s * 0.203,
      0,
      [
        [-0.023, 0.113],
        [0.023, 0.113],
      ],
      black,
      0,
      24,
    )
    circle(b, s * 0.213, 0.114, 0.006)
    b.ball(0, 0, s * 0.182, 0.067, 0.067, 0.018, red)
    b.ring(0, 0, s * 0.191, 0.066, 0.066, 0.005, gold, GOLD)
    b.place(0, 0, s * 0.202, [0, 0, PI / 4], () => b.box(0, 0, 0, 0.054, 0.054, 0.005, ivory, 0, LIGHT))
  }
  tassel(b, -0.24)
}

const shapes = { bell, scroll, map, seal, lantern }
function paint(clock) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { clock },
    vertexShader: `
      attribute vec4 pigment;
      varying vec3 dye,n,v;
      flat varying float kind;
      void main(){
        kind=pigment.w;
        dye=pow(pigment.rgb/255.,vec3(2.1));
        n=normalMatrix*normal;
        vec4 p=modelViewMatrix*vec4(position,1.);
        v=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      uniform float clock;
      varying vec3 dye,n,v;
      flat varying float kind;
      void main(){
        vec3 N=normalize(n),V=normalize(v);
        if(dot(N,V)<0.) N=-N;
        vec3 L=normalize(vec3(-.6,.89,.53));
        float light=dot(N,L);
        vec3 c=dye*(.54+.7*smoothstep(-.2,.06,light)+.34*max(0.,light));
        float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
        if(kind==7.){
          float strip=reflect(-V,N).y;
          c+=dye*(1.3*smoothstep(.22,.38,strip)+.85*exp(-abs(strip+.41)*16.));
          c+=vec3(2.7,2.,.95)*pow(max(0.,dot(N,normalize(L+V))),32.);
        }
        if(kind==4.) c=dye*(3.25+.3*sin(clock*4.3));
        gl_FragColor=vec4(c+rim*vec3(.48,.25,.055),1.);
      }`,
  })
}
function halo(parent, clock, floor) {
  const mat = new T.ShaderMaterial({
    uniforms: { clock },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 q;
      void main(){
        q=uv*2.-1.;
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        gl_Position=projectionMatrix*${floor ? 'modelViewMatrix*vec4(position,1.)' : '(p+vec4(position,0.))'};
      }`,
    fragmentShader: `
      varying vec2 q;
      uniform float clock;
      void main(){
        float r=length(q),a=atan(q.y,q.x)+clock*.43;
        float pulse=.5+.5*sin(clock*2.9);
        ${
          floor
            ? `
        float diamond=abs(r-.77)+abs(sin(a*2.))*.39;
        float lines=abs(r-.68);
        float mask=.26*exp(-r*r*3.)+1.23*exp(-lines*54.)+.81*exp(-abs(r-.82)*76.);
        mask+=1.75*(1.-smoothstep(.059,.09,diamond));
        mask+=.83*step(.24,cos(a*20.))*exp(-abs(r-.758)*82.);
        `
            : `
        float mask=(.67+pulse*.26)*exp(-r*r*7.);
        for(int i=0;i<9;i++){
          float t=float(i)*2.4+.42*clock;
          vec2 uv=abs(q-vec2(cos(t),sin(t))*(.53+.15*sin(t*3.3)));
          float flicker=.55+.45*sin(clock*3.4+float(i)*4.);
          mask+=flicker*.44*exp(-length(uv)*36.);
          mask+=flicker*2.2*max(0.,1.-20.*(uv.x+uv.y)-108.*min(uv.x,uv.y));
        }
        `
        }
        gl_FragColor=vec4(1.,.51,.116,mask);
      }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(1.48, 1.48), mat)
  mesh.layers.set(2)
  if (floor) {
    mesh.rotation.x = -PI / 2
    mesh.position.y = 0.045
  }
  parent.add(mesh)
  return mesh
}

export function roomRelics(scene, route) {
  const root = group(scene),
    clock = { value: 0 }
  const material = paint(clock)
  const ground = halo(root, clock, true),
    glow = halo(root, clock, false)
  const models = new Map()
  let active
  root.visible = false
  return {
    update(index, time, position) {
      const spot = route[index]
      if (!spot || !shapes[spot.item] || Math.abs((spot.y ?? 0) - position.y) > 3.6) {
        root.visible = false
        return
      }
      root.position.set(spot.x, spot.y ?? 0, spot.z)
      const dx = position.x - spot.x,
        dz = position.z - spot.z
      const d = Math.hypot(dx, dz)
      root.visible = d > 0.24
      clock.value = time
      if (!models.has(spot.item)) {
        const b = new Batch()
        shapes[spot.item](b)
        const model = b.mesh(root, material)
        model.layers.set(2)
        models.set(spot.item, model)
      }
      if (active) active.visible = false
      active = models.get(spot.item)
      active.visible = true
      active.position.y = glow.position.y = 1.15 + 0.065 * sin(time * 2.9)
      active.rotation.set(
        -0.13 + 0.07 * cos(time * 2),
        Math.atan2(dx, dz) + 0.23 * sin(time * 1.72),
        0.095 * sin(time * 2.1),
        'YXZ',
      )
      active.scale.setScalar(clamp((d - 0.22) * 2.35, 0.04, 1))
      glow.visible = d > 0.66
      ground.visible = d > 0.84
    },
    clear() {
      root.removeFromParent()
      for (const mesh of root.children) mesh.geometry.dispose()
      ground.material.dispose()
      glow.material.dispose()
      material.dispose()
      models.clear()
      root.clear()
      active = null
    },
  }
}
