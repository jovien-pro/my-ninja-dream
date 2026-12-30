import { dice, mix, step, sin, PI } from './moule.js'

// Wrist position in chest space, elbow pole, optional palm rotation, finger curl.
// X is measured away from the centre on either arm. A negative X crosses
// the centre line. Keep the two forearms at different heights when folded.
const hands = {
  hip: [[.19, .134, -.076], [.94, -.05, .13], [.19, .23, -.42], 1.25],
  belt: [[.163, .109, -.151], [.74, -.23, -.12], [.59, .93, -.67], 1.73],
  front: [[.115, .094, -.184], [.41, -.65, -.39], [.53, 1.08, -.56], 1.42],
  back: [[.103, .052, .207], [.51, -.18, .54], [-.17, -.63, -.38], 1.42],
  relaxed: [[.31, -.081, -.093], [.7, -.1, .84], null, 1.18],
  loose: [[.244, -.09, -.07], [.44, -.1, .84], null, 1.16],
  fist: [[.283, -.073, -.106], [.61, -.2, .79], null, 3.21],
  hilt: [[.14, .137, -.164], [.8, -.12, -.1], [.79, .92, -.72], 3.13],
  ready: [[.258, -.028, -.154], [.59, -.21, .78], [.51, .12, -.15], 3.18],
  hold: [[.134, .296, -.217], [.5, -.8, -.4], [2.28, .12, -.76], 2.85],
  heart: [[.104, .337, -.2], [.4, -.79, -.44], [1.97, .31, -.98], 1.19],
  folded: [[-.06, .306, -.216], [.58, -.47, -.425], [1.77, 1.61, -.08], 1.79],
  under: [[-.02, .196, -.196], [.29, -.74, -.47], [1.67, 1.71, .12], 1.89],
  chin: [[.056, .413, -.21], [.52, -.86, -.54], [2.47, .26, -.78], 2.47],
  lift: [[.237, .149, -.273], [.75, -.27, .33], [1.32, .35, -.53], 2.34],
  brace: [[.157, .298, -.295], [.76, -.61, -.08], [2.42, .15, -.54], 3.21],
  palm: [[.2, .246, -.376], [.49, -.76, .25], [1.66, .76, .16], .76],
  sleeve: [[.017, .268, -.34], [.52, -.9, -.09], [1.73, .63, -.93], 1.73],
  reach: [[.257, .385, -.332], [.69, -.64, -.16], [2.47, .18, -.57], 1.31],
  shade: [[.141, .708, -.195], [.92, -.32, -.31], [2.41, .28, -1.21], .79],
  rim: [[.178, .56, -.192], [.65, -.74, -.28], [2.59, .25, -.59], 1.63],
  flex: [[.31, .418, -.285], [.7, -.69, -.17], [2.56, -.16, -.42], 3.21],
  open: [[.375, .004, -.178], [.89, .04, .45], null, .68],
  wing: [[.602, .253, -.124], [.78, -.57, .41], [.32, -.48, 1.18], .83],
  soar: [[.66, .568, -.083], [.74, -.68, .39], [.78, .02, 1.56], .7],
  spark: [[.134, .425, -.246], [.49, -.9, -.13], [2.63, .22, -.42], 3.01],
}

// A short action has a preparation, a hold and a release. The head leads the
// turn, the chest follows and the fingertips settle last. A null keeps that
// arm in its habitual pose. Both stages are solved once, just like the stance.
const motion = (approach, target, seconds, bend, turn, look, tilt, roll = 0, beats = 0) =>
  ({ approach, target, seconds, bend, turn, look, tilt, roll, beats })
const actions = {
  search: motion(['reach', null], ['shade', null], 2.55, -0.115, 0.17, 0.51, 0.048, -0.065),
  listen: motion([null, 'brace'], [null, 'chin'], 3.21, -0.028, -0.12, -0.18, -0.093, 0.097),
  spectacles: motion([null, 'reach'], [null, 'rim'], 2.08, -0.055, -0.099, -0.084, -0.12, -0.054, 2),
  shoulder: motion([null, 'ready'], [null, 'flex'], 2.29, -0.151, 0.32, -0.18, -0.15, 0.096, 1),
  stretch: motion(['open', 'open'], ['soar', 'wing'], 2.48, 0.095, 0.08, 0.24, 0.18, 0.115, 2),
  inspect: motion(['lift', 'lift'], ['palm', 'sleeve'], 3.12, -0.14, 0.108, 0.135, -0.215, -0.051),
  survey: motion([null, null], [null, null], 3.7, 0.045, -0.23, -0.52, 0.096, 0.048),
  acknowledge: motion([null, null], [null, null], 2.64, -0.112, 0.205, 0.244, -0.191, -0.04, 1),
  knuckles: motion(['lift', 'lift'], ['brace', 'sleeve'], 2.9, -0.152, -0.126, 0.146, -0.142, -0.037, 1),
  measure: motion(['hold', null], ['palm', null], 3.75, 0.078, 0.211, -0.225, -0.161, -0.06),
  focus: motion([null, 'brace'], [null, 'spark'], 2.42, -0.092, -0.162, 0.144, -0.115, 0.063),
  // Aki takes a breath and looks up the street without lifting a fist.
  courage: motion([null, null], [null, null], 2.73, .054, .081, -.31, .038, .017),
  defend: motion(['ready', 'ready'], ['brace', 'spark'], 2.15, -0.165, -0.28, 0.269, 0.052, 0.078),
  check: motion([null, 'hilt'], [null, 'palm'], 2.62, -0.074, -0.146, -0.16, -0.228, 0.039),
  welcome: motion(['front', 'front'], ['front', 'front'], 2.27, -0.2, -0.071, 0.059, -0.138),
  glance: motion([null, null], [null, null], 2.67, -0.039, 0.191, 0.461, 0.079, 0.101),
}

// Arms, line of the torso, load on the feet, expression and signature gesture.
// Hip shift and shoulder turn include the bias of the underlying standing rig.
const seat = (left, right, turn, shift, pitch, nod, stride, width, tall, pace, smile, focus, cue) =>
  ({ arms: [left, right], turn, shift, pitch, nod, stride, width, tall, pace, smile, focus, cue })
const cast = {
  nao: seat('hip', 'hip', 0.475, -0.082, -0.105, 0.092, -0.091, 1.16, 0.978, 2.66, 0.58, 0, 'search'),
  kaede: seat('under', 'folded', 0.048, 0.013, 0.047, -0.038, 0.073, 0.97, 0.999, 1.28, 0.12, 0.14, 'listen'),
  takeru: seat('hilt', 'fist', -0.232, -0.059, -0.068, -0.034, 0.146, 1.36, 0.979, 1.59, 0, 0.44, 'shoulder'),
  rino: seat('belt', 'heart', 0.386, -0.012, -0.015, 0.071, -0.061, 0.83, 0.997, 1.87, 0.38, 0, 'spectacles'),
  ikue: seat('loose', 'hip', 0.26, -0.087, -0.05, -0.026, -0.047, 1.12, 0.996, 1.51, 0.11, 0.13, 'inspect'),
  genjiro: seat('fist', 'belt', 0.481, -0.024, -0.115, 0.082, -0.11, 1.28, 0.982, 1.14, 0, 0.34, 'knuckles'),
  kuzuri: seat('under', 'back', -0.243, -0.08, 0.064, 0.022, 0.089, 0.86, 0.999, 1.06, 0.015, 0.42, 'measure'),
  mio: seat('back', 'back', 0.228, 0.011, -0.164, 0.13, -0.038, 0.87, 0.994, 2.78, 0.44, 0, 'stretch'),
  isao: seat('back', 'back', 0.494, -0.051, 0.021, 0.062, 0.058, 1.05, 0.999, 1.31, 0.14, 0.125, 'survey'),
}
const grades = [
  seat('relaxed', 'loose', .366, -.006, -.063, .045, -.078, 1.13, .992, 2.07, .43, .04, 'courage'),
  seat('hip', 'ready', -0.112, -0.076, -0.067, 0.048, 0.126, 1.27, 0.982, 2.1, 0.29, 0.1, 'focus'),
  seat('ready', 'hold', 0.495, 0.014, -0.11, 0.074, -0.153, 1.38, 0.971, 1.87, 0.15, 0.27, 'defend'),
  seat('fist', 'belt', -0.181, -0.059, -0.01, -0.026, 0.087, 1.43, 0.993, 1.43, 0.08, 0.32, 'knuckles'),
  seat(null, null, 0.371, -0.051, 0.02, 0.043, 0.031, 1.11, 0.998, 1.09, 0.11, 0.17, 'acknowledge'),
]

const roles = {
  courier: seat('hold', 'loose', 0.26, -0.003, -0.116, 0.062, 0.078, 1.12, 0.986, 2.45, 0.41, 0, 'check'),
  guard: seat('ready', 'belt', -0.215, -0.032, -0.061, -0.04, 0.114, 1.29, 0.984, 1.65, 0, 0.34, 'shoulder'),
  teacher: seat('hip', 'loose', 0.312, 0.01, 0.021, -0.052, 0.06, 1.01, 0.997, 1.29, 0.11, 0.11, 'listen'),
  healer: seat('loose', 'hold', -0.09, -0.062, -0.055, 0.063, 0.038, 0.97, 0.993, 1.89, 0.36, 0, 'inspect'),
  elder: seat('back', 'back', -0.083, -0.022, -0.128, 0.095, 0.041, 0.95, 0.985, 1.21, 0.045, 0.13, 'survey'),
  worker: seat('loose', 'hip', -0.101, -0.076, -0.069, 0.017, 0.057, 1.19, 0.986, 1.65, 0.14, 0.09, 'check'),
  host: seat('front', 'front', 0.19, -0.041, -0.009, 0.032, 0.021, 0.89, 0.997, 1.51, 0.32, 0, 'welcome'),
  child: seat('back', 'loose', -0.11, -0.006, -0.078, 0.073, 0.055, 1.13, 0.989, 2.71, 0.49, 0, 'stretch'),
  traveller: seat('belt', 'loose', 0.13, -0.013, -0.04, 0.029, 0.071, 1.11, 0.99, 1.83, 0.16, 0.07, 'glance'),
  student: seat('loose', 'ready', -0.134, -0.083, -0.085, 0.065, 0.089, 1.19, 0.984, 2.19, 0.29, 0.08, 'defend'),
  scholar: seat('under', 'heart', 0.327, 0.003, -0.049, -0.061, 0.038, 0.95, 0.997, 1.37, 0.091, 0.13, 'measure'),
  boxer: seat('belt', 'fist', 0.342, -0.022, -0.094, 0.043, 0.135, 1.37, 0.974, 1.63, 0.092, 0.27, 'knuckles'),
}
const jobs = {
  enseignant: 'teacher', maître: 'teacher', garde: 'guard', soldat: 'boxer', ninja: 'student', candidat: 'student',
  fleuriste: 'healer', herboriste: 'healer', soigneur: 'healer', enfant: 'child', ancien: 'elder', moine: 'elder',
  hôte: 'host', tisserand: 'worker', forgeron: 'boxer', charpentier: 'worker', cuisinier: 'worker',
  porteur: 'courier', marchand: 'worker', élégante: 'host', musicien: 'teacher', voyageur: 'traveller',
  batelier: 'worker', pêcheur: 'traveller', paysan: 'worker', lettré: 'scholar',
}
// Five silhouettes per trade, mirrored for handedness. Select whole pairs
// so the two wrists can meet without passing through each other.
const variants = (job, cue, ...pairs) => ({ cue, pairs: [roles[job].arms, ...pairs] })
const variations = {
  courier: variants('courier', 'search', ['hold', 'hilt'], ['heart', 'hip'], ['hold', 'belt'], ['belt', 'ready']),
  guard: variants('guard', 'search', ['under', 'folded'], ['hip', 'fist'], ['hilt', 'back'], ['loose', 'hilt']),
  teacher: variants('teacher', 'measure', ['back', 'back'], ['belt', 'back'], ['under', 'heart'], ['heart', 'loose']),
  healer: variants('healer', 'check', ['heart', 'front'], ['front', 'loose'], ['hold', 'back'], ['belt', 'heart']),
  elder: variants('elder', 'acknowledge', ['front', 'loose'], ['under', 'back'], ['hip', 'back'], ['loose', 'belt']),
  worker: variants('worker', 'inspect', ['hip', 'hip'], ['ready', 'loose'], ['hip', 'hilt'], ['front', 'hip']),
  host: variants('host', 'listen', ['front', 'heart'], ['back', 'heart'], ['hip', 'front'], ['heart', 'loose']),
  child: variants('child', 'courage', ['hip', 'loose'], ['hold', 'ready'], ['hip', 'hip'], ['loose', 'loose']),
  traveller: variants('traveller', 'search', ['hold', 'belt'], ['front', 'back'], ['belt', 'hip'], ['ready', 'back']),
  student: variants('student', 'focus', ['fist', 'hip'], ['ready', 'hold'], ['fist', 'ready'], ['hip', 'hold']),
  scholar: variants('scholar', 'listen', ['under', 'folded'], ['under', 'loose'], ['back', 'hold'], ['belt', 'front']),
  boxer: variants('boxer', 'shoulder', ['hip', 'fist'], ['ready', 'ready'], ['hilt', 'fist'], ['fist', 'fist']),
}

// A gesture clock belongs to the actor. A conversation may stop the gesture
// mid-reach. Let its arm relax, then start a fresh interval after the line.
function gestureFor(action, delay, interval, mirror) {
  const { approach, target, seconds, bend, turn, look, tilt, roll, beats } = action
  let age = -delay, fading = 0, last = -Infinity
  return (t, weight, blendArm, hand, chest, skull, dt, busy) => {
    if (busy || t < last) { age = -delay; fading = 0 }
    last = t
    if (busy) return 0
    if (weight > 0.88) {
      age += dt
      if (age >= seconds) age = -interval
      fading = Math.min(1, fading + dt * 5)
    } else {
      fading = Math.max(0, fading - dt * 7)
      if (!fading) age = -delay
    }
    if (age <= 0 || !fading) return 0
    const u = age / seconds
    const lead = step(0, 0.2, u) * step(0.9, 0.65, u) * fading
    const arc = step(0.045, 0.33, u) * step(0.98, 0.7, u) * fading
    const reach = step(0.045, 0.295, u) * step(1, 0.735, u) * fading
    const pulse = beats ? sin(2 * PI * beats * step(0.37, 0.72, u)) : 0
    const settle = step(0.19, 0.41, u) * step(0.84, 0.62, u) * (1 - 0.046 * pulse * pulse)
    chest.rotation.x += arc * (bend + 0.024 * pulse)
    chest.rotation.y += mirror * arc * turn
    chest.rotation.z += mirror * arc * roll
    skull.rotation.x += lead * (tilt + 0.04 * pulse)
    skull.rotation.y += mirror * lead * look * (0.76 + 0.24 * sin(PI * (4 * u - 1)))
    skull.rotation.z -= mirror * lead * roll * 0.53
    for (let i = 0; i < 2; i++) {
      const start = approach[i], end = target[i]
      if (!start || !end) continue
      // Blend the residual first, so the base, approach and target weights
      // always add to one even while a gesture is interrupted.
      const k = reach * settle
      blendArm(i, start.goal, reach * (1 - settle) / Math.max(1 - k, 1e-5))
      blendArm(i, end.goal, k)
      hand[i] = mix(hand[i], mix(start.close, end.close, settle), reach)
    }
    return arc
  }
}

// The IK solver aims a forearm at the wrist but leaves the roll at zero.
// Rotate the sleeve with the radius instead of spinning the entire palm at
// the cuff. Work in anatomical axes, then restore the duellist's hand socket.
export function alignPalm([, forearm, wrist], frame) {
  if (frame) wrist.multiply(frame.clone().invert())
  const axis = wrist.clone().set(0, wrist.y, 0, wrist.w).normalize()
  const neutral = wrist.clone().identity()
  const swing = wrist.multiply(axis.clone().invert())
  const angle = neutral.angleTo(swing)
  if (angle > .59) swing.slerp(neutral, 1 - .59 / angle)
  const twist = neutral.angleTo(axis)
  if (twist > 1.88) axis.slerp(neutral, 1 - 1.88 / twist)
  const roll = neutral.slerp(axis, .66)
  forearm.multiply(roll)
  wrist.multiply(axis).premultiply(roll.invert())
  if (frame) wrist.multiply(frame)
}

export function attitude(person, seed, limbs, pose) {
  const { age = 28, trade } = person.spec || {}
  const grade = person.id?.startsWith('heros-') ? Number(person.id[6]) : -1
  const known = cast[person.id] || grades[grade]
  // Use the model key, not the current story encounter or its duel slot.
  const key = person.id ? [...person.id].reduce((h, c) => (Math.imul(31, h) + c.charCodeAt(0)) >>> 0, 7) : seed
  const d = dice(key)
  const job = age < 13 ? 'child' : jobs[trade] || (age > 62 ? 'elder' : ['traveller', 'worker', 'host'][key % 3])
  const base = known || roles[job], mirror = !known && d() < 0.5 ? -1 : 1
  const gentle = person.caped || (person.stance?.weight ?? 1) < 0.5
  const { pairs, cue: alternate } = variations[job]
  const choices = known ? base.arms : pairs[Math.floor(d(0, pairs.length))]
  const bulk = person.build || {}
  const wide = Math.max(0, (bulk.chest ?? 1) - 1) * 0.16
  const solve = pair => limbs.map((limb, i) => {
    const name = pair[mirror < 0 ? 1 - i : i]
    if (!name || gentle) return null
    const [target, pole, palm, close] = hands[name]
    const [x, y, z] = target
    const out = name === 'hip' || name === 'belt' || name === 'loose' || name === 'fist'
    const clearance = wide + (y < 0.27 ? (bulk.belly || 0) * 0.061 : 0)
    const wrist = [x + (out ? wide : 0), y, z + (y < 0.46 ? Math.sign(z) * clearance : 0)]
    const goal = pose(limb, wrist, pole, palm)
    if (palm) alignPalm(goal, limb.handFrame)
    return { goal, close }
  })
  let cue = base.cue
  if (!known) {
    if (gentle) cue = ['survey', 'acknowledge', 'glance'][key % 3]
    else if (d() < 0.42) cue = alternate
  }
  // A hand behind the back must clear the flank before rising. Keep a
  // folded supporting arm still, and lift the free hand above it.
  if (choices.includes('folded')) cue = job === 'guard' && !known ? 'survey' : 'listen'
  if (cue === 'listen' && ['heart', 'under'].includes(choices[0]) && choices[1] !== 'folded') cue = 'glance'
  const score = actions[cue]
  const approach = score.approach.map((name, i) => name && choices[i] === 'back' ? 'open' : name)
  const seconds = score.seconds * (known ? 1 : d(0.96, 1.21))
  const action = { ...score, seconds, approach: solve(approach), target: solve(score.target) }
  const arms = solve(choices)
  const gesture = gestureFor(action, d(1.7, 5.3), d(5.2, 11.6), mirror)
  const turn = known ? base.turn : 0.19 + mirror * (base.turn - 0.19) + d(-0.096, 0.096)
  const shift = known ? base.shift : -0.034 + mirror * (base.shift + 0.034) + d(-0.013, 0.013)
  return { ...base, arms, cue, action, gesture, shift, turn, stride: mirror * base.stride,
    pitch: base.pitch + (known ? 0 : d(-0.033, 0.038)), width: base.width * (known ? 1 : d(0.9, 1.12)),
    tall: base.tall - (known ? 0 : d(0, 0.009)), nod: base.nod + (known ? 0 : d(-0.032, 0.04)),
    pace: base.pace * d(0.92, 1.09), phase: d(0, 2 * PI) }
}
