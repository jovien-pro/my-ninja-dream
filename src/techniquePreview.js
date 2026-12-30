import { MeshBasicMaterial } from 'three'
import { byArt } from './arts.js'
import { ninjutsu } from './ninjutsu.js'
import { physics } from './motion.js'
import { Batch, V, WOOD, seedGeometry, clamp, mix } from './geo.js'
import { impactStrength, impactDamage } from './impactStrength.js'
import { previewStage } from './previewStage.js'

const noop = () => {}
const silent = { swing: noop, bell: noop, focus: noop, breakage: noop, hit: noop, step: noop, trail: noop }
const keys = new Set()

// Distances describe a demonstration setup, never a new combat range.
// Wider formations are viewed over the shoulder to reveal every projectile.
function framing(a, actor) {
  const close = a.kind === 'strike' || a.id === 'kata'
  const copies = a.copies && (!a.personal || a.kind === 'clone')
  const spread = ['fan', 'arc', 'pair'].includes(a.pattern)
  const solo =
    ['heal', 'guard', 'wall', 'mode', 'clone'].includes(a.kind) ||
    (!a.personal && (a.group === 4 || ['recall', 'mass', 'clone', 'choir', 'change'].includes(a.id)))
  const giant = a.label?.includes('susano')
  const frogs = !a.personal && a.group === 5 && !solo
  const area = a.kind === 'burst' || a.id === 'steam'
  const reverse = a.id === 'swap'
  const dash = reverse || a.kind === 'blink'
  const size = actor.beast?.eye || 1.6
  const beast = !!actor.beast?.factor
  const radius = a.radius || 0
  let distance = 7.4 + Math.min(7, radius * 0.62)
  if (solo) distance = 0
  else if (close) distance = Math.min(2.55, a.range * 0.83)
  else if (a.pattern === 'contact' || a.swap) distance = 6.7
  else if (dash) distance = 10
  else if (area) distance = 0.7 * radius
  else if (frogs) distance = 12
  else distance = Math.max(distance, size * 1.51)
  const origin = reverse ? -distance * 0.5 : distance * 0.5
  const width = Math.max(
    6,
    distance * 1.37 + 1.5,
    distance + radius * 1.54,
    copies ? 4 + a.copies * 1.42 : 0,
    spread ? a.count * 2.71 || 11 : 0,
    giant ? 11 : 0,
    area ? radius * 2.55 : 0,
    size * (beast ? 3.9 : 2.52),
  )
  const height = Math.max(
    3.55,
    size * 1.98,
    1.55 * radius,
    a.pattern === 'arc' ? 10 : 0,
    giant ? 7.7 : 0,
    frogs ? 13 : 0,
    a.id === 'baryon' ? 5.3 : 0,
    beast ? size * 2.87 : 0,
    copies ? 5 : 0,
    a.kind === 'summon' ? 5.75 : 0,
    a.storm ? radius * 2.25 : 0,
  )
  const angle = copies && solo ? -1.32 : spread || copies || area ? 1.04 : solo || beast ? -0.58 : 0.39
  const center = V(0, Math.max(1.09, height * 0.32, distance * 0.095), beast ? size * 0.37 : 0)
  const length = a.label === 'sarcophage de sable' ? a.duration + .38 : frogs
    ? 3.78
    : a.kind === 'summon'
      ? 5.35
      : a.mirrors
        ? 2.34
        : a.size
          ? 1.64 + a.windup + distance / a.speed + 0.09 * (a.count || 0)
          : 1.99
  const closeUp = !beast && (a.breath || (copies && solo))
  return { distance, origin, center, width, height, angle, solo, reverse, length, spread, copies, closeUp }
}

function demonstration(stage, makeActor) {
  const { light, target, scene, camera } = stage
  const { u } = light
  const sim = physics([])
  const goal = V()
  let actor, alternate, art, plan, elapsed, cast, recoil, followup
  const result = document.getElementById('previewResult')
  const point = V()
  let shownAt, subject, damage, hits
  function report(message, where = sim.p) {
    shownAt = elapsed
    subject = where
    result.textContent = message
    result.hidden = false
  }
  function feedback() {
    if (result.hidden) return
    const age = elapsed - shownAt
    if (age > 1.16) {
      result.hidden = true
      return
    }
    point.copy(subject)
    point.y +=
      subject === sim.p
        ? (actor.beast?.eye || 1.65) + 0.43
        : 2.3 + Math.min(plan.height * 0.18, (art.radius || 0) * 0.35)
    point.project(camera)
    result.style.left = clamp((point.x + 1) * 50, 23, 77) + '%'
    result.style.top = clamp((1 - point.y) * 50 - 9 * age, 19, 84) + '%'
    result.style.opacity = clamp((1.16 - age) * 3.8)
  }
  // Only the training post and the backstop can be struck here. No callback
  // references the world's damage grid, duel, inventory, audio or stamina.
  const backstop = new Batch()
  backstop.face(V(-22, 0), V(22, 0), V(22, 8), V(-22, 8), 0x96542d, WOOD)
  light.mat = new MeshBasicMaterial()
  backstop.mesh(light.staticWorld, light.mat)
  light.enemy = () => (target.visible ? target.position : null)
  light.casterBeast = () => actor?.beast
  light.onImpact = (q, r, power) => {
    if (!target.visible) return
    point.copy(target.position).setY(clamp(q.y, 0.34, 1.55))
    const strength = impactStrength(Math.max(0, q.distanceTo(point) - 0.34), r, power)
    if (!strength) return
    recoil = 1
    damage += impactDamage(r, strength)
    hits++
    report((hits > 1 ? hits + ' coups · ' : '') + '−' + damage + ' PV', target.position)
  }
  light.duel = {
    position: target.position,
    impact: light.onImpact,
    heal(n) {
      if (n >= 1) report('+' + n + ' PV')
    },
    bind(seconds) {
      if (!art.swap) report('Entrave · ' + seconds.toLocaleString('fr-FR') + ' s', target.position)
    },
    shield(seconds, reduction, reflect) {
      report(reflect ? 'Renvoi' : reduction === 1 ? 'Protection' : 'Dégâts −80 %')
    },
  }
  light.faceAfterWarp = noop
  const spell = ninjutsu({
    scene,
    light,
    sim,
    env: {},
    boards: [],
    audio: silent,
    notify: noop,
    restore(n) {
      if (n >= 1 && art.id === 'recall') report('+' + n + ' chakra')
    },
    sharedTerrain: { version: 0, terrain: () => 0, excised: () => false, hit: () => true },
    damage: () => true,
    change() {
      alternate ??= makeActor(light, true)
      actor.root.visible = false
      ;[actor, alternate] = [alternate, actor]
      actor.root.visible = true
    },
  })
  function discard(body) {
    if (!body) return
    if (body.dispose) body.dispose()
    else {
      body.root.removeFromParent()
      body.root.traverse((node) => node.geometry?.dispose())
    }
  }
  function stop() {
    spell.clear()
    discard(actor)
    discard(alternate)
    actor = alternate = null
  }
  function launch(a) {
    cast = spell.cast(a, actor, 0, 0, null, true, goal)
  }
  function start(a) {
    spell.clear()
    if (alternate && art?.id === 'change' && !actor.original) {
      actor.root.visible = false
      ;[actor, alternate] = [alternate, actor]
    }
    if (!actor) {
      actor = makeActor(light)
      actor.original = true
    }
    art = a
    plan = framing(a, actor)
    result.hidden = true
    damage = hits = elapsed = recoil = cast = u.flare.value.w = u.time.value = 0
    sim.setBody(actor.beast, actor.scale)
    sim.reset(V(0, 0, plan.origin), 0)
    actor.root.visible = true
    actor.root.position.copy(sim.p)
    actor.reset(0)
    target.visible = !plan.solo && !plan.reverse && (a.kind !== 'blink' || a.swap)
    target.position.set(0, 0, -plan.distance * 0.5)
    target.rotation.x = 0
    goal.copy(target.position).setY(1.1)
    if (plan.solo || plan.reverse) goal.z = plan.origin - 6
    light.staticWorld.position.z = target.position.z - 0.48
    light.staticWorld.visible = !!a.size && a.pattern !== 'contact'
    u.footprint.value = Math.max(1, actor.beast?.radius || 0)
    for (let i = 0; i < 4; i++) animate(1 / 60)
    if (a.id === 'recall') {
      launch(byArt.get('clone'))
      followup = 0.71
    } else {
      launch(a)
      followup = a.mark ? 1.04 : Infinity
    }
  }
  function animate(dt) {
    const state = sim.step(dt, keys, 0, silent, silent, elapsed)
    state.combat = true
    actor.root.position.copy(sim.p)
    light.release = spell.pose
    actor.animate(elapsed, dt, state, cast, spell.pose?.yaw ?? state.facing, sim.floor, false, spell.pose)
    cast -= dt
  }
  function advance(dt) {
    elapsed += dt
    u.time.value = elapsed
    u.flare.value.w *= Math.exp(-dt * 9)
    if (elapsed >= followup) {
      launch(art)
      followup = Infinity
    }
    animate(dt)
    spell.update(dt, actor, 0, actor.scale < 0.9, 100)
    recoil *= Math.exp(-dt * 5)
    target.rotation.x = -0.52 * recoil * Math.cos((16 * Math.log(Math.max(0.001, recoil))) / 5)
    u.hero.value.copy(sim.p)
  }
  const focus = V()
  function display(dt, reduced) {
    if (elapsed + dt >= plan.length) start(art)
    const steps = Math.ceil(dt * 60)
    for (let i = 0; i < steps; i++) advance(dt / steps)
    const height = plan.spread || plan.copies ? 0.33 : 0.22
    // Keep the hands legible in the small viewport. Ease out to the full
    // trajectory or clone formation as the final seal breaks.
    if (art.partner) {
      // Start on both faces and the shared orb. Clear the lane just
      // as the double disperses, so the entire dash stays in frame.
      const t = clamp((elapsed / art.windup - 0.73) / 0.31)
      const x = t * t * (3 - 2 * t)
      const scale = actor.scale
      focus.set(0.48 * scale, 1.31 * scale, plan.origin - 0.29 * scale).lerp(plan.center, x)
      stage.draw(
        mix(2.12 * scale, plan.width, x),
        mix(1.36 * scale, plan.height, x),
        mix(-1.51, -0.14, x),
        mix(0.16, height, x),
        focus,
      )
    } else if (plan.closeUp && !reduced) {
      const t = art.breath ? clamp((elapsed - art.windup + 0.064) / 0.245) : clamp((elapsed - 0.147) / 0.3)
      const x = t * t * (3 - 2 * t)
      const scale = actor.scale
      focus.set(0, 1.349 * scale, plan.origin - 0.31 * scale).lerp(plan.center, x)
      const angle = art.breath ? mix(-1.06, -0.25, clamp(elapsed / art.windup) ** 3) : -1.28
      stage.draw(
        mix(1.63 * scale, plan.width, x),
        mix(1.05 * scale, plan.height, x),
        mix(angle, plan.angle, x),
        mix(0.025, height, x),
        focus,
      )
    } else stage.draw(plan.width, plan.height, plan.angle, height, plan.center)
    feedback()
    return elapsed / plan.length
  }
  function peak() {
    if (art.partner) return art.windup * 0.7
    if (art.breath && art.kind === 'beam') return art.windup + 0.19
    if (plan.solo) return plan.copies ? 1.23 : art.id === 'recall' ? 0.85 : 0.49
    if (art.pattern === 'contact') return 0.33
    if (art.size) return art.windup + plan.distance / art.speed + (art.count || 0) * 0.045 + 0.13
    return art.kind === 'summon' || art.group === 5 ? 0.96 : art.mirrors || art.mark ? 0.8 : 0.32
  }
  function pace() {
    if (art.partner && elapsed < art.windup + 0.36) return elapsed < art.windup ? 0.79 : 0.5
    if (art.breath && elapsed < art.windup + 0.245) return elapsed < art.windup - 0.07 ? 0.41 : 0.21
    if (plan.closeUp && elapsed < 0.48) return 0.24
    if (plan.length > 3) return 0.85
    if (art.size && elapsed < art.windup + plan.distance / art.speed + 0.16) return 0.29
    return elapsed < 0.48 ? 0.38 : 0.68
  }
  return { start, stop, display, peak, pace }
}

export function techniquePreview({ rock, makeActor }) {
  const canvas = document.getElementById('artCanvas')
  const pause = document.getElementById('pausePreview')
  const replay = document.getElementById('replayPreview')
  const meter = document.getElementById('previewProgress')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let stage, demo, selected, running, dirty, failed
  function playback(value) {
    running = value
    const name = value ? 'Mettre l’aperçu en pause' : 'Lire l’aperçu'
    pause.title = name
    pause.setAttribute('aria-label', name)
    pause.classList.toggle('paused', !value)
  }
  function show(a) {
    if (a === selected) return
    selected = a
    dirty = true
    playback(!motion.matches)
  }
  pause.onclick = () => playback(!running)
  replay.onclick = () => {
    dirty = true
    playback(true)
  }
  function stop() {
    selected = null
    if (demo) demo.stop()
  }
  // Draw only from the game's existing pause branch. Rapid keyboard browsing
  // coalesces into one launch, and returning to play leaves no second RAF.
  let localSeed = 1289
  function frame(dt) {
    if (!selected || failed || !canvas.clientWidth) return
    const saved = seedGeometry(localSeed)
    try {
      if (!stage) {
        stage = previewStage(canvas, rock)
        demo = demonstration(stage, makeActor)
      }
      const resized = stage.resize()
      if (!dirty && !running && !resized) return
      if (dirty) demo.start(selected)
      const delta = running ? dt * demo.pace() : dirty ? demo.peak() : 0
      const progress = demo.display(delta, motion.matches)
      dirty = false
      meter.style.transform = 'scaleX(' + progress + ')'
    } catch (error) {
      console.error('Aperçu de la technique', selected.id, error)
      failed = true
      canvas.parentElement.hidden = true
    } finally {
      localSeed = seedGeometry(saved)
    }
  }
  return { frame, show, stop }
}
