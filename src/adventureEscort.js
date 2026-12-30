import * as T from 'three'
import { group, V, clamp } from './geo.js'
import { createFighter } from './playable.js'
import { ring as duels } from './localRivals.js'

export const escortRoute = {
  start: [0, 125, 0, 0.19],
  brief: 'Ramène les deux pisteurs de l’équipe Loutre au refuge. Tiens le sceau doré pendant leur passage.',
  tip: 'Suis le losange. Quand le cercle se déplace, reste dedans pour protéger le pisteur violet de la vague.',
}

const jade = new T.Color(0.055, 2.92, 1.52)
const violet = new T.Color(1.71, 0.57, 3.48)
const gold = new T.Color(3.2, 1.8, 0.19)
const alert = new T.Color(3.5, 0.27, 0.045)
function mesh(parent, geometry, material, y = 0) {
  const part = new T.Mesh(geometry, material)
  part.position.y = y
  parent.add(part)
  return part
}
function light(color) {
  return new T.MeshBasicMaterial({ color, side: T.DoubleSide })
}
function ring(parent, material, radius) {
  const rim = mesh(parent, new T.RingGeometry(radius - 0.084, radius, 48), material, 0.084)
  rim.rotation.x = -Math.PI / 2
  return rim
}

// The breaking crests share a surface. Collapsing a wave sinks the foam
// under the street, leaving the passage clear while a seal is held.
function current(parent, z, clock, dangerous = false) {
  const water = mesh(
    parent,
    new T.PlaneGeometry(6.7, 2.7, 80, 18),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: { clock, danger: { value: Number(dangerous) } },
      vertexShader: `
      uniform float clock;
      varying vec2 q;
      void main(){
        q=uv;
        float x=position.x;
        float rise=uv.y*uv.y;
        float crest=.15*sin(x*3.1-clock*3.5)+.1*sin(x*8.7+clock*5.2);
        float edge=smoothstep(0.,.26,1.-abs(x)/3.35);
        vec3 p=vec3(x,(-.13+uv.y*1.72+crest*rise)*edge,
          -1.32*pow(1.-uv.y,3.)-.38*rise*rise+.1*sin(4.*uv.y+x*3.-clock*4.));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
      fragmentShader: `
      uniform float clock, danger;
      varying vec2 q;
      void main(){
        float swell=sin(q.x*83.+clock*3.)+cos(q.x*155.+clock*4.+q.y*2.);
        float foam=smoothstep(.854,.95,q.y+.057*swell);
        float streak=smoothstep(.79,.99,sin(33.*q.y+clock*8.+swell));
        vec3 base=mix(vec3(.015,.31,.52),vec3(.039,.77,1.3),q.y);
        vec3 lip=mix(vec3(1.,2.,3.),vec3(3.,.24,.03),danger);
        gl_FragColor=vec4(mix(base,lip,max(foam,streak*.32)),.63+foam*.34);
      }
    `,
    }),
  )
  water.position.z = z
  return water
}

function scout(root, celMat, id, x, z, color) {
  const person = { walker: true, id, name: 'Équipe Loutre' }
  const avatar = duels.body?.(root, celMat, person, 'leaf') || createFighter(root, celMat, person, 'leaf')
  const p = avatar.root.position
  p.set(x, 0, z)
  avatar.reset(0)
  const badge = mesh(root, new T.OctahedronGeometry(0.156), light(color))
  const state = { grounded: true, turn: 0, forward: 1, strafe: 0, verticalSpeed: 0, facing: 0 }
  function move(dt, time, tx, tz, speed, floor, seal = false) {
    const dx = tx - p.x,
      dz = tz - p.z,
      distance = Math.hypot(dx, dz)
    const stride = Math.min(distance, dt * speed)
    if (stride > 0) {
      p.x += (dx * stride) / distance
      p.z += (dz * stride) / distance
      state.facing = Math.atan2(-dx, -dz)
    } else if (seal) state.facing = Math.atan2(p.x, 2.4)
    state.travelled = stride
    state.velocity = dt ? stride / dt : 0
    p.y = floor(p.x, p.z)
    avatar.animate(time, dt, state, seal && !stride ? 0.3 : 0, state.facing, floor)
    badge.position.set(p.x, p.y + avatar.scale * 2.14 + 0.065 * Math.sin(time * 4 + id), p.z)
    badge.rotation.y = time * 2
    badge.scale.y = 1.55
    return distance <= stride
  }
  return { avatar, p, move }
}

function tether(parent, material) {
  const cord = mesh(parent, new T.CylinderGeometry(0.027, 0.027, 1, 7), material)
  const up = V(0, 1),
    span = V()
  return (a, b) => {
    span.subVectors(a, b)
    cord.scale.y = span.length()
    cord.quaternion.setFromUnitVectors(up, span.normalize())
    cord.position.copy(a).lerp(b, 0.5)
    cord.position.y += 1
  }
}

export function escort({ scene, sim, env, celMat, notify, burst, bell }) {
  const root = group(scene)
  root.name = 'Loutre'
  const floor = (x, z) => sim.floor(x - env.origin.x, z - env.origin.z, 0.16, 0)
  const lead = scout(root, celMat, 2, -0.85, 121.4, jade)
  const rear = scout(root, celMat, 4, 0.96, 123.35, violet)
  const clock = { value: 0 }
  const [first, second, last, surge] = [115, 103, 91, 126].map((z, i) => current(root, z, clock, i === 3))
  const valve = ring(group(root, -2.04, 0, 105.5), light(jade), 0.85)
  const marker = group(root)
  const aim = light(gold)
  const diamond = mesh(marker, new T.OctahedronGeometry(0.28), aim)
  diamond.scale.y = 1.56
  const rim = ring(marker, aim, 1.8)
  const gauge = ring(marker, light(jade), 1.61)
  const shield = mesh(
    marker,
    new T.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    new T.MeshBasicMaterial({
      color: jade,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.066,
      depthWrite: false,
    }),
  )
  const formation = group(root)
  const links = [tether(formation, light(jade)), tether(formation, light(violet)), tether(formation, aim)]
  const forward = V(-2.04, 0, 95.1),
    aft = V(2.04, 0, 95.1)
  ring(group(formation, forward.x, 0, forward.z), light(jade), 0.83)
  ring(group(formation, aft.x, 0, aft.z), light(violet), 0.83)
  const hero = V()
  const gate = { x: -1.91, z: 117.35, name: 'Tiens le sceau' }
  const relay = { x: 1.91, z: 105.5, name: 'Fais équipe' }
  const cover = { x: -0.48, z: 111, name: 'Couvre le dernier' }
  const triangle = { x: 0, z: 93.06, name: 'Ferme le triangle' }
  const shelter = { x: 0, z: 85.4, name: 'Refuge' }
  let target = gate,
    elapsed = 0,
    result,
    hits = 0,
    charge = 0
  let started = false,
    crossing = false,
    retreat = 0
  function advance(next, text) {
    target = next
    charge = 0
    bell(next === shelter ? 659 : 493)
    burst(sim.p.clone().add(V(0, 0.8, 0)))
    notify(text)
  }
  function update(dt, time) {
    if (result) return result
    if (env.leaf === false) return (result = { failed: 'L’équipe attend ton retour à la Grande porte.' })
    root.position.set(-env.origin.x, 0, -env.origin.z)
    hero.copy(sim.p).sub(root.position)
    clock.value = time
    const radius = target === cover ? 2.6 : 1.8
    const near =
      Math.hypot(hero.x - target.x, hero.z - target.z) <= radius &&
      Math.abs(hero.y - floor(target.x, target.z)) < 1.35
    marker.position.set(target.x, floor(target.x, target.z), target.z)
    rim.scale.setScalar(radius / 1.8)
    aim.color.copy(near ? jade : gold)
    diamond.position.y = 2.54 + 0.11 * Math.sin(time * 3)
    diamond.rotation.y = time * 1.73
    diamond.visible = !near
    valve.visible = target === relay || target === cover
    shield.visible = near && target === cover
    shield.scale.setScalar(radius)
    surge.visible = target === cover
    formation.visible = target === triangle
    if (!started && hero.z < 124.55) started = true
    if (started) elapsed += dt
    let progress = ''
    const step = (who, x, z, speed, sign) => who.move(dt, time, x, z, speed, floor, sign)
    if (target === gate) {
      // The scouts can approach the water unaided. Both must actually get
      // across before the player is sent to open the next crossing.
      charge = clamp(charge + (near ? dt * 1.7 : -dt * 2))
      first.position.y = -2.1 * charge
      const open = charge >= 0.96
      const front = step(lead, 0.12, open ? 109.9 : Math.min(lead.p.z, 117.9), started ? 3.62 : 0)
      const back = step(rear, 1.12, open ? 111.65 : Math.min(rear.p.z, 120.3), started ? 3.47 : 0)
      const count = Number(lead.p.z < 114.2) + Number(rear.p.z < 114.2)
      progress = (near ? 'Reste ici' : 'Ouvre le passage') + ' · ' + count + '/2'
      if (front && back && open)
        advance(relay, 'Le pisteur turquoise prend le relais. Rejoins le sceau opposé.')
    } else if (target === relay) {
      const ready = step(lead, -2.04, 105.5, 3.6, true)
      step(rear, 1.12, 111.65, 0)
      if (near && ready) charge = clamp(charge + dt * 1.2)
      second.position.y = -2.1 * charge
      progress = ready ? 'Tiens le sceau opposé' : 'Ton allié se place'
      if (charge === 1) {
        cover.z = rear.p.z
        advance(cover, 'Derrière toi ! Rejoins le violet et avance avec lui dans le cercle.')
      }
    } else if (target === cover) {
      // The lead scout holds the far valve. The second seal now travels
      // beside the rear scout, so dashing to the finish alone cannot win.
      step(lead, -2.04, 105.5, 0, true)
      if (near) crossing = true
      const fallingBack = retreat > rear.p.z
      const ready = step(rear, 1.12, fallingBack ? retreat : 98.6, fallingBack ? 2.8 : near ? 3.2 : 0)
      if (fallingBack && ready) retreat = 0
      cover.z = rear.p.z
      const wave = surge.position
      wave.z -= dt * (hits ? 1.76 : 2.67)
      const gap = wave.z - rear.p.z
      const danger = gap < 6
      if (danger && !near) aim.color.copy(alert)
      if (gap < 1.3) {
        if (near) {
          bell(587)
          burst(sim.p.clone().add(V(0, 0.66)))
        } else {
          hits++
          bell(147)
          retreat = Math.min(113.8, rear.p.z + 2.12)
          notify('Le violet recule ! Replace-toi à ses côtés.')
        }
        wave.z = rear.p.z + 18
      }
      charge = clamp((111.65 - rear.p.z) / 13.05)
      progress = !crossing
        ? 'Retourne vers le violet'
        : near
          ? 'Accompagne le cercle'
          : 'Reviens dans le cercle'
      if (danger) progress = 'Vague imminente !'
      if (!fallingBack && ready)
        advance(triangle, 'Dernière vague ! Relie les deux pisteurs au centre du triangle.')
    } else if (target === triangle) {
      const left = step(lead, forward.x, forward.z, 4.18, true)
      const right = step(rear, aft.x, aft.z, 3.72, true)
      links[0](lead.p, hero)
      links[1](hero, rear.p)
      links[2](lead.p, rear.p)
      const count = Number(left) + Number(right) + Number(near)
      if (count === 3) charge = clamp(charge + dt / 1.68)
      last.position.y = -2.1 * charge
      progress =
        count === 3 ? 'Sceau commun · ' + Math.floor(charge * 100) + ' %' : 'En place · ' + count + '/3'
      if (charge === 1) advance(shelter, 'Passage libre ! Rassemble tout le monde au refuge.')
    } else {
      const left = step(lead, -1.23, 86.52, 4.1)
      const right = step(rear, 1.23, 86.52, 3.66)
      const count = Number(left) + Number(right) + Number(near)
      progress = 'À l’abri · ' + count + '/3'
      if (count === 3) {
        bell(784)
        return (result = { target, progress, done: true, clean: !hits, elapsed })
      }
    }
    gauge.visible = charge > 0
    gauge.scale.setScalar(0.32 + charge * (radius / 1.8 - 0.32))
    return { target, progress }
  }
  function clear() {
    root.removeFromParent()
    lead.avatar.dispose()
    rear.avatar.dispose()
    const materials = new Set()
    root.traverse((part) => {
      part.geometry?.dispose()
      if (part.material) materials.add(part.material)
    })
    for (const material of materials) material.dispose()
    root.clear()
  }
  update(0, 0)
  return { update, clear }
}
