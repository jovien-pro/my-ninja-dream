import { face, locks } from './portraits.js'
import { V, Batch, array, CLOTH, clamp, sin, cos } from './geo.js'

export function youngFace(skull, mat) {
  return playerHead(skull, mat, false)
}
export function teenFace(skull, mat) {
  return playerHead(skull, mat, true)
}
function playerHead(skull, mat, teen) {
  const b = new Batch()
  const profile = {
    id: 47,
    k: 4,
    character: 'naruto',
    heroFace: true,
    kid: !teen,
    teen,
    skin: teen ? 0xf1c29f : 0xebb186,
    iris: 0x4abde7,
    hair: 0xffd340,
    hi: true,
    mid: true,
    n: 32,
    ninja: true,
  }
  face(b, profile)
  skull.userData.lip = b.lip
  const { blink, cheer, softGaze, gaze, smile, brows, lips, voice, voiceColor, grinColor, laughColor, roundLip, cheekMarks } = b
  const end = b.p.length
  if (teen) {
    teenLocks(b, profile)
    skull.scale.set(...teenScale)
  } else {
    locks(b, profile)
    skull.scale.set(1.235, 1.129, 1.16)
  }
  skull.position.set(0, 0.714, -0.013)
  const { position: attr, pigment } = b.mesh(skull, mat).geometry.attributes
  const base = attr.array.slice(0, end)
  // Short saccades separated by quiet fixations. On exertion the gaze
  // returns to centre and the upper lid lowers slightly.
  const scan = [
    [0, 0],
    [0.47, -0.09],
    [0.43, 0.16],
    [0, 0],
    [-0.61, -0.12],
    [-0.21, 0.17],
    [0, 0],
    [0.23, 0.04],
  ]
  const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t))
  const response = {
    // Brow lift, asymmetry, smile, tension in lids, show teeth, soften gaze.
    calme:  [.31, -.10, .09,   0,   0, .44],
    joie:   [.72, -.14, .74, .10, .72, .46],
    colère: [-.39, .03,-1.69,.21,   0, 0],
    peine:  [1.32,-.06,-2.14,.20,   0, 1],
    peur:   [1.13, .08,-1.56,  0,   0, .72],
    doute:  [.51, -.51,-.89, .04,   0, .43],
    ruse:   [.15, -.41, .32, .19, .37, .1],
    épuisé: [.39,  .14,-1.08,.38,   0, .59],
  }
  let effort = 0, lastEffort = 0, lastGrin = -1, lastX = 0, lastY = 0, previous = -1
  let grin = 0, blinkWeight = 0, scanX = 0, scanY = 0
  let speaking = 0, aperture = 0, vowel = 0, laugh = 0, breath = 0, cheek = 0
  let gazeX = 0, gazeY = 0, lastTone = -1, lastLaugh = -1, lastTalk = -1
  const emotion = response.calme.slice()
  const firstColor = voice[0] / 3 * 4
  const enamel = pigment.array.slice(firstColor, firstColor + 4 * voiceColor.length)
  function tone(amount, laugh, talk) {
    if (Math.abs(amount-lastTone) + Math.abs(laugh-lastLaugh) + Math.abs(talk-lastTalk) < .004) return
    lastTone = amount
    lastLaugh = laugh
    lastTalk = talk
    const grin = 1 - laugh - talk
    for (let i=0; i<voiceColor.length; i++) {
      for (let j=0; j<3; j++) {
        const k = 4*i+j, shift = 16-8*j
        const color = grin*((grinColor[i]>>shift)&255) + talk*((voiceColor[i]>>shift)&255) + laugh*((laughColor[i]>>shift)&255)
        pigment.array[firstColor+k] = Math.round(enamel[k] + amount * (color - enamel[k]))
      }
    }
    pigment.clearUpdateRanges()
    pigment.addUpdateRange(firstColor,enamel.length)
    pigment.needsUpdate = true
  }
  function morph(track, weight, skew = 0) {
    if (!weight && !skew) return
    for (let j = 0; j < track.length; j += 3) {
      const i = track[j]
      const f = weight + skew * Math.sign(base[i])
      attr.array[i + 1] += f * track[j + 1]
      attr.array[i + 2] += f * track[j + 2]
    }
  }
  function deform(active) {
    const [brow, skew, smileLift, lid, teeth, soften] = emotion
    const engaged = active ? speaking : 0
    const joy = active ? cheek : 0
    const burst = active ? laugh : 0
    const talk = active ? aperture * (1 - burst) : 0
    const a = Math.max(blinkWeight, joy, lid * engaged, .21 * effort)
    const dx = (1-a) * (scanX * (1-.84*engaged) + gazeX * engaged)
    const dy = (1-a) * (scanY * (1-.84*engaged) + gazeY * engaged)
    const sx = dx < 0 ? 4 : 1, sy = dy < 0 ? 10 : 7
    // Each displacement starts in the same local frame. Catchlights and
    // eyelids share vertices, so gaze goes on before the two closing arcs.
    attr.array.set(base.subarray(softGaze[0]), softGaze[0])
    for (let i = 0; i < gaze.length; i += 13) {
      for (let j = 0; j < 3; j++) {
        const k = gaze[i] + j
        attr.array[k] += Math.abs(dx) * gaze[i + sx + j] + Math.abs(dy) * gaze[i + sy + j]
      }
    }
    morph(blink, a)
    morph(cheer, joy)
    const rest = 1 - engaged
    const tender = (.24 + .18 * grin) * (1-effort) * rest + soften * engaged
    morph(softGaze, tender + (.71-tender) * burst)
    const easy = .21 + .27 * grin - .64 * effort
    const lift = easy * rest + brow * engaged
    morph(brows, lift + (.97 - lift) * burst, (-.17 * grin + .19 * dx) * rest + skew * engaged * (1-burst))
    // Let the cheek and the lip corners rise before the first laugh.
    const calm = (teen ? .43 : .38) * grin - (teen ? 1.21 : 1.62) * effort
    const up = calm * rest + (smileLift - (teen ? 0 : .35)) * engaged
    const corners = up + ((teen ? 1.56 : 1.27) - up) * burst
    morph(smile, corners, -.085 * (grin*rest + burst))
    morph(cheekMarks, clamp(.73*corners))
    const tooth = (smooth((grin-.47)/.48) * rest * .68 + teeth * engaged) * (1 - burst) * (1 - clamp(talk*4.5))
    const opening = talk * (1 - .24 * vowel) + burst * (.57 + .39 * breath)
    morph(lips, tooth)
    morph(voice, opening)
    tone(smooth((tooth+opening-.16)*2.87),burst,(1-burst)*clamp(6*talk))
    const round = talk * vowel
    if (round > 0) for (let j=0; j<roundLip.length; j+=3) {
      const k = roundLip[j]
      attr.array[k] += round * roundLip[j+1]
      attr.array[k+2] += round * roundLip[j+2]
    }
    attr.clearUpdateRanges()
    attr.addUpdateRange(softGaze[0], base.length - softGaze[0])
    attr.needsUpdate = true
  }
  function look(t, dt, force) {
    effort += (clamp(force) - effort) * (1 - Math.exp(-dt * (force > effort ? 24 : 9)))
    // Hold the closed frame briefly, then let the upper lid reopen more slowly.
    const beat = ((t + .28 * sin(.51 * t)) % 4.36) - 3.11
    blinkWeight = 1 - smooth((Math.abs(beat)-.019) / (beat < 0 ? .076 : .123))
    const phase = Math.max(0, t + 0.198 * sin(t * 1.72)) * 0.82
    const index = Math.floor(phase) % scan.length
    const [x0, y0] = scan[index], [x1, y1] = scan[(index + 1) % scan.length]
    const u = smooth(((phase % 1) - .895) / .104)
    scanX = (1-effort) * (x0 + (x1 - x0) * u + .032 * sin(3.21 * t))
    scanY = (1-effort) * (y0 + (y1 - y0) * u + .035 * sin(2.51 * t))
    const ease = clamp(.31 + .48*cos(t*1.49) + .21*cos(t*3.21))
    grin = (1 - effort) * (teen ? ease * .85 : .14 + .79 * ease)
    if (Math.abs(grin-lastGrin)<.004 && Math.abs(blinkWeight-previous)<.0001 &&
        Math.abs(scanX-lastX)<.004 && Math.abs(scanY-lastY)<.004 && Math.abs(effort-lastEffort)<.003) return
    lastGrin = grin
    lastEffort = effort
    lastX = scanX
    lastY = scanY
    previous = blinkWeight
    deform(false)
  }
  look.dialogue = s => {
    const dt = s.dt, v = s.voice, g = s.gesture
    const beat = v?.beat || 0, open = clamp(v?.open || 0)
    const target = response[s.mood] || response.calme
    const engaged = !!(s.focus || v || g || target !== response.calme)
    const follow = (x, y, speed) => x + (y-x)*(1-Math.exp(-dt*speed))
    speaking = follow(speaking, engaged ? 1 : 0, engaged ? 16 : 9)
    if (!engaged && speaking < .0001) return
    const age = g?.name === 'rire' ? g.age : 0
    const start = smooth((age-.03)/.24), fade = 1 - smooth((age-.82)/.51)
    laugh = follow(laugh, start * fade, 32)
    cheek = follow(cheek, start * (1-smooth((age-.68)/.34)), 42)
    breath = follow(breath, .5 + .5 * cos((age-.34)*13.2), 29)
    for (let i=0; i<emotion.length; i++) {
      let goal = target[i]
      if (i===0) goal += beat * (v?.question ? .31 : .12)
      if (i===1 && v?.question) goal -= beat * .21
      if (i===4 && v) goal *= .08
      emotion[i] = follow(emotion[i],goal,i<2?15:10)
    }
    gazeX = follow(gazeX, clamp(-(s.gaze||0)*.62,-.52,.52), 22)
    gazeY = follow(gazeY, clamp((s.tilt||0)*.7 - (s.mood==='peine'?.28:0),-.4,.35),22)
    aperture = follow(aperture,open,34)
    vowel = follow(vowel,clamp(v?.round||0),32)
    deform(true)
    lastGrin = -1
  }
  return look
}
// Two short cloth strips unwind from the knot. The free ends trail with
// acceleration, with different lengths and phases to keep them separate.
export function ties(skull, mat, dark = false) {
  const segments = 16
  const strips = [-1, 1].map((s) => {
    let b = new Batch()
    b.skin(
      array(segments + 1, (j) => array(3, (i) => V((i - 1) * 0.018, -j * 0.017, 0.163 + j * 0.007))),
      (i) => (dark ? (i ? 0x352a36 : 0x433945) : i ? 0x1f315a : 0x263967),
      CLOTH,
      true,
      false,
    )
    const m = b.mesh(skull, mat)
    m.frustumCulled = false
    const { position, normal } = m.geometry.attributes
    return { s, position, normal }
  })
  return (t, speed, lean, bank, twist) => {
    for (const { s, position, normal } of strips) {
      let x = 0.008 * s,
        y = 0.041,
        z = 0.163
      const segment = (s > 0 ? 0.296 : 0.366) / segments
      for (let j = 0; j <= segments; j++) {
        const f = j / segments
        const phase = 5.1 * t + s * 1.6 - f * 6.8
        const pitch = 1.36 * (1 - speed) + 0.09 * lean - 0.26 * sin(phase) * f - 0.52 * Math.exp(-f * 6.3)
        const yaw =
          0.32 * s - 0.59 * bank - 0.61 * twist + 0.24 * sin(0.62 * phase) + 0.17 * f * sin(2 * t + s)
        if (j) {
          x += segment * sin(yaw)
          y -= segment * sin(pitch) * cos(yaw)
          z += segment * cos(pitch) * cos(yaw)
        }
        const roll = 0.83 * sin(phase * 0.59) + 0.22 * s
        const width = (0.014 + 0.007 * sin(f * 2.7)) * (1 - 0.26 * f)
        for (let i = 0; i < 3; i++) {
          const k = j * 3 + i,
            w = (i - 1) * width
          position.setXYZ(
            k,
            x + w * cos(roll),
            y + w * sin(roll) * cos(pitch),
            z + w * sin(roll) * sin(pitch) + 0.002 * (1 - Math.abs(i - 1)),
          )
          normal.setXYZ(k, -sin(roll), cos(roll) * cos(pitch), cos(roll) * sin(pitch))
        }
      }
      position.needsUpdate = normal.needsUpdate = true
    }
  }
}
// Keep the same swept guides, cloth seam and engraved plate on the
// playable teenage model and on its talking village counterpart.
export const teenScale = [1.161, 1.086, 1.121]
export function teenLocks(b, profile) {
  locks(b, { ...profile, teen: true, legend: false, character: 'naruto' })
}
