import { elements } from './discipline.js'
import { strips, turbulence } from './chakraGeometry.js'
import * as T from 'three'
import * as shaders from './chakraShaders.js'

// Couleurs linéaires avant passage dans le filtre de lumière du jeu.
const blue = [0.018, 0.58, 2.95]
const ice = [0.18, 1.94, 3.2]
const gold = [3.6, 1.18, 0.04]
const fire = [3.6, 0.19, 0.014]
const violet = [1.32, 0.12, 3.18]
const presets = {
  blade: { tint: gold, line: fire, small: true },
  rasengan: { tint: blue, line: ice },
  wind: { tint: [0.021, 1.6, 1.03], line: [0.69, 3.7, 2.81], blades: true },
  planet: { tint: [0.02, 0.24, 2.4], line: ice, moons: true },
  lava: { tint: fire, line: gold, blades: true, heat: true },
  fire: { tint: [3.2, 0.123, 0.008], line: [4.1, 1.56, 0.055], heat: true },
  blueFire: { tint: [0.032, 0.18, 3.2], line: [0.09, 2.38, 4.1], heat: true },
  blackFire: { tint: [0.14, 0.008, 0.28], line: [1.32, 0.17, 2.16], dark: true, heat: true },
  blackBolt: { tint: [0.07, 0.013, 0.23], line: [1.14, 0.5, 3.7], dark: true, electric: true },
  crystal: { tint: [1.48, 0.026, 0.45], line: [3.7, 0.67, 1.63], mineral: true },
  lightning: { tint: [0.036, 0.45, 3.2], line: [0.26, 2.8, 4.0], electric: true },
  earth: { tint: [0.68, 0.19, 0.035], line: [2.4, 1.04, 0.29], mineral: true },
  sand: { tint: [1.31, 0.51, 0.09], line: [2.4, 1.67, 0.53], mineral: true, seal: true },
  wood: { tint: [0.084, 0.25, 0.018], line: [1.1, 2.5, 0.24], mineral: true },
  ice: { tint: [0.032, 0.98, 1.9], line: [1.07, 2.44, 3.57], mineral: true },
  magnet: { tint: [2.28, 1.24, 0.26], line: [3.24, 2.02, 0.74], seal: true },
  barrage: { tint: blue, line: ice, small: true },
  beast: { tint: violet, line: [2.85, 0.24, 1.93], dark: true },
  beastwind: { tint: violet, line: [0.29, 0.69, 3.81], dark: true, blades: true },
  sun: { tint: gold, line: [3.43, 2.49, 0.64] },
  sunwind: { tint: [3.56, 0.46, 0.035], line: gold, blades: true },
  water: { tint: [0.008, 0.26, 1.32], line: ice, liquid: true },
  frog: { tint: [1.15, 1.13, 1.08], line: gold, smoke: true, seal: true },
  clone: { tint: [1.1, 1.13, 1.18], line: [1.05, 0.91, 0.71], smoke: true },
  steam: { tint: [1.86, 0.95, 0.68], line: [1.25, 1.45, 1.68], smoke: true },
  heal: { tint: [0.06, 2.36, 0.66], line: [0.34, 2.85, 1.68], aura: true },
  sage: { tint: [2.75, 0.53, 0.06], line: gold, aura: true },
  taijutsu: { tint: [1.26, 1.03, 0.82], line: [1.8, 1.46, 1.21], small: true },
}

for (const [name, [, color]] of Object.entries(elements)) {
  const base = new T.Color(color)
  presets[name] ??= {
    tint: base.clone().multiplyScalar(2.8).toArray(),
    line: base.clone().lerp(new T.Color(0xffffff), 0.29).multiplyScalar(2.46).toArray(),
    dark: ['shadow', 'eye', 'poison'].includes(name),
    blades: ['steel', 'paper'].includes(name),
    seal: name === 'mind',
  }
}

export function chakra(scene) {
  const field = turbulence()
  const u = {
    turbulenceMap: { value: field },
    tint: { value: new T.Vector3() },
    line: { value: new T.Vector3() },
  }
  for (const key of [
    'clock', 'progress', 'rush', 'negative', 'sealed', 'fluid', 'whirl', 'rising', 'seed',
    'heat', 'electric', 'mineral', 'impact', 'radius', 'charge',
  ]) {
    u[key] = { value: 0 }
  }
  u.path = { value: null }
  u.pathEnd = { value: 0 }
  const objects = new Set(),
    fading = new Set(),
    materials = new Map()
  const shapes = {
    globe: new T.SphereGeometry(1, 40, 28),
    halo: new T.PlaneGeometry(2, 2),
    ribbons: strips(17, 35),
    blades: strips(8, 28),
    lances: strips(32, 16),
    sparks: strips(78, 1),
    clouds: strips(22, 1),
    wave: strips(4, 88),
    arcs: strips(30, 18),
    streams: strips(18, 30),
    wake: strips(5, (shaders.samples - 1) * 5),
    charge: strips(28, 32),
  }
  function shader(name) {
    if (materials.has(name)) return materials.get(name)
    const { vert, frag, solid, over } = shaders[name]
    const mat = new T.ShaderMaterial({
      name: 'chakra/' + name,
      uniforms: u,
      vertexShader: shaders.common + vert,
      fragmentShader: shaders.common + frag,
      side: solid ? T.FrontSide : T.DoubleSide,
      transparent: !solid,
      depthWrite: !!solid,
      forceSinglePass: true,
      // Preserve the alpha channel used to identify characters for the ink pass.
      blending: solid ? T.NoBlending : T.CustomBlending,
      blendSrc: T.SrcAlphaFactor,
      blendDst: over ? T.OneMinusSrcAlphaFactor : T.OneFactor,
      blendSrcAlpha: T.ZeroFactor,
      blendDstAlpha: T.OneFactor,
    })
    materials.set(name, mat)
    return mat
  }
  let serial = 0
  function begin(style, radius, duration = 0) {
    const p = presets[style] || presets.rasengan
    const root = new T.Group(),
      rig = new T.Group()
    root.name = 'chakra/' + style
    rig.name = 'chakra/coreRig'
    root.add(rig)
    rig.scale.setScalar(radius)
    const fx = {
      root,
      p,
      duration,
      age: 0,
      speed: 0,
      seed: (++serial * 1.618) % 10,
      last: new T.Vector3(),
      moons: [],
    }
    root.userData.release = () => {
      if (!objects.delete(fx)) return
      root.removeFromParent()
      // The last sweep happens between ticks. Leave a short afterimage
      // along the actual curve, even when the head has already collided.
      if (root.visible && fx.wake?.visible) {
        sample(fx)
        scene.add(fx.wake)
        fading.add(fx)
      }
    }
    const beforeDraw = (renderer, scene, camera, geometry, mat) => {
      u.tint.value.fromArray(p.tint)
      u.line.value.fromArray(p.line)
      u.clock.value = fx.age
      u.progress.value = duration ? Math.min(fx.age / duration, 1) : 0
      u.seed.value = fx.seed
      u.rush.value = fx.speed
      u.whirl.value = p.blades ? 1 : 0
      u.sealed.value = p.seal ? 1 : 0
      u.negative.value = p.dark ? 1 : 0
      u.fluid.value = p.liquid ? 1 : 0
      u.rising.value = p.aura ? 1 : 0
      u.electric.value = p.electric ? 1 : 0
      u.mineral.value = p.mineral ? 1 : 0
      u.heat.value = p.heat ? 1 : 0
      u.impact.value = duration ? 1 : 0
      u.radius.value = radius * root.scale.x
      u.charge.value = root.userData.charge ?? fx.speed
      u.path.value = fx.path
      u.pathEnd.value = fx.segments ?? 0
      mat.uniformsNeedUpdate = true
    }
    fx.add = (name, shape = name, order = 2) => {
      const mesh = new T.Mesh(shapes[shape], shader(name))
      mesh.frustumCulled = false
      mesh.renderOrder = order
      mesh.onBeforeRender = beforeDraw
      rig.add(mesh)
      return mesh
    }
    objects.add(fx)
    scene.add(root)
    return fx
  }
  // A bare orb keeps its place in the engine (position, scale, release) while
  // the spell layer draws its body.
  function orb(style, radius, bare = false) {
    const fx = begin(style, radius)
    if (bare) return fx.root
    fx.add('core', 'globe', 0)
    fx.add('halo')
    if (fx.p.electric) fx.add('arcs')
    else if (fx.p.heat || fx.p.liquid || fx.p.mineral) fx.add('streams')
    else fx.add('ribbons')
    if (radius >= 0.1) {
      fx.charge = fx.add('charge')
      fx.path = Array.from({ length: shaders.samples }, () => new T.Vector4())
      fx.wake = fx.add('wake', 'wake', 1)
      fx.wake.visible = false
    }
    if (fx.p.blades) fx.add('blades')
    if (fx.p.moons)
      for (let n = 0; n < 3; n++) {
        const moon = fx.add('core', 'globe', 0)
        moon.scale.setScalar(0.32 - 0.04 * n)
        fx.moons.push(moon)
      }
    return fx.root
  }
  function burst(style, point, radius, smokeLife = 1.09) {
    const p = presets[style] || presets.rasengan
    const duration = p.smoke
      ? smokeLife
      : p.small
        ? 0.49
        : p.aura
          ? 1.1
          : (p.heat || p.liquid || p.mineral ? 1.12 : 0.83) + 0.029 * Math.min(radius, 16)
    const fx = begin(style, radius, duration)
    fx.root.position.copy(point)
    if (p.smoke) fx.add('clouds', 'clouds', 1)
    else {
      fx.add('sparks', 'sparks', 3)
      if (!p.aura) {
        if (!p.small && radius > 1) fx.shell = fx.add('shell', 'globe', 1)
        if (p.small || radius <= 1) fx.add('lances')
        else fx.add(p.electric ? 'arcs' : 'streams')
      }
      fx.wave = fx.add('wave', 'wave', 3)
    }
    return fx.root
  }
  function sample(fx, reset = false) {
    const { path, root, age } = fx
    const { x, y, z } = root.position
    if (reset) {
      for (const v of path) v.set(x, y, z, age)
      fx.segments = 0
      fx.wake.visible = false
    } else {
      // A 120 Hz display should retain the same tail length as a 60 Hz one.
      if (!fx.segments || age - path[1].w >= shaders.trailLife / (shaders.samples - 1)) {
        path.unshift(path.pop())
        fx.segments = Math.min(shaders.samples - 1, fx.segments + 1)
      }
      path[0].set(x, y, z, age)
      fx.wake.visible = true
    }
  }
  function update(dt) {
    for (const fx of fading) {
      fx.age += dt
      if (fx.age - fx.path[0].w >= shaders.trailLife) {
        fx.wake.removeFromParent()
        fading.delete(fx)
      }
    }
    for (const fx of objects) {
      const { root, age, last, duration, moons } = fx
      fx.age += dt
      if (duration) {
        if (fx.age >= duration) root.userData.release()
        if (fx.shell && fx.age >= duration * 0.44) fx.shell.visible = false
        if (fx.wave && fx.age >= duration * 0.71) fx.wave.visible = false
        continue
      }
      root.userData.animateForm?.(fx.age)
      if (age && dt > 0) {
        const speed = Math.min(1, root.position.distanceTo(last) / (dt * 16))
        fx.speed += (speed - fx.speed) * (1 - Math.exp(-dt * 24))
      }
      if (fx.wake) {
        const charging = (root.userData.charge ?? 1) < 1
        fx.charge.visible = (root.userData.charge ?? fx.speed) < 1
        sample(fx, !age || !root.visible || charging || fx.speed < 0.13)
      }
      last.copy(root.position)
      for (let i = 0; i < moons.length; i++) {
        const a = fx.age * (4 + i) + i * 2.0944
        const b = i * 1.047 + 0.6
        moons[i].position
          .set(Math.sin(a), Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b))
          .multiplyScalar(1.59)
      }
    }
  }
  function shift(delta) {
    for (const fx of objects) {
      fx.root.position.add(delta)
      fx.last.add(delta)
    }
    for (const collection of [objects, fading])
      for (const fx of collection)
        if (fx.path)
          for (const v of fx.path) {
            v.x += delta.x
            v.y += delta.y
            v.z += delta.z
          }
  }
  function clear() {
    for (const fx of objects) fx.root.removeFromParent()
    for (const fx of fading) fx.wake.removeFromParent()
    objects.clear()
    fading.clear()
  }
  function dispose() {
    clear()
    for (const shape of Object.values(shapes)) shape.dispose()
    for (const mat of materials.values()) mat.dispose()
    field.dispose()
  }
  return { orb, burst, update, shift, clear, dispose }
}
