import * as T from 'three'
import { group, V, clamp, TAU, PI } from './geo.js'
import { shinobi } from './shinobi.js'

export const twinsRoute = {
  start: [0, 164, 0, 0.16],
  brief:
    'Trace deux chemins jusqu’aux sceaux. Reviens au losange pour que tes doubles détournent les sentinelles.',
  tip: 'Suis les cercles dorés. Dès que la barrière disparaît, fonce vers le bandeau sous la Grande porte.',
}

const gold = new T.Color(3.55, 1.86, 0.23)
const warning = new T.Color(3.95, 0.08, 0.015)
const colors = [new T.Color(0.06, 1.89, 2.85), new T.Color(2.07, 0.62, 3.42)]
const gateZ = 147.25
const diversionLength = 2.73
function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const part = new T.Mesh(geometry, material)
  part.position.set(x, y, z)
  parent.add(part)
  return part
}
function light(color) {
  return new T.MeshBasicMaterial({ color, side: T.DoubleSide })
}
function seal(root, x, z, name, size) {
  const disk = group(root, x, 0.104, z)
  const mat = light(gold)
  for (const r of [size - 0.23, size]) {
    mesh(disk, new T.RingGeometry(r - (r === size ? 0.085 : 0.03), r, 44), mat).rotation.x = -PI / 2
  }
  for (let i = 0; i < 4; i++) {
    const post = group(disk)
    post.rotation.y = (TAU * i) / 4
    mesh(post, new T.OctahedronGeometry(0.136), mat, 0, 0, size - 0.12).scale.y = 0.36
  }
  const pointer = mesh(disk, new T.OctahedronGeometry(0.218), mat)
  pointer.scale.y = 1.61
  return { target: { x, z, name }, disk, mat, pointer, size }
}
function ribbon(root) {
  const band = group(root, 0, 1.34, 138)
  const cloth = light(0x263654)
  const iron = light(0xe4eff7)
  const trim = light(0x151f2f)
  mesh(band, new T.CylinderGeometry(0.43, 0.43, 0.25, 32, 1, true), cloth)
  mesh(band, new T.BoxGeometry(0.56, 0.211, 0.068), trim, 0, 0, 0.408)
  mesh(band, new T.BoxGeometry(0.528, 0.184, 0.041), iron, 0, 0, 0.433)
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) mesh(band, new T.SphereGeometry(0.014, 8, 6), trim, s * 0.215, j * 0.042, 0.455)
    const shape = mesh(band, new T.BoxGeometry(0.074, 0.074, 0.018), trim, s * 0.038, 0, 0.455)
    shape.rotation.z = PI / 4
    const tie = mesh(band, new T.BoxGeometry(0.09, 0.046, 0.72), cloth, s * 0.173, -0.096, -0.655)
    tie.rotation.set(-0.31, -s * 0.54, 0)
  }
  mesh(band, new T.TorusGeometry(0.613, 0.014, 5, 48), light(gold)).rotation.x = PI / 2
  return band
}
function watcher(root, i) {
  const pivot = group(root, i ? 3.15 : -3.15, 2.94, gateZ)
  const face = group(pivot)
  const ink = light(0x121325)
  const iris = light(warning)
  mesh(face, new T.SphereGeometry(0.52, 20, 12), ink).scale.set(1.38, 0.86, 0.79)
  mesh(face, new T.SphereGeometry(0.46, 20, 12), light(0xffdfb8), 0, 0, 0.12).scale.set(1.26, 0.69, 0.79)
  mesh(face, new T.SphereGeometry(0.218, 16, 10), iris, 0, 0, 0.328)
  mesh(face, new T.SphereGeometry(0.098, 10, 8), ink, 0, 0, 0.502)
  const halo = mesh(face, new T.TorusGeometry(0.797, 0.021, 5, 44), iris)
  const beam = mesh(root, new T.CylinderGeometry(0.034, 0.012, 1, 7), iris)
  const delta = V(),
    up = V(0, 1)
  return (time, focus, diverted) => {
    iris.color.copy(diverted ? colors[i] : warning)
    pivot.position.y = 2.93 + 0.136 * Math.sin(2.45 * time + i)
    halo.rotation.y = Math.sin(time * 2.7) * 0.46
    face.lookAt(focus)
    delta.subVectors(focus, pivot.position)
    beam.position.copy(pivot.position).lerp(focus, 0.5)
    beam.scale.y = delta.length()
    beam.quaternion.setFromUnitVectors(up, delta.normalize())
  }
}
function curtain(root) {
  const bars = group(root, 0, 0, gateZ)
  const mat = light(warning)
  for (let i = 0; i < 8; i++) mesh(bars, new T.BoxGeometry(6.76, 0.038, 0.036), mat, 0, 0.11 + 0.364 * i)
  mesh(
    bars,
    new T.PlaneGeometry(6.76, 2.77),
    new T.MeshBasicMaterial({
      color: 0xee381c,
      transparent: true,
      depthWrite: false,
      opacity: 0.19,
      side: T.DoubleSide,
    }),
    0,
    1.39,
  )
  return bars
}

// Sample by distance so a pause beside a seal cannot erase the recorded
// approach. Retain the last few metres even if the player takes a long detour.
function double(root, style, tint, clock) {
  const material = new T.ShaderMaterial({
    uniforms: { tint: { value: tint }, clock },
    transparent: true,
    depthWrite: true,
    side: T.DoubleSide,
    vertexShader: `
      attribute vec4 pigment;
      varying vec3 dye, n;
      varying float y;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        y=p.y;
        n=normalMatrix*normal;
        dye=pigment.rgb/255.;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader: `
      uniform vec3 tint;
      uniform float clock;
      varying float y;
      varying vec3 dye, n;
      void main(){
        float rim=pow(1.-abs(normalize(n).z),2.);
        float flash=.29*smoothstep(.86,1.,sin(y*17.-clock*7.));
        float shade=.04+.48*dot(dye,vec3(.31,.52,.17));
        gl_FragColor=vec4((shade+.52*rim+flash)*tint+.22*dye*dye,.72+.24*rim);
      }
    `,
  })
  const actor = shinobi(root, material, style)
  actor.root.visible = false
  const samples = []
  const p = actor.root.position
  const state = { facing: 0, turn: 0, forward: 1, strafe: 0, verticalSpeed: 0, grounded: true }
  // Draw the route as a luminous thread at ankle height.
  const path = new T.Line(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({ color: tint, transparent: true, opacity: 0.58 }),
  )
  root.add(path)
  path.visible = false
  function record(point) {
    if (samples.length && samples.at(-1).distanceToSquared(point) < 0.0225) return
    samples.push(point.clone())
    if (samples.length > 64) samples.shift()
  }
  function finish(mark) {
    samples.push(V(mark.x, 0, mark.z))
    path.geometry.setFromPoints(samples.map((v) => v.clone().add(V(0, 0.15, 0))))
    path.visible = true
  }
  function begin() {
    p.copy(samples[0])
    actor.root.visible = true
    actor.reset(Math.atan2(p.x - samples[1].x, p.z - samples[1].z))
  }
  const previous = V()
  function move(fraction, dt, time, floor) {
    previous.copy(p)
    const index = clamp(fraction) * (samples.length - 1)
    const j = Math.min(samples.length - 2, Math.floor(index))
    p.copy(samples[j]).lerp(samples[j + 1], index - j)
    state.travelled = previous.distanceTo(p)
    state.velocity = Math.min(13, state.travelled / Math.max(dt, 0.001))
    state.verticalSpeed = (p.y - previous.y) / Math.max(dt, 0.001)
    state.grounded = p.y < floor(p.x, p.z) + 0.13
    if (state.travelled > 0.003) state.facing = Math.atan2(previous.x - p.x, previous.z - p.z)
    if (fraction >= 1) state.facing = 0
    actor.animate(time, dt, state, fraction >= 1 ? 0.45 : 0, state.facing, floor)
  }
  return {
    record,
    finish,
    begin,
    move,
    p,
    hide() {
      actor.root.visible = false
    },
    clear() {
      actor.dispose()
      material.dispose()
    },
  }
}

export function twins(game) {
  const { scene, sim, env, bell, burst, notify } = game
  const style = game.hero()
  const root = group(scene)
  root.name = 'Le bal des doubles'
  const floor = (x, z) => sim.floor(x - env.origin.x, z - env.origin.z, 0.14, 0)
  const clock = { value: 0 }
  const circles = [
    seal(root, -2.16, 155.8, 'Premier sceau', 1.48),
    seal(root, 2.16, 154.6, 'Second sceau', 1.48),
    seal(root, 0, 161.2, 'Retour au losange', 1.72),
    seal(root, 0, 138, 'Bandeau', 1.62),
  ]
  const watchers = [watcher(root, 0), watcher(root, 1)]
  const echoes = colors.map((color) => double(root, style, color, clock))
  const veil = curtain(root)
  const band = ribbon(root)
  const wait = { x: 0, z: 0, name: 'Attends le signal' }
  const p = V(),
    focus = V()
  let phase = 0,
    age = 0,
    retries = 0,
    result
  function retry(message) {
    retries++
    phase = 2
    for (const echo of echoes) echo.hide()
    bell(196)
    notify(message)
  }
  function update(dt, time) {
    if (result) return result
    if (env.leaf === false) return (result = { failed: 'Les sentinelles sont restées à la Grande porte.' })
    root.position.set(-env.origin.x, 0, -env.origin.z)
    p.copy(sim.p).sub(root.position)
    clock.value = time
    band.rotation.y = 0.6 * Math.sin(2 * time)
    band.position.y = 1.36 + 0.14 * Math.sin(3 * time)
    age += dt
    const mark = circles[Math.min(phase, 3)]
    const inside = Math.hypot(p.x - mark.target.x, p.z - mark.target.z) <= mark.size && Math.abs(p.y) < 1.52
    if (phase < 2) {
      echoes[phase].record(p)
      if (inside) {
        echoes[phase].finish(mark.target)
        bell(phase ? 493 : 392)
        burst(sim.p.clone().add(V(0, 0.65)))
        if (++phase === 2) notify('Les deux chemins sont tracés. Recule vers le losange doré.')
      }
    } else if (phase === 2 && inside) {
      for (const echo of echoes) echo.begin()
      phase = 3
      age = 0
      bell(587)
      game.faceGate?.()
      notify('Regarde la porte. Attends que la barrière tombe.')
    }
    if (phase === 3 && p.z <= gateZ && age < diversionLength) {
      retry('Trop tôt ! Reviens au losange et attends le signal.')
    }
    if (phase === 3 && age >= diversionLength) {
      phase = 4
      bell(783)
      notify('Voie libre ! Cours chercher le bandeau.')
    }
    const left = diversionLength + 6 + 4 * retries - age
    if (phase === 4) {
      if (left <= 0 && retries < 2) {
        retry('Les sentinelles te voient. Reviens au losange pour relancer tes doubles.')
      } else if (inside) {
        bell(988)
        return (result = {
          target: circles[3].target,
          progress: 'Bandeau récupéré',
          done: true,
          clean: !retries,
        })
      }
    }
    const show = phase >= 3
    for (let i = 0; i < 2; i++) {
      const fraction = age / (i ? 2.45 : 1.75)
      if (show) echoes[i].move(fraction, dt, time, floor)
      const diverted = show && fraction > 0.22
      focus.copy(diverted ? echoes[i].p : p)
      focus.y += 1.04
      watchers[i](time, focus, diverted)
    }
    veil.scale.y = show ? clamp((diversionLength - age) / 0.28) : 1
    veil.visible = veil.scale.y > 0
    // Keep the compass pointing towards the gate during the brief standstill.
    wait.x = p.x
    wait.z = p.z - 0.2
    const target = phase === 3 ? wait : circles[Math.min(3, phase)].target
    circles.forEach((circle, i) => {
      circle.disk.visible = phase >= i || i === 3
      circle.mat.color.copy(i < phase && i < 2 ? colors[i] : gold)
      circle.pointer.visible = circle.target === target
      circle.pointer.rotation.y = time * 2.72
      circle.pointer.position.y = 2.24 + 0.12 * Math.sin(2.96 * time)
    })
    const progress =
      phase < 2
        ? 'Chemins · ' + phase + '/2'
        : phase === 2
          ? 'Lance tes doubles'
          : phase === 3
            ? 'Diversion en cours'
            : retries >= 2
              ? 'Voie libre'
              : 'Voie libre · ' + Math.ceil(left) + ' s'
    return { target, progress, done: false }
  }
  function clear() {
    root.removeFromParent()
    for (const echo of echoes) echo.clear()
    const materials = new Set()
    root.traverse((node) => {
      node.geometry?.dispose()
      if (node.material) materials.add(node.material)
    })
    for (const material of materials) material.dispose()
    root.clear()
  }
  update(0, 0)
  return { update, clear }
}
