import { clamp, mix, sin } from './geo.js'

// Response speed, jaw or muzzle travel, signed head tilt, period between
// blinks. Fixed eyes and permanently smiling lids never squash or disappear.
const reactions = {
  akamaru:    [1.32, .82,  .098, 0],
  pakkun:     [1.08, .68, -.056, 3.8],
  kamatari:   [1.24, .69,  .081, 0],
  tonton:     [1.36, .51, -.085, 0],
  kurama:     [ .65, .49, -.033, 6.1],
  aoda:       [ .91, .42,  .048, 0],
  hakuja:     [ .66, .53, -.042, 0],
  manda:      [ .84, .64, -.061, 0],
  baku:       [ .75, .41,  .053, 4.7],
  chomei:     [1.11, .38,  .081, 0],
  kyodaigumo: [1.17, .41, -.062, 0],
  ibuse:      [ .72, .45, -.039, 5.2],
  katsuyu:    [ .89, .37,  .094, 0],
  saiken:     [ .63, .34, -.061, 0],
  genbu:      [ .53, .42, -.034, 7.3],
  ninkame:    [ .78, .65,  .067, 4.8],
  isobu:      [ .64, .48,  .039, 6.2],
  kokuo:      [ .82, .52, -.048, 4.5],
  matatabi:   [ .98, .51,  .066, 5.7],
  tora:       [1.33, .71, -.092, 4.1],
  pochi:      [1.26, .63,  .105, 3.6],
  shu:        [1.15, .55, -.119, 4.4],
  fukasaku:   [ .94, .72, -.064, 3.9],
  shima:      [1.08, .82,  .093, 0],
  kosuke:     [1.24, .84,  .102, 3.1],
  gama:       [ .89, .64,  .055, 4.2],
  gamabunta:  [ .68, .58, -.041, 5.3],
  gamahiro:   [ .83, .55,  .042, 4.9],
  gamaken:    [ .77, .65, -.089, 4.3],
  gamamaru:   [ .55, .46,  .049, 0],
  gamatatsu:  [1.17, .89, -.111, 0],
  enma:       [ .88, .66, -.053, 4.6],
  songoku:    [ .73, .78,  .038, 5.1],
  shukaku:    [ .96, .84, -.071, 4.1],
  gyuki:      [ .74, .56,  .044, 5.6],
  jubi:       [ .57, .33, -.026, 7.6],
}
const ease = t => clamp(t) ** 2 * (3 - 2 * clamp(t))
const follow = (value, target, rate, dt) => mix(value, target, 1 - Math.exp(-rate * dt))

// One response to the beginning of each phrase. The head leads the free
// paw or hand, and a pause closes the mouth without dropping the gesture.
export function beastExpression(key) {
  const [pace, travel, tilt, period] = reactions[key]
  const phase = pace * 7.9 + tilt * 38
  const face = { pitch: 0, roll: 0, gesture: 0, speech: 0, attention: 0 }
  let elapsed = 0, turning = 0, stress = 0, previous
  return (t, dt, talking, voice, glance, line) => {
    if (!talking || previous !== line) elapsed = 0
    previous = talking ? line : undefined
    elapsed += talking ? dt * pace : 0
    const greet = ease(elapsed / .35) * (1 - ease((elapsed - .37) / .64))
    const answer = ease((elapsed - .13) / .42) * (1 - ease((elapsed - .79) / .67))
    const question = talking && voice?.question
    const open = talking ? clamp(voice?.open || 0) : 0
    const mouth = travel * open * (1 - .27 * clamp(voice?.round || 0))
    const time = dt * pace
    face.breathTime = t * (.66 + .33 * pace) + phase
    face.speech = follow(face.speech, mouth, 19 + 8 * pace, dt)
    face.attention = follow(face.attention, talking ? 1 : 0, 6, time)
    stress = follow(stress, talking ? clamp(voice?.beat || 0) : 0, 8, time)
    face.pitch = follow(face.pitch, -.066 * greet + (question ? .075 : .035) * answer - .048 * stress, 13, time)
    face.roll = follow(face.roll, tilt * (greet + (question ? .72 : .17) * answer), 9, time)
    face.gesture = follow(face.gesture, .84 * answer + .16 * stress, 8, time)
    // Keep a heavy head inside the silhouette of the shoulders.
    const range = .28 + .24 * pace
    turning = follow(turning, clamp(glance, -range, range), 6.6, time)
    const rest = .043 * sin(t * .93 + phase) + .021 * sin(t * 1.33 * pace + phase * .7)
    face.look = turning + rest * (1 - .86 * face.attention)
    if (period) {
      const cycle = ((t + .18 * sin(.83 * t + phase) + period * 2 + phase) % period) * Math.sqrt(pace)
      face.blink = ease(cycle / .075) * (1 - ease((cycle - .095) / .138))
    } else face.blink = 0
    return face
  }
}
