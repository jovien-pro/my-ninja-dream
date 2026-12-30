import * as T from 'three'
import { V, group, clamp } from './geo.js'
import { growField } from './fieldVolumes.js'
import { artMotion } from './artMotion.js'
import { common, strands, stripVertex } from './elementMotion.js'
import { palette, stroke, finish, paths, fragmentVertex, fragmentInk } from './artPaths.js'

const counts = {
  script: 27,
  sky: 13,
  rotor: 16,
  sense: 12,
  fault: 10,
  slice: 9,
  sonar: 10,
  claw: 12,
  shock: 18,
  roots: 11,
  jet: 9,
  needle: 8,
  wings: 14,
}
const fine = new Set(['sky', 'thunder', 'forks', 'streamBolt', 'script', 'sonar'])
const launch = {
  razor: 'rotor',
  lightning: 'forks',
  claw: 'claw',
  spear: 'needle',
  steel: 'needle',
  ice: 'needle',
  wood: 'needle',
  taijutsu: 'claw',
  lava: 'flameTail',
  fire: 'flameTail',
  blackFire: 'flameTail',
  twist: 'orbit',
  wind: 'claw',
  water: 'orbit',
  beast: 'claw',
  poison: 'flameTail',
}
const contacts = {
  lightning: 'thunder',
  water: 'splash',
  ice: 'fracture',
  earth: 'fracture',
  wood: 'fracture',
  sand: 'splash',
  razor: 'cut',
  spear: 'shock',
  steel: 'cut',
  taijutsu: 'shock',
  claw: 'cut',
  twist: 'spiral',
  rasengan: 'spiral',
  web: 'spiral',
  coil: 'spiral',
  void: 'spiral',
  insect: 'spiral',
  shadow: 'cut',
  wind: 'cut',
  fire: 'inferno',
  lava: 'inferno',
  blackFire: 'inferno',
  poison: 'inferno',
  sun: 'inferno',
  petal: 'splash',
  steam: 'splash',
  paper: 'cut',
  beast: 'shock',
  prism: 'shock',
}
function debris(p) {
  if (['paper', 'petal'].includes(p.element)) return 1
  if (['ice', 'steel', 'spear', 'prism'].includes(p.element)) return 2
  if (['earth', 'wood', 'sand'].includes(p.element)) return 3
  if (['fire', 'lava', 'blackFire', 'poison', 'steam', 'sun'].includes(p.element)) return 4
  if (p.element === 'insect') return 5
  return 0
}

function shards(count) {
  const shape = new T.OctahedronGeometry(1)
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', shape.getAttribute('position'))
  g.setAttribute('normal', shape.getAttribute('normal'))
  g.setAttribute(
    'indexFx',
    new T.InstancedBufferAttribute(
      Float32Array.from({ length: count }, (_, i) => i),
      1,
    ),
  )
  g.instanceCount = count
  return g
}
function uniforms() {
  const u = {}
  for (const name of ['baseInk', 'accent', 'tip']) u[name] = { value: new T.Color() }
  for (const name of ['variant', 'intensity', 'distanceFx', 'spin', 'weightFx', 'debrisKind'])
    u[name] = { value: 0 }
  return u
}

export function artEffects(register, forms) {
  // Both geometry and materials are pooled by path, never by title.
  // Instances upload the parameters of their own cast before drawing.
  function paint(root, p, key, small = false) {
    const bits = key === 'fragments'
    const add = !p.dark && !(p.hard && (bits || key === 'roots' || key === 'fracture'))
    const n = counts[key] ?? (small ? 7 : 14)
    const steps = fine.has(key) ? 36 : 22
    const id = 'score/' + key + '/' + (small ? 'small' : 'full') + (add ? '/light' : '/ink')
    const variant = {
      uniforms,
      upload(u) {
        u.baseInk.value.set(p.ink)
        u.accent.value.set(p.edge)
        u.tip.value.set(p.tip)
        u.variant.value = p.seed
        u.spin.value = p.spin
        u.intensity.value = add ? (small ? 0.89 : 1.32) : 1
        u.weightFx.value = p.strength
        u.distanceFx.value = root.userData.reach || 0
        u.debrisKind.value = debris(p)
      },
    }
    const mesh = forms.layer(
      root,
      id,
      bits ? () => shards(small ? 28 : 78) : () => strands(n, steps),
      bits ? common + palette + fragmentVertex : stripVertex(stroke + paths[key], palette),
      bits ? fragmentInk : finish,
      add,
      false,
      false,
      variant,
    )
    mesh.name = 'stroke/' + key
  }

  function timed(p, key, q, life, span, height = 1, yaw = 0, follow = null, small = false) {
    const root = register(q, life, (obj, t) => {
      obj.userData.time = t
      if (follow) obj.position.copy(follow)
    })
    root.name = 'motion/' + p.kind + '/' + key
    root.rotation.y = yaw
    forms.coat(root, life, span, height)
    paint(root, p, key, small)
    return root
  }

  function projectile(mesh, a, size, wait) {
    const p = artMotion(a)
    if (!p) return
    const small = p.kind === 'volley' || !!a.assist
    const key = launch[p.element] || 'orbit'
    const root = group(mesh)
    root.name = 'motion/' + p.kind + '/' + key
    const radius = clamp(size, 0.115, 1.51)
    forms.coat(root, 1000, radius)
    paint(root, p, key, small)
    const rush = p.kind === 'rush'
    // Keep the existing sculpt, particles and history trail. Make room for
    // the blade edges and leading tip on melee and piercing projectiles.
    const rig = mesh.getObjectByName('chakra/coreRig')
    if (rig && (key === 'needle' || (rush && key !== 'orbit')))
      rig.scale.multiplyScalar(key === 'needle' ? 0.48 : 0.73)
    return (t, flying) => {
      const age = Math.max(0, t - wait)
      root.userData.time = age
      const elapsed = rush ? age - 0.15 : flying ? age - (a.windup || 0) : 0
      root.userData.reach = Math.min(Math.max(0, elapsed) * (a.speed || 34), radius * (small ? 3.8 : 5.7))
    }
  }

  function impact(a, q, r, forward, height) {
    const p = artMotion(a)
    if (!p) return false
    const small = p.kind === 'volley' || a.hits > 1
    const key = contacts[p.element] || 'flare'
    const life = (small ? 0.47 : 0.69) + p.strength * 0.17 + (p.heavy ? 0.18 : 0)
    const radius = clamp(r * (small ? 0.67 : 0.78), 0.54, p.heavy ? 6.2 : 4.15)
    const yaw = forward ? Math.atan2(forward.x, forward.z) : 0
    const floor = clamp(height, 0.01, 12)
    // Only draw cracks if the shock front actually reaches the ground.
    const path = key === 'fracture' && floor > radius * 0.73 ? 'shock' : key
    const root = timed(p, path, q, life, radius, floor, yaw, null, small)
    if (!small || p.hard || p.dark) paint(root, p, 'fragments', small)
    return true
  }

  function beam(parent, a, end, life, index) {
    const p = artMotion(a)
    if (!p) return
    const slice = p.kind === 'strike'
    const key = slice
      ? 'slice'
      : p.element === 'lightning'
        ? 'streamBolt'
        : p.element === 'echo'
          ? 'sonar'
          : 'jet'
    const root = group(parent)
    root.name = 'motion/' + p.kind + '/' + key
    forms.coat(root, life, clamp((a.radius || 1) * 0.49, 0.42, 1.24))
    const z = V(0, 0, 1),
      dir = V()
    const offset = slice
      ? { ...p, spin: index % 2 ? -p.spin : p.spin, seed: p.kick ? 0.53 : (p.seed + index * 0.329) % 1 }
      : p
    paint(root, offset, key, slice)
    return (t, length) => {
      root.quaternion.setFromUnitVectors(z, dir.copy(end).normalize())
      root.userData.time = t
      root.userData.reach = length
      root.visible = length > 0.001
    }
  }

  function field(a, q, life, yaw, follow) {
    const p = artMotion(a)
    if (!p) return
    const radius = clamp(a.radius || 2, 0.78, 5.6)
    const root = (key, r = radius, h = 1, duration = life) => {
      const base = timed(p, key, q, duration, r, h, yaw, follow)
      if (!a.mirrors && key !== 'iris' && key !== 'sky' && growField(forms, base, p))
        base.userData.volume = true
      return base
    }
    if (p.kind === 'wall') return root('fault', 2.24)
    if (p.kind === 'guard') return root('shield', 1.42)
    if (p.kind === 'bind') {
      if (p.element === 'eye' || p.element === 'mind') root('iris', 1.13, 1.27, Math.min(life, 1.28))
      return root(
        ['wood', 'coil', 'shadow', 'web', 'earth'].includes(p.element) ? 'roots' : 'bind',
        Math.min(radius, 2.68),
      )
    }
    if (p.kind === 'burst' || p.kind === 'field') {
      if (p.name === 'kirin' || (p.element === 'lightning' && p.kind === 'field'))
        return root('sky', radius, 1, 0.69)
      if (p.element === 'lightning') return root('thunder', radius, 0.04, 0.62)
      if (/meteorit|chibaku/.test(p.name)) return root('vortex', radius, 3.8)
      if (a.pull) return root('vortex', radius, 2.36)
      if (p.element === 'eye' || p.element === 'mind') return root('iris', 1.48, 1.51)
      if (p.element === 'wood' || p.element === 'coil') return root('roots')
      if (p.element === 'ice' || p.element === 'earth' || p.element === 'sand')
        return root('fracture', radius, 0)
      if (p.style === 'blackFire' || p.style === 'fire' || p.style === 'lava')
        return root('inferno', radius * 0.81, 0)
      if (p.element === 'shadow' || p.element === 'web') return root('script', radius * 0.88)
      return root('vortex', radius, 1.27)
    }
  }

  function cast(a, q, yaw, scale, off) {
    const p = artMotion(a)
    if (!p) return
    const root = (key, life, r, h = 1, follow = true) =>
      timed(p, key, q, life, r * scale, h * scale, yaw, follow ? q : null)
    switch (p.kind) {
      case 'clone':
        root('split', 0.66, Math.min(3.9, 1.42 * (a.copies || 1)), 1, false)
        break
      case 'summon':
        root('script', 0.82, 1.25, 1, false)
        break
      case 'mode':
        if (off) root('vortex', 0.45, 1.19, 1.44)
        else {
          root('wings', 1.18, p.heavy ? 1.62 : 1.04)
          root('petals', 1.65, 0.96)
        }
        break
      case 'heal':
        root('petals', 1.56, 0.69)
        root('script', 1.1, 0.85, 1, false)
        break
      case 'sense':
        root('sense', 1.24, 3.54, 1, false)
        if (p.style === 'eye' || p.style === 'mind') root('iris', 0.67, 0.67, 1.6)
        break
      case 'blink':
        root('split', 0.45, 0.84, 1, false)
        break
      case 'burst':
        if (!a.personal) root('vortex', 0.82, 2.23, 1.63, false)
        break
      case 'strike':
        if (!a.personal) root('cut', 0.56, 1.46, 0, false).position.y += 1.13
        break
    }
  }

  function travel(a, from, to, height = 1) {
    const p = artMotion(a)
    const dx = to.x - from.x,
      dz = to.z - from.z
    const length = Math.hypot(dx, dz)
    if (!p || length < 0.1) return
    const root = timed(p, 'blink', from, 0.41, 0.83, height, Math.atan2(dx, dz))
    // Incline the entire streak when a return mark is above street level.
    root.rotation.order = 'YXZ'
    root.rotation.x = -Math.atan2(to.y - from.y, length)
    root.userData.reach = Math.hypot(length, to.y - from.y)
  }

  function arrival(a, q, yaw, r) {
    const p = artMotion(a)
    if (p) timed(p, 'script', q, 0.81, r, 1, yaw)
  }
  return { cast, projectile, beam, field, impact, travel, arrival }
}
