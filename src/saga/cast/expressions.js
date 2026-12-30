import { clamp, step, mix, dice, sin, PI } from './moule.js'

// The amplitude and rhythm belong to the person. A fleeting laugh from the
// clerk, a slower one from the guard, a second little burst from the children.
//          smile, cheeks, jaw, brow, head tilt, laugh duration, second breath
const style = (smile, cheeks, jaw, brow, tilt, duration, echo) =>
  ({ smile, cheeks, jaw, brow, tilt, duration, echo })

const cast = {
  kaede:   style(.56, .22, .78, 1.08,  .047, .82, .18),
  takeru:  style(.69, .31, .93,  .79, -.026, .98, .46),
  rino:    style(.65, .29, .83, 1.11,  .078, .93, .69),
  ikue:    style(.57, .26, .76,  .89, -.055, .96, .24),
  genjiro: style(.69, .21, .85, 1.05,  .026, 1.09,.39),
  mio:     style(.74, .34, .94, 1.15, -.082, .91, .88),
  kuzuri:  style(.62, .18, .76,  .92,  .033, .81, .08),
  isao:    style(.54, .24, .79,  .84, -.031, 1.07,.23),
  nao:     style(.61, .226,.95, 1,    -.045, 1,   .61),
}

export function expressionStyle(person, seed) {
  const { mouth, eye, brow } = person.face
  const { age = 28, trade } = person.spec || {}
  const d = dice(seed * 131 + 37)
  const rank = person.id?.startsWith('heros-') ? Number(person.id[6]) : -1
  const reserve = rank >= 0 ? .17 + rank * .18 : age < 14 ? .04 :
    ['garde','maître','moine','ninja','soldat','lettré'].includes(trade) ? .78 :
    ['hôte','fleuriste','marchand','musicien'].includes(trade) ? .21 : .48
  const size = step(10, 16, eye.up), ageWeight = step(42, 75, age)
  const p = cast[person.id] || style(
    clamp(.72 - reserve * .13 - .02 * mouth.curl + d(-.05,.05), .54, .79),
    .23 + size * .094 - reserve * .049 + d(-.036,.025),
    .93 - .17 * reserve + d(-.05,.04), d(.86,1.08) - .08 * reserve,
    (d() < .5 ? 1 : -1) * d(.025,.079) * (1.14 - .49 * reserve),
    d(.85,1.01) + ageWeight * .08, clamp(.74 - .61 * reserve + d(-.15,.18),.09,.9))
  return {
    ...p,
    // More reserved speakers keep eye contact on the first breath.
    closed: person.id === 'nao' || (p.echo > .28 && (brow.tilt < 4.4 || p.echo > .44)),
    // Counter the built-in upturn of a smiling mouth in unhappy moods.
    curl: step(-1, 3.4, mouth.curl),
    stern: step(.6, 5.2, brow.tilt),
    tempo: d(.94,1.1) / p.duration,
    gaze: clamp((person.irisSize ?? 11) * .44, 3.5, 5.2),
    flash: d(.88,1.06) + .11 * ageWeight,
  }
}

// A blink folds down. A laugh draws both lids upwards with the cheeks.
// The chest, breathing and the corners of the mouth use the same timing.
export function laugh(age, style, beat) {
  const t = age / style.duration
  beat.burst = step(.045,.32,t) * (1 - step(.78,1.34,t))
  beat.eyes = step(.035,.31,t) * (1 - step(.56 + .21 * style.echo,1.08,t)) * (style.closed ? 1 : .24)
  beat.breath = beat.burst * (sin(PI * step(.19,.57,t)) + style.echo * sin(PI * step(.57,.98,t)))
}

// Secondary responses use the actual phrase, including its little pauses.
// A raised brow precedes the nod. The smile lets go last.
export function nuance(goal, style, mood, stress, question, beat) {
  const { curl, stern, brow } = style
  if (mood === 'joie') {
    goal.smile = style.smile + .058 * stress
    goal.squint = style.cheeks + .046 * stress
    goal.browIn = .095 + .24 * stern
    goal.browOut = .045 + .09 * stern
  } else if (mood === 'peine') {
    goal.sad = .55 + curl * .43
    goal.browIn = .78 + .22 * stern
  } else if (mood === 'colère') {
    goal.sad = .22 + .62 * curl
    goal.frown = .92 - .24 * stern + .05 * stress
  } else if (mood === 'peur') {
    goal.wide = .59 + .13 * brow
    goal.sad = .16 + .57 * curl
    goal.browIn = .76 + .19 * stern
  } else if (mood === 'ruse') {
    goal.smile = .46 + .12 * (1 - curl)
    goal.frown = .18 * (1 - stern)
  } else if (mood === 'doute' || mood === 'épuisé') {
    goal.sad = .17 + .49 * curl
  }
  goal.browOut = clamp(((goal.browOut || 0) + stress * (question ? .29 : .093)) * brow)
  goal.browIn = clamp((goal.browIn || 0) * brow)
  if (beat.burst) {
    goal.smile = mix(goal.smile || 0, style.smile + (style.closed ? .24 : .13), beat.burst)
    goal.browIn = mix(goal.browIn, .17 + .68 * stern, beat.burst)
    goal.browOut = mix(goal.browOut, .38 * stern, beat.burst)
    goal.frown = (goal.frown || 0) * (1 - beat.burst)
    goal.sad = (goal.sad || 0) * (1 - beat.burst)
  }
}
