import * as T from 'three'
import { V, clamp, sin, cos } from './geo.js'

import { strikeFor } from './combos.js'
import { bladeString, isBlade } from './bladeChains.js'
import { ease, overlap, spinAt } from './strikeMotion.js'
import { flinch } from './saga/melee/flinch.js'

// A strip spanning successive guard and tip positions. Each slice fades
// in seconds, so the blade leaves the same short arc at 30 and 120 Hz.
// It is drawn like a brush stroke: one bright line where the edge passed, a few
// hairs of light behind it, and nothing over the body that is being cut.
function ribbon(scene) {
  const size = 36
  const samples = Array.from({ length: size }, () => ({ a: V(), b: V(), age: 0, speed: 0 }))
  const geometry = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(size * 6), 3).setUsage(T.DynamicDrawUsage)
  const strokes = new T.BufferAttribute(new Float32Array(size * 6), 3).setUsage(T.DynamicDrawUsage)
  const indices = []
  for (let k = 2; k < 2 * size; k += 2) indices.push(k - 2, k - 1, k, k, k - 1, k + 1)
  geometry.setIndex(indices)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('stroke', strokes)
  const mesh = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { dye: { value: new T.Color() }, steel: { value: 1 }, heat: { value: 0 } },
      vertexShader: 'attribute vec3 stroke; varying vec3 s; void main(){ s=stroke; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `
        varying vec3 s; uniform vec3 dye; uniform float steel, heat;
        // A glint stays a fine line even when the blade is nearly edge-on.
        float strand(float v, float width, float pixel){
          float w=max(width,pixel);
          return (1.-smoothstep(w*.27,w,abs(v)))*width/w;
        }
        void main(){
          float v=s.x, age=s.y, left=1.-age;
          vec3 colour;
          if (steel>.5) {
            // Narrow towards the point with age. The oldest part of the cut
            // cools from white gold to the blade's own colour.
            float pixel=min(.21,.76*fwidth(v));
            float w=(.6+.4*s.z+.17*heat)*left;
            float rim=.98-.062*w, x=v-rim;
            float core=strand(x,.032*w,pixel+.0001);
            float outside=strand(x+.018*w,.102*w,pixel+.0001);
            float inner=strand(x+.23*w,.013*w,pixel+.0001);
            float hair=strand(x+.36*w,.007*w,pixel+.0001);
            float smoke=smoothstep(-.44*w-.001,0.,x)*(1.-smoothstep(0.,.08,x));
            vec3 gold=vec3(3.95,3.33,2.52);
            vec3 edge=dye*(.13*smoke+.84*outside+.85*inner+.56*hair);
            colour=(edge+gold*core*(.88+.48*heat)*left)*s.z*left;
          } else {
            float line=smoothstep(0.,.55,v)*(1.-smoothstep(.45,1.,v));
            colour=(dye*line*.7+(dye*.6+.4)*pow(line,5.)*.7)*left*left;
          }
          gl_FragColor=vec4(colour,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  )
  mesh.visible = mesh.frustumCulled = false
  mesh.material.forceSinglePass = true
  scene.add(mesh)
  let count = 0
  const mid = V(),
    base = V(),
    tip = V(),
    from = V(),
    to = V()
  const turn = new T.Quaternion(),
    step = new T.Quaternion()
  let owner = null, lifetime = .148
  function update(blade, dt, dye, sword, move) {
    if (!count && !blade) return
    for (let i = 0; i < count; i++) samples[i].age += dt
    while (count && samples[0].age > lifetime) {
      samples.push(samples.shift())
      count--
    }
    if (blade) {
      // A new stroke should never join the disappearing ribbon of the
      // opposite fist or the previous cut across the fighter's chest.
      if (owner !== blade) {
        count = 0
        const heat = !sword ? 0 : move.edgeEnd ? 1 :
          move.heavy || move.kind === 'heavy' || move.turn ? .72 : move.edge ? .45 : .16
        lifetime = sword ? (move.action === 'jab' ? .096 : .117 + .073 * heat) : .148
        const ink = mesh.material.uniforms
        ink.dye.value.setRGB(dye[0], dye[1], dye[2])
        ink.steel.value = +!!sword
        ink.heat.value = heat
      }
      blade.updateWorldMatrix(true, false)
      if (sword) {
        base.set(0.112, 0, 0)
        tip.set(blade.userData.tip ?? 1.046, 0, 0)
      } else {
        base.set(0, -0.074, 0.042)
        tip.set(0, 0.085, -0.132)
      }
      base.applyMatrix4(blade.matrixWorld)
      tip.applyMatrix4(blade.matrixWorld)
      const last = samples[count - 1]
      const speed = sword && last ? clamp(tip.distanceTo(last.b) / Math.max(.002, dt) / 11, .26, 1) : 1
      // Trace a rotating segment between rendered frames. Linear tip
      // interpolation would cut through the arm in a fast 30 Hz reversal.
      let slices = last ? clamp(Math.round(dt * 120), 1, 6) : 1
      if (last && (sword || slices > 1)) {
        from.subVectors(last.b, last.a)
        to.subVectors(tip, base)
        turn.setFromUnitVectors(mid.copy(from).normalize(), to.normalize())
        // A fast spin needs more samples than a travelling thrust even at
        // the same frame rate. Each interpolated slice is a rigid segment.
        if (sword) slices = Math.max(slices, Math.min(7, Math.ceil(Math.acos(clamp(turn.w)) * 8)))
      }
      for (let j = 1; j <= slices; j++) {
        if (count === size) {
          samples.push(samples.shift())
          count--
        }
        const q = samples[count++],
          t = j / slices
        q.age = dt * (1 - t)
        q.speed = speed
        if (j === slices) {
          q.a.copy(base)
          q.b.copy(tip)
        } else {
          q.a.lerpVectors(last.a, base, t)
          q.b.copy(from).applyQuaternion(step.identity().slerp(turn, t)).add(q.a)
        }
      }
    }
    owner = blade
    mesh.visible = count > 1
    if (!mesh.visible) return
    for (let i = 0; i < count; i++) {
      const { a, b, age, speed } = samples[i]
      positions.setXYZ(i * 2, a.x, a.y, a.z)
      positions.setXYZ(i * 2 + 1, b.x, b.y, b.z)
      // The oldest slice is already gone, so the stroke starts from a point.
      const spent = i ? Math.min(1, age / lifetime) : 1
      strokes.setXYZ(i * 2, 0, spent, speed)
      strokes.setXYZ(i * 2 + 1, 1, spent, speed)
    }
    geometry.setDrawRange(0, 6 * (count - 1))
    for (const attr of [positions, strokes]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, count * 6)
      attr.needsUpdate = true
    }
  }
  return {
    update,
    clear() {
      count = 0
      owner = null
      mesh.visible = false
    },
  }
}

const trails = {
  sword: [0.56, 1.04, 1.56],
  twins: [1, 0.62, 0.22],
  heavy: [0.87, 0.76, 1.18],
  wind: [0.66, 1.3, 1.08],
  hook: [1.47, 0.19, 0.16],
  pole: [1, 0.86, 0.54],
  morph: [1.44, 0.16, 0.098],
  claws: [0.26, 0.94, 1.5],
  knife: [0.75, 1, 1.18],
  ink: [0.32, 0.37, 0.69],
  sand: [1.4, 0.74, 0.22],
  puppet: [0.29, 0.85, 1.62],
  sun: [1.9, 0.48, 0.033],
  smash: [1.46, 0.56, 0.73],
  palm: [0.21, 1.07, 1.45],
  kick: [0.63, 1.35, 0.39],
  fist: [0.96, 0.6, 0.35],
  fang: [1.13, 0.77, 0.53],
  fox: [1.89, 0.44, 0.06],
}
const bare = { key: 'armor', drawn: true }
// No weapon goes through the ground, whatever its length and whatever the pose: the
// wrist gives way, just enough for the point to run along it, and the other hand stays
// on the handle. The animation rebuilds all of it on every frame; a weapon already
// clear of the ground is left alone.
const point = V(), pivot = V(), reach = V(), hinge = V(), spare = V(), shoulder = V(), elbow = V(), palm = V(), goal = V()
const lift = new T.Quaternion(), above = new T.Quaternion(), bend = new T.Quaternion(), local = new T.Quaternion()
const supportTurn = new T.Quaternion(), held = new T.Quaternion()
const at = (node, out) => out.setFromMatrixPosition(node.matrixWorld)
// Turn a node by a rotation given in the world.
function turnBy(node, rotation) {
  node.parent.getWorldQuaternion(above)
  node.quaternion.premultiply(local.copy(above).invert().multiply(rotation).multiply(above))
  node.updateWorldMatrix(false, true)
}
// Bring a wrist to a place of the world with the shoulder and the elbow only.
function reachFor(limb, place, weight) {
  const { arm, wrist } = limb, fore = wrist.parent
  at(arm, shoulder)
  at(fore, elbow)
  at(wrist, palm)
  const a = shoulder.distanceTo(elbow), b = elbow.distanceTo(palm)
  const now = shoulder.distanceTo(palm), target = shoulder.distanceTo(place)
  const d = T.MathUtils.lerp(target, clamp(target, Math.abs(a - b) + 0.01, a + b - 0.004), weight)
  const open = (x) => Math.acos(clamp((a * a + b * b - x * x) / (2 * a * b), -1, 1))
  hinge.subVectors(elbow, shoulder).cross(spare.subVectors(palm, elbow))
  if (hinge.lengthSq() > 1e-8) turnBy(fore, bend.setFromAxisAngle(hinge.normalize(), open(now) - open(d)))
  at(wrist, palm)
  turnBy(arm, bend.setFromUnitVectors(palm.sub(shoulder).normalize(), spare.subVectors(place, shoulder).normalize()))
}
export function clearGround(actor, floor) {
  const root = actor?.root, limbs = actor?.rig?.limbs
  if (!root || !limbs) return
  let moved = false
  for (const [weapon, side] of [[actor.blade, 1], [actor.offhand, 0]]) {
    const limb = limbs[side]
    if (!weapon?.visible || !limb?.wrist) continue
    weapon.updateWorldMatrix(true, false)
    point.set(weapon.userData.tip ?? 1.046, 0, 0).applyMatrix4(weapon.matrixWorld)
    if (point.y > root.position.y + 0.5) continue
    const level = Math.min(floor ? floor(point.x, point.z, 0.02, root.position.y) : root.position.y, root.position.y + 0.4) + 0.03
    if (!(point.y < level)) continue
    limb.wrist.updateWorldMatrix(true, false)
    reach.subVectors(point, at(limb.wrist, pivot))
    const length = reach.length()
    reach.divideScalar(length)
    const up = clamp((level - pivot.y) / length, -1, 1), angle = Math.asin(up) - Math.asin(clamp(reach.y, -1, 1))
    if (!(angle > 0.001)) continue
    // The point keeps its heading, unless it was almost straight down: there, a heading
    // means nothing, and it opens outwards, in front, instead of flipping over.
    const flat = Math.hypot(reach.x, reach.z), s = side ? 1 : -1, yaw = root.rotation.y, sy = sin(yaw), cy = cos(yaw)
    const aside = 0.7 * (1 - flat) * clamp(angle / 0.35)
    goal.set(reach.x + aside * (0.7 * s * cy - 0.7 * sy), 0, reach.z + aside * (-0.7 * s * sy - 0.7 * cy))
    if (goal.lengthSq() < 1e-6) goal.set(-sy, 0, -cy)
    goal.setLength(Math.sqrt(1 - up * up)).setY(up)
    lift.setFromUnitVectors(reach, goal)
    // Ease the support hand off the handle. A binary grip made the wrist
    // jump by almost a radian when a falling blade skimmed the ground.
    const other = limbs[1 - side]
    let support = 0
    if (other?.wrist && !actor.offhand) {
      other.wrist.updateWorldMatrix(true, false)
      at(other.wrist, goal)
      weapon.worldToLocal(spare.copy(goal))
      const tip = weapon.userData.tip ?? 1.046
      support = ease(0.26, 0.08, Math.hypot(spare.y, spare.z)) * ease(0.6, 0.4, spare.x / tip)
      if (support) {
        supportTurn.identity().slerp(lift, support)
        goal.sub(pivot).applyQuaternion(supportTurn).add(pivot)
      }
    }
    let own = weapon.parent
    while (own && own !== limb.wrist) own = own.parent
    if (!own) {
      at(weapon, point).sub(pivot).applyQuaternion(lift).add(pivot)
      turnBy(weapon, lift)
      weapon.position.copy(weapon.parent.worldToLocal(point))
    }
    turnBy(limb.wrist, lift)
    if (support) {
      other.wrist.getWorldQuaternion(held).premultiply(supportTurn)
      reachFor(other, goal, support)
      other.wrist.quaternion.copy(other.wrist.parent.getWorldQuaternion(above).invert().multiply(held))
    }
    moved = true
  }
  if (moved) actor.refit?.()
}

export function swordplay({
  scene,
  sim,
  spell,
  trace,
  duel,
  audio,
  env,
  boards,
  fx,
  getFighter = () => bare,
  leadIn = 0,
}) {
  const trail = ribbon(scene),
    offhand = ribbon(scene)
  const p = sim.p
  let pose = null,
    specialMove = null,
    queued = 0,
    next = 0,
    chain = 0,
    grace = 0,
    lastState = null,
    lastAir = false
  function chooseMove(chained, sprint) {
    if (specialMove) return specialMove
    const { key, drawn, air: airborne } = getFighter()
    // A buffered third strike still resolves when the previous spin
    // touches down just before the next animation starts.
    const air =
      (chained && lastAir && next === 2) ||
      (airborne ?? !!(lastState && !lastState.grounded && !lastState.climb))
    const running = sprint || lastState?.dash > 0 || lastState?.velocity > 6.8
    const index = (chained || grace > 0) && lastAir === air ? next : 0
    const source = strikeFor(key, drawn, index, air, running)
    if (!duel.prepare || air || !isBlade(source)) return source
    const follow = chain && (chained || grace > 0) && !lastAir
    const returning = follow && (index ? chain === 2 : chain === 1)
    const move = bladeString(key, source, index, returning)
    move.repeating = chained && !!chain
    return move
  }
  function begin(yaw, pitch, prior = null, sprint = false) {
    const counter = !prior && !specialMove && sim.grounded && duel.counter?.()
    const move = prior?.nextMove ?? chooseMove(!!prior, sprint || counter)
    specialMove = null
    if (prior?.onBeat && !move.air && (move.edgeChain || move.edgeLink || move.edgeEnd)) {
      move.precise = true
      move.damage = Math.round(move.damage * 1.24)
    }
    if (counter) {
      move.name = 'Riposte · ' + move.name
      move.counter = true
      move.damage += 5
      move.duration *= 0.9
    }
    if (spell?.meleeBoost) move.damage = Math.round(move.damage * spell.meleeBoost)
    yaw = duel.prepare?.(move, yaw) ?? yaw
    pose = { ...move, sword: true, yaw, pitch, phase: 0, spin: 0, leadIn: prior ? 0 : leadIn }
    if (prior?.nextMove && prior.kind === move.kind) {
      // Keep just one neighbour. A continuous stream of attacks must not
      // retain each previous combo, or introduce a cycle in saved poses.
      const { previous, nextMove, ...outgoing } = prior
      pose.previous = outgoing
    }
    lastAir = move.air
    chain = move.edgeChain || 0
    next = pose.step % pose.total
    sim.face(yaw)
  }
  function link(pitch) {
    if (!pose || !(pose.edgeChain || pose.edgeLink) || pose.phase >= .84) return
    // A fresh input on a landed cut sharpens the next strike. Pre-buffering
    // a whole string or continuing to hold the button keeps the regular beat.
    if (pose.confirmed && !queued) pose.onBeat = true
    if (pose.phase >= overlap && !pose.nextMove) {
      pose.linkAt = pose.phase
      pose.nextMove = { ...chooseMove(true, false), phase: 0, pitch }
    }
  }
  function press(yaw, pitch, sprint = false) {
    // Limit buffered gestures. A flurry of taps can chain a full combo, but
    // can't leave the player fighting for seconds after changing focus.
    if (pose) {
      link(pitch)
      queued = Math.min(3, queued + 1)
    }
    else begin(yaw, pitch, null, sprint)
  }
  // Someone else chose the gesture: a branch of the player, an opponent's plan.
  function play(yaw, pitch, move) {
    specialMove = move
    if (!pose) begin(yaw, pitch)
    else {
      // The last ordinary cut leads into the spin. Reserve its knockback
      // for that spin when the player committed before the contact frame.
      pose.intoSpin = move.branch === 'whirl'
      if (move.branch && !move.assault) link(pitch)
      if (pose.nextMove) pose.nextMove = { ...move, phase: 0, pitch }
      queued = 1
    }
    return pose
  }
  function special(yaw, pitch, down = false) {
    const { key, drawn } = getFighter()
    if (pose?.launcher || pose?.dive || specialMove) return false
    const base = strikeFor(key, drawn, down ? 2 : 0, down, false)
    specialMove = down
      ? base
      : {
          ...base,
          launcher: true,
          action: base.armed ? 'rise' : 'punch',
          name: base.armed ? 'Coupe ascendante' : 'Frappe ascendante',
          swing: 0,
          step: 1,
          total: 1,
          turn: 0,
          dive: false,
          damage: 12,
          duration: 0.425,
          range: Math.max(2.48, base.range),
          height: 1.28,
          arc: 0.36,
        }
    if (pose) {
      // An explicit branch takes precedence over auto-repeat on a held button.
      if (pose.nextMove) pose.nextMove = { ...specialMove, phase: 0, pitch }
      queued = 1
    }
    else begin(yaw, pitch)
    return true
  }
  function contact(strike) {
    const { swing, yaw, pitch, air, kind, armed, range, arc, dive } = strike
    const origin = V(p.x, p.y + (kind === 'fang' ? 0.76 : 1.12), p.z)
    if (dive && lastState?.grounded) {
      fx.burst(V(p.x, p.y + 0.083, p.z), 1, 38)
      audio.hit()
    }
    const hits = duel.tally?.hits
    const target = duel.cut(swing, yaw, strike)
    if (duel.tally?.hits > hits) strike.confirmed = true
    const clang = () =>
      armed && kind !== 'wind' && kind !== 'ink' && kind !== 'puppet' ? audio.clang() : audio.hit()
    if (target) {
      if (!duel.impactAudio) clang()
      return
    }
    const reach = range - (swing === 2 ? 0.25 : 0.27)
    if (env.leaf)
      for (const board of boards) {
        const offset = board.position.clone().sub(origin)
        if (
          !board.visible ||
          offset.length() > reach + 0.51 ||
          -sin(yaw) * offset.x - cos(yaw) * offset.z < Math.min(0.51, arc) * offset.length()
        )
          continue
        if (trace(origin, board.position, true)) continue
        spell.hitTarget(board)
        fx.burst(board.position, 1, 24)
        clang()
        return
      }
    // Sweep from the chest outwards, including the low end of the cut.
    // The nearest obstruction wins, even with another wall behind it.
    let hit = null,
      best = Infinity
    const down = clamp(pitch - 0.07 + (air ? 0.18 : 0), -0.63, 1.09)
    const rays = [
      [0, down],
      [-0.43, down - 0.15],
      [0.43, down + 0.12],
      [0, Math.max(down, 0.51)],
    ]
    if (strike.turn) for (let i = 1; i < 8; i++) rays.push([(i * Math.PI) / 4, down])
    if (dive) rays.push([0, 1.11], [0, 1.48])
    for (const [delta, incline] of rays) {
      const d = yaw + delta
      const end = V(-sin(d) * cos(incline), -sin(incline), -cos(d) * cos(incline))
        .multiplyScalar(reach)
        .add(origin)
      const q = trace(origin, end, true)
      if (!q) continue
      const dist = origin.distanceToSquared(q)
      if (dist < best) {
        best = dist
        hit = q
      }
    }
    if (hit) {
      // Only a heavy finisher or a weapon can break masonry. A bare punch,
      // brush or fine needle still lands audibly on the surface.
      const power =
        kind === 'sun'
          ? 1
          : kind === 'heavy' || kind === 'fox'
            ? 1.26
            : kind === 'smash'
              ? 1.05
              : armed
                ? 0.77
                : 0.45
      const crush = kind === 'smash' || kind === 'fox' || dive
      if (crush || (armed && !['knife', 'ink', 'claws'].includes(kind))) {
        spell.impact(hit, [0.67, 0.82, 1.13][swing] * power, [0.42, 0.51, 0.72][swing] * power, 'blade')
      } else fx.burst(hit, 0, 8)
      clang()
    }
  }
  function update(dt, yaw, pitch, state, held = false) {
    lastState = state
    if (!pose) {
      grace = Math.max(0, grace - dt)
      return
    }
    sim.face(pose.yaw)
    const old = pose.phase
    // A confirmed string cuts only the recovery. The wind-up, contact frame
    // and a lone swing keep their timing, even on a frame crossing both.
    const rate = pose.chainRate ?? 1
    const elapsed = old * pose.duration + dt * rate
    pose.phase = Math.min(1, elapsed / pose.duration)
    if (
      pose.dive &&
      !duel.pursuing &&
      pose.phase > 0.136 &&
      old < 0.45 &&
      state &&
      !state.grounded &&
      !state.climb
    ) {
      // The hit should land with the feet. Stop holding the pose during
      // very high drops and let a new jump or dash interrupt the plunge.
      pose.fallTime = (pose.fallTime || 0) + dt
      if (pose.fallTime <= 0.78 && !state.dash && !(pose.diving && state.jumping)) {
        sim.dive?.()
        pose.phase = Math.min(pose.phase, 0.42)
        pose.diving = true
      }
    }
    // Commit at the beginning of recovery. A jump before this point
    // switches to the airborne sequence. Late inputs still follow through
    // guard rather than changing direction midway through the recovery.
    // Sample a held key or button on this same clock. Queue exactly one
    // successor, including when a low frame rate skips over the threshold.
    if (held && !queued && !pose.launcher && !pose.dive && pose.phase >= overlap) queued = 1
    if (queued && old < overlap && pose.phase >= overlap)
      pose.nextMove = { ...chooseMove(true, false), phase: 0, pitch }
    pose.spin = spinAt(pose)
    if (old < 0.21 && pose.phase >= 0.21) {
      if (pose.armed) audio.slash(pose.swing, pose)
      else audio.swing()
    }
    if (old < 0.45 && pose.phase >= 0.45) contact(pose)
    // The player's bout also prepares strikes in the field. The short
    // contact adapters used by the AI must keep their telegraphed timing.
    if (pose && (duel.active || duel.prepare) && pose.phase >= 0.5 && (held || queued) && !pose.air &&
        !pose.assault && !pose.launcher && !pose.finish && !pose.chainRate) {
      pose.chainStart = pose.phase
      // Repeating a held button stays readable to a duellist. Committed taps
      // and the free battle can flow straight into the faster follow-through.
      const repeat = held && !queued && !duel.battle
      pose.chainRate = repeat ? (pose.swing === 2 ? 1.08 : 1.36) :
        pose.branch || pose.swing === 2 ? 1.24 : pose.armed ? 1.6 : 1.44
    }
    if (pose && pose.phase >= 1 - 1e-10) {
      const prior = pose,
        leftover = Math.max(0, elapsed - prior.duration) / rate
      grace = 0.43
      pose = null
      if (queued) {
        queued--
        begin(yaw, pitch, prior)
        pose.spin = spinAt(pose)
      }
      // Consume the remainder once, not an extra frame per move at 30 Hz.
      if (leftover > 1e-9) update(leftover, yaw, pitch, state, held)
    }
  }
  return {
    press,
    play,
    special,
    get branching() { return !!specialMove?.branch },
    get launching() {
      return !!(pose?.launcher || specialMove?.launcher)
    },
    update,
    settle(dt) {
      if (!pose) return null
      pose.nextMove = null
      pose.phase = Math.min(1, pose.phase + dt / pose.duration)
      pose.spin = spinAt(pose)
      if (pose.phase === 1) pose = null
      return pose
    },
    afterPose(player, dt) {
      // A blow taken in the middle of one's own does not take the arm away from it.
      if (duel?.stung) flinch(player, pose ? { ...duel.stung, kind: 'shrug' } : duel.stung)
      clearGround(player, sim.floor)
      const active = pose && pose.phase >= 0.16 && pose.phase < 0.74
      const dye = trails[pose?.kind] || trails.fist
      const edge = player.blade
      const kick = ['kick', 'heel', 'lowkick', 'knee'].includes(pose?.action)
      const index = pose?.action === 'back' || pose?.action === 'left' ? 0 : 1
      const limb = player.rig?.limbs?.[index]
      const contact = pose?.action === 'knee' ? limb?.shin : kick ? limb?.foot : limb?.wrist
      const sword = pose?.armed && !kick
      const main = sword ? (index ? edge : player.offhand || edge) : contact
      trail.update(active ? main : null, dt, dye, sword, pose)
      offhand.update(active && pose.action === 'cross' ? player.offhand : null, dt, dye, true, pose)
    },
    clear() {
      queued = grace = next = chain = 0
      specialMove = pose = lastState = null
      trail.clear()
      offhand.clear()
    },
    shift() {
      trail.clear()
      offhand.clear()
    },
    get pose() {
      return pose
    },
  }
}
