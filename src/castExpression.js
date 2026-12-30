import { sin, cos, clamp, mix } from './geo.js'

const ease = n => clamp(n) ** 2 * (3 - 2 * clamp(n))
const pulse = (t, peak, width) => ease(1 - Math.abs(t - peak) / width)
const follow = (value, target, rate, dt) => mix(value || 0, target, 1 - Math.exp(-rate * dt))
const noise = n => .5 + .5 * sin(n * 71.13 + 3.1 * cos(n * 17.53))

// The lid follows a blink downwards or the cheek upwards. The two tracks
// meet at one seam, even when the actor blinks halfway through a laugh.
export function castExpression(r, v, p, t, dt, attention, turn, lift, voice, scene) {
  const { energy, tempo, style, lead } = p
  const key = v.character
  const speaking = scene ? !!voice : !!r.talking
  const mood = scene?.mood || (speaking && r.lineMood) || 'calme'
  const g = scene?.gesture
  const effort = clamp(r.effort || 0)
  const quiet = style === 'quiet' || style === 'solemn' || style === 'still'
  const shy = style === 'shy', dry = style === 'dry'
  const emphatic = style === 'bright' || style === 'bold'
  const amused = mood === 'joie'
  const wary = mood === 'doute' || voice?.question || g?.name === 'interroge'
  const trouble = mood === 'peine' || mood === 'épuisé'
  const fear = mood === 'peur', angry = mood === 'colère'
  const smirk = mood === 'ruse' || style === 'sly' || style === 'proud'
  const phase = t + v.id * 13.437
  const k = Math.floor((phase + .16 * sin(1.37 * phase)) * tempo * (speaking ? .85 : .49))
  r.phrase = speaking ? (scene ? (r.phrase || 0) + dt : r.elapsed || 0) : 0
  const q = tempo * r.phrase
  const greeting = pulse(q, shy ? .56 : .31, shy ? .43 : .31)
  r.stress = follow(r.stress, voice?.beat || 0, 12 * tempo, dt)
  const beat = r.stress
  const age = (g?.name === 'rire' ? g.age : voice?.laughAge || 0) * (.75 + .25 * tempo)
  const laugh = ease((age - .02) / .25) * (1 - ease((age - .76) / .55))
  const breath = pulse(age,.38,.26) + (emphatic ? .79 : .41) * pulse(age,.75,.22)
  // Soft-spoken characters often hold eye contact instead. A covered mouth
  // can still read as a smile through the cheek and the visible eyelid.
  const eyeSmile = key === 'kakashi' && amused && g?.name !== 'rire' ? pulse(q,.58,.48) : 0
  const high = p.laugh >= .75
  const close = high ? Math.max(eyeSmile,ease((age-.05)/.21) * (1-ease((age-.64)/.36))) : 0
  r.laugh = follow(r.laugh, close, close > (r.laugh||0) ? 33 : 18, dt)
  if (r.laugh < .0001) r.laugh = 0

  const round = clamp(voice?.round || 0)
  const open = clamp(voice?.open || 0) * (1 - .24 * round)
  const jaw = v.mask ? .24 : p.jaw
  const sound = jaw * mix(open, (.16 + .25 * energy + .31 * breath), laugh)
  r.speech = follow(r.speech, sound, sound > r.speech ? 34 : 24, dt)
  r.round = follow(r.round, round * (1-laugh), 25, dt)
  r.attention = follow(r.attention, attention, 7.3, dt)

  // Adapt to the smile sculpted into the rest mesh. Keep a little of the
  // natural asymmetry, even with both lips together or under a mask.
  const curve = v.shape?.[7] ?? (v.teen ? 2.32 : key === 'sasuke' ? -2.82 : .7)
  const up = clamp(curve / 4.2), down = clamp(-curve / 3)
  let smile = p.warmth + (.041 + .084 * energy) * greeting + .037 * sin(phase * tempo)
  let brow = quiet ? -.07 : shy ? .11 : .02
  let skew = .035 * lead
  let lid = p.lid + .018 * sin(phase * 1.12)
  if (amused || laugh) {
    smile = .37 + .42 * energy + .31 * down - .18 * up + .21 * laugh
    brow = .16 + .16 * energy
    lid += .075 + .089 * p.laugh + .13 * laugh
  } else if (trouble) {
    smile = -.36 - .65 * up
    brow = mood === 'peine' ? .49 : .14
    lid += mood === 'peine' ? .19 : .33
  } else if (angry || fear) {
    smile = -.41 - .72 * up
    brow = fear ? .67 : -.62
    lid = fear ? 0 : .094
  } else if (wary) {
    smile -= .12 + .35 * up
    brow = .13
    skew += lead * (dry ? .41 : .28)
  } else if (smirk) {
    smile += .12
    skew += .14 * lead
    lid += .026
  }
  const crunch = emphatic ? .26 : quiet ? .09 : .16
  const effortSmile = key === 'kisame' || key === 'suigetsu' ? .08 : -.28 - .58 * up
  const soften = trouble ? .86 : amused || laugh ? .59 + .25 * laugh :
    fear ? .65 : angry ? 0 : shy ? .53 : quiet ? .27 : .39 + .11 * p.warmth
  r.soften = follow(r.soften, soften * (1-effort),9.2*tempo,dt)
  r.smile = follow(r.smile, clamp(mix(smile - .085 * open, effortSmile, effort),-1.09,1.04), 8 * tempo, dt)
  r.brow = follow(r.brow, clamp((brow + .11 * greeting + beat * (wary ? .34 : .17)) * p.brow
    + .049 * sin(phase * 1.25) - .48 * effort,-.77,.76), 14 * tempo, dt)
  r.archSkew = follow(r.archSkew, skew * p.brow * (1-effort), 12, dt)
  r.lipSkew = follow(r.lipSkew, (smirk ? .235 : emphatic ? .12 : .041) * lead * (1-effort) * (1-laugh), 9, dt)
  r.asym = follow(r.asym, (noise(k+15)-.5) * (.11 + .16 * energy) * (1-effort), 7, dt)
  r.squint = follow(r.squint, clamp(lid + crunch * effort + .067 * beat,0,.49), 12, dt)
  const rhythm = (3.63 + 1.09 * noise(v.id+3.6)) / tempo
  const progress = (phase + .19 * sin(phase * .632)) % rhythm
  const shut = ease((progress-.64)/.062) * (1-ease((progress-.722)/.124))
  const second = !quiet && noise(v.id+Math.floor(phase/rhythm)) > .79 ? pulse(progress,1.03,.095) : 0
  const settle = pulse(q, shy ? .305 : 1.94 + .38 * noise(v.id), .105)
  r.blink = Math.max(shut,second,settle,r.squint)

  // Look away briefly to think, then return to the listener. Preserve the
  // camera-independent eye target when the character is actually addressed.
  const away = (shy ? pulse(q,.55,.51) : dry ? pulse(q,1.31,.75) : 0) * (1-effort)
  const aimX = clamp(-turn * 1.55,-.77,.77)
  const aimY = clamp(lift * 2.33,-.55,.59)
  const jitter = quiet ? .55 : .86
  const dx = mix((noise(k)-.5)*.8,aimX+(noise(k+8)-.5)*.19,r.attention)
  const dy = mix((noise(k+12)-.61)*.39,aimY-.09*noise(k-13),r.attention)
  r.dx = follow(r.dx,clamp(dx * mix(jitter,1,r.attention) - .23 * lead * away,-.84,.84),27,dt)
  r.dy = follow(r.dy,clamp(dy + (dry ? .19 : -.27) * away - (trouble ? .22 : 0),-.59,.58),23,dt)

  const nod = energy * (-.076 * greeting + .031 * pulse(q,.64,.27) - .042 * beat)
  r.nod = follow(r.nod, nod - .052 * breath - .03 * laugh - (trouble ? .079 : 0)
    - .07 * away + (wary ? .025 : 0), 12 * tempo,dt)
  const tilt = p.tilt * (wary ? 1 : laugh ? .84 * laugh : smirk ? .58 : .12)
  r.tilt = follow(r.tilt, (tilt + .044 * (noise(k+23)-.5) * energy) * (1-effort), 6 * tempo, dt)
  r.head.rotation.x += r.nod + (scene ? 0 : .31 * lift * r.attention)
  r.head.rotation.y += (scene ? 0 : .12 * turn * r.attention) + .019 * cos(.92 * phase) * energy
  r.head.rotation.z += r.tilt
}
