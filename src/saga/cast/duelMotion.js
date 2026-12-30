import { combatCapture } from './combatCapture.js'
import { evasion } from './esquive.js'
import { Euler, Quaternion, Vector3 } from 'three'
import { placeHand } from '../../weapons.js'
import { blendArc } from '../../blendArc.js'
import { movingGuard } from '../../stanceMotion.js'
import { sampleStrike, strikeWeight } from '../../strikeMotion.js'
import { clamp, dice, exp, mix, sin, step, TAU } from './moule.js'

// The two wrists are in chest space, with X measured out from the midline.
// Foreshortening hides a fist held straight ahead, so give its opposite a
// different height and elbow line. Pitch measures up from a low fist.
const palm = (x, y, reach, pitch, roll, elbow, open = 0) =>
  ({ x, y, z: -reach, pitch, roll, elbow, open, sign: 0 })
const hands = {
  chin: palm(.122, .514, .241, 1.16, -.26, -.13),
  temple: palm(.288, .574, .277, 1.26, .33, .15),
  shield: palm(.146, .463, .328, 1.02, -.46, .04),
  jab: palm(.195, .471, .464, .51, -.36, .05),
  ribs: palm(.267, .237, .246, .49, -.62, .03),
  hook: palm(.369, .482, .359, .81, -.31, .29),
  hip: palm(.283, .139, .066, .31, -.33, .14),
  sweep: palm(.397, .133, .228, -.37, .22, .35, .9),
  wing: palm(.565, .293, .301, .11, -.52, .14, 1),
  edge: palm(.283, .506, .461, .88, .84, .07, 1),
  high: palm(.319, .643, .403, 1.03, .91, .18, 1),
  guide: palm(.122, .328, .447, .54, .23, .06, 1),
  center: palm(.064, .373, .278, 1.16, -.07, -.15, 1),
  low: palm(.231, .181, .404, .18, -.91, .031, 1),
}

// Front and side offsets of each ankle, extra knee bend, shoulder angle,
// lean and bank. The rhythm is independent of the animation of the feet.
// A chamber can rise over the shoulder, go out wide or fall to the hip.
const form = (left, right, [front, width, drop], [yaw, lean, bank],
  [pace, bounce, sway], [widthLoad, lift, coil, mass]) => ({
  left, right, front, width, drop, yaw, lean, bank, pace, bounce, sway, widthLoad, lift, coil, mass,
})
const styles = {
  nao: form('sweep', 'jab', [.322, .152, .061], [.58, .284, -.129], [6.8, .021, .04], [.12, -.155, .27, .19]),
  kaede: form('high', 'low', [.192, .144, -.021], [-.36, -.034, .057], [2.4, .005, .026], [.047, .237, -.115, .27]),
  takeru: form('hook', 'ribs', [.179, .296, .088], [.088, .216, .093], [2.96, .01, .022], [.19, -.084, .32, .98]),
  rino: form('center', 'edge', [.233, .178, .023], [.377, .086, -.062], [3.91, .014, .039], [-.08, .104, .151, .35]),
  ikue: form('jab', 'temple', [.215, .251, .044], [-.309, .14, .118], [3.43, .013, .018], [.128, .289, .218, .87]),
  genjiro: form('shield', 'hip', [.282, .237, .072], [.449, .206, -.065], [2.68, .006, .021], [.065, -.142, .202, .82]),
  kuzuri: form('wing', 'center', [.161, .147, -.031], [-.462, -.069, -.087], [1.97, .003, .014], [.236, -.011, -.198, .32]),
  mio: form('chin', 'shield', [.162, .153, .027], [.123, .127, .043], [9.56, .028, .038], [-.043, .172, .13, .12]),
  isao: form('low', 'high', [.24, .195, -.013], [.423, .009, .034], [2.11, .006, .018], [-.052, .179, .218, .54]),
  pupil: form('temple', 'shield', [.211, .221, .023], [.254, .119, -.05], [5.96, .018, .03], [.118, .068, .201, .32]),
  courier: form('chin', 'jab', [.291, .175, .046], [.532, .196, -.107], [5.07, .022, .025], [.056, -.127, .251, .27]),
  fighter: form('ribs', 'edge', [.264, .245, .058], [.379, .15, .032], [4.23, .014, .031], [.137, -.103, .276, .59]),
  captain: form('hook', 'guide', [.249, .272, .047], [.24, .067, .055], [3.27, .009, .028], [.105, .17, .237, .74]),
  sage: form('hip', 'edge', [.212, .163, -.022], [.517, .043, -.017], [2.27, .005, .019], [-.023, .194, .19, .45]),
  worker: form('shield', 'hook', [.166, .239, .048], [-.181, .125, .067], [3.68, .016, .027], [.168, .091, .197, .78]),
  host: form('center', 'sweep', [.193, .166, .009], [-.25, .099, -.038], [3.79, .012, .041], [.173, -.086, -.137, .38]),
}
const grades = ['pupil', 'courier', 'fighter', 'captain', 'sage']
const trade = {
  enseignant: 'sage', maître: 'isao', garde: 'genjiro', soldat: 'captain', ninja: 'fighter', candidat: 'pupil',
  fleuriste: 'host', herboriste: 'rino', soigneur: 'rino', enfant: 'mio', ancien: 'sage', moine: 'isao',
  hôte: 'host', tisserand: 'kaede', forgeron: 'ikue', charpentier: 'worker', cuisinier: 'worker',
  porteur: 'takeru', marchand: 'worker', élégante: 'kaede', musicien: 'kuzuri', voyageur: 'nao',
  batelier: 'takeru', pêcheur: 'courier', paysan: 'worker', lettré: 'kuzuri',
}
function styleFor({ id = '', spec = {}, gown }, key) {
  let seed = 193
  for (const c of id) seed = Math.imul(seed, 31) + c.charCodeAt(0)
  const d = dice(seed), known = styles[id] || (id.startsWith('heros-') && styles[grades[id[6]]])
  const occupation = spec.age < 13 ? 'mio' : trade[spec.trade] ||
    (spec.age > 64 ? 'sage' : gown ? 'host' : spec.bulk === 'costaud' ? 'takeru' : grades[Math.floor(d(0, 4))])
  const p = { ...(known || styles[occupation]), phase: d(0, TAU) }
  // Two people in one uniform keep a different strong side even when the
  // same encounter assigns them a new opponent slot or combat school.
  if (!known) {
    if (d() < .5) {
      const first = p.left
      p.left = p.right
      p.right = first
      p.yaw *= -.79
      p.bank *= -1
    }
    p.width += d(-.025, .025)
    p.front += d(-.027, .027)
    p.pace *= d(.82, 1.23)
    p.yaw += d(-.116, .116)
    p.drop += d(-.013, .026)
    p.lift += d(-.073, .073)
    p.widthLoad += d(-.045, .045)
    p.coil *= d(.72, 1.27)
  }
  p.jitter = known ? 0 : d(-.061, .061)
  p.staff = id === 'isao' || (id !== 'genjiro' && key === 'local-master')
  p.guards = [p.left, p.right].map((name) => ({
    ...hands[name], arcs: { arm: new Quaternion(), hand: new Quaternion(), palm: new Quaternion() },
  }))
  return p
}

// Remove our extra wind-up before the actual contact. For linked attacks,
// sample both sides of the same handover as the game's wrist/weapon paths.
function beats(p, a, m) {
  const { t } = m
  const side = a.action === 'back' || a.action === 'left' || a.action === 'rise' ? -1 : 1
  const load = 1 - step(.152 + .07 * p.mass, .399, t)
  const follow = step(.537, .703 + .09 * p.mass, t)
  // A jab tests the distance. The next blow comes off the other heel.
  // The closing strike returns lower for the heavyweights, or sweeps
  // out to the side in an open-palm guard. Leave 40–53% for contact.
  const link = a.n ?? a.swing ?? 0
  const finish = a.finish || a.closing || a.heavy || link === 2
  const alternate = link % 2 ? -1 : 1
  const dip = (finish ? .88 : link ? .55 : .13) * (load + .58 * follow)
  const sweep = (finish ? 1 : .58) * alternate * (load - .66 * follow)
  return { load, follow, wind: side * (load - follow * .77), dip, sweep }
}

export function duelMotion(person, rig) {
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  let performance, context, contextualSpin
  let dodge, p, guard = 0, guardSpeed = 0, ready = 0, load = 0, follow = 0, wind = 0, hit = 0, armed, paired
  let dip = 0, sweep = 0
  let pulse = 0, rock = 0, counter = 0, feint = 0, brace = 0, flinch = 0, active = false
  const feet = { width: 0, forward: 0 }
  const tilt = new Euler(), tool = new Quaternion(), toolArc = new Quaternion()
  const down = new Vector3(0, -1, 0), direction = new Vector3(), align = new Quaternion(), identity = new Quaternion()
  function begin(t, dt, state, cast, release, drawn) {
    p ??= styleFor(person, rig.key)
    dodge = state.combat && !release && !(cast > 0) && !(state.flinch > 0) && state.evasion
    const grounded = state.grounded && !state.climb && !state.dash && !state.flight && !(cast > 0)
    active = grounded && (!release || release.sword)
    const attack = active && release?.sword ? release : null
    contextualSpin = attack?.spin
    context = state
    performance = state.combat && !drawn && !state.flinch && attack
    // Light guards double-step, heavy ones settle on the trailing foot,
    // open palms trace an arc. The shoulders lag behind the hips.
    const clock = t * p.pace + p.phase
    rock = sin(.5 * clock + .74)
    const beat = clock + (.28 + .51 * p.mass) * rock
    pulse = sin(beat)
    counter = sin(beat - .52 - .49 * p.mass)
    feint = p.pace > 5 ? step(.25, 1, pulse) * (.66 + .34 * rock) : 0
    pulse -= .19 * p.mass * sin(2 * beat)
    if (p.pace > 5) pulse *= .89 + .27 * rock
    armed = drawn
    paired = false
    flinch = active ? clamp(state.flinch || 0) : 0
    const circle = movingGuard(state)
    const wait = active && state.combat ? 1 - (1 - .88 * circle) * clamp((state.velocity || 0) / 5.2) : 0
    // A long weapon magnifies a sudden change in shoulder speed. Ease
    // both ends of a guard change before the IK and two-hand grip solve.
    const delta = guard - wait, rate = 23, decay = exp(-rate * dt)
    const velocity = guardSpeed + rate * delta
    guard = clamp(wait + (delta + velocity * dt) * decay)
    guardSpeed = (guardSpeed - rate * velocity * dt) * decay
    hit = attack ? strikeWeight(attack) : 0
    ready = active ? guard * (1 - hit) * (1 - flinch) : 0
    brace = wind = load = follow = dip = sweep = 0
    if (attack) {
      const pos = sampleStrike(attack, (a, m) => beats(p, a, m))
      const weight = hit * (1 - flinch)
      load = weight * pos.load
      follow = weight * pos.follow
      wind = weight * pos.wind
      dip = weight * pos.dip
      sweep = weight * pos.sweep
    }
  }
  function plant(waist, weight) {
    if (!p) return
    const { block } = rig
    brace = ready * block
    ready *= 1 - block
    // Pelvis first. The original ground solver still owns both ankles.
    feet.forward = weight * (p.front - .221)
    feet.width = weight * (p.width - .209)
    const rest = active ? weight * (1 - hit) * (1 - flinch) : 0
    const lean = rest * (1 - block)
    waist.position.y -= rest * (p.drop + p.bounce * pulse) + (.011 + .043 * p.mass) * load + .03 * p.mass * follow
    waist.position.x += lean * (p.sway * rock - .024 - .17 * p.bank) - .023 * wind
    waist.position.y -= (.024 + .053 * p.mass) * dip
    waist.position.x += (.022 + .10 * p.widthLoad) * sweep
    waist.position.z += lean * (.024 - .25 * p.lean + .013 * counter - .047 * feint) + .043 * load - .024 * follow
    waist.rotation.y += lean * (.44 * p.yaw - .13 + .043 * rock) - .35 * p.coil * wind
    waist.rotation.z -= p.bank * (.32 * lean + .7 * brace)
    return feet
  }
  function strike(hand, side, a, motion) {
    if (!active || a.air || a.turn) return
    const { load, follow, dip, sweep } = beats(p, a, motion)
    const kick = ['lowkick', 'kick', 'knee', 'heel'].includes(a.action)
    const free = kick || a.action === (side > 0 ? 'back' : 'punch')
    if (free) {
      // Return the opposite elbow to the ribs or use it for balance.
      const k = .74 * motion.strike
      const guard = hands[side > 0 ? p.right : p.left]
      hand.x = mix(hand.x, side * (guard.x + (kick ? .125 : .03)), k)
      hand.y = mix(hand.y, guard.y, k)
      hand.z = mix(hand.z, kick && side > 0 ? .156 : guard.z * .73, k)
    }
    hand.x += side * (p.widthLoad * load + (.115 - .47 * p.widthLoad) * follow)
    hand.x += sweep * (.032 + .077 * (1 - p.mass))
    hand.y += (p.lift - .08) * dip
    hand.y += p.lift * load - (.67 * p.lift + .047) * follow
    hand.z += (.029 + .079 * p.mass) * load - .047 * follow
  }
  function grip(side, kind, target, path, draw) {
    if (!p) return
    paired = kind === 'pole' || kind === 'heavy'
    if (draw > 0) armed = true
    const weight = step(.61, 1, draw)
    if (!weight || !(ready || load || follow)) return
    // Both grips and the tip are solved from this single transform.
    const staff = paired && p.staff
    const fan = kind === 'wind', brush = kind === 'ink'
    const lateral = paired ? (staff ? .148 : .181) : fan ? .405 : brush ? .315 : hands[p.right].x + .072
    const height = paired ? (staff ? .465 : .231) : fan ? .427 : brush ? .551 : hands[p.right].y
    const depth = paired ? (staff ? -.294 : -.324) : brush ? -.24 : -.306
    const rest = weight * ready
    target.x = mix(target.x, side * (lateral + .018 * rock), rest)
    target.y = mix(target.y, height + p.jitter + .023 * counter, rest)
    target.z = mix(target.z, depth - .031 * pulse, rest)
    const yaw = paired ? (staff ? .077 : .258) : fan ? .133 : brush ? .18 : 1.162
    const angle = paired ? (staff ? .943 : .128) : fan ? .68 : brush ? .737 : .177 + 2 * p.lift
    // A quarter turn around the haft keeps the knuckles in line with
    // the forearm. The support palm follows the very same rotation.
    const roll = paired ? 1.52 : brush ? 1.26 : fan ? .74 : 1.42
    tool.setFromEuler(tilt.set(roll, yaw + .043 * rock, angle + .058 * counter, 'YZX'))
    blendArc(path, tool, rest, toolArc)
    if (load || follow) {
      target.x += weight * side * (.61 * p.widthLoad * load - .054 * follow)
      target.y += weight * (.62 * p.lift * load - .056 * follow)
      target.z += weight * (.067 * load - .031 * follow)
      const pitch = weight * ((p.lift + .092) * load - .21 * follow)
      path.premultiply(tool.setFromEuler(tilt.set(0, weight * p.coil * wind, pitch, 'YXZ')))
    }
  }
  function finish() {
    settle()
    if (performance) combatCapture(rig, performance, context, p)
  }
  function settle() {
    if (dodge) return evasion(rig, dodge, p, armed, reduced?.matches)
    if (!p || !(ready || brace || load || follow || flinch)) return
    const { chest, waist, skull, limbs } = rig
    const tension = p.coil * wind + (.062 + .17 * p.mass) * sweep
    // The full turn lives on the pelvis. Subtracting an unwrapped 2π
    // while blending back to guard would spin the ribcage back on its own.
    const facing = waist.rotation.y - (contextualSpin || 0)
    const shift = (p.yaw + .061 * rock + .096 * feint - chest.rotation.y - facing) * ready
      - tension + .39 * p.yaw * brace + p.bank * 2.2 * flinch
    const pitch = (.017 * pulse - p.lean - chest.rotation.x) * ready
      + (.42 * p.lift - .086) * load - .147 * p.mass * follow - p.mass * (.137 * flinch + .063 * brace)
    const bank = (p.bank + p.sway * counter - chest.rotation.z) * ready
      + (.063 + .36 * p.bank) * sweep + (.06 + p.bank) * wind + p.bank * (brace - 1.76 * flinch)
    chest.rotation.y += shift
    chest.rotation.x += pitch
    chest.rotation.z += bank
    skull.rotation.y -= .89 * shift
    skull.rotation.x -= .71 * pitch + .064 * ready * p.mass
    skull.rotation.z -= .63 * bank
    if (paired || ready < .001) return
    for (let i = 0; i < (armed ? 1 : 2); i++) {
      const l = limbs[i], s = l.s, point = p.guards[i], hand = hands[s > 0 ? p.right : p.left]
      const circle = hand.open * (.027 + p.sway)
      point.x = s * (hand.x + .028 * rock - .44 * p.jitter + circle * pulse)
      point.y = hand.y + s * (p.jitter + (.013 + p.bounce + .58 * circle) * counter)
      point.z = hand.z - s * (p.sway * (.6 * pulse + .4 * rock) + .043 * feint)
      point.pitch = hand.pitch + s * .081 * pulse
      placeHand(l, point, ready, p, point.arcs)
      // Tilt the hand towards the line of the forearm as the elbow opens.
      // Keep a little flex for a palm stop, less for a closed fist.
      direction.set(0, l.handFrame ? 1 : -1, 0).applyQuaternion(l.wrist.quaternion)
      const flex = direction.angleTo(down)
      const relax = ready * clamp(1 - (.27 + .17 * point.open) / flex)
      if (relax) l.wrist.quaternion.premultiply(align.setFromUnitVectors(direction, down).slerp(identity, 1 - relax))
      l.fist = mix(l.fist || 0, 1 - point.open, ready)
    }
  }
  rig.duelMotion = { begin, plant, strike, grip, finish, get evading() { return !!dodge }, get planted() { return active }, get striking() { return hit }, get mass() { return p?.mass } }
  return rig.duelMotion
}
