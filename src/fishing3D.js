import * as T from 'three'
import {
  Batch,
  V,
  array,
  group,
  clamp,
  tint,
  TAU,
  sin,
  cos,
  CLOTH,
  METAL,
  GOLD,
  LIGHT,
} from './geo.js'
import { koi } from './koi.js'

// The west rail of the Grand pont. Aim in metres, with positive side to
// the right (-Z) and positive distance upstream (-X), clear of Tôma's line.
const X = -5.02,
  Z = 22.02,
  surface = -0.23
const world = (v, side, y, d) => v.set(X - d, y, Z - side)
const brass = 0xe5a239,
  red = 0xd12c13,
  ink = 0x202235,
  pearl = 0xffefce,
  HIDE = 23
const ease = (a, b, t) => a + (b - a) * t

function carp(parent) {
  return koi(parent)
}

// A shallow, translucent layer above the village's existing opaque river.
// Both the visible surface and the crest highlights follow the fish and cork.
function current(parent, fish, cork) {
  const u = {
    clock: { value: 0 },
    fish: { value: fish.position },
    cork: { value: cork.position },
    impact: { value: V(0, -5, 0) },
    force: { value: 0 },
  }
  const mat = new T.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform vec3 fish,cork,impact;
      uniform float clock,force;
      varying vec3 p; varying float foam,height;
      void main(){
        p=position;
        float a=length(p.xz-fish.xz), b=length(p.xz-cork.xz);
        float ring=length(p.xz-impact.xz)-(clock-impact.y)*1.71;
        float wake=cos(17.*a-clock*6.2)*max(0.,1.-a*.7);
        float nibble=cos(25.*b-clock*7.)*max(0.,1.-b*1.22)*max(0.,1.-abs(cork.y+.23)*2.);
        float hit=max(0.,1.-abs(ring)*4.7)*max(0.,1.-(clock-impact.y)*.71);
        float chop=sin(p.x*2.+clock+p.z*2.7)+sin(p.z*4.-clock*1.4);
        height=.013*chop+wake*(.029+.063*force)+.035*nibble+.119*hit;
        foam=max(0.,wake*(.64+.57*force)+nibble+.99*hit);
        p.y=-.23+height-.37*(1.-smoothstep(-32.,-23.,p.x));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec3 p; varying float foam,height;
      uniform float clock;
      void main(){
        float fade=smoothstep(-32.,-21.,p.x);
        float l=sin(p.x*4.+p.z*1.47+clock*1.04)+sin(p.z*25.+sin(p.x*1.7+clock)*2.);
        float streak=sin(p.x*6.13+p.z*11.83-clock*2.)*cos(p.x*4.86-p.z*2.);
        float sparkle=smoothstep(2.39,2.63,l+streak+.16*sin(p.x*49.+p.z*8.));
        float crest=smoothstep(.15,.55,foam+.09*l);
        vec3 base=mix(vec3(.016,.175,.273),vec3(.025,.485,.468),.52+height*7.);
        gl_FragColor=vec4(mix(base,vec3(.76,1.,1.),crest+.32*sparkle),(.32+.45*crest+.19*sparkle)*fade);
      }`,
  })
  const g = new T.PlaneGeometry(28, 13.43, 262, 128).rotateX(-Math.PI / 2).translate(-18.89, 0, 24)
  const water = new T.Mesh(g, mat)
  water.renderOrder = 1
  parent.add(water)
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({ color: 0xb8ffff }),
    28,
  )
  drops.frustumCulled = false
  const pose = new T.Object3D()
  parent.add(drops)
  return {
    splash(p, time) {
      u.impact.value.set(p.x, time, p.z)
    },
    update(time, force) {
      u.clock.value = time
      u.force.value = force
      const origin = u.impact.value,
        age = time - origin.y
      drops.visible = age < 0.76
      if (!drops.visible) return
      for (let i = 0; i < drops.count; i++) {
        const a = i * 2.4,
          r = age * (1.9 + 0.74 * sin(i * 1.45))
        const h = age * (2.44 + 1.23 * sin(i * 7)) - 4.9 * age * age
        pose.position.set(origin.x + r * cos(a), surface + h, origin.z + r * sin(a))
        pose.scale.setScalar(h > 0 ? 0.031 + 0.016 * cos(i) : 0)
        pose.scale.y *= 1.53
        pose.updateMatrix()
        drops.setMatrixAt(i, pose.matrix)
      }
      drops.instanceMatrix.needsUpdate = true
    },
  }
}

// A split-bamboo rod with a wooden centre-pin reel, and its painted float.
function float(b) {
  const paint = (i, j) => (j < 7 ? pearl : j < 8 ? brass : red)
  b.lathe(
    0,
    0,
    0,
    [
      [-0.135, 0.008],
      [-0.122, 0.021],
      [-0.095, 0.042],
      [-0.06, 0.067],
      [-0.02, 0.087],
      [0.015, 0.0945],
      [0.03, 0.0955],
      [0.0305, 0.0965],
      [0.046, 0.0955],
      [0.0465, 0.0945],
      [0.075, 0.084],
      [0.105, 0.063],
      [0.13, 0.039],
      [0.15, 0.021],
      [0.162, 0.014],
    ],
    paint,
    HIDE,
    16,
  )
  for (const [y, r] of [
    [0.085, 0.0785],
    [0.1, 0.0675],
  ])
    b.lathe(0, y, 0, [[-0.0035, r + 0.0015], [0, r + 0.003], [0.0035, r - 0.001]], pearl, HIDE, 16)
  // Brass swivel under the belly, turned stem and a bright antenna.
  b.lathe(0, 0, 0, [[-0.158, 0.004], [-0.152, 0.01], [-0.142, 0.01], [-0.134, 0.0075]], brass, GOLD, 10)
  b.lathe(0, 0, 0, [[0.155, 0.017], [0.168, 0.019], [0.176, 0.0125], [0.29, 0.0095], [0.3, 0.0165], [0.31, 0.0165]], ink, HIDE, 10)
  b.lathe(0, 0, 0, [[0.305, 0.0135], [0.33, 0.017], [0.4, 0.0165], [0.415, 0.011], [0.42, 0.003]], (i, j) => (j < 2 ? pearl : 0xff6423), LIGHT, 10)
}
function bamboo(b, length, r0, r1, nodes, color) {
  const rows = [[0, r0]]
  for (const y of nodes) {
    const r = r0 + ((r1 - r0) * y) / length
    rows.push([y - 0.03, r * 0.985], [y - 0.007, r * 1.07], [y - 0.002, r * 1.15], [y + 0.002, r * 1.02], [y + 0.007, r * 1.1], [y + 0.022, r * 0.99])
  }
  rows.push([length, r1])
  b.lathe(
    0,
    0,
    0,
    rows,
    (i, j) => {
      const node = (j - 1) % 6,
        inside = j > 0 && j < rows.length - 1
      const streak = 0.94 + 0.1 * sin(i * 2.7 + r0 * 900)
      return tint(inside && node === 3 ? 0x6b3f1f : inside && (node === 2 || node === 4) ? 0xe8c07c : color, streak)
    },
    HIDE,
    r0 > 0.025 ? 12 : 10,
  )
}
// Silk whipping: tight turns that close on the bamboo at both ends.
function whipping(b, y, h, r, color, turns = 3) {
  const rows = [[y - h / 2, r]]
  for (let i = 0; i < turns; i++)
    rows.push([y - h / 2 + (h * (i + 0.3)) / turns, r + 0.0035], [y - h / 2 + (h * (i + 0.95)) / turns, r + 0.0015])
  rows.push([y + h / 2, r])
  b.lathe(0, 0, 0, rows, (i, j) => (j < 2 || j > rows.length - 3 ? brass : tint(color, j % 2 ? 1.08 : 0.8)), CLOTH, 10)
}
function guide(b, y, r, size) {
  const z = r + size + 0.007
  b.place(0, y, z, [Math.PI / 2, 0, 0], () => b.ring(0, 0, 0, size, size, 0.0042, brass, GOLD, 14, 5))
  for (const s of [-1, 1])
    b.pipe(
      [V(0, y + s * 0.043, r * 0.96), V(0, y + s * 0.03, r + 0.003), V(s * size * 0.45, y + s * 0.006, z - size * 0.86)],
      [0.0022, 0.0034, 0.003],
      brass,
      GOLD,
      5,
    )
  whipping(b, y - 0.036, 0.03, r, red)
  whipping(b, y + 0.036, 0.03, r, red)
}
function grip(b) {
  const core = (y) => 0.043 + 0.0065 * sin(((y + 0.46) / 0.5) * 3.14159) - 0.004 * sin(((y + 0.46) / 0.5) * 6.28318)
  b.lathe(0, 0, 0, array(9, (i) => [-0.44 + i * 0.06, core(-0.44 + i * 0.06)]), 0x23304a, CLOTH, 14)
  // Two rattan ribbons cross over the dark cord and leave open diamonds.
  for (const s of [-1, 1])
    for (const start of [0, TAU / 2])
      b.pipe(
        array(33, (i) => {
          const t = i / 32,
            y = -0.425 + 0.45 * t,
            a = start + s * t * TAU * 3.5
          const r = core(y) + 0.003 + 0.0025 * s * sin(a * 2)
          return V(r * sin(a), y, r * cos(a))
        }),
        0.0068,
        s > 0 ? 0xd9ab66 : 0xc8924c,
        HIDE,
        4,
      )
  b.lathe(0, 0, 0, [[-0.474, 0.012], [-0.468, 0.034], [-0.455, 0.0465], [-0.436, 0.0485], [-0.432, 0.052], [-0.421, 0.052], [-0.417, 0.046]], brass, GOLD, 16)
  b.lathe(0, 0, 0, [[0.026, 0.046], [0.031, 0.0515], [0.043, 0.0515], [0.048, 0.044]], brass, GOLD, 16)
}
// The spool turns on the axle that carries the crank, on the left of the grip.
function reel(b) {
  const wood = 0x8c3b22
  b.place(-0.15, 0.016, 0, [0, 0, Math.PI / 2], () => {
    // Side plates with a brass tyre, a hollowed face and a hub.
    for (const s of [-1, 1])
      b.lathe(
        0,
        s * 0.053,
        0,
        [
          [-0.0085, 0.02],
          [-0.0085, 0.106],
          [-0.007, 0.1175],
          [0.007, 0.1175],
          [0.0085, 0.106],
          [0.0045, 0.098],
          [0.0045, 0.042],
          [0.011, 0.036],
          [0.013, 0.02],
        ].map(([y, r]) => [s * y, r]),
        (i, j) => (j === 2 || j === 3 ? brass : j > 6 ? brass : tint(wood, 0.9 + 0.16 * (i % 2))),
        HIDE,
        24,
      )
    // Line laid in even turns, fuller in the middle.
    b.lathe(
      0,
      0,
      0,
      array(13, (i) => [-0.045 + (0.09 * i) / 12, 0.078 + 0.012 * sin((i / 12) * 3.14159) + (i % 2 ? 0.003 : 0)]),
      (i, j) => (j % 2 ? 0xf3e6c4 : 0xcdb98d),
      CLOTH,
      20,
    )
    // Openings in the outer plate.
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6
      b.place(0.07 * sin(a), 0.0585, 0.07 * cos(a), 0, () => b.lathe(0, 0, 0, [[-0.001, 0.0135], [0.0012, 0.0135]], 0x2c1610, HIDE, 8))
      b.place(0.07 * sin(a), 0.058, 0.07 * cos(a), [Math.PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.0145, 0.0145, 0.0026, brass, GOLD, 8, 3))
    }
  })
  // Foot and saddle, bound to the bamboo by two bands.
  b.pipe([V(-0.098, 0.016, 0), V(-0.074, 0.018, 0), V(-0.05, 0.03, 0)], [0.021, 0.014, 0.017], brass, GOLD, 8)
  b.pipe([V(-0.046, -0.045, 0), V(-0.052, -0.02, 0), V(-0.053, 0.03, 0), V(-0.052, 0.09, 0), V(-0.043, 0.125, 0)], [0.006, 0.0115, 0.0145, 0.0115, 0.005], brass, GOLD, 8)
  for (const y of [-0.018, 0.1]) b.lathe(0, y, 0, [[-0.011, 0.05], [-0.008, 0.055], [0.008, 0.055], [0.011, 0.05]], ink, METAL, 14)
}
function handle(b) {
  b.ball(0, 0, 0, 0.012, 0.0195, 0.0195, brass, GOLD, 10)
  b.pipe(
    [V(-0.004, -0.045, -0.004), V(-0.006, -0.02, 0), V(-0.008, 0.02, 0.004), V(-0.01, 0.065, 0.002), V(-0.012, 0.098, 0)],
    [0.011, 0.0085, 0.008, 0.0075, 0.0105],
    brass,
    GOLD,
    8,
  )
  b.ball(-0.004, -0.05, -0.004, 0.012, 0.015, 0.015, brass, GOLD, 8)
  b.place(-0.014, 0.098, 0, [0, 0, Math.PI / 2], () =>
    b.lathe(0, 0, 0, [[0, 0.007], [0.008, 0.007], [0.012, 0.0145], [0.02, 0.0165], [0.036, 0.0135], [0.05, 0.0185], [0.066, 0.0195], [0.074, 0.0135], [0.077, 0.003]], (i, j) => (j < 2 ? brass : tint(0x6e2f1c, 0.92 + 0.05 * (j % 3))), HIDE, 12),
  )
}

function tackle(root, mat) {
  const b = new Batch()
  float(b)
  const cork = b.mesh(root, mat)
  // Laid beside the grip until the first frame hangs it from the tip.
  cork.position.set(0.24, -0.3, 0)
  const rod = group(root)
  const joints = []
  const radius = (i) => 0.037 - 0.0048 * i,
    size = (i) => 0.021 - 0.0018 * i
  for (let i = 0; i < 6; i++) {
    const r = radius(i),
      l = 0.38
    bamboo(b, l, r, radius(i + 1), i ? [0.105 - i * 0.004, 0.225 + i * 0.006] : [0.205], i % 2 ? 0xb9782f : 0xc98b3d)
    // Brass ferrules where the rod comes apart.
    if (i === 2 || i === 4)
      b.lathe(0, 0, 0, [[-0.03, r + 0.001], [-0.026, r + 0.0045], [0.026, r + 0.0035], [0.03, r + 0.0005]], brass, GOLD, 12)
    const top = i < 5 ? 0.315 : 0.36,
      at = radius(i + top / l)
    if (i < 5) guide(b, top, at, size(i))
    else {
      b.lathe(0, 0, 0, [[0.325, at + 0.0025], [0.37, at + 0.0025], [0.382, at], [0.386, 0.002]], brass, GOLD, 10)
      b.place(0, 0.36, 0.027, [Math.PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.0115, 0.0115, 0.0036, brass, GOLD, 14, 6))
      whipping(b, 0.306, 0.036, at, red)
    }
    if (i === 0) {
      grip(b)
      reel(b)
    }
    // Line running through the guides.
    const high = i < 5 ? at + size(i) + 0.007 : 0.027
    const start = i ? V(0, 0.315 - l, radius(i - 1 + 0.315 / l) + size(i - 1) + 0.007) : V(-0.11, 0.02, 0.088)
    b.pipe([start, V(0, top, high)], 0.0017, 0xeaf4f2, CLOTH, 3)
    const mesh = b.mesh(joints.at(-1) || rod, mat)
    if (i) mesh.position.y = 0.38
    joints.push(mesh)
  }
  handle(b)
  const crank = b.mesh(joints[0], mat)
  crank.position.set(-0.226, 0.016, 0)
  const tip = V(),
    axis = V(),
    eye = V()
  // Camera-facing line strip, rather than a platform-dependent GL line width.
  const path = new T.BufferGeometry(),
    vertices = new T.BufferAttribute(new Float32Array(33 * 6), 3)
  path.setAttribute('position', vertices.setUsage(T.DynamicDrawUsage))
  const indices = []
  for (let i = 0; i < 64; i += 2) indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
  path.setIndex(indices)
  const thread = new T.Mesh(path, new T.MeshBasicMaterial({ side: T.DoubleSide }))
  thread.frustumCulled = false
  root.add(thread)
  return {
    cork,
    pose(camera, lift, lean, bend, spin) {
      const h = Math.tan((camera.fov * Math.PI) / 360)
      const w = Math.min(0.91, h * camera.aspect)
      rod.position
        .set(0.66 * w, -0.72 * h, -0.91)
        .applyQuaternion(camera.quaternion)
        .add(camera.position)
      rod.quaternion.copy(camera.quaternion)
      joints[0].rotation.set(-1.23 + lift * 0.43, 0, 0.097 - 0.268 * lean)
      for (let i = 1; i < joints.length; i++) joints[i].rotation.x = -bend * (0.022 + 0.033 * i)
      crank.rotation.x += spin
      return joints.at(-1).localToWorld(tip.set(0, 0.36, 0.027))
    },
    connect(camera, tension, sag, lip) {
      thread.material.color.setHex(tension > 0.78 ? 0xff4924 : tension > 0.2 ? 0xffdf7b : 0xe1f6fc)
      const end = lip || cork.position
      const height = end.y + (lip ? 0 : 0.36)
      for (let i = 0; i <= 32; i++) {
        const f = i / 32,
          width = 0.004 + 0.009 * f
        const x = ease(tip.x, end.x, f),
          y = ease(tip.y, height, f) - sag * 4 * f * (1 - f),
          z = ease(tip.z, end.z, f)
        const dy = height - tip.y - 4 * sag * (1 - 2 * f)
        const dx = end.x - tip.x,
          dz = end.z - tip.z
        axis
          .set(dx, dy, dz)
          .cross(eye.set(x - camera.position.x, y - camera.position.y, z - camera.position.z))
          .setLength(width)
        vertices.setXYZ(i * 2, x - axis.x, y - axis.y, z - axis.z)
        vertices.setXYZ(i * 2 + 1, x + axis.x, y + axis.y, z + axis.z)
      }
      vertices.needsUpdate = true
    },
  }
}

export function fishing3D({ scene, camera, celMat, bell, music }, seed = 0) {
  const root = group(scene)
  const before = { position: camera.position.clone(), quaternion: camera.quaternion.clone(), fov: camera.fov }
  const fish = carp(root),
    rod = tackle(root, celMat),
    cork = rod.cork
  const waves = current(root, fish, cork)
  const ring = group(root)
  const marker = new T.MeshBasicMaterial({ color: 0xffe074, side: T.DoubleSide })
  for (const [r, width] of [
    [0.65, 0.042],
    [0.16, 0.037],
  ]) {
    const circle = new T.Mesh(new T.RingGeometry(r - width, r, 56), marker)
    circle.rotation.x = -Math.PI / 2
    ring.add(circle)
  }
  const pluck = (hz) => music?.string?.(hz)
  const phaseOffset = (Number(seed) || 0) * 1.734
  let phase = 'aim',
    age = 0,
    clock = 0,
    charge = 0,
    casting = false,
    failures = 0,
    note = ''
  let side = 0,
    distance = 3.65,
    range = distance,
    flight = 0.65
  let target = 0,
    depth = 6.4,
    facing = Math.PI / 2,
    strength = 0
  let tension = 0,
    danger = 0,
    direction = 0,
    run = 0,
    reel = 0,
    bend = 0.14,
    lift = 0,
    lean = 0
  let lastPull = 0,
    lookSide = 0,
    lookDepth = 6,
    impact = 0
  const launch = V(),
    focus = V(),
    mouth = V(),
    up = V(0, 1, 0),
    lineDirection = V()
  const transition = (next) => {
    phase = next
    age = 0
  }
  const fail = (text) => {
    failures++
    note = text
    transition('return')
    bell?.(146)
  }
  const gap = () => Math.hypot(side - target, range - depth)
  function swim(dt) {
    const t = clock * 0.65 + phaseOffset
    let x = 2.2 * sin(t),
      d = 6.73 + 1.18 * cos(t * 1.6) + 0.52 * sin(t * 0.71)
    const turning = phase === 'lure'
    if (turning) {
      x = side + 0.25
      d = range + 0.38
    }
    if (phase === 'bite') {
      x = side
      d = range + 0.48
    }
    if (phase === 'fight') {
      x = side
      d = range + 0.49
      if (age < 0.64) d += 0.47 * sin(age * 4.9)
    }
    if (phase === 'land') {
      x = side + 0.06
      d = range + 0.28
    }
    const tracking = ['lure', 'bite', 'fight', 'land'].includes(phase)
    const rate = tracking ? 1 - Math.exp(-dt * (turning ? 3.7 : 14)) : clock <= dt ? 1 : 1 - Math.exp(-dt * 3)
    const dx = x - target,
      dd = d - depth
    target += dx * rate
    depth += dd * rate
    if (Math.hypot(dx, dd) > 0.019) {
      const delta = Math.atan2(dd, dx) - facing
      facing += Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp(-dt * 7))
    }
    if (phase === 'land') facing = ease(facing, Math.round(facing / TAU) * TAU - 0.08, 1 - Math.exp(-dt * 7))
    const airborne = phase === 'land' ? clamp(age * 1.48) : 0
    const skip = phase === 'fight' ? Math.max(0, 1 - Math.abs((age % 2.46) - 0.54) * 4) : 0
    const y = surface - 0.14 + 0.039 * sin(clock * 4.25) + 0.43 * skip + airborne * 1.94
    world(fish.position, target, y, depth + airborne * 0.74)
    fish.rotation.set(-skip * 0.68 + airborne * 0.86, facing, 0.08 * sin(clock * 5) + 0.12 * airborne, 'YXZ')
    fish.material.uniforms.beat.value += dt * (5 + strength * 9)
    fish.material.uniforms.effort.value = strength
  }
  function fight(dt, input) {
    // Each run changes direction. Counter-steering shortens the run and
    // transfers the load from the line to the bending bamboo rod.
    const lap = Math.floor(age / 2.46)
    direction = (lap % 2 ? 1 : -1) * (sin(phaseOffset + 0.23) > 0 ? 1 : -1)
    run = clamp(sin((age % 2.46) * 1.9) * 1.38)
    const counter = clamp(-direction * input.x, -1, 1)
    const fatigue = clamp(age / 19)
    const power = run * (1 - 0.38 * fatigue)
    strength = power
    const resistance = power * (1 - 0.6 * counter)
    side = clamp(side + dt * (direction * 2.08 * power + input.x * 1.41 - 0.56 * side), -2.95, 2.95)
    const assistance = Math.min(3, failures)
    const load = (input.held ? 0.44 - 0.04 * assistance : -0.51) + 0.253 * resistance + input.y * 0.093
    tension = clamp(tension + load * dt)
    danger = tension === 1 || tension === 0 ? danger + dt : Math.max(0, danger - 3 * dt)
    if (danger > (tension === 0 ? 1.14 : 0.37) + assistance * 0.14) {
      fail(tension === 0 ? 'Fil détendu, elle se décroche !' : 'Fil cassé ! Relâche plus tôt.')
      return
    }
    const pulling = input.held && tension > 0.07
    if (pulling) {
      reel += dt * 16
      if (clock - lastPull > 0.31) {
        pluck(132 + 65 * tension)
        lastPull = clock
      }
    }
    const gain = pulling ? (1.56 + 0.42 * fatigue) * clamp(1.09 - 0.72 * resistance, 0.24, 1.17) : 0
    range = clamp(range - dt * (gain - 0.45 * resistance), 1.68, 10.65)
    const burst = age % 2.46
    if (burst >= 0.41 && burst - dt < 0.41) waves.splash(fish.position, clock)
    if (range <= 1.68 && pulling) {
      transition('land')
      waves.splash(fish.position, clock)
      pluck(523)
      bell?.(784)
    }
  }
  function play(dt, input) {
    const { x, y, held, pressed, released } = input
    age += dt
    if (phase === 'aim') {
      side = clamp(side + x * 3.71 * dt, -3.15, 3.15)
      distance = clamp(distance + y * 3.06 * dt, 2.8, 8.9)
      if (pressed || held) casting = true
      if (casting) charge = clamp(charge + dt * 0.72)
      range = Math.min(10.3, distance + charge * 5.61)
      if (casting && (released || !held)) {
        flight = 0.37 + 0.046 * range
        launch.copy(cork.position)
        casting = false
        transition('cast')
        pluck(247)
      }
    } else if (phase === 'cast' && age >= flight) {
      transition('drift')
      impact = clock
      waves.splash(world(focus, side, surface, range), clock)
      pluck(165)
    } else if (phase === 'drift') {
      side = clamp(side + dt * (x * 3.29 + 0.082 * cos(clock)), -3.23, 3.23)
      range = clamp(range + dt * (y * 3.29 - 0.11), 2.72, 10.71)
      if (gap() < 1.69 + Math.min(0.67, 0.22 * failures)) {
        transition('lure')
        pluck(330)
      } else if (pressed) {
        transition('return')
        note = 'Nouveau lancer'
      }
    } else if (phase === 'lure') {
      if (age > 0.88 && gap() < 0.71) {
        transition('bite')
        waves.splash(cork.position, clock)
        bell?.(987)
      }
    } else if (phase === 'bite') {
      if (pressed) {
        transition('fight')
        strength = 1
        tension = 0.33
        danger = 0
        waves.splash(fish.position, clock)
        pluck(440)
      } else if (age > 1.82 + Math.min(0.89, failures * 0.31)) fail('Manqué ! Appuie quand ça mord.')
    } else if (phase === 'fight') fight(dt, input)
    else if (phase === 'return' && age > 1.21 && !held) {
      transition('aim')
      charge = tension = danger = 0
      range = distance
      strength = 0
    }
    swim(dt)
  }
  function frame(dt, input) {
    const aiming = phase === 'aim'
    const fighting = phase === 'fight'
    const landed = phase === 'land'
    const reach = landed ? clamp(age * 1.43) : 0
    const fit = clamp((1.1 - camera.aspect) / 0.65)
    const fov = 53 + fit * 24
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    const mix = aiming || phase === 'drift' ? 0.32 : 0.08
    const follow = 1 - Math.exp(-dt * 8)
    lookSide = ease(lookSide, (1 - reach) * ease(side, target, mix) * (0.62 + 0.31 * fit), follow)
    lookDepth = ease(lookDepth, Math.max(3.21, ease(range, depth, mix)), follow)
    camera.position.set(X, 2.56 + 0.016 * sin(clock * 1.91), Z)
    camera.lookAt(world(focus, lookSide, 0.31 + 1.18 * reach, lookDepth))
    const aimLift = aiming
      ? 0.02 + charge * 0.69
      : fighting
        ? 0.58
        : landed
          ? 0.95
          : phase === 'cast'
            ? -0.36
            : 0.08
    lift = ease(lift, aimLift, follow)
    lean = ease(
      lean,
      fighting ? input.x * 0.53 + 0.48 * fit : landed ? 0.66 + 0.44 * fit : 0.52 * fit + side * 0.073,
      follow,
    )
    bend = ease(bend, fighting ? 0.29 + 1.12 * tension : landed ? 0.74 : 0.18, follow)
    const tip = rod.pose(camera, lift, lean, bend, reel)
    reel = 0
    ring.visible = aiming
    world(ring.position, side, surface + 0.125, range)
    marker.color.setHex(gap() < 1.7 ? 0x69ffd4 : 0xffd251)
    const p = cork.position
    if (aiming || phase === 'return') {
      if (phase === 'return' && age === 0) launch.copy(p)
      p.copy(tip)
      p.y -= 0.53 + 0.047 * sin(clock * 3)
      p.x += 0.094 * sin(clock * 3.4)
      if (phase === 'return') p.lerp(launch, 1 - clamp(age * 1.52))
    } else if (phase === 'cast') {
      const f = clamp(age / flight)
      world(p, side, surface, range).lerp(launch, 1 - f)
      p.y += 4 * f * (1 - f) * 1.9
    } else {
      const dip =
        phase === 'bite'
          ? 0.213 + 0.046 * sin(age * 24)
          : phase === 'lure'
            ? 0.108 * clamp(sin(age * 14))
            : 0.01
      const bob = 0.024 * sin(clock * 7) + 0.073 * sin((clock - impact) * 23) * Math.exp(-5 * (clock - impact))
      world(p, side, surface + bob - dip + reach * 2.37, range)
    }
    if (landed) {
      // Hold the catch broadside while the copper mesh is visible.
      side = ease(side, 0, follow)
      mouth.set(0, -0.018, -0.567).applyQuaternion(fish.quaternion).add(fish.position)
      p.copy(mouth).lerp(tip, 0.38)
      cork.quaternion.setFromUnitVectors(up, lineDirection.subVectors(tip, mouth).normalize())
    } else {
      cork.rotation.set(0, 0, 0.112 * sin(clock * 4.75) + (fighting ? tension * 0.41 : 0))
    }
    rod.connect(
      camera,
      tension,
      aiming ? 0.026 : fighting ? 0.21 * (1 - tension) : landed ? 0 : 0.19,
      landed ? mouth : null,
    )
    waves.update(clock, strength)
  }
  const metres = (d) => d.toFixed(1).replace('.', ',') + ' m'
  function hud() {
    const report = (goal, progress, action, meter) => ({
      goal,
      progress,
      action,
      meter,
      done: phase === 'land' && age > 1.62,
    })
    switch (phase) {
      case 'aim':
        return report(
          casting ? 'Relâche sur la carpe rouge' : 'Vise la carpe rouge et maintiens',
          metres(range) + ' · ' + (gap() < 1.7 ? 'À portée' : 'Lancer'),
          'Charger',
          charge,
        )
      case 'cast':
        return report('Suis le flotteur', metres(range), 'Lancer')
      case 'drift': {
        const dx = target - side,
          dy = depth - range
        const heading = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'droite' : 'gauche') : dy > 0 ? 'haut' : 'bas'
        return report('Guide le flotteur vers la carpe', metres(gap()) + ' · ' + heading, 'Rappeler')
      }
      case 'lure':
        return report('Elle approche… attends !', 'Surveille le bouchon', 'Attendre')
      case 'bite':
        return report('Ça mord ! Ferre maintenant !', 'Appuie une fois', 'Ferrer')
      case 'fight': {
        const goal =
          tension > 0.76
            ? 'Relâche le moulinet !'
            : tension < 0.2
              ? 'Mouline, le fil se détend !'
              : run > 0.12
                ? 'Tire à ' + (direction > 0 ? 'gauche' : 'droite') + ' et mouline'
                : 'Mouline par à-coups'
        return report(
          goal,
          'Tension ' + Math.round(100 * tension) + ' % · ' + metres(range),
          'Mouliner',
          tension,
        )
      }
      case 'land':
        return report('Carpe remontée !', 'Le filet de cuivre', 'Bravo')
      case 'return':
        return report(note, 'Ramène la ligne', 'Relâcher')
    }
  }
  function update(dt, time, input) {
    clock += dt
    play(dt, input)
    frame(dt, input)
    return hud()
  }
  return {
    update,
    clear() {
      root.removeFromParent()
      const materials = new Set()
      root.traverse((o) => {
        o.geometry?.dispose()
        if (o.isInstancedMesh) o.dispose()
        if (o.material && o.material !== celMat) materials.add(o.material)
      })
      for (const m of materials) m.dispose()
      camera.position.copy(before.position)
      camera.quaternion.copy(before.quaternion)
      camera.fov = before.fov
      camera.updateProjectionMatrix()
    },
  }
}
