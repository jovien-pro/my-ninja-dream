import * as T from 'three'
import { V, clamp, sin } from '../../geo.js'
import { perilous, threats } from './strikes.js'
import { chest, planar } from './space.js'
import { strikeFx } from './strikeFx.js'
import { battleLimit } from './battle.js'

// Noise envelopes for the opening shot and the echo of the last hit.
// [start Hz, end Hz, rise, length, gain, number of pulses]
const textures = {
  storm:  [9600, 900, .003, .13, .22, 4],
  flame:  [350, 3600, .18, .58, .38, 1],
  tide:   [2800, 390, .08, .42, .27, 2],
  frost:  [11000, 5400, .008, .22, .095, 3],
  wind:   [410, 7200, .15, .41, .26, 2],
  stone:  [1300, 85, .012, .35, .43, 3],
  sand:   [5700, 820, .12, .48, .19, 2],
  shadow: [210, 900, .22, .6, .39, 1],
  bloom:  [870, 6300, .07, .27, .16, 3],
  venom:  [5600, 2400, .21, .53, .13, 1],
  light:  [1300, 9000, .06, .23, .14, 3],
  force:  [880, 130, .01, .22, .48, 2],
}
function texture(element, impact) {
  const [from, to, attack, length, gain, count] = textures[element]
  return ({ sweep, note }) => {
    if (!impact) note(73, .55, .28, .02, 1.9)
    for (let i = 0; i < count; i++) {
      const delay = (impact ? .085 : 0) + i * .32 / count
      sweep(from, to, attack, length, gain * (impact ? .72 : 1) / (1 + i * .3), delay)
    }
  }
}

// What a fight feels like, apart from its rules: the time that stretches, the
// lens that moves in, the glint on a fist just before it lands, the sounds that
// tell two dangers apart and the pad that shakes. Nothing here decides anything.
export const lead = 0.27 // the glint starts this long before the contact

// One short star per opponent. Each sits on the limb or the edge that is about to
// strike, and says one thing: now.
function glints(scene, light) {
  const geometry = new T.PlaneGeometry(1, 1)
  const all = Array.from({ length: battleLimit }, () => {
    const material = new T.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending,
      uniforms: { dye: { value: new T.Color() }, force: { value: 0 }, spin: { value: 0 } },
      vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `
      varying vec2 q; uniform vec3 dye; uniform float force, spin;
      void main(){
        float s=sin(spin), c=cos(spin);
        vec2 p=mat2(c,-s,s,c)*q;
        float r=length(q);
        float rays=exp(-abs(p.x)*46.)*exp(-abs(p.y)*3.6)+exp(-abs(p.y)*46.)*exp(-abs(p.x)*5.2);
        float core=exp(-r*r*44.)*1.5;
        float ring=exp(-pow((r-.62*force)*17.,2.))*.35*(1.-force);
        float a=(rays+core+ring)*(1.-smoothstep(.72,1.,r));
        gl_FragColor=vec4(mix(dye,vec3(1.),clamp(core+rays*.5,0.,.86))*a*2.4*force,a*force);
      }`,
    })
    const mesh = new T.Mesh(geometry, material)
    mesh.visible = mesh.frustumCulled = false
    mesh.renderOrder = 19
    scene.add(mesh)
    return { mesh, material, foe: null, age: 0 }
  })
  const at = V()
  function limb(f) {
    const body = f.body, pose = f.blade.pose, action = pose?.action ?? f.art?.kind
    if (!body) return null
    if (f.beast && !body.rig?.limbs) return at.copy(f.pos).setY(f.pos.y + (f.beast.eye ?? 1) * 0.9)
    const kick = ['kick', 'heel', 'lowkick'].includes(action)
    if (pose?.armed && !kick && body.blade?.visible) {
      body.blade.updateWorldMatrix(true, false)
      return at.set((body.blade.userData.tip ?? 1) * 0.72, 0, 0).applyMatrix4(body.blade.matrixWorld)
    }
    const side = body.rig?.limbs?.[action === 'back' || action === 'left' ? 0 : 1]
    const part = side && (kick ? side.foot : action === 'knee' ? side.shin : side.wrist)
    return part ? part.getWorldPosition(at) : at.copy(chest(f.pos, 1.2))
  }
  return {
    light(foe, colour) {
      const g = all.find((x) => x.foe === foe) ?? all.find((x) => !x.foe) ?? all[0]
      g.foe = foe
      g.age = 0
      g.material.uniforms.dye.value.set(colour)
    },
    update(dt, camera) {
      // Spells are painted over the world. While there is one in the air the star
      // goes with them, or their smoke would hide the only warning of a plain blow.
      const home = (light?.u?.craftOn?.value && light.aether?.scene) || scene
      for (const g of all) {
        if (!g.foe) continue
        if (g.mesh.parent !== home) home.add(g.mesh)
        g.age += dt
        const t = g.age / (lead + 0.03)
        const q = t < 1 && g.foe.standing && g.foe.body?.root.visible ? limb(g.foe) : null
        g.mesh.visible = !!q
        if (!q) {
          g.foe = null
          continue
        }
        g.mesh.position.copy(q)
        g.mesh.quaternion.copy(camera.quaternion)
        // As large on the screen at eight metres as at two.
        const far = clamp(q.distanceTo(camera.position) / 5.4, 0.7, 2.4)
        g.mesh.scale.setScalar(0.92 * far * (0.55 + 0.45 * sin(Math.min(1, t * 1.6) * 1.57)))
        g.material.uniforms.force.value = Math.min(1, t * 7) * (1 - t) ** 0.6
        g.material.uniforms.spin.value = 0.5 - t * 0.9
      }
    },
    clear() {
      for (const g of all) {
        g.foe = null
        g.mesh.visible = false
      }
    },
    dispose() {
      for (const g of all) {
        g.mesh.removeFromParent()
        g.material.dispose()
      }
      geometry.dispose()
    },
  }
}

export function feel({ duel, scene, camera, audio, blade, light = null, reduced = () => false }) {
  const stars = glints(scene, light)
  const strokes = strikeFx({ scene, light, reduced })
  let goal = 1, left = 0, scale = 1, ease = 9
  let close = 0, closeFor = 0, wide = 0, room = 0, crowd = 0, swing = 0, way = 1, weight = 0
  let impulse = 0, age = 1, pivot = 1
  let hum = 0, heart = 0, full = false, impactWait = 0, lift = 0
  const lit = new WeakMap()
  const middle = V(), seen = V()

  // ---------------------------------------------------------------- time
  function slow(to, seconds, back = 9) {
    if (left > 0 && goal < to && left > seconds) return
    goal = to
    left = seconds
    ease = back
  }
  // Real seconds in, seconds of the fight out.
  function clock(dt) {
    left = Math.max(0, left - dt)
    const want = left > 0 ? goal : 1
    scale += (want - scale) * (1 - Math.exp(-dt * (want < scale ? 40 : ease)))
    if (Math.abs(scale - 1) < 0.004 && want === 1) scale = 1
    return dt * scale
  }

  // ------------------------------------------------------------- the hands
  function rumble(strong, weak, seconds) {
    if (typeof navigator === 'undefined' || typeof document === 'undefined') return
    const { classList } = document.body
    if (classList.contains('usingPad')) {
      let pads = []
      try {
        pads = navigator.getGamepads?.() || []
      } catch {
        // Some embedded pages disable gamepad access.
      }
      for (const pad of pads)
        pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: seconds * 1000, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {})
    } else if (classList.contains('touch') && !reduced()) navigator.vibrate?.(Math.round(seconds * 420 * Math.max(strong, weak)))
  }

  // -------------------------------------------------------------- the sounds
  // Two notes or a breath, never a melody: they have to be told apart with the
  // eyes on something else.
  const play = (f) => {
    const s = audio.tones?.()
    if (s) f(s)
  }
  const sounds = {
    breaker: ({ note, sweep }) => {
      note(196, 0.3, 0.15, 0, 0.75)
      note(147, 0.42, 0.17, 0.11, 0.7)
      sweep(900, 220, 0.02, 0.32, 0.16)
    },
    sweep: ({ note, sweep }) => {
      note(392, 0.16, 0.085, 0, 1.5)
      note(587, 0.2, 0.075, 0.09, 1.34)
      sweep(1800, 5200, 0.05, 0.2, 0.09)
    },
    grab: ({ note }) => {
      for (let i = 0; i < 3; i++) note(262, 0.09, 0.12, i * 0.075, 1.02)
    },
    glint: ({ note }) => note(2093, 0.13, 0.034, 0, 1.12),
    feint: ({ sweep }) => sweep(2600, 700, 0.03, 0.16, 0.12),
    poised: ({ note }) => note(988, 0.1, 0.05, 0, 0.94),
    break: ({ note, sweep }) => {
      note(58, 0.95, 0.4, 0, 0.55)
      sweep(6400, 190, 0.003, 0.5, 0.44)
      for (const [f, d, g] of [[233, 1.5, 0.1], [349, 1.2, 0.07], [623, 0.9, 0.045]]) note(f, d, g, 0.03, 0.992)
    },
    full: ({ note }) => [587, 880, 1175].forEach((f, i) => note(f, 0.5, 0.06, i * 0.07, 1.005)),
    surge: ({ note, sweep }) => {
      sweep(320, 6200, 0.18, 0.55, 0.34)
      note(73, 0.7, 0.32, 0.02, 1.9)
      note(147, 0.5, 0.16, 0.16, 1.5)
    },
    permute: ({ note, sweep }) => {
      sweep(2900, 260, 0.004, 0.24, 0.36)
      note(415, 0.11, 0.17, 0.02, 0.62)
      note(311, 0.13, 0.13, 0.1, 0.6)
    },
    // Eyes that narrow, then a blade that rings on something hard, then the relief.
    wary: ({ note }) => {
      note(330, 0.14, 0.07, 0, 0.94)
      note(277, 0.24, 0.06, 0.1, 0.97)
    },
    unmoved: ({ note, sweep }) => {
      note(1245, 0.16, 0.05, 0, 0.86)
      sweep(3200, 1500, 0.002, 0.12, 0.12)
    },
    // Followed once, they have understood: a step up, and an open question.
    airwise: ({ note }) => {
      note(277, 0.12, 0.065, 0, 1.02)
      note(415, 0.26, 0.06, 0.11, 1.03)
    },
    // Gathered in the air: two dry ticks, on the way up.
    aloft: ({ note }) => {
      note(830, 0.05, 0.055, 0, 0.97)
      note(830, 0.07, 0.055, 0.09, 0.97)
    },
    vault: ({ sweep }) => {
      sweep(420, 2600, 0.09, 0.17, 0.2)
      sweep(2600, 520, 0.02, 0.2, 0.16)
    },
    // The weak point: something hard that gives, then a clear note.
    flaw: ({ note, sweep }) => {
      sweep(5200, 420, 0.002, 0.24, 0.32)
      note(98, 0.34, 0.26, 0, 0.6)
      note(784, 0.4, 0.07, 0.05, 1.006)
      note(1175, 0.5, 0.05, 0.11, 1.004)
    },
    dash: ({ sweep }) => sweep(900, 3400, 0.02, 0.13, 0.13),
    quake: ({ note, sweep }) => {
      note(41, 1.1, 0.5, 0, 0.62)
      note(73, 0.5, 0.24, 0.02, 0.6)
      sweep(1500, 90, 0.003, 0.7, 0.42)
    },
    surprise: ({ note }) => {
      note(494, 0.1, 0.05, 0, 1.03)
      note(740, 0.22, 0.05, 0.07, 1.01)
    },
    charge: ({ note, sweep }) => {
      sweep(260, 1900, 0.3, 0.6, 0.12)
      note(110, 0.6, 0.075, 0, 1.6)
    },
    charged: ({ note }) => {
      note(1319, 0.28, 0.06, 0, 1.01)
      note(1976, 0.34, 0.035, 0.02)
    },
    target: ({ note }) => note(740, 0.07, 0.045, 0, 1.2),
    phase: ({ note, sweep }) => {
      note(65, 1.1, 0.38, 0, 0.7)
      note(98, 0.9, 0.2, 0.14, 0.7)
      sweep(240, 3000, 0.4, 1.1, 0.22)
    },
    heart: ({ note }) => {
      note(56, 0.16, 0.24, 0, 0.7)
      note(50, 0.2, 0.17, 0.2, 0.7)
    },
    finish: ({ note, sweep }) => {
      note(44, 1.2, 0.46, 0, 0.6)
      sweep(8200, 160, 0.002, 0.72, 0.5)
      note(131, 1.6, 0.12, 0.02, 0.98)
    },
    // A friend: two clear notes that climb, nothing like the ones that warn.
    ally: ({ note, sweep }) => {
      note(587, 0.12, 0.075, 0, 1.01)
      note(880, 0.24, 0.07, 0.085, 1.004)
      sweep(500, 2400, 0.12, 0.34, 0.1)
    },
    // A plate of steel on a chest.
    plate: ({ note, sweep }) => {
      note(84, 0.34, 0.32, 0, 0.6)
      sweep(4200, 700, 0.002, 0.17, 0.26)
      note(1397, 0.24, 0.05, 0.008, 0.985)
      note(2093, 0.18, 0.026, 0.012, 0.98)
    },
    trip: ({ sweep }) => sweep(700, 150, 0.004, 0.3, 0.3),
    empty: ({ note }) => note(155, 0.12, 0.08, 0, 0.8),
  }
  const sound = (name) => sounds[name] && play(sounds[name])
  // Each school is heard before it is seen: one breath, one material.
  const calls = {
    // Two stones set one against the other.
    mur: ({ note, sweep }) => {
      note(92, 0.26, 0.26, 0, 0.7)
      note(78, 0.34, 0.28, 0.17, 0.66)
      sweep(900, 260, 0.004, 0.2, 0.16)
    },
    // A blade that leaves its sheath without haste.
    duelliste: ({ note, sweep }) => {
      sweep(2200, 6400, 0.16, 0.24, 0.1)
      note(1568, 0.7, 0.045, 0.2, 0.998)
    },
    // A throat.
    fauve: ({ note, sweep }) => {
      note(74, 0.5, 0.22, 0, 1.7)
      note(79, 0.5, 0.18, 0.02, 1.62)
      sweep(240, 900, 0.12, 0.42, 0.18)
    },
    // Air that turns.
    vent: ({ sweep }) => {
      sweep(700, 3800, 0.12, 0.22, 0.14)
      sweep(3800, 900, 0.03, 0.26, 0.12)
    },
    // A weight that goes up.
    brute: ({ note, sweep }) => {
      note(55, 0.8, 0.32, 0, 1.55)
      sweep(140, 620, 0.3, 0.75, 0.2)
    },
    // Three strings pulled tight.
    tisseur: ({ note }) => [1047, 1319, 1760].forEach((f, i) => note(f, 0.16, 0.055, i * 0.085, 1.03)),
    // A step that misses the ground.
    ruse: ({ note, sweep }) => {
      sweep(800, 240, 0.004, 0.16, 0.18)
      note(233, 0.34, 0.08, 0.06, 0.8)
    },
    // A bowl struck once.
    maitre: ({ note }) => {
      note(523, 1.3, 0.08, 0, 0.999)
      note(1406, 0.9, 0.028, 0.004, 0.999)
    },
  }

  // ---------------------------------------------------------------- events
  function hold(seconds, amount = 1) {
    closeFor = seconds
    weight = amount
    way = -way
  }
  const events = {
    tell({ foe, threat }) {
      if (threats[threat]?.sign) sound(threat)
      lit.delete(foe)
    },
    feint: () => sound('feint'),
    poised: () => sound('poised'),
    join: () => sound('phase'),
    phase() {
      sound('phase')
      slow(0.45, 0.5, 5)
      rumble(0.8, 0.6, 0.5)
    },
    target: () => sound('target'),
    ally: ({ kind, ally }) => (kind === 'stop' || kind === 'strike') && !ally?.touching && sound('ally'),
    assist({ stopped }) {
      sound('plate')
      if (stopped) slow(0.4, 0.16, 7)
      rumble(0.45, 0.3, 0.12)
    },
    wary: () => sound('wary'),
    unmoved: () => sound('unmoved'),
    airwise: () => sound('airwise'),
    vault() {
      sound('vault')
      slow(0.5, 0.16, 8)
    },
    landed: () => sound('trip'),
    rite: ({ id }) => calls[id] && play(calls[id]),
    dash: () => sound('dash'),
    rush(data) {
      sound('dash')
      strokes.rush(data)
    },
    wave: strokes.wave,
    armyHit(data) {
      if (!data.hits) return
      strokes.armyHit(data)
      // The officers, techniques and chain reactions have their own sound.
      // Everyone else caught in a single sweep shares one impact.
      if (data.direct || impactWait > 0) return
      impactWait = 0.085
      const sound = data.heavy ? 'heavy' : 'light'
      if (data.move) audio.impact?.(sound, data.armed, data.move)
      else audio.impact?.(sound, data.armed)
      if (!reduced()) rumble(data.heavy ? 0.5 : 0.19, 0.22, data.heavy ? 0.11 : 0.06)
    },
    fooled: () => sound('surprise'),
    flaw() {
      sound('flaw')
      slow(0.34, 0.2, 7)
      hold(0.5, 0.45)
      rumble(0.7, 0.8, 0.2)
    },
    quake({ near }) {
      sound('quake')
      rumble(clamp(1.1 - near / 9, 0.2, 1), 0.5, 0.42)
    },
    unwary: ({ earned }) => earned && sound('surprise'),
    break() {
      sound('break')
      slow(0.32, 0.34, 6)
      hold(0.75, 0.6)
      rumble(0.9, 0.5, 0.32)
    },
    parry() {
      accent(.62, -1)
      slow(0.42, 0.13, 8)
      rumble(0.35, 1, 0.13)
    },
    evade: () => rumble(0, 0.6, 0.12),
    guard: ({ blow }) => rumble(blow?.heavy ? 0.6 : 0.3, 0.2, 0.1),
    taken({ guarded, damage }) {
      if (!guarded) rumble(clamp(0.35 + damage / 22), 0.4, 0.2)
    },
    trip: () => sound('trip'),
    permute() {
      sound('permute')
      rumble(0.2, 0.8, 0.16)
    },
    surge({ score } = {}) {
      if (score?.style) play(texture(score.style.element, false))
      else sound('surge')
      hold(2.1, 0.8)
      slow(0.4, 0.22, 7)
      rumble(0.5, 1, 0.4)
    },
    hit({ foe, kind, strike }) {
      if (strike?.secondary) return
      if (kind === 'launch' && foe?.airwise) sound('aloft')
      if (kind === 'finish' || strike?.closing) accent(1, strike?.swing === 1 ? -1 : 1)
      else if (kind === 'heavy' || kind === 'launch') accent(strike?.counter || strike?.charge > .75 ? .85 : .49, strike?.swing === 1 ? -1 : 1)
      if (kind !== 'finish' && !strike?.closing) return rumble(kind === 'heavy' || kind === 'launch' ? 0.5 : 0.16, 0.24, kind === 'heavy' ? 0.12 : 0.06)
      sound('finish')
      if (strike?.element) play(texture(strike.element, true))
      slow(0.24, 0.3, 5)
      rumble(1, 0.8, 0.36)
    },
    fell() {
      if (!duel.battle || duel.tally.fallen === duel.battle.total) slow(0.4, 0.3, 5)
    },
    result() {
      stars.clear()
      strokes.clear()
    },
    clear() {
      stars.clear()
      strokes.clear()
      impulse = impactWait = lift = 0
      goal = scale = 1
      left = close = closeFor = wide = room = crowd = swing = weight = 0
      full = false
    },
  }
  const stop = duel.watch((name, data) => events[name]?.(data))

  // Called by the player's own gestures.
  function gesture(name) {
    if (name === 'decisive') {
      hold(1, 1)
      slow(0.55, 0.12, 9)
      sound('surge')
    } else if (name === 'charged') {
      sound('charged')
      rumble(0.1, 0.5, 0.09)
    } else if (name === 'empty') sound('empty')
  }

  function update(dt, { charging = false } = {}) {
    if (duel.active && !duel.paused) {
      impactWait = Math.max(0, impactWait - dt)
      strokes.update(dt, duel.hero, blade?.())
      for (const f of duel.fighters) {
        if (!f.standing || !f.threat || f.threat === 'help' || f.threat === 'art') continue
        const { eta } = f
        const pose = f.blade.pose, move = f.winding ? 'tell' : pose
        // The star lit at the end of a warning already belongs to the first blow.
        if (pose?.n === 0 && lit.get(f) === 'tell') lit.set(f, pose)
        if (eta > lead || eta < 0.03 || lit.get(f) === move) continue
        if (planar(f.pos, duel.hero) > 7 && f.threat !== 'missile') continue
        lit.set(f, move)
        stars.light(f, threats[f.threat].colour)
        if (!perilous({ threat: f.threat })) sound('glint')
      }
      if (duel.elan.full && !full) sound('full')
      full = duel.elan.full
      if (charging && (hum -= dt) <= 0) {
        hum = 0.55
        sound('charge')
      } else if (!charging) hum = 0
      if (duel.hp > 0 && duel.hp < 22 && (heart -= dt) <= 0) {
        heart = 0.95
        sound('heart')
      }
    } else strokes.clear()
    stars.update(dt, camera)
  }

  // Real time, including the brief pause at impact. Stay on the same
  // side of the line of action, then yield to the regular tracking shot.
  function accent(strength, direction) {
    if (age < .24 && impulse >= strength) return
    age = 0
    impulse = strength
    pivot = direction
  }

  // The lens. `track` comes from impactDirector and is changed in place: closer
  // and a little to the side for a great blow, back and higher for a crowd.
  function frame(dt, track) {
    const follow = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k))
    closeFor = Math.max(0, closeFor - dt)
    const quiet = reduced()
    close = follow(close, closeFor > 0 && !quiet ? weight : 0, closeFor > 0 ? 11 : 4.5)
    let spread = 0
    const foes = duel.active ? duel.fighters.filter((f) => f.standing) : []
    if (foes.length > 1) {
      middle.copy(duel.hero)
      for (const f of foes) {
        middle.add(f.pos)
        spread = Math.max(spread, planar(f.pos, duel.hero))
      }
      middle.multiplyScalar(1 / (foes.length + 1))
      middle.y = track.center.y
      track.center.lerp(middle, 0.42 * (1 - close) * (1 - track.tracking))
    }
    // Nobody fights from outside the picture: the lens backs away until everyone
    // close enough to matter is in it, and comes back slowly.
    let edge = 0
    if (foes.length > 1 && camera.matrixWorldInverse) {
      const tall = Math.tan((camera.fov * Math.PI) / 360), w = tall * camera.aspect
      for (const f of foes) {
        if (planar(f.pos, duel.hero) > 7) continue
        seen.copy(f.pos).setY(f.pos.y + 1).applyMatrix4(camera.matrixWorldInverse)
        edge = Math.max(edge, seen.z > -0.7 ? 1.7 : Math.abs(seen.x) / (-seen.z * w))
      }
    }
    room = foes.length > 1 ? clamp(room + dt * (edge > 0.84 ? 1.2 + (edge - 0.84) * 7 : edge < 0.68 ? -0.7 : 0), 0, 1.3) : 0
    const war = duel.active && !!duel.battle
    wide = follow(wide, war ? 3.1 : foes.length > 1 ? Math.min(3.1, clamp(0.55 + (spread - 2.2) * 0.3, 0.4, 2.3) + room) : 0, war ? 8 : 3.4)
    swing = follow(swing, close * 0.46 * way, 6)
    // See the feet of the second rank without lifting the lens during a pursuit.
    crowd = follow(crowd, (war ? 1 : clamp((foes.length - 1) / 3)) * (1 - track.tracking), war ? 8 : 4.1)
    const reach = war ? (camera.aspect < 1 ? 5.2 : 2.9) : 0.84
    track.zoom += (wide + reach * crowd) * (1 - (war ? 0.23 : 0.7) * close) - 0.74 * close
    track.height -= 0.13 * close
    track.tilt += 0.055 * Math.min(1, wide) + 0.27 * crowd - 0.05 * close
    // Keep both the feet of the hero and the crest of a flying rank in frame.
    const high = war && !quiet ? duel.battle.army.airborne * (1 - track.tracking) : 0
    lift = follow(lift, high, high > lift ? 9 : 4)
    track.zoom += 2.8 * lift
    track.height += 1.36 * lift
    track.tilt -= 0.061 * lift
    track.swing = swing
    age += dt
    if (quiet || war || !duel.active || duel.paused || duel.surging) impulse = 0
    if (impulse && age < .56 && foes.length === 1 && !foes[0].beast?.factor && track.framing > 0) {
      const t = age / .56
      const weight = impulse * track.framing * (1 - track.tracking) * (1 - .75 * close) * clamp(camera.aspect / 1.38)
      const push = weight * sin(Math.PI * Math.sqrt(t)) ** 2
      const pass = weight * sin(Math.PI * t) ** 2
      // Lead with the lens, then arc behind the shoulder as the body recoils.
      // Walls and headroom are resolved after this pass.
      track.zoom -= .58 * push
      track.tilt -= .112 * push
      track.swing += .29 * pass * pivot
      track.height -= .062 * pass
    }
    return track
  }
  return {
    slow, clock, pace: (dt) => clock(dt) / dt, update, frame, gesture, rumble, sound,
    get scale() { return scale },
    dispose() {
      stop()
      stars.dispose()
      strokes.dispose()
    },
  }
}
