import { capturedStride } from './capturedStride.js'
import { compactShadow } from './renderDetail.js'
import { gapHandoff, applyLeapCapture, leapLeg, leapMotion, setLeapTorso, setPerch, setLeapArm } from './leap.js'
import { turnStep } from './turnStep.js'
import { lastStep, rollSole } from './lastStep.js'
import { travelPose } from './ninjaMotion.js'
import { findStyle, sampleArm } from './armMotion.js'
import { castingBeat, castingTorso, signArm, physicalWindup } from './handSigns.js'
import { airborne, aerialTurn } from './bodyMotion.js'
import { guardBase, styleOf } from './combatStyle.js'
import { movingGuard, pushOff, shuffleStep, weightShift } from './stanceMotion.js'
import { guardSteps } from './guardSteps.js'
import { fitPlayer } from './softSeams.js'
import { bareGuard, bareStrike, coverFace, strikeWeight } from './weapons.js'
import { runningForm, stepArc, walkArc } from './stride.js'
import { bladePose, guideEdge } from './bladePose.js'
import { sunblade } from './sunblade.js'
import { Euler, Quaternion, Vector3, Matrix4 } from 'three'
import { rig } from './garb.js'
import { adventureOutfit } from './adventureOutfit.js'
import { mix, clamp, sin, cos, TAU, PI } from './geo.js'

const ease = (a, b, t) => {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
const follow = (a, b, dt, rate) => mix(a, b, 1 - Math.exp(-dt * rate))
const angle = (a, b) => Math.atan2(sin(b - a), cos(b - a))

// Articulate a two-link leg to meet a moving ankle target. flex is negative
// because the shin folds backwards. foot pitch is specified in world space.
function solveLeg(forward, drop, pitch) {
  const thigh = 0.426,
    tibia = 0.401
  const len = clamp(Math.hypot(forward, drop), 0.112, thigh + tibia - 0.0008)
  const flex = -Math.acos(clamp((len * len - thigh * thigh - tibia * tibia) / (2 * thigh * tibia), -1, 1))
  const hip = Math.atan2(forward, drop) - Math.atan2(tibia * sin(flex), thigh + tibia * cos(flex))
  return [hip, flex, pitch - hip - flex]
}
// Solve the mirrored hand seal once in the chest coordinate system. Elbows
// remain separated while the index fingers meet just in front of the mask.
function sealPose({ arm, s }) {
  const palm = new Quaternion().setFromEuler(new Euler(PI - 0.218, -s * 0.147, 0.133 * s, 'ZXY'))
  return armPose(arm, new Vector3(s * 0.039, 0.421, -0.335), new Vector3(0.69 * s, -0.62, -0.09), palm)
}
export function armPose(arm, target, pole, palm) {
  const axis = new Vector3(0, -1, 0),
    a = 0.304,
    b = 0.267
  const goal = target.sub(arm.position).clampLength(0.065, a + b - 0.0001)
  const length = goal.length()
  const x = (a * a + length * length - b * b) / (2 * length)
  const h = Math.sqrt(Math.max(0, a * a - x * x))
  const elbow = goal
    .clone()
    .setLength(x)
    .add(pole.addScaledVector(goal, -pole.dot(goal) / (length * length)).setLength(h))
  const shoulder = new Quaternion().setFromUnitVectors(axis, elbow.clone().normalize())
  const forearm = new Quaternion().setFromUnitVectors(axis, goal.clone().sub(elbow).normalize())
  const pose = [shoulder, shoulder.clone().invert().multiply(forearm)]
  if (palm) pose.push(forearm.invert().multiply(palm))
  return pose
}
// Bring the knuckles up to the temple. The target follows the skull while
// the elbow stays in chest space, so the wrist tracks a tilted headband.
function adjustBand(arm, skull, scrub, side) {
  const palm = new Quaternion()
    .setFromEuler(new Euler(-2.87, 0.17 * side, 0.238 * side, 'YXZ'))
    .premultiply(skull.quaternion)
  // Match the temple on each head size. The sword hand stays at the
  // hilt on the armored costume, so the opposite cuff comes a bit wider.
  const reach = side < 0 ? .134 : .104 * skull.scale.x
  const target = new Vector3(reach * side, -.024 + .006 * scrub, -.156 + .003 * scrub)
  target.applyQuaternion(skull.quaternion).add(skull.position)
  const pose = armPose(arm, target, new Vector3(.66 * side, -.22, -1.05), palm)
  // Rotate the forearm about its long axis to meet the palm. The inverse
  // twist at the wrist preserves the position and direction of the fingers.
  const twist = 0.72 * Math.atan(pose[2].y / pose[2].w)
  const roll = new Quaternion(0, sin(twist), 0, cos(twist))
  pose[1].multiply(roll)
  pose[2].premultiply(roll.invert())
  return pose
}
// The hilt runs along local -Z. At ease the elbow drops and the
// blade clears the right leg. The free hand stays outside the edge.
function guardPose({ arm, s }, atEase = false) {
  if (s < 0) {
    return armPose(arm, new Vector3(-.278, .307, -.36), new Vector3(-.64, -1, .07),
      new Quaternion().setFromEuler(new Euler(1.86, -.33, -.12, 'YXZ')))
  }
  const target = atEase ? new Vector3(.35, -.039, -.075) : new Vector3(.306, .176, -.329)
  const pole = new Vector3(.64, -.75, .67)
  const z = (atEase ? new Vector3(-.34, .59, .77) : new Vector3(.57, -.52, .66)).normalize()
  const y = atEase ? new Vector3(-.22, .97, .04) : new Vector3(-.23, .42, .94)
  const x = new Vector3().crossVectors(y, z).normalize()
  y.crossVectors(z, x)
  const palm = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
  return armPose(arm, target, pole, palm)
}
// Move the point of the sword out to the side in a low travelling guard.
// Orienting the wrist separately keeps the edge clear of the leading knee.
function lowerBlade(arm, stride, sprint, air, dash) {
  const goal = new Vector3(
    0.394 + 0.1 * air,
    0.004 + 0.051 * stride + 0.189 * sprint + 0.09 * air,
    0.114 + 0.104 * stride + 0.28 * sprint,
  )
  const z = new Vector3(-0.84 - 0.164 * dash, 0.393 + 0.16 * stride, 0.56 - 0.22 * sprint).normalize()
  const x = new Vector3().crossVectors(new Vector3(-0.26, 0.91, 0.05), z).normalize()
  const y = new Vector3().crossVectors(z, x)
  const palm = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
  return armPose(arm, goal, new Vector3(0.36, -0.35, 0.8), palm)
}
// The story brings the model of its own hero, see ./saga/cast/index.js.
export const dress = { hero: null }
export function shinobi(parent, mat, style = false) {
  const own = Number.isInteger(style?.grade) && dress.hero?.(parent, mat, style)
  if (own) return own
  const outfit = Number.isInteger(style?.grade) ? adventureOutfit(style) : null
  const body = rig(parent, mat, style, outfit)
  const weapon = style === 'armor' ? sunblade(body.limbs[1].wrist, mat, body.chest) : null
  body.refit = fitPlayer(body.limbs)
  const actor = locomotion(body, style, outfit?.scale ?? (style === true ? 0.849 : 1), weapon)
  if (outfit) {
    actor.dispose = () => {
      body.root.removeFromParent()
      body.root.traverse((node) => node.geometry?.dispose())
    }
  }
  return actor
}

// All controllable humanoids use the same stride, foot placement and
// climbing solver. Costumes supply their own rest hand frame and expressions.
export function locomotion(body, style, scale, weapon = null) {
  const teen = typeof style === 'string',
    armor = style === 'armor',
    kid = style === true
  const { root, waist, chest, skull, tail, limbs, gait, scarf, look: eyes } = body
  root.traverse((mesh) => compactShadow(mesh, skull))
  const key = body.key || (kid || teen ? 'naruto' : 'leaf')
  const hero = key === 'naruto' && style !== 'cast'
  const skeleton = { limbs, chest, waist, skull, key, block: 0, parry: 0 }
  let conversation = 0, listening = 0, glance = 0
  if (hero && eyes.dialogue) skeleton.dialogueFace = s => {
    if (s.voice || s.focus || s.gesture) conversation = .49
    eyes.dialogue(s)
  }
  skeleton.restPose = (t, blend, sleep) => {
    // Sample the closed phase of the two costume blink tracks.
    if (sleep && blend > 0.6) eyes(kid || teen ? 2.83223 : 2.80966, 0, 0)
    if (weapon && blend > 0.2) {
      weapon.socket.visible = weapon.carrier.visible = limbs[1].grip.visible = false
      limbs[1].palm.visible = true
    }
    body.refit?.()
  }
  const form = runningForm(key, scale)
  const stop = lastStep()
  const stridePose = gait?.runner ? capturedStride() : null
  const plantFeet = gait?.runner ? [turnStep(),turnStep()] : null
  const duelling = gait && (gait.runner || style === 'cast') ? guardSteps() : null
  const jumps = gait?.runner ? leapMotion() : null
  const handoff = jumps && gapHandoff(limbs)
  const catchPose = jumps && limbs.flatMap(({ arm, hand, wrist }) =>
    [arm, hand, wrist].map(bone => ({bone, from: new Quaternion()})))
  const frontFoot = styleOf(key)?.lead ?? 1
  const styleMotion = form.style
  const score = styleMotion.authored ? styleMotion : null
  const turnInAir = aerialTurn(score)
  const arms = findStyle(key),
    joint = {},
    jump = {}
  let legLead = 1
  let drawn = !!weapon
  let drawPhase = drawn ? 1 : 0
  // Solve the wrist at the scabbard mouth in chest coordinates. Since
  // both use the same local frame the shoulder can turn during the draw.
  let take, raise, sweepOut
  if (weapon) {
    const { carrier, socket } = weapon
    const palm = carrier.quaternion.clone().multiply(socket.quaternion.clone().invert())
    const handle = carrier.position.clone().sub(socket.position.clone().applyQuaternion(palm))
    const pull = new Vector3(-0.26, 0, 0).applyQuaternion(carrier.quaternion)
    const reach = (target) => armPose(limbs[1].arm, target, new Vector3(0.82, 0.48, -0.41), palm)
    take = reach(handle.clone())
    raise = reach(handle.add(pull))
    sweepOut = armPose(
      limbs[1].arm,
      new Vector3(0.576, 0.652, -0.188),
      new Vector3(0.94, 0.39, 0.61),
      new Quaternion().setFromEuler(new Euler(1.02, -0.82, 2.52, 'YXZ')),
    )
  }
  root.scale.setScalar(scale)
  let phase = 0,
    groundY,
    stride = 0,
    stroll = 0,
    run = 0,
    motion = 0,
    sprint = 0,
    landing = 0,
    air = 0,
    wall = 0,
    glide = 0,
    jutsu = 0,
    dash = 0,
    evade = 0,
    impulse = 0,
    guardMove = 0,
    focus = 0,
    guardWeight = 0,
    lean = 0,
    bank = 0
  let idleTime = 0,
    attention = 0,
    gesture = 0
  let poise = 1,
    climbing = 0,
    tailPitch = 0,
    tailVelocity = 0,
    previousContact = 0
  const ankleGoal = new Vector3(),
    hipToRoot = new Quaternion(),
    sole = new Quaternion(),
    rotation = new Euler()
  const up = new Vector3(0, 1, 0)
  const ankles = [{}, {}]
  for (const limb of limbs) {
    limb.sign = sealPose(limb)
    const { arm, s } = limb
    if (!limb.handFrame) limb.castFrame = new Quaternion().setFromRotationMatrix(
      new Matrix4().makeBasis(new Vector3(0,0,-s), new Vector3(0,-1,0), new Vector3(-s,0,0)),
    )
    // Draw the orb back, then extend the shoulder and wrist together.
    const pose = (x, y, z, tilt) =>
      armPose(
        arm,
        new Vector3(x * s, y, z),
        new Vector3(0.66 * s, -0.68, 0.22),
        new Quaternion().setFromEuler(new Euler(tilt, 0, -s * 0.5)),
      )
    limb.cup = pose(0.46, 0.2, -0.26, 1.52)
    limb.lift = pose(0.32, 0.865, -0.17, 2.65)
    limb.thrust = pose(0.165, 0.405, -0.574, 1.64)
    limb.guardSide = pose(0.49, 0.19, 0.175, 0.42)
    if (limb.handFrame) {
      for (const pose of [limb.sign, limb.cup, limb.lift, limb.thrust, limb.guardSide]) {
        pose[2].multiply(limb.handFrame)
      }
    }
    if (armor) limb.guard = guardPose(limb)
    if (armor && s === 1) {
      limb.low = guardPose(limb, true)
      // The socket follows local -Z. Set its diagonal across the torso
      // before solving the wrist so the sword stays in the palm.
      limb.block = armPose(
        arm,
        new Vector3(0.285, 0.354, -0.416),
        new Vector3(0.58, -0.9, 0.26),
        new Quaternion().setFromEuler(new Euler(0.806, 1.323, 0.19, 'YXZ')),
      )
    }
  }
  let ready = 1,
    wield = 1,
    rightGuard = 0
  let easeWeight = 1
  let breathWeight = 0
  function reset(yaw) {
    breathWeight = 0
    root.rotation.y = yaw
    phase = motion = sprint = landing = air = wall = glide = jutsu = dash = lean = bank = 0
    groundY = undefined
    stride = stroll = run = 0
    guardWeight = 0
    evade = guardMove = focus = impulse = 0
    skeleton.block = skeleton.parry = 0
    form.reset()
    stop.reset()
    plantFeet?.forEach(foot => foot.reset())
    duelling?.reset()
    stridePose?.reset()
    jumps?.reset()
    gait?.reset()
    turnInAir?.reset()
    legLead = 1
    easeWeight = poise = ready = 1
    drawPhase = wield = drawn ? 1 : 0
    rightGuard = 0
    idleTime = attention = gesture = conversation = listening = glance = 0
    climbing = tailPitch = tailVelocity = previousContact = 0
  }
  function animate(t, dt, state, cast, yaw, floor, portrait = false, release = null) {
    if (weapon) weapon.carrier.visible = true
    const { facing, grounded, verticalSpeed, velocity, travelled } = state
    const attack = release?.sword ? release : null
    const slash = attack && drawn
    if (attack || cast > 0 || state.climb || state.flight) drawPhase = drawn ? 1 : 0
    const changing = weapon && drawPhase !== Number(drawn)
    if (changing) drawPhase = clamp(drawPhase + ((drawn ? 1 : -1) * dt) / 0.44)
    // Keep the high guard between chained slashes. It relaxes over a
    // quarter-second when the next strike wasn't requested.
    if (slash) {
      if (release.swing === 0) rightGuard = release.phase >= 0.7 ? 1 : 0
      else if (release.phase > 0.2) rightGuard = 0
    } else rightGuard = cast > 0 || release ? 0 : Math.max(0, rightGuard - dt / 0.25)
    const sword = slash
      ? bladePose(release.swing, release.phase, rightGuard, release)
      : rightGuard > 0
        ? bladePose(0, 1, rightGuard)
        : null
    if (attack) {
      yaw = release.yaw
      release = null
      cast = 0
      jutsu = 0
    }
    const beat = castingBeat(release, dt)
    breathWeight = beat?.air ?? 0
    const p = root.position
    const step = form.update(state, phase, dt)
    if (jumps && step.touched)
      for (const part of catchPose) part.from.copy(part.bone.quaternion)
    const bound = jumps?.update(state, step, dt, !state.combat && !attack && !release && cast <= 0 && !state.flinch)
    turnInAir?.update(step, dt, state, attack || cast > 0 || state.flinch)
    const loadingGap = state.crossing && bound && !bound.contact && (state.takeoff || bound.elapsed<.205) && dt>0
    if (loadingGap) handoff.remember()
    const supported = grounded || state.takeoff > 0
    const shifting = movingGuard(state)
    guardMove = follow(guardMove, shifting, dt, 18)
    focus = follow(focus, state.combat && state.locked !== false ? 1 : 0, dt, 16)
    // A closing strike already has its own push-off. Keep the legs from
    // cycling through a full sprint in the middle of a single lunge.
    const rushing = attack?.drive > 0
    // Carry the peak into the plant. At contact the physical velocity
    // is already zero, but the front foot is still extended.
    if (!attack || attack.phase >= 0.92 || attack.phase < dt / attack.duration) impulse = 0
    else if (rushing) impulse = Math.max(impulse, attack.drive)
    const walkSpeed = rushing ? 0 : velocity
    const amount = (supported || bound?.reaching) && !state.dash ? ease(0.04, gait ? 0.69 : 0.9, walkSpeed) : 0
    motion = follow(motion, amount, dt, grounded ? 15 : 13)
    sprint = follow(sprint, supported ? ease(5.5, 12.7, walkSpeed) : 0, dt, 13)
    const settle = stride ? 1 - Math.exp(-dt * 15) : 1
    run = mix(run, ease(4.2, 13.5, walkSpeed), settle)
    if (gait) stride = gait.advance(walkSpeed, dt, scale, state, step,
      grounded && !state.combat && !attack && !state.plant && !state.climb && !state.ledge &&
      !state.dash && !state.flinch && !release && cast <= 0 && !portrait)
    else {
      // Companions and guests used to play a full running recovery even
      // while strolling. Blend into it as both feet leave the ground.
      stroll = mix(stroll, 1 - ease(1.69, 3.54, walkSpeed), settle)
      const base = walkSpeed < 1.6 ? .82 + .63 * ease(.26, 1.6, walkSpeed)
        : walkSpeed < 4.2 ? 1.45 + .485 * (walkSpeed - 1.6) : 2.711 + (6.12 - 2.711) * (walkSpeed - 4.2) / 9.3
      const target = base * styleMotion.pace
      // Open the stride promptly, let a loaded foot finish before braking.
      const adjust = stride && target > stride ? 1 - Math.exp(-dt * 36) : settle
      stride = Math.max(walkSpeed / (2.65 * scale), mix(stride, target, adjust))
    }
    // Catch the body on the extended foot. Reset at contact so a running
    // landing cannot immediately sample the heel high behind the body.
    if (bound?.reaching && step.brace < .98) {
      // Prepare the same leading leg that will actually plant, while its
      // ankle is still above the surface and driven by the flight pose.
      phase = step.lead > 0 ? .0 : .5
      previousContact = Math.floor(2 * phase)
    }
    if (step.touched) {
      phase = bound ? (step.lead > 0 ? 0 : .5) : (step.lead > 0 ? .022 : .522)
      previousContact = Math.floor(2 * phase)
    }
    // Advance by actual distance. No running on the spot against a wall.
    if (supported && !state.dash && !step.touched && !rushing) phase += travelled / (stride * scale)
    if (state.climb && !state.ledge) climbing += dt * 2.39
    const contact = Math.floor(2 * phase)
    const footfall = grounded && !state.dash && !step.touched && motion > 0.48 && contact !== previousContact
    previousContact = contact
    if (phase > 90) {
      phase -= 80
      previousContact -= 160
    }
    const walling = state.climb ? 1 : 0
    wall = follow(wall, walling, dt, 18)
    air = follow(air, !grounded && !walling && !state.takeoff ? 1 : 0, dt, grounded ? 34 : 19)
    legLead = follow(legLead, step.lead, dt, step.tuck > 0 ? 16 : 29)
    glide = follow(glide, state.flight ? 1 : 0, dt, 11)
    dash = follow(dash, state.dash ? 1 : 0, dt, 23)
    // Keep a side or backward dodge low, with the head still on target.
    // Smooth the direction independently so a sudden reversal never swaps knees.
    if (state.dash) evade = follow(evade, focus * (1 - clamp(state.forward ?? 1)), dt, 34)
    const slip = dash * evade
    const leap = dash - slip
    jutsu = follow(jutsu, cast > 0 ? 1 : 0, dt, cast > 0 ? 24 : 13)
    // The last frame of an authored recovery must not switch back to the
    // generic two-handed seal while the old locomotion weight fades.
    if (beat) jutsu = Math.min(jutsu, ease(0, .1, beat.end - beat.age - dt))
    landing = step.contact
    bank = step.bank
    const look = attack ? yaw : facing + angle(facing, yaw) * jutsu
    root.rotation.y += angle(root.rotation.y, look) * (1 - Math.exp(-dt * 32))
    const breath = 0.81 * sin(t * 2.18) + 0.19 * sin(t * 3.48)
    const waiting = hero && grounded && !state.combat && !state.dash && !state.climb &&
      !state.flight && !state.flinch && !attack && !sword && !release && cast <= 0 && !changing
    easeWeight = follow(easeWeight, waiting ? 1 : 0, dt, waiting ? 5.2 : 18)
    // The automatic headband adjustment uses the same wrist as a greeting.
    // Wait for the exchange to end before starting the idle clock again.
    if (hero) {
      conversation = Math.max(0, conversation - dt)
      listening = follow(listening, conversation ? 1 : 0, dt, 10)
    }
    if (waiting && velocity < 0.11 && !conversation) idleTime += dt
    else idleTime = 0
    const cycleIdle = idleTime % 13.62
    const touch = ease(3.88, 4.52, cycleIdle) * (1 - ease(5.18, 5.91, cycleIdle))
    gesture = follow(gesture, touch, dt, touch > 0 ? 19 : conversation ? 9 : 26)
    const freeSide = drawn ? -1 : 1
    const scrub = sin((cycleIdle - 4.64) * 10)
    const shift = sin(t * 0.916 + 0.41 * sin(1.33 * t))
    attention = follow(attention, portrait ? 1 : 0, dt, 8)
    const intensity = hero ? Math.max(focus * .52, attack ? strikeWeight(attack) : 0, skeleton.block) : 0
    eyes(t, dt, clamp(.47 * sprint + .77 * jutsu + Math.max(intensity, sword?.amount || 0)
      + .88 * landing + .19 * gesture))
    poise = follow(poise, 1 - clamp(motion * 1.24 + air + wall + dash + jutsu), dt, 6.1)
    const casual = hero ? easeWeight * poise * (1 - motion) : 0
    const shuffle = guardMove * (1 - air) * (1 - wall) * (1 - jutsu)
    const span = gait?.span(shuffle) ?? Math.min(
      mix(.46, .585, stroll), mix(mix(.71 + .015 * run, .675, stroll), .286, shuffle) / stride)
    const runForward = clamp(step.fore)
    const speedLean = sprint * runForward * (1 - shuffle)
    const liftOff = step.wind
    const airBalance = step.snap * air
    const cycle = TAU * (phase - span * 0.5)
    const drive = -sin(cycle),
      bounce = cos(2 * cycle)
    const freeStride = motion * (1 - air) * (1 - wall) * (1 - dash) * (1 - shuffle)
    const personalArms = arms
      ? clamp(motion + air + liftOff + Math.max(0, landing)) * (1 - wall) * (1 - dash) * (1 - glide)
      : 0
    const airborneWeight = air * (1 - step.brace) * (1 - dash) * (1 - glide)
    if (score) airborne(score, step, legLead, jump)
    const setFeet = state.combat && grounded && !state.climb && !state.dash && cast <= 0
    guardWeight = follow(guardWeight, setFeet ? 1 - motion : 0, dt, setFeet ? 12 : 22)
    const travelGuard = guardWeight + (1 - guardWeight) * shuffle * motion
    const defend = setFeet && state.guarding && !attack
    const parry = clamp(state.parry || 0)
    const block = Math.max(parry, follow(skeleton.block, defend ? 1 : 0, dt, defend ? 27 : 21))
    skeleton.parry = parry
    skeleton.block = block
    const transfer = weightShift(attack, 1 - clamp(air + wall + dash), impulse)
    const guardBend = guardWeight * (0.057 + 0.009 * sin(4.4 * t))
    const crouch =
      0.147 * landing * (score?.recover ?? 1) +
      0.092 * jutsu +
      0.074 * leap +
      0.137 * slip +
      0.053 * block +
      0.061 * parry +
      guardBend +
      0.113 * liftOff * (score?.load ?? 1) +
      0.046 * Math.max(0, -step.accel)
    const extension = (1 - bounce) * 0.5
    const stanceY = mix(
      mix(.798 - .009 * sprint + (.063 + .016 * sprint) * styleMotion.spring * extension,
        .864 + .042 * styleMotion.spring * (1 - extension), stroll),
      0.758 + 0.048 * extension,
      shuffle,
    )
    let y = mix((kid ? 0.888 : 0.903) + 0.004 * breath, stanceY, motion)
    y = mix(y, 0.9 + 0.027 * step.spring - 0.104 * step.tuck - 0.048 * step.brace, clamp(air + wall)) - crouch
    // Each frame starts level. A tumble or a knockdown can rotate all three axes.
    waist.rotation.x = 0
    waist.position.y = y
    waist.position.x =
      (0.037 + 0.006 * breath) * (1 - clamp(motion + air + wall)) +
      (score?.sway ?? 0.039) * motion * cos(cycle) -
      0.036 * bank
    waist.rotation.y =
      (score ? 0.075 + score.twist * 0.31 : 0.154) * motion * drive * step.fore +
      (0.186 + 0.022 * breath) * (1 - motion) * (1 - air) +
      (0.249 + 0.327 * step.tuck) * airBalance * legLead +
      0.119 * wall * sin(climbing * TAU)
    waist.rotation.z =
      0.051 * cos(cycle) * motion +
      0.105 * bank +
      0.042 * legLead * airBalance -
      0.062 * (1 - motion) * (1 - air)
    if (kid || teen) {
      waist.position.x += poise * (0.025 * shift - 0.017 * gesture)
      waist.rotation.y += poise * (0.039 + 0.046 * shift)
      waist.rotation.z += poise * 0.022 * shift
      // Settle over the back heel. The ankles stay at their world goals.
      waist.position.x -= casual * (.075 + .021 * shift)
      waist.rotation.y -= casual * (kid ? .18 : .31)
      waist.rotation.z += casual * (.117 + .017 * breath)
    }
    if (score) {
      const offset = score.angle * freeStride
      waist.rotation.y += offset * 0.3 + airborneWeight * (jump.twist - 0.249 * legLead * step.snap)
      waist.rotation.z += 0.32 * jump.bank * airborneWeight + 0.15 * score.sway * sin(2 * cycle) * freeStride
      waist.position.x += 0.035 * offset
      waist.position.y -= freeStride * (score.track === 'hunt' ? 0.046 : score.track === 'drive' ? 0.016 : 0)
    }
    // Shift the weight over the lead leg without disturbing the planted
    // feet. Ankle goals below are still solved against the terrain.
    waist.position.z = -0.032 * step.accel - 0.048 * landing - 0.031 * step.wind
    if (gait) {
      const travel = freeStride * (1 - clamp(jutsu + liftOff + glide + block + (state.flinch || 0)))
      gait.pelvis(waist, cycle, release ? 0 : travel, step, crouch)
    }
    // Let the knees absorb a low step or a bridge joint. Collision and the
    // planted soles stay in world space. Discard history after jumps, warps
    // and during moves whose height is authored for a specific contact.
    const walking = grounded && !state.combat && !state.dash && !state.climb && !state.takeoff &&
      !state.plant && !state.flinch && !attack && !release && cast <= 0
    stridePose?.prepare(cycle / TAU, gait, step, waist, dt,
      (walking || state.takeoff) && !portrait && !state.ledge && !state.wallRun && !state.combat && !attack && !release && cast <= 0 ? freeStride*(1-liftOff) : 0)
    const continuous = walking && groundY !== undefined && Math.abs(groundY - p.y) < .26
    const settleFloor = continuous ? 1 - Math.exp(-dt * 28) : 1
    groundY = continuous ? mix(groundY, p.y, settleFloor) : walking ? p.y : undefined
    const stepHeight = continuous ? (groundY - p.y) / scale : 0
    waist.position.y += stepHeight
    const guardFeet = skeleton.duelMotion?.plant(waist, guardWeight) ?? guardBase(key, t, guardWeight, waist)
    if (sword) {
      const planted = sword.amount * (1 - clamp(air + wall + dash))
      waist.position.y -= sword.drop * planted
      waist.position.x = mix(waist.position.x, sword.side, planted)
      waist.position.z = mix(waist.position.z, sword.reach, planted)
      waist.rotation.y = mix(waist.rotation.y, sword.hip, sword.amount)
      waist.rotation.z = mix(waist.rotation.z, sword.roll * 0.2, sword.amount)
    }
    waist.position.x += (0.093 * slip + 0.042 * shuffle * motion) * step.side
    waist.position.z += 0.064 * block + 0.052 * parry
    waist.rotation.z -= 0.145 * slip * step.side
    if (duelling) {
      const active = setFeet && (shifting > .97 || attack) && !release && !state.flinch &&
        !state.evasion && !state.takeoff && !state.flight && !state.localSpace && !portrait
      duelling.prepare(root, dt, scale, guardFeet, guardWeight, skeleton.duelMotion?.mass ?? .5, active, attack)
      if (duelling.active) duelling.pelvis(waist,motion,extension)
    }
    if (transfer) {
      const supplement = 1 - (sword?.amount || 0) * 0.79
      waist.position.x += transfer.side * supplement
      waist.position.z -= transfer.reach * supplement
      waist.position.y -= transfer.drop * supplement
      waist.rotation.y += transfer.turn * supplement
    }
    const jogLean = score ? 0.053 + score.lean * 0.38 : 0.187
    const groundLean = mix(
      0.061,
      (jogLean - 0.02) * step.fore + 0.02 + (styleMotion.lean - jogLean) * speedLean,
      motion,
    )
    const airLean = score
      ? jump.pitch
      : 0.135 + 0.212 * step.rise + 0.104 * step.fall + 0.257 * step.tuck + 0.167 * step.brace
    const forward = mix(groundLean, mix(airLean, 0.77, glide), air)
    lean = follow(
      lean,
      mix(
        forward + 0.307 * landing + 0.42 * leap + 0.161 * jutsu + 0.188 * step.accel + 0.197 * step.wind,
        0.15,
        wall,
      ),
      dt,
      19,
    )
    chest.rotation.order = 'YXZ'
    chest.rotation.x = -lean + 0.012 * breath + 0.047 * motion * sin(2 * cycle - 0.74)
    chest.rotation.y =
      -0.415 * (1 - motion) * (1 - air) -
      (0.38 + 0.36 * step.tuck) * legLead * airBalance -
      (0.369 - 0.155 * sprint) * motion * -sin(cycle - 0.21) * step.fore -
      0.312 * wall * sin(climbing * TAU) -
      0.146 * bank
    chest.rotation.z =
      bank * 0.175 - 0.046 * motion * sin(cycle) - 0.077 * legLead * airBalance - 0.084 * motion * step.side
    if (score) {
      // Turn the rib cage against the hip rather than banking the entire
      // character. The spine winds up through the plant, hips initiate the
      // next step and the neck only receives a fraction of that rotation.
      const ripple = score.track === 'coil' ? 0.103 * sin(cycle + 0.41) : 0
      const delta = score.twist * (1 - 0.32 * sprint) - (0.369 - 0.155 * sprint)
      chest.rotation.y += freeStride * (0.7 * score.angle + delta * sin(cycle - 0.21) * step.fore + ripple)
      chest.rotation.y += airborneWeight * (jump.turn + (0.38 + 0.36 * step.tuck) * legLead * step.snap)
      chest.rotation.x += freeStride * (score.spring - 1) * 0.079 * sin(2 * cycle - 0.74)
      chest.rotation.z += freeStride * (0.4 * ripple + 0.32 * bank * score.mass - 0.18 * score.angle)
      chest.rotation.z += airborneWeight * jump.bank
      chest.rotation.z += 0.12 * score.sense * (liftOff - landing)
    }
    chest.rotation.y *= 1 - 0.56 * jutsu
    if (kid || teen) chest.rotation.y *= 0.91 + 0.09 * motion
    if (kid || teen) {
      chest.rotation.x -= 0.024 * poise + 0.048 * gesture
      chest.rotation.y += poise * (0.042 * breath - 0.051 * shift) + 0.16 * gesture
      chest.rotation.z += poise * (0.065 - 0.035 * shift) + 0.068 * gesture
    }
    if (armor) {
      ready = follow(ready, grounded && velocity < 0.28 ? 1 : shifting, dt, velocity < 0.28 ? 5.4 : 10.1)
      wield = sword
        ? 1
        : follow(
            wield,
            !drawn || cast > 0 || state.climb || state.flight ? 0 : 1,
            dt,
            cast > 0 || attack ? 33 : 15.8,
          )
      if (changing) wield = ease(0.38, 0.93, drawPhase)
      chest.rotation.y = mix(chest.rotation.y, -waist.rotation.y + 0.034 * breath, ready)
      chest.rotation.z = mix(chest.rotation.z, -waist.rotation.z + 0.023 * shift, ready)
      chest.rotation.x += 0.056 * ready
      chest.rotation.y -= .35 * travelGuard * wield
      chest.rotation.x -= .068 * travelGuard * wield
    }
    if (casual > .001) {
      const turn = (kid ? .24 : armor ? -.26 : .31) + .038 * sin(1.42 * t)
      chest.rotation.y = mix(chest.rotation.y, turn - waist.rotation.y, casual)
      chest.rotation.z = mix(chest.rotation.z, -.096 + .025 * shift, casual)
      chest.rotation.x = mix(chest.rotation.x, -.035 + .017 * breath, casual)
    }
    chest.rotation.x -= travelGuard * (0.083 + 0.014 * breath) + 0.11 * block - 0.177 * parry
    chest.rotation.y += guardWeight * 0.092 - frontFoot * (0.148 * block - 0.106 * parry)
    chest.rotation.z -= 0.268 * slip * step.side
    if (state.flinch) {
      chest.rotation.x += 0.42 * state.flinch
      chest.rotation.y -= 0.25 * state.flinch
      chest.rotation.z += 0.11 * state.flinch
    }
    if (sword) {
      chest.rotation.x = mix(chest.rotation.x, -sword.lean, sword.amount)
      chest.rotation.y = mix(chest.rotation.y, sword.turn - waist.rotation.y, sword.amount)
      chest.rotation.z = mix(chest.rotation.z, sword.roll - waist.rotation.z, sword.amount)
    }
    if (release && !beat) chest.rotation.y += jutsu * (release.push * 0.84 - 0.43) * (release.dual ? 0 : 1)
    if (release?.physical) physicalWindup(skeleton, release, dt, jutsu)
    skull.rotation.x = 0.74 * lean - 0.073 * landing + 0.013 * breath + 0.033 * (1 - motion) + wall * 0.27
    skull.rotation.y =
      -chest.rotation.y * 0.84 -
      0.136 * (1 - motion) * (1 - air) +
      sin(t * 0.72) * 0.137 * (1 - motion) +
      0.239 * bank
    skull.rotation.z = -chest.rotation.z * 0.58
    if (kid || teen) {
      const scan = 0.134 * sin(t * 0.71) - 0.085 * sin(t * 0.329 + 0.54) + 0.052 * breath
      const lookAt = clamp(angle(root.rotation.y + PI, yaw), -0.48, 0.48)
      const aim = mix(scan * (1 - .86 * listening), lookAt * 0.73 + 0.047 * shift, attention)
      skull.rotation.y = mix(skull.rotation.y, aim - waist.rotation.y - chest.rotation.y, poise)
      skull.rotation.x += poise * (0.019 * shift - 0.027 * attention) - gesture * (0.083 - 0.015 * scrub)
      skull.rotation.z += 0.046 * poise * shift - 0.084 * gesture - waist.rotation.z * poise * 0.65
      if (hero) {
        glance = follow(glance, ease(7.31,7.88,cycleIdle) * (1 - ease(8.63,9.24,cycleIdle)), dt, 11)
        skull.rotation.y += casual * glance * .37
        skull.rotation.z -= casual * (.067 + .051 * glance)
      }
      if (teen) {
        const front = clamp(1.42 - Math.abs(angle(root.rotation.y + PI, yaw)))
        skull.rotation.x -= poise * (0.092 + 0.125 * front - (armor ? 0 : 0.127 * attention))
        skull.rotation.z *= 0.34
        skull.rotation.y *= 1 - 0.62 * front
        if (hero) {
          skull.rotation.x += .079 * casual + .084 * travelGuard
          skull.rotation.z += .058 * casual
        }
      }
    }
    if (score) {
      skull.rotation.y -= score.angle * 0.21 * freeStride + airborneWeight * 0.096 * legLead
      skull.rotation.x += freeStride * 0.081 * (0.6 - score.lean)
      skull.rotation.z -= 0.16 * jump.bank * airborneWeight
    }
    const running = clamp(motion + air + dash)
    skull.rotation.x += running * (0.106 * speedLean - 0.107 * step.brace - 0.063 * step.fall)
    skull.rotation.y += running * (-0.113 * bank - 0.084 * step.side)
    skull.rotation.z -= running * 0.063 * bank
    // Let the shoulders turn under the gaze, including on a retreat.
    const watch = focus * (1 - jutsu) * (1 - air) * (1 - wall)
    const followTarget = clamp(angle(root.rotation.y, look) - waist.rotation.y - chest.rotation.y, -0.74, 0.74)
    skull.rotation.y = mix(skull.rotation.y, followTarget, watch)
    skull.rotation.x -= 0.082 * block
    skull.rotation.z += 0.16 * slip * step.side
    if (sword) {
      // Keep tracking the target while winding and following through.
      skull.rotation.y = mix(skull.rotation.y, -sword.turn * 0.84, sword.amount)
      skull.rotation.x = mix(skull.rotation.x, sword.lean * 0.78 - 0.06, sword.amount)
      skull.rotation.z = mix(skull.rotation.z, -sword.roll * 0.66, sword.amount)
    }
    if (state.flinch) {
      skull.rotation.x -= 0.135 * state.flinch
      skull.rotation.z += 0.092 * state.flinch
    }
    if (beat) castingTorso(skeleton, beat)
    gait?.torso(chest, skull, waist, step, watch)
    stridePose?.spine(waist, chest, skull, watch)
    if (bound) setLeapTorso(bound, step, waist, chest, skull, glide)
    const tailTarget =
      0.12 * breath -
      0.42 * sprint -
      0.42 * glide +
      0.17 * clamp(verticalSpeed * 0.071, -1, 1) +
      0.1 * bounce * motion +
      0.34 * landing
    tailVelocity += (tailTarget - tailPitch) * 136 * dt
    tailVelocity *= Math.exp(-dt * 9.3)
    tailPitch += tailVelocity * dt
    tail.rotation.x = tailPitch - lean * 0.17
    tail.rotation.y = 0.14 * sin(3.2 * t) + 0.47 * bank
    scarf(
      t,
      clamp(0.39 * motion + 0.61 * sprint + 0.75 * dash + 0.5 * glide),
      lean,
      bank,
      chest.rotation.y * motion,
    )
    const yaw0 = root.rotation.y
    hipToRoot.copy(waist.quaternion).invert()
    const airIK = bound ? bound.aerial * (1 - step.brace) : air * (1 - step.brace)
    // Keep individual foot positions in the idle stance. Yield to the same
    // planting solver as soon as the fighter moves or takes guard.
    const home = body.poise
    const relaxed = poise * (1 - motion) * (1 - guardWeight)
    const sn = sin(yaw0),
      cs = cos(yaw0)
    const stopping = stop.prepare(state, dt, scale, sn, cs, walking && !state.combat && !portrait)
    let limit = waist.position.y
    for (const { leg, s } of limbs) {
      const u = (phase + (s < 0 ? 0.5 : 0)) % 1
      const arc = stepArc(u, span, stride, run, gait?.lift ?? styleMotion.lift, gait ?? styleMotion)
      if (gait) gait.arc(arc, u, span, stride)
      else if (stroll > .001) walkArc(arc, u, span, stride, styleMotion, stroll)
      const stepX = clamp(arc.f * motion * step.side, -0.127, 0.127)
      const base = (kid ? 0.144 : 0.132) + 0.089 * guardWeight
      const goal = ankles[s > 0 ? 1 : 0]
      goal.heading = 0
      goal.f = mix(base * s, arc.f * step.fore, motion)
      goal.left =
        s *
          (0.174 +
            styleMotion.width * motion +
            0.035 * guardWeight -
            0.086 * motion +
            (kid ? 0.045 * (1 - motion) : 0) +
            0.039 * landing +
            0.027 * jutsu) +
        stepX
      goal.lift = arc.lift * motion
      goal.toe = arc.toe * motion
      if (home) {
        goal.f = mix(goal.f, s * home.lead * home.forward, relaxed)
        goal.left = mix(goal.left, s * home.width, relaxed)
      }
      goal.f += s * guardFeet.forward
      goal.left += s * (guardFeet.width + (arc.spread || 0) * freeStride)
      gait?.feet(goal, s, styleMotion.width)
      stridePose?.swing(goal, s, u, span, waist)
      if (shuffle > 0) shuffleStep(goal, u, span, stride, s, frontFoot, step, run, shuffle * motion)
      if (transfer && !duelling?.active) pushOff(goal, s, frontFoot, waist, transfer)
      const side = s * step.side
      goal.left = mix(goal.left, s * (0.274 + 0.129 * side ** 2) - 0.068 * step.side, slip)
      goal.f = mix(goal.f, s * frontFoot * (0.152 + 0.191 * clamp(-step.fore)), slip)
      goal.lift = mix(goal.lift, 0.116 + 0.084 * side, slip)
      goal.toe = mix(goal.toe, -0.15 + 0.102 * side, slip)
      goal.left += s * block * 0.031
      const groundedStride = walking && !stopping && !state.localSpace && !state.ledge && !state.wallRun
      if (plantFeet) plantFeet[s>0?1:0].place(goal,s,u,span,p,scale,sn,cs,yaw0,dt,motion,groundedStride)
      if (!plantFeet || !groundedStride) form.plant(s, goal, u, span, grounded && !state.dash && !state.localSpace ? motion : 0, p, scale, sn, cs)
      if (walking && !state.combat && !stopping) rollSole(goal, u, span, motion, gait ? .101 : .105, gait ? .064 : .074, .19)
      stop.place(goal, s, s * (gait?.restForward ?? (home ? home.lead * home.forward : base)), s * (gait?.restWidth ?? home?.width ?? (kid ? .219 : .174)))
      if (duelling?.active) {
        duelling.place(goal,s,motion)
        if (transfer) pushOff(goal, s, frontFoot, waist, transfer)
      }
      if (bound?.brace) setPerch(bound, goal, s)
      // The outside leg can close during a turn, but not pass through
      // the inside knee as the direction of travel crosses the body.
      if (walking && s * goal.left < .055)
        goal.left = s * (.055 + .026 * Math.tanh((s * goal.left - .055) / .026))
      const { f, left } = goal
      const gx = p.x + scale * (cs * left - sn * f),
        gz = p.z - scale * (sn * left + cs * f)
      const ground = floor(gx, gz, 0.34) - p.y
      const surface = supported && Math.abs(ground) < .26 ? p.y + ground : p.y
      const grade = clamp(
        (floor(gx - sn * 0.137, gz - cs * 0.137, 0.34) - floor(gx + sn * 0.073, gz + cs * 0.073, 0.34)) /
          0.21,
        -0.51,
        0.51,
      )
      const crossSlope = clamp(
        (floor(gx + cs * 0.07, gz - sn * 0.07, 0.34) - floor(gx - cs * 0.07, gz + sn * 0.07, 0.34)) / 0.14,
        -0.45,
        0.45,
      )
      // The swinging foot follows the pelvis over a discontinuity. Settle
      // onto the actual step before loading the heel, in world coordinates.
      const free = continuous ? ease(.035, .15, goal.lift) : 0
      const target = surface + free * (p.y + scale * stepHeight - surface)
      goal.y = continuous ? Math.max(target - .018 - .08 * free, mix(goal.y, target, settleFloor)) : surface
      goal.uphill = mix(goal.uphill ?? 0, grade || 0, settleFloor)
      goal.lateral = mix(goal.lateral ?? 0, crossSlope || 0, settleFloor)
      goal.ankleY = .105 + goal.lift + (goal.y - p.y) / scale + .05 * (goal.uphill ** 2 + goal.lateral ** 2)
      // Check both supports before solving either leg. A wide guard on
      // a slope or a deep lunge can otherwise lift the far heel off the ground.
      if (grounded && (gait || state.combat || attack || (home && relaxed > 0))) {
        const hip = ankleGoal.copy(leg.position).applyQuaternion(waist.quaternion)
        const dx = left - waist.position.x - hip.x
        const dz = -f - waist.position.z - hip.z
        const drop = Math.sqrt(Math.max(0, 0.824 ** 2 - dx * dx - dz * dz))
        limit = Math.min(limit, goal.ankleY + drop - hip.y)
      }
    }
    waist.position.y = mix(waist.position.y, limit, gait || state.combat || attack ? 1 : relaxed)
    for (const { arm, hand, wrist, leg, shin, foot, s, seal, sign, guard, grip, palm, handFrame } of limbs) {
      const { f, left, ankleY, uphill, lateral, toe, lift, heading = 0 } = ankles[s > 0 ? 1 : 0]
      const pivot = s < 0 && transfer ? transfer.pivot : 0
      const legYaw = -waist.rotation.y - s * mix(0.179, 0.023, motion) + 0.291 * pivot + .45*heading
      ankleGoal
        .set(left, ankleY, -f)
        .sub(waist.position)
        .applyQuaternion(hipToRoot)
        .sub(leg.position)
        .applyAxisAngle(up, -legYaw)
      const drop = Math.hypot(ankleGoal.x, ankleGoal.y)
      const roll = Math.atan2(ankleGoal.x, -ankleGoal.y)
      let [upper, knee, ankle] = solveLeg(-ankleGoal.z, drop, toe)
      let lead = s === 1
      const front = (1 + legLead * s) * 0.5
      // Push off the long rear leg. Fold the leading knee towards the
      // chest, release it at the apex, reach down before ground contact.
      const driveKnee = 0.56 + 0.99 * step.rise + 0.614 * step.apex + 0.395 * step.tuck
      const rearHip = -0.4 + 0.22 * step.apex + 0.12 * step.fall - 0.15 * step.spring
      const flyingLeg = score ? mix(jump.back, jump.knee, front) : mix(rearHip, driveKnee, front)
      const fold = mix(
        0.58 + 0.61 * step.apex + 0.202 * step.fall,
        0.91 + 0.94 * step.rise + 0.83 * step.apex,
        front,
      )
      upper = mix(upper, flyingLeg + 0.049 * sin(t * 4 + s) - glide * 0.26, airIK)
      knee = mix(
        knee,
        (score ? -mix(jump.rear, jump.shin, front) : -fold - 0.317 * step.tuck) + 0.23 * step.spring,
        airIK,
      )
      ankle = mix(ankle, (score ? jump.toe : -0.33) - 0.216 * step.rise - 0.21 * (1 - front), airIK)
      if (bound?.inAir) {
        const target = leapLeg(bound, s, glide)
        const old = flyingLeg + .049*sin(t * 4 + s) - glide*.26
        const oldBend = (score ? -mix(jump.rear,jump.shin,front) : -fold-.317*step.tuck)+.23*step.spring
        upper += (target.hip - old) * airIK
        knee += (target.knee - oldBend) * airIK
        ankle += (target.ankle - ((score ? jump.toe : -.33) - .216*step.rise - .21*(1-front))) * airIK
      }
      const wallStep = sin(TAU * climbing) * s
      upper = mix(upper, 1.1 + wallStep * 0.67, wall)
      knee = mix(knee, -1.23 - 0.63 * wallStep, wall)
      ankle = mix(ankle, -0.49, wall)
      const lifted = clamp(airIK + wall + leap)
      leg.rotation.set(
        mix(upper, lead ? 0.945 : -0.527, leap),
        legYaw - (score ? s * airborneWeight * jump.spread * 0.56 : 0),
        mix(roll, s * (score ? mix(0.064, jump.spread, air * (1 - glide)) : 0.064 + 0.062 * air), lifted),
        'YZX',
      )
      if (gait) shin.rotation.y = shin.rotation.z = 0
      shin.rotation.x = mix(knee, lead ? -1.436 : -0.45, leap)
      const contactWeight = (1 - ease(0.054, 0.236, lift)) * (grounded ? 1 : 0)
      rotation.set(
        toe + Math.atan(uphill) * contactWeight,
        -s * mix(0.262, 0.049, motion) + 0.493 * pivot - 0.247 * slip * step.side + heading,
        Math.atan(lateral) * contactWeight,
        'ZXY',
      )
      sole.setFromEuler(rotation)
      foot.quaternion
        .copy(waist.quaternion)
        .multiply(leg.quaternion)
        .multiply(shin.quaternion)
        .invert()
        .multiply(sole)
      if (lifted > 0)
        foot.quaternion.slerp(sole.setFromEuler(rotation.set(ankle, -0.092 * s, -0.033 * s)), lifted)
      const sweep = -sin(cycle - 0.19) * s
      let armX = mix(-0.212 - 0.067 * s + 0.024 * breath, -0.256 - 0.831 * sweep, motion)
      let elbow = mix(0.469 + 0.051 * s, 1.27 - 0.185 * sweep + 0.081 * cos(cycle) * s, motion)
      armX = mix(
        armX,
        -styleMotion.arm - 0.19 * sweep - 0.064 * sin(2 * cycle - 0.3) - 0.078 * step.accel,
        speedLean,
      )
      elbow = mix(elbow, 0.16 + 0.105 * sweep + 0.036 * cos(cycle), speedLean)
      let out = (kid ? 0.27 : 0.227) + 0.031 * sin(t * 2 + s) + 0.055 * motion + 0.106 * sprint
      if (kid || teen) {
        armX += poise * (lead ? -0.068 + 0.089 * shift : 0.076 - 0.047 * shift)
        elbow += poise * (lead ? 0.314 + 0.152 * shift : 0.128 + 0.04 * breath)
        out += poise * (lead ? 0.013 + 0.036 * shift : -0.013)
      }
      // Rest one gloved hand just above the belt, with the other near the thigh pouch.
      const rest = hero
        ? (lead ? 0 : casual * (kid ? .67 : .92) * (1 - .34 * gesture))
        : lead || kid || teen ? 0 : poise * (0.946 + 0.046 * cos(t * 1.36))
      armX = mix(armX, -0.624, rest)
      elbow = mix(elbow, 1.595, rest)
      out = mix(out, 0.379, rest)
      armX = mix(
        armX,
        mix(-0.27 + 0.915 * step.rise + 0.433 * step.apex, -0.734 + 0.29 * step.fall, front) -
          0.31 * step.brace,
        air,
      )
      elbow = mix(elbow, mix(0.58 + 0.73 * step.rise + 0.27 * step.apex, 0.34 + 0.21 * step.apex, front), air)
      out += air * (0.126 * step.rise + 0.404 * step.apex + 0.679 * step.fall - 0.34 * step.brace)
      out += 0.236 * landing + 0.097 * liftOff
      armX -= 0.33 * liftOff + 0.165 * landing
      elbow += 0.19 * landing
      armX = mix(armX, -0.27, glide)
      elbow = mix(elbow, 0.26, glide)
      out = mix(out, 1.29 + 0.082 * sin(t * 4.4 + s), glide)
      armX = mix(armX, 1.55 - wallStep * 0.84, wall)
      elbow = mix(elbow, 0.835 + wallStep * 0.389, wall)
      armX = mix(armX, -0.92, leap)
      elbow = mix(elbow, 0.27, leap)
      armX = mix(armX, 0.08 - 0.39 * s * step.side, slip)
      elbow = mix(elbow, 1.163 - 0.517 * s * step.side, slip)
      out = mix(out, 0.421 + 0.258 * s * step.side, slip)
      arm.rotation.order = 'ZXY'
      arm.rotation.x = armX
      arm.rotation.z = s * out
      arm.rotation.y = s * (0.206 * motion - 0.086 * (1 - motion) + 0.23 * rest)
      hand.rotation.y = 0
      hand.rotation.x = elbow
      hand.rotation.z = -s * (0.122 + 0.178 * rest)
      wrist.rotation.x = -0.082 - 0.14 * wall - 0.082 * sweep
      wrist.rotation.z = s * (0.07 - 0.31 * rest)
      wrist.rotation.y = kid ? s * (0.21 * poise - 0.097 * motion) : 0
      if (personalArms > 0) {
        sampleArm(arms, s, cycle, speedLean, air, legLead, step, joint)
        const w = personalArms
        arm.rotation.set(
          mix(armX, joint.armX, w),
          mix(arm.rotation.y, joint.twist, w),
          s * mix(out, joint.out, w),
          'ZXY',
        )
        hand.rotation.set(mix(elbow, joint.elbow, w), w * joint.elbowY, mix(hand.rotation.z, joint.elbowZ, w))
        wrist.rotation.set(
          mix(wrist.rotation.x, joint.wristX, w),
          mix(wrist.rotation.y, joint.wristY, w),
          mix(wrist.rotation.z, joint.wristZ, w),
        )
      }
      if (handFrame) wrist.quaternion.multiply(handFrame)
      gait?.arm(s, arm, hand, wrist, handFrame)
      stridePose?.arm(s, arm, hand)
      if (bound) {
        if (handFrame) wrist.quaternion.multiply(sole.copy(handFrame).invert())
        setLeapArm(bound, arm, hand, s, front, glide, wrist)
        if (handFrame) wrist.quaternion.multiply(handFrame)
      }
      if (hero && s === freeSide && !changing && gesture > 0.001) {
        const raise = adjustBand(arm, skull, scrub, s)
        arm.quaternion.slerp(raise[0], gesture)
        hand.quaternion.slerp(raise[1], gesture)
        wrist.quaternion.slerp(raise[2], gesture)
      }
      if (armor) {
        const hold = ease(0.01, 0.87, ready)
        const blend = (grip ? 1 : hold * (1 - easeWeight)) * wield
        let pose = guard
        if (grip) {
          grip.visible = changing ? drawPhase > 0.323 : wield > 0.55
          palm.visible = !grip.visible
          if (easeWeight > .001) {
            const low = limbs[1].low
            pose = guard.map((q, i) => q.clone().slerp(low[i], easeWeight))
          }
          if (hold < 1)
            pose = lowerBlade(arm, sweep * motion, sprint, air, dash).map((q, i) => q.slerp(pose[i], hold))
        }
        arm.quaternion.slerp(pose[0], blend)
        hand.quaternion.slerp(pose[1], blend)
        wrist.quaternion.slerp(pose[2], blend)
        if (grip && drawn && block > 0.001) {
          const raised = limbs[1].block
          arm.quaternion.slerp(raised[0], block)
          hand.quaternion.slerp(raised[1], block)
          wrist.quaternion.slerp(raised[2], block)
        }
        if (changing && grip) {
          const lift = ease(0.34, 0.59, drawPhase)
          const clear = ease(0.485, 0.717, drawPhase)
          const weight = ease(0, 0.32, drawPhase) * (1 - ease(0.704, 0.986, drawPhase))
          for (const [i, node] of [arm, hand, wrist].entries())
            node.quaternion.slerp(take[i].clone().slerp(raise[i], lift).slerp(sweepOut[i], clear), weight)
        }
      }
      if (sword) {
        if (grip) {
          const pose = armPose(arm, sword.grip, new Vector3(0.74, -0.83, 0.24))
          guideEdge(arm, hand, wrist, pose, waist.quaternion.clone().multiply(chest.quaternion), sword)
        } else {
          const pose = armPose(
            arm,
            sword.free,
            new Vector3(-0.72, -0.83, -0.24),
            new Quaternion().setFromEuler(new Euler(0.99, 0.17, -0.21)),
          )
          arm.quaternion.slerp(pose[0], sword.amount)
          hand.quaternion.slerp(pose[1], sword.amount)
          wrist.quaternion.slerp(pose[2], sword.amount)
        }
      }
      if (beat) {
        const part = limbs[lead ? 1 : 0]
        if (handFrame) seal(0, 0, sprint, air)
        signArm(part, skull, beat, armPose)
        continue
      }
      if (handFrame) {
        seal(release ? 0 : jutsu, release ? jutsu : 0, sprint, air)
        if (personalArms > 0) {
          const flex = limbs[lead ? 1 : 0].flex
          const amount = personalArms * (1 - jutsu)
          flex[0] = mix(flex[0], joint.open, amount)
          flex[1] = mix(flex[1], joint.fist, amount)
          const limit = 1 - flex[2]
          const sum = flex[0] + flex[1]
          if (sum > limit && sum > 0) {
            flex[0] *= limit / sum
            flex[1] *= limit / sum
          }
        }
      } else {
        const fist = !drawn ? Math.max(travelGuard, block, attack ? strikeWeight(attack) : 0) : 0
        const fingers = hero && !lead ? .41 * casual * (1 - gesture) + .87 * travelGuard : 0
        seal(release ? 0 : jutsu, Math.max(fist, fingers))
      }
      if (jutsu > 0.001) {
        const part = limbs[lead ? 1 : 0]
        const striking = release && (lead || release.dual)
        const pose = !release ? sign : striking ? (release.high ? part.lift : part.cup) : part.guardSide
        const joint = [arm, hand, wrist]
        for (let i = 0; i < 3; i++) {
          joint[i].quaternion.slerp(pose[i], jutsu)
          if (striking) joint[i].quaternion.slerp(part.thrust[i], release.push * jutsu)
        }
      }
    }
    if (slash) waist.rotation.y += attack.spin || 0
    if (style !== 'cast') {
      if (!release && cast <= 0) {
        if (!drawn && travelGuard > 0.004) bareGuard(skeleton, 'fist', t, travelGuard)
        coverFace(skeleton, drawn)
      }
      if (!drawn && attack) bareStrike(skeleton, state, attack)
    }
    if (changing) weapon.update(t, ease(0.715, 0.96, drawPhase), drawPhase > 0.323)
    else weapon?.update(t, ease(0.55, 0.963, wield))
    turnInAir?.apply(waist)
    if (!release && !attack && cast <= 0 && !state.combat && (state.wallRun || state.ledge || state.kick))
      travelPose(skeleton, state, scale, armPose)
    // Continue the flight silhouette into a landing. The legs have
    // already found the floor, so blend only the three arm joints.
    if (bound?.carry > 0) {
      for (const {bone, from} of catchPose) bone.quaternion.slerp(from,bound.carry)
    }
    if (bound) applyLeapCapture(bound,skeleton,state,glide)
    if (loadingGap) handoff.advance(dt)
    body.refit?.()
    return duelling?.active ? duelling.contact : footfall
  }
  return {
    root,
    animate,
    reset,
    get blade() {
      return drawn ? weapon.socket : null
    },
    rig: skeleton,
    get breath() {
      return breathWeight
    },
    refit: body.refit,
    scale,
    get drawn() {
      return drawn
    },
    setDrawn(value) {
      if (!weapon) return false
      drawn = !!value
      rightGuard = 0
      return drawn
    },
    feet: limbs.map((l) => l.foot),
    get stance() {
      const side = duelling?.stance || (previousContact % 2 ? -1 : 1)
      return limbs.find((l) => l.s === side).foot
    },
  }
}
