import * as T from 'three'
import {
  Batch,
  V,
  array,
  group,
  cylinder,
  tint,
  TAU,
  sin,
  cos,
  WOOD,
  CLOTH,
  GOLD,
  METAL,
  LIGHT,
} from './geo.js'
import { deck } from './village.js'
import { workshopActor, hostActor } from './crowd.js'

// Each approach starts on foot, on a clear bearing to the interaction point.
function site(name, place, x, z, fromX, fromZ) {
  return { name, place, x, z, start: [fromX, fromZ, Math.atan2(fromX - x, fromZ - z), 0.026] }
}
export const stalls = {
  ramen: site('Sumi', 'Rue commerçante', -1.6, 9.12, 1.06, 16.85),
  fishing: site('Tôma', 'Grand pont', -3.2, 26.72, -0.75, 34.55),
  music: site('Mio', 'Dojo des cerisiers', -49.6, -20.4, -49.6, -11.54),
}

const red = 0xb93125,
  ink = 0x242034,
  wood = 0x6a3626,
  gold = 0xe7a33d,
  rice = 0xffe6b4
const sides = [-1, 1]

// Someone to welcome visitors indoors, dressed and drawn like the rest of the
// village. The feet stay put while the shoulders and the head follow the guest.
export function villager(parent, mat, x, y, z, yaw, id, k, top, obi, duty, name) {
  return hostActor(parent, mat, x, y, z, yaw, id, k, top, obi, duty, name)
}

function lantern(b, x, y, z) {
  cylinder(b, x, y + 0.31, z, 0.014, 0.29, wood, WOOD)
  b.lathe(
    x,
    y,
    z,
    array(17, (i) => [(i - 8) * 0.04, 0.218 - 0.065 * ((i - 8) / 8) ** 4]),
    (i, j) => (j % 2 ? 0xee421c : 0xff7c23),
    LIGHT,
    14,
  )
  for (const s of sides) {
    cylinder(b, x, y + s * 0.314 - 0.036, z, 0.162, 0.072, ink, METAL)
    cylinder(b, x, y + s * 0.233, z, 0.209, 0.017, 0x821f19)
  }
  cylinder(b, x, y - 0.482, z, 0.025, 0.134, gold, GOLD)
  cylinder(b, x, y - 0.586, z, 0.041, 0.14, red, CLOTH)
}

function ramen(root, mat) {
  // The street already has an open noodle counter, seats and five bowls.
  const b = new Batch()
  for (const s of sides) {
    const z = 8.14 + s * 2.36
    b.box(-3.04, 2.77, z, 0.84, 0.075, 0.075, wood, 0, WOOD)
    lantern(b, -2.71, 2.18, z)
  }
  b.mesh(root, mat)
  const steam = new T.Mesh(
    new T.PlaneGeometry(4.83, 0.72),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: { clock: { value: 0 } },
      vertexShader: `varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
      varying vec2 v;
      uniform float clock;
      void main(){
        float x=(v.x-.5)*4.83;
        float h=v.y;
        float drift=sin(x*3.+clock*2.-h*8.)*.047;
        float dx=mod(x+.515+drift,1.03)-.515;
        float alpha=(1.-smoothstep(.012,.065+.083*h,abs(dx)))*(1.-h)*smoothstep(0.,.11,h);
        gl_FragColor=vec4(1.,.921,.76,alpha*(.29+.13*sin(clock*4.-h*11.+x*9.)));
      }`,
    }),
  )
  steam.rotation.y = Math.PI / 2
  steam.position.set(-3.33, 1.835, 8.14)
  root.add(steam)
  return (t) => {
    steam.material.uniforms.clock.value = t
  }
}

function fishing(root, mat, grip) {
  const b = new Batch()
  const y = deck(1.8)
  b.box(-4.68, deck(3.2) + 1.92, 27.2, 0.093, 1.82, 0.093, wood, 0, WOOD)
  b.box(-4.68, deck(3.2) + 2.8, 27.56, 0.085, 0.085, 0.95, wood, 0, WOOD)
  lantern(b, -4.68, deck(3.2) + 2.2, 27.9)
  const tip = V(-6.87, y + 1.84, 24.3)
  const first = b.p.length / 3
  const handle = V(-4.025, y + 0.97, 26.17)
  b.pipe(
    [handle, V(-4.68, y + 1.34, 25.68), V(-5.96, y + 1.86, 24.74), tip],
    [0.016, 0.021, 0.016, 0.009],
    0xc68642,
    WOOD,
    8,
  )
  const float = V(-7.12, -0.63, 24.3)
  b.pipe([tip, float], 0.007, 0xf5edce, CLOTH, 4)
  // A wicker creel, rim and bow handle next to the fisherman's feet.
  b.place(-3.98, deck(0.92), 24.92, [0.027, 0, 0], () => {
    b.lathe(
      0,
      0,
      0,
      [
        [0, 0.208],
        [0.074, 0.243],
        [0.34, 0.223],
        [0.414, 0.165],
        [0.424, 0.134],
        [0.3, 0.138],
      ],
      0xad652f,
      WOOD,
      16,
    )
    for (let i = 0; i < 8; i++)
      cylinder(b, 0, 0.054 + i * 0.04, 0, 0.248 - 0.003 * i, 0.016, 0xeab16b, WOOD, 16)
    b.pipe(
      array(11, (i) => V(0.155 * cos((i * Math.PI) / 10), 0.41 + 0.212 * sin((i * Math.PI) / 10), 0)),
      0.019,
      wood,
      WOOD,
    )
  })
  const rod = b.mesh(root, mat).geometry.attributes.position
  const rest = rod.array.slice(first * 3, (first + 8) * 3)
  const last = handle.clone()
  const delta = V()
  b.ball(0, 0, 0, 0.092, 0.121, 0.092, red, CLOTH, 12)
  cylinder(b, 0, 0, 0, 0.015, 0.25, rice, CLOTH)
  const bobber = b.mesh(root, mat)
  bobber.position.copy(float)
  return (t) => {
    bobber.position.y = float.y + 0.042 * sin(3.9 * t)
    if (last.equals(grip)) return
    // Flex only the handle ring. The tip and line stay above the bobber.
    last.copy(grip)
    delta.subVectors(grip, handle)
    for (let i = 0; i < 8; i++) {
      rod.setXYZ(first + i, rest[3*i]+delta.x, rest[3*i+1]+delta.y, rest[3*i+2]+delta.z)
    }
    rod.clearUpdateRanges()
    rod.addUpdateRange(first * 3, 24)
    rod.needsUpdate = true
  }
}

const stage = 0.252
function music(root, mat) {
  const b = new Batch()
  const display = group(root, -49.6, stage - 0.106, -21.89)
  // Paper parasol, bamboo ribs, chime stand and a three-string instrument.
  b.place(0.17, 0, -0.55, 0, () => {
    cylinder(b, 0, 0, 0, 0.047, 3.43, wood, WOOD)
    const silk = [
      [0, 1.87],
      [0.074, 1.86],
      [0.094, 1.83],
      [0.133, 1.78],
      [0.715, 0.35],
      [0.8, 0.038],
    ]
    b.skin(
      silk.map(([y, r]) => array(24, (i) => V(r * sin((i * TAU) / 24), 2.47 + y, r * cos((i * TAU) / 24)))),
      (i, j) => (j === 1 || j === 4 ? rice : i % 2 ? 0xc43747 : 0xab263d),
      CLOTH,
      false,
    )
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24
      b.pipe([V(0, 3.28, 0), V(1.866 * sin(a), 2.49, 1.866 * cos(a))], 0.016, 0xd18d56, WOOD)
      if (i % 2 === 0) b.pipe([V(0, 2.55, 0), V(0.96 * sin(a), 2.88, 0.96 * cos(a))], 0.017, wood, WOOD)
    }
  })
  b.box(0, 0.106 - stage / 2, 0, 3.11, stage, 1.46, wood, 0.032, WOOD)
  for (let i = 0; i < 5; i++)
    b.box(0, 0.11, (i - 2) * 0.29, 3.16, 0.045, 0.283, tint(0x9c5e38, 1 - 0.056 * (i % 2)), 0.012, WOOD)
  b.box(0, 0.14, 0, 1.24, 0.018, 1.43, red, 0, CLOTH)
  b.box(0, 0.036, 0.734, 1.24, 0.19, 0.018, red, 0, CLOTH)
  for (const s of sides) {
    b.box(s * 0.537, 0.15, 0, 0.026, 0.008, 1.43, gold, 0, CLOTH)
    b.box(s * 0.537, 0.036, 0.746, 0.026, 0.19, 0.008, gold, 0, CLOTH)
    b.box(s * 1.23, 1.1, 0.42, 0.072, 2.11, 0.072, wood, 0, WOOD)
    b.box(s * 1.23, 0.155, 0.42, 0.26, 0.115, 0.314, ink, 0.02, WOOD)
  }
  b.box(0, 2.19, 0.42, 3.47, 0.085, 0.085, wood, 0, WOOD)
  lantern(b, 1.49, 1.594, 0.42)
  b.place(0.82, 0.159, 0.35, [-0.12, 0, -0.17], () => {
    b.box(0, 0.317, 0, 0.47, 0.52, 0.196, wood, 0.064, WOOD)
    b.box(0, 0.317, 0.103, 0.42, 0.46, 0.014, rice, 0.018, CLOTH)
    b.box(0, 1, 0, 0.069, 1.16, 0.085, ink, 0.018, WOOD)
    for (const s of [-1, 0, 1]) {
      b.box(s * 0.021, 0.83, 0.131, 0.006, 1.38, 0.006, gold, 0, GOLD)
      b.box(0.044 * s, 1.46 + s * 0.056, 0, 0.177, 0.024, 0.024, wood, 0, WOOD)
    }
    b.box(0, 0.23, 0.123, 0.22, 0.036, 0.042, red, 0, WOOD)
  })
  b.mesh(display, mat)
  const bells = array(3, (i) => {
    const length = 0.41 + i * 0.113
    cylinder(b, 0, -length, 0, 0.011, length, red, CLOTH)
    b.lathe(
      0,
      -length,
      0,
      [
        [0, 0.032],
        [-0.04, 0.087],
        [-0.14, 0.11],
        [-0.185, 0.146],
      ],
      gold,
      GOLD,
      14,
    )
    cylinder(b, 0, -length - 0.186, 0, 0.147, 0.019, ink, METAL, 14)
    b.ball(0, -length - 0.2, 0, 0.054, 0.061, 0.054, gold, GOLD)
    b.box(0, -length - 0.36, 0, 0.069, 0.235, 0.009, [red, rice, 0x45767d][i], 0, CLOTH)
    const bell = b.mesh(display, mat)
    bell.position.set(-1.04 + i * 0.267, 2.17, 0.42)
    return bell
  })
  return (t) =>
    bells.forEach((bell, i) => {
      bell.rotation.z = 0.137 * sin(t * (2.5 + i * 0.36) + i)
    })
}

export function villageStalls({ scene, sim, celMat }) {
  const root = group(scene)
  const hosts = [
    workshopActor(root, celMat, -4.08, 0.272, 8.59, -Math.PI / 2, 31, 5, 0xa53826, 0xffd877, 'ramen'),
    workshopActor(root, celMat, -3.93, deck(1.74), 25.74, -2.37, 27, 3, 0x335365, 0xc57442, 'fishing'),
    workshopActor(root, celMat, -49.6, stage + 0.043, -21.89, Math.PI, 1, 7, 0x744a8b, 0xf5b04a, 'music'),
  ]
  const actions = [
    ...hosts,
    ramen(root, celMat),
    fishing(root, celMat, hosts[1].grip),
    music(root, celMat),
  ]
  const plane = new T.PlaneGeometry(1, 1)
  const icon = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 v;
      void main(){
        v=uv*2.-1.;
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=position.xy*clamp(-p.z*.049,.59,2.6);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec2 v;
      void main(){
        float d=dot(abs(v),vec2(1.22,1.));
        float a=1.-smoothstep(.86,.95,d);
        vec3 col=mix(vec3(2.4,.78,.024),vec3(3.4,2.46,.52),v.y+.46);
        if(d>.801 || (d<.603 && d>.36)) col=vec3(.014,.019,.04);
        gl_FragColor=vec4(col,a);
      }`,
  })
  const markers = [
    [-2.23, 3.27, 8.42],
    [-3.97, 3.86, 25.74],
    [-49.6, 4.08, -21.89],
  ].map(([x, y, z]) => {
    const mesh = new T.Mesh(plane, icon)
    mesh.position.set(x, y, z)
    root.add(mesh)
    return { mesh, y }
  })
  return {
    signs(visible) { markers.forEach(({ mesh }) => mesh.visible = visible) },
    update(dt, time) {
      for (const move of actions) move(time, sim.p)
      markers.forEach(({ mesh, y }, i) => {
        mesh.position.y = y + 0.105 * sin(2 * time + i)
      })
    },
    clear() {
      for (const move of actions) move.dispose?.()
      root.removeFromParent()
      const shapes = new Set(),
        own = new Set()
      root.traverse((obj) => {
        if (!obj.isMesh) return
        shapes.add(obj.geometry)
        if (obj.material !== celMat) own.add(obj.material)
      })
      for (const asset of [...shapes, ...own]) asset.dispose()
    },
  }
}
