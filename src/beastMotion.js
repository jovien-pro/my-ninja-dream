import { limbsV4, summons } from './summonForms.js'
import { sin, cos, clamp, mix, PI } from './geo.js'
import { ease, sampleStrike } from './strikeMotion.js'

const pulse = (t, start, peak, finish) => ease(start, peak, t) * (1 - ease(peak, finish, t))

// Footfall delays at a gallop, in cycles from the left forepaw.
// Akamaru gathers both pairs then extends in suspension. Pakkun
// retains a diagonal trot. Tonton rocks between the two pairs.
// Kurama reaches with the opposite lead to his hindquarters.
const delays = {
  akamaru: [0, 0.084, 0.524, 0.426],
  pakkun: [0, 0.433, 0.497, 0.942],
  tonton: [0, 0.035, 0.416, 0.45],
  kurama: [0, 0.221, 0.728, 0.516],
  kamatari: [0, 0.5],
}
export function delayFor(key, i, trot, gallop) {
  const extra = limbsV4[key]
  if (extra?.midFront) return extra.delays[i] + 0.083 * (i % 2) * gallop
  if (extra && !extra.fore) return i * extra.delays[1]
  if (key === 'kamatari') return i * 0.5
  const slow = i < 2 ? i * 0.5 : 0.5 + (i - 2) * 0.5 + 0.22 * (1 - trot)
  return mix(slow, (extra?.delays || delays[key])[i], gallop)
}

// Compute all attack-space channels before applying IK. The outgoing
// and incoming move may change paws or even switch to an aerial dive.
// Sampling both on the same transition clock keeps the join continuous.
function stroke(key, a, { t, arc, strike }) {
  const second = a.step === 2 || a.swing === 1
  const side = second ? -1 : 1
  const spin = a.action === 'circle' || a.action === 'heel'
  const wind = pulse(t, 0, 0.186, 0.39)
  const snap = pulse(t, 0.047, 0.45, 0.914)
  const over = pulse(t, 0.423, 0.614, 0.905)
  const sweep = spin ? snap : 0
  const dive = a.dive ? strike : 0
  const arcTurn = (arc - 0.5) * 2 * snap
  const lash = pulse(t, 0.236, 0.438, 0.625)
  // Positive pitch raises the nose. Positions are fractions of hip height.
  let pitch = 0,
    turn = 0,
    roll = 0,
    drive = 0,
    heave = 0,
    near = 0,
    far = 0,
    open = 0,
    bite = 0,
    reach = 0,
    slice = 0,
    handX = 0,
    handY = 0,
    handZ = 0,
    free = 0
  if (summons[key]) {
    const form = limbsV4[key]?.style
    const toad = form === 'toad'
    const shell = form === 'shell' || form === 'island'
    const coil = key === 'aoda' || key === 'hakuja' || key === 'manda'
    const pounce = form === 'cat' || form === 'pounce' || form === 'prowl'
    const ram = key === 'baku' || key === 'kokuo'
    const slug = key === 'katsuyu' || key === 'saiken'
    const last = a.step === 3
    const mass = limbsV4[key]?.mass || 1.038
    const reachBeat = key === 'songoku' || key === 'matatabi' || key === 'jubi'
    const highlight = second ? -0.61 : last ? 0.401 : 1
    const power = clamp(0.72 + 0.19 * mass)
    drive = (ram ? 0.543 : coil ? 0.445 : slug ? 0.276 : 0.358) * snap - (ram ? 0.201 : 0.126) * wind
    heave = (shell ? 0.083 : toad ? 0.18 : 0.104) * strike - 0.109 * wind - 0.039 * over
    pitch =
      (shell ? 0.073 : ram ? 0.227 : coil ? 0.092 : last ? -0.141 : 0.116) * snap +
      (second ? 0.159 : -0.068) * strike -
      0.134 * wind -
      0.212 * dive
    turn = highlight * (0.368 * snap - 0.211 * wind) * power + 0.284 * arcTurn
    roll = (second ? 0.172 : last ? 0.028 : -0.122) * strike + 0.083 * sweep
    near = second ? 0 : (last ? 0.73 : 1) * snap
    far = second ? snap : last ? 0.93 * snap : 0
    reach = (reachBeat ? 0.676 : pounce ? 0.476 : ram ? 0.21 : 0.351) * strike
    slice = side * (pounce ? 0.347 : reachBeat ? 0.295 : 0.119) * arcTurn
    open = pulse(t, 0.064, 0.379, 0.598) * (coil || pounce || toad ? 0.91 : 0.58)
    bite = lash * (ram ? 0.21 : coil ? 1.33 : 0.516)
    free = second ? strike : 0
    if (shell) {
      pitch *= 0.43
      roll *= 0.42
      near *= 0.236
      far *= 0.257
      turn *= 0.834
    }
    if (key === 'manda') {
      turn *= 1.33
      bite *= 1.15
      drive *= 1.117
    }
    if (key === 'gyuki') {
      roll *= 0.733
      turn += 0.116 * arcTurn
      pitch *= 0.814
    }
    if (key === 'kyodaigumo') {
      turn += 0.174 * arcTurn
      reach *= 1.447
      pitch *= 0.8
    }
    if (key === 'tora') {
      turn += 0.242 * arcTurn
      pitch += 0.116 * strike
      heave += 0.148 * snap
    }
    if (key === 'ibuse') {
      drive *= 1.24
      turn += 0.191 * arcTurn
      open *= 1.37
    }
    if (key === 'isobu') {
      turn += 0.229 * arcTurn
      pitch -= 0.026 * strike
    }
    if (key === 'gamatatsu') {
      heave += 0.152 * strike
      roll += 0.127 * arcTurn
    }
    if (key === 'gamamaru') {
      pitch *= 0.734
      turn *= 0.86
      roll *= 0.52
    }
    if (key === 'gamabunta' || key === 'gamahiro') {
      const twin = key === 'gamahiro'
      if (a.armed) {
        const thrust = a.action === 'jab'
        const cross = a.step >= 3
        near = !twin || !second || cross ? snap : 0.21 * snap
        far = twin && (second || cross) ? snap : 0.22 * snap
        handX =
          (thrust ? -1.146 : -1.079) * snap + (a.action === 'rise' ? 0.83 : -0.344) * arcTurn + 0.31 * wind
        handY = (thrust ? 0.438 * side : 1.021 * side * arcTurn) + 0.143 * strike
        handZ = (0.47 + (cross ? 0.4 : 0.063)) * snap + 0.259 * arcTurn
        turn += cross ? 0.411 * arcTurn : 0.148 * strike
        pitch += (cross ? 0.156 : thrust ? 0.037 : -0.049) * strike
      } else {
        turn += (twin ? 0.166 : 0.113) * arcTurn
        heave += (twin ? 0.071 : 0.038) * snap
      }
    }
    if (key === 'gamaken' && a.armed) {
      // Push the fork forward with the whole forearm, then lever the
      // second strike up. The last two sweeps share a stable right grip.
      const rise = a.action === 'rise'
      const low = a.action === 'low' || a.dive
      near = (spin ? 0.686 : rise ? 0.804 : 1) * snap
      far = 0.347 * snap
      pitch += (rise ? 0.142 : low ? -0.119 : spin ? 0.073 : 0.019) * strike
      turn = spin ? 0.61 * arcTurn : turn * 0.813
      handX = rise
        ? -1.178 * snap + 0.693 * arcTurn
        : low
          ? -1.282 * snap
          : spin
            ? -1.056 * snap
            : -1.177 * snap + 0.173 * wind
      handY = spin ? -0.973 * arcTurn : low ? 0.645 * arcTurn : rise ? 0.474 * snap : 0.336 * snap
      handZ = spin ? -0.558 * arcTurn + 0.348 * snap : low ? 0.193 * snap : 0.461 * snap
    }
    if (key === 'kokuo' && second) {
      pitch -= 0.241 * strike
      drive += 0.137 * strike
    }
    if (key === 'aoda' && second) {
      pitch += 0.065 * wind - 0.092 * strike
      bite *= 1.24
    }
    if (key === 'hakuja') {
      turn *= 1.179
      roll *= 0.494
    }
    if (key === 'saiken') {
      turn *= 0.673
      pitch -= 0.067 * strike
    }
    if (key === 'chomei') {
      pitch += 0.17 * wind - 0.29 * strike
      roll += 0.274 * arcTurn
    }
    if (key === 'shukaku' && last) {
      turn += 0.318 * strike
      drive *= 0.56
    }
    if (key === 'matatabi' && second) {
      open *= 1.11
      bite *= 1.52
      drive += 0.176 * snap
    }
    if (key === 'shu') {
      roll += side * 0.036 * strike
      turn += 0.154 * arcTurn
    }
    if (key === 'enma' && second) {
      turn -= 0.141 * strike
      pitch -= 0.105 * snap
    }
    if (key === 'jubi') {
      turn *= 0.831
      open += 0.656 * snap
    }
    if (key === 'gama') {
      pitch -= 0.054 * snap
      roll -= 0.096 * snap
    }
    if (key === 'fukasaku' && second) {
      pitch += 0.022 * snap
      turn *= 0.44
    }
    if (key === 'shima' && second) {
      pitch -= 0.21 * snap
      turn *= 0.65
    }
  } else if (key === 'akamaru') {
    // Spring from both hind feet. Snap jaws on the first beat and
    // switch to a one-paw rake, then tuck the limbs for the roll.
    const rake = second && !spin
    const leap = rake ? 0.43 : 1
    drive = (a.run ? 0.49 : 0.38) * snap - 0.17 * wind
    heave = 0.113 * leap * strike - 0.205 * wind - 0.102 * over
    pitch = 0.12 * wind + 0.125 * snap - 0.25 * lash - 0.29 * dive
    turn = side * ((rake ? 0.49 : 0.19) * snap - 0.27 * wind) + 0.139 * arcTurn
    roll = 0.45 * sweep - side * 0.12 * strike
    open = rake ? 0 : pulse(t, 0.063, 0.331, 0.511)
    bite = rake ? 0 : lash
    near = rake ? 0 : 0.65 * strike
    far = rake ? strike : 0.52 * strike
    reach = 0.41 * snap
    slice = rake ? 0.26 * arcTurn : 0
  } else if (key === 'pakkun') {
    // Low snap at the ankle with a sideways wrench, keeping one paw down.
    drive = 0.46 * strike - 0.117 * wind - 0.055 * over
    heave = -0.122 * wind - 0.156 * snap + 0.053 * over
    pitch = 0.127 * wind - 0.24 * strike + 0.085 * over - 0.183 * dive
    turn = side * (-0.367 * wind + 0.256 * snap + 0.204 * over) - 0.18 * sweep
    roll = -0.225 * side * snap + 0.169 * sweep
    open = pulse(t, 0.09, 0.32, 0.49)
    bite = lash
    near = second ? 0 : 0.32 * strike
    far = second ? 0.7 * strike : 0
    reach = 0.3 * snap
    slice = 0.194 * side * arcTurn
  } else if (key === 'tonton') {
    // A snout-first scoop, a shoulder check and a hip-led turn.
    drive = (second ? 0.42 : 0.51) * snap - 0.235 * wind
    pitch = second ? 0.115 * wind - 0.163 * snap : -0.16 * wind + 0.28 * strike - 0.133 * over
    pitch -= 0.38 * dive
    heave = -0.13 * wind + 0.142 * strike - 0.106 * over
    turn = side * (-0.285 * wind + 0.173 * snap) + (spin ? 0.43 : 0.18) * arcTurn
    roll = (second ? 0.316 : -0.087) * snap + 0.266 * sweep
    near = (second ? 0.23 : 0.53) * strike
    far = (second ? 0.52 : 0.53) * strike
    reach = 0.24 * snap
    bite = 0.76 * strike
  } else if (key === 'kurama') {
    // Raise the wrist before sweeping the claws across the midline.
    // The jaw and the tails have independent anticipation and recoil.
    const rake = !spin && !second
    drive = (spin ? 0.087 : 0.31) * snap - 0.076 * wind
    pitch = 0.05 * wind - 0.093 * snap - 0.085 * over - 0.11 * dive
    turn = (rake ? 0.312 : spin ? 0.493 : -0.189) * arcTurn - 0.114 * side * wind
    roll = side * (0.097 * wind - 0.124 * strike) + 0.137 * sweep
    heave = -0.158 * wind - 0.096 * snap + 0.082 * over
    near = rake ? pulse(t, 0.018, 0.355, 0.761) : 0
    far = rake && a.dive ? 0.79 * strike : 0
    reach = 0.74 * strike - 0.146 * wind
    slice = rake ? -0.382 * arcTurn : 0
    open = second && !spin ? pulse(t, 0.073, 0.338, 0.512) : 0.285 * snap
    bite = second && !spin ? strike : 0
  } else {
    // Keep the butt of the scythe clear of the legs while the right
    // arm steers the leading edge. The free paw checks the momentum.
    const up = a.action === 'rise'
    drive = 0.15 * snap - 0.091 * wind
    heave = -0.148 * wind - 0.073 * over + 0.077 * strike
    pitch = 0.125 * wind - 0.184 * strike - 0.124 * dive + 0.142 * sweep
    turn = side * (-0.28 * wind + 0.29 * snap) + 0.227 * arcTurn
    roll = -0.11 * wind + 0.187 * snap
    near = second ? 0 : 0.55 * strike
    far = second ? 0.62 * strike : 0
    reach = 0.44 * strike
    if (a.armed) {
      handX = up ? -0.94 * wind - 0.74 * strike + 0.41 * over : 0.42 * wind - 1.09 * strike - 0.51 * over
      handY = up ? -0.74 * strike : 0.49 * wind - 0.62 * strike - 0.56 * over
      handZ = up ? -0.39 * wind - 0.31 * strike + 0.31 * over : -0.68 * wind - 0.414 * strike - 0.307 * over
      if (spin) {
        handX = -0.931 * snap
        handY = -0.69 * snap
        handZ = 0.29 * arcTurn - 0.443 * wind
      }
      if (a.dive) {
        handX -= 0.352 * strike
        handZ += 0.22 * strike
      }
    } else {
      handX = 0.285 * strike
      handY = 0.428 * arcTurn
      handZ = 0.22 * snap
      free = second ? strike : 0
    }
  }
  return {
    wind,
    snap,
    over,
    sweep,
    dive,
    strike,
    pitch,
    turn,
    roll,
    drive,
    heave,
    near,
    far,
    open,
    bite,
    reach,
    slice,
    handX,
    handY,
    handZ,
    free,
  }
}

const neutral = stroke('akamaru', {}, { t: 0, arc: 0, strike: 0 })
export const attackFor = (key, swing) =>
  swing ? sampleStrike(swing, (move, time) => stroke(key, move, time)) : neutral

// Leg reach, pad lift, and pressure on the spine all come from the
// same stride phase. Compress towards the centre at the apex, not
// while pushing off. The hip stays in the simulation's local frame.
export function formFor(
  key,
  {
    walk,
    roll,
    beat,
    bounce,
    cycle,
    gallop,
    tuck,
    rise,
    air,
    sprint,
    dash,
    guard,
    coil,
    compression,
    second,
  },
) {
  const speed = sprint * walk
  const run = walk * gallop
  const climb = Math.max(0, rise)
  const drop = Math.max(0, -rise)
  const apex = tuck * (1 - Math.abs(rise))
  const low = guard * (1 - air) * (1 - walk)
  let pitch = 0,
    lean = 0,
    twist = 0,
    lateral = 0,
    height = 0,
    carry = 0,
    front = 0,
    back = 0,
    frontLift = 0,
    backLift = 0,
    lift = 1,
    track = 0,
    spread = 0,
    recoil = 0,
    neck = 0,
    flick = 0
  if (limbsV4[key]) {
    const { style, mass, fore, cadence } = limbsV4[key]
    const biped = !fore
    const toad = style === 'toad'
    const shell = style === 'shell' || style === 'island'
    const cat = style === 'cat' || style === 'pounce' || style === 'prowl'
    const large = style === 'gorilla' || style === 'horror'
    const ram = style === 'canter' || style === 'charge'
    const hop = sin(cycle - 0.94) * walk
    const phase = cos(cycle + 0.286) * run
    const load = toad ? 0.196 : shell ? 0.041 : 0.113
    carry = toad ? 0.152 * hop : cat ? 0.09 * phase : ram ? 0.036 * roll : 0.012 * hop
    pitch = toad
      ? 0.141 * hop - 0.112 * walk
      : shell
        ? 0.017 * bounce
        : cat
          ? 0.081 * beat - 0.103 * walk
          : large
            ? -0.083 * walk + 0.047 * phase
            : 0.063 * beat - 0.064 * walk
    pitch += 0.158 * air * rise - 0.056 * low - 0.102 * dash
    lean = (shell ? 0.048 : large ? 0.099 : 0.074) * roll + 0.098 * apex * (1 - 2 * second)
    twist =
      (ram ? 0.046 : cat ? 0.095 : shell ? 0.04 : large ? 0.13 : 0.158) * roll +
      0.133 * apex * (1 - 2 * second)
    lateral = (toad ? 0.098 : shell ? 0.043 : 0.067) * roll
    height =
      (toad
        ? 0.141 * hop + 0.129 * walk
        : shell
          ? 0.022 * bounce
          : ram
            ? 0.072 * phase + 0.046 * bounce
            : cat
              ? 0.048 * bounce + 0.069 * phase
              : 0.064 * bounce) -
      load * 0.48 * walk -
      0.063 * low
    front =
      (large ? -0.344 : ram ? -0.177 : -0.279) * air * climb +
      (ram ? 0.174 : cat ? 0.126 : large ? -0.23 : 0.08) * apex
    back =
      (large ? 0.391 : ram ? 0.29 : toad ? 0.377 : 0.196) * air * climb -
      (large ? 0.194 : ram ? 0.22 : 0.18) * apex
    frontLift = tuck * (ram ? 1.32 : large ? 0.739 : cat ? 0.922 : 0.87)
    backLift = tuck * (biped ? 1.067 : ram ? 0.791 : large ? 1.112 : 0.91)
    spread = (toad ? 0.364 : shell ? 0.098 : large ? 0.237 : 0.105) * apex
    lift = toad ? 1.219 : ram ? 1.13 : large ? 1.07 : shell ? 0.72 : 0.686 + cadence * 0.076
    neck = toad
      ? 0.118 * hop
      : ram
        ? 0.058 * beat - 0.092 * speed
        : shell
          ? 0.026 * bounce
          : cat
            ? -0.121 * walk
            : 0.062 * roll
    track = -0.065 * roll + 0.062 * phase
    flick = 0.175 * roll - 0.113 * walk + 0.089 * apex
    recoil = (0.16 + 0.027 * mass) * compression + 0.186 * coil
  } else if (key === 'akamaru') {
    // Bound with an extended flight, then gather the paws underneath.
    const stretch = cos(cycle + 0.31) * run
    carry = 0.075 * stretch
    pitch = 0.134 * beat - 0.078 * walk + 0.26 * air * rise - 0.12 * dash - 0.109 * low
    lean = 0.039 * roll + 0.13 * second * apex
    twist = 0.08 * roll - 0.13 * second * apex
    lateral = 0.039 * roll
    height = 0.037 * bounce + 0.067 * stretch - 0.065 * walk - 0.097 * low
    front = -0.39 * air * climb + 0.153 * apex
    back = 0.425 * air * climb - 0.241 * apex
    frontLift = tuck * (0.81 - 0.58 * climb)
    backLift = tuck * (1.06 + 0.22 * climb)
    lift = 1.14
    spread = 0.047 * apex
    neck = 0.08 * stretch - 0.14 * speed
    flick = 0.25 * stretch + 0.29 * air * rise
    recoil = 0.201 * compression + 0.235 * coil
  } else if (key === 'pakkun') {
    // High elbows, short steps and a low tracking nose.
    const sniff = walk * (1 - 0.83 * sprint)
    pitch = -0.119 * walk + 0.039 * bounce + 0.116 * air * rise
    lean = 0.065 * roll - 0.15 * apex
    twist = 0.124 * roll + 0.19 * apex
    lateral = 0.057 * roll
    height = 0.069 * bounce - 0.059 * walk - 0.067 * low
    front = -0.13 * air * climb + 0.185 * apex
    back = 0.23 * air * climb - 0.264 * apex
    frontLift = tuck * (0.82 - 0.34 * climb)
    backLift = tuck * 0.97
    lift = 0.877
    spread = 0.11 * apex
    neck = -0.245 * sniff - 0.126 * speed + 0.105 * air
    track = 0.103 * roll + 0.151 * sin(cycle + 0.28) * sniff
    flick = 0.193 * bounce + 0.063 * roll
    recoil = 0.212 * compression + 0.149 * coil
  } else if (key === 'tonton') {
    // A rolling walk changes into paired, springy, short bounds.
    const hop = run * sin(cycle - 0.947)
    pitch = 0.084 * bounce + 0.178 * beat + 0.273 * air * rise + 0.128 * apex - 0.127 * low
    lean = 0.118 * roll + 0.205 * apex
    twist = 0.073 * roll - 0.115 * apex
    lateral = 0.099 * roll
    height = 0.048 * bounce + 0.102 * hop - 0.034 * walk - 0.114 * low
    front = -0.232 * tuck
    back = 0.209 * tuck
    frontLift = tuck * (0.69 + 0.24 * drop)
    backLift = tuck * (0.82 + 0.31 * climb)
    lift = 0.917
    spread = 0.189 * apex
    neck = 0.06 * hop + 0.063 * air
    flick = -0.29 * hop
    recoil = 0.24 * compression + 0.186 * coil
  } else if (key === 'kurama') {
    // Stalking shoulder line, deep load then a long, flat airborne pose.
    pitch = -0.048 * walk + 0.039 * beat + 0.127 * air * rise - 0.083 * low
    lean = 0.074 * roll - 0.088 * apex
    twist = 0.104 * roll + 0.181 * apex
    lateral = 0.063 * roll
    height = 0.03 * bounce - 0.14 * walk + 0.057 * speed - 0.117 * low
    front = -0.29 * air * climb - 0.311 * apex
    back = 0.255 * air * climb - 0.218 * apex
    frontLift = tuck * (0.73 - 0.289 * climb)
    backLift = tuck * 1.106
    lift = 1.037
    spread = 0.213 * apex + 0.078 * low
    neck = -0.078 * walk + 0.046 * beat
    track = -0.059 * roll
    flick = 0.247 * speed + 0.38 * air * rise
    recoil = 0.201 * compression + 0.204 * coil
  } else {
    // Two-footed scissor kick. The tail and the free arm balance
    // the blade as the knees change lead in a double jump.
    pitch = -0.192 * walk - 0.177 * speed + 0.032 * bounce + 0.184 * air * rise - 0.086 * low
    lean = 0.072 * roll - 0.154 * apex
    twist = 0.18 * roll - 0.127 * speed - 0.24 * apex
    lateral = 0.061 * roll
    height = 0.082 * bounce - 0.083 * walk - 0.117 * low
    back = 0.12 * air * climb
    backLift = 1.27 * tuck
    lift = 1.15
    spread = 0.084 * apex
    neck = 0.034 * bounce
    flick = -0.26 * roll + 0.26 * apex
    recoil = 0.27 * compression + 0.25 * coil
  }
  return {
    pitch,
    lean,
    twist,
    lateral,
    height: height - recoil,
    carry,
    front,
    back,
    frontLift,
    backLift,
    lift,
    track,
    spread,
    neck,
    flick,
  }
}
