import { listener, sulky, sway } from './regles.js'
import { carillon, tell, walk } from './jeu.js'
import { titles, tone } from './textes.js'

// Third phase. Two of the bells answer to somebody else, who has moods. What
// the player says between two measures is heard in the next ones, up to the end.
const gestures = { flatter: 'rire', juste: 'salut', gronder: 'non' }
export function deux(s) {
  const k = carillon(s, 'deux', 7), { deal, notes, slots, luck, set, voice } = k
  k.voices = true
  k.invite()
  // Close to whoever holds the two ropes, face to face.
  const close = (glide) => {
    const { by } = k.post()
    k.view({ from: k.p3(walk(by, set.yaw, 2.6, 1.9), 1.85), to: k.p3(walk(by, set.yaw, 0, -0.1), 1.3), fov: 42 }, glide)
  }
  function* face(scene, glide = 0.9) {
    k.aside(set.view, 0.1)
    close(glide)
    yield* k.scene(scene)
  }
  const back = () => {
    k.show('appel')
    k.toBoard()
  }

  const story = k.story([
    ['appel', function* () {
      k.title = titles.deux
      k.help = true
      k.crook()
      if (k.fresh) {
        yield* face([['mate', voice.deux]], 0)
        back()
      }
      k.rule('appel')
      yield 1.6
      yield* k.until(deal.tunes.deux, { window: 0.45, title: titles.deux })
      yield* k.scene(k.tale('oreilles'))
      yield* answer('voisin', { ask: tone.ask, net: voice.net, effets: voice.effets })
    }],
    ['voix', function* () {
      k.far = true
      k.crook()
      k.rule('voix')
      k.title = titles.voix
      k.help = true
      if (k.fresh) k.play([['mate', voice.voix]])
      yield 2.6
      yield k.quiet
      yield* k.until(deal.tunes.voix, { window: 0.4, title: titles.voix })
      const { secret } = voice
      yield* face(secret.avant)
      notes.tone = yield* answer('mate', secret)
      yield 0.6
      // Nobody is funny for a moment.
      k.view({ from: k.p3(walk(k.stone, set.yaw, -3.4, 0.2), 1.9), to: k.p3(walk(k.old.p, set.yaw, 0, 0), 1.15), fov: 40 }, 1.6)
      yield* k.scene(secret.halte)
      yield 1.4
      back()
      k.play(k.tale('merci'))
    }],
    ['suivre', follow],
  ])
  const play = tell((function* () {
    for (const o of slots) if (deal.mate.includes(o.i)) o.by = 'mate'
    k.far = notes.at.deux === 'suivre'
    k.toBoard(0)
    k.crook()
    k.show('appel')
    yield* story
  })())

  // A calm partner needs a kind word; a proud one needs a sober one.
  function* answer(who, { ask, net, effets }) {
    const options = Object.entries(net).map(([id, text]) => ({ id, text })), how = yield* k.choose(who, { ask, options }, k.mood < sulky ? 'flatter' : 'juste')
    k.mood = sway(deal.temper, k.mood, how)
    yield* k.scene([['mate', ...effets[how], gestures[how]]])
    return how
  }

  // Reversal: the partner leads. Once, nothing is pulled at all.
  function* follow() {
    k.rule('suivre')
    k.title = titles.suivre
    k.help = deal.own
    if (k.fresh) yield* k.scene([['mate', voice.suivre, 'ruse']])
    const pairs = deal.mate.flatMap((m) => deal.own.map((o) => ({ m, o }))).filter(({ m, o }) => k.time(m) - k.time(o) > 0.95), trick = luck.int(2, 3)
    for (let n = 0; n < 5; n++) {
      k.bubble(k.pal, k.turn(voice.hop), n === trick ? 1.2 : 0.9)
      if (n === trick) {
        k.pal.gesture('salut')
        s.string(330)
        const before = k.faults
        k.judge = listener([], 0.4)
        yield 2.2
        k.judge = null
        if (!notes.seen.feinte) k.play([['mate', ...(k.faults > before ? voice.feinte : voice.feinteBon)]])
        notes.seen.feinte = 1
        yield 1.5
        continue
      }
      const { m, o } = pairs[(n + luck.int(0, 1)) % pairs.length] ?? { m: deal.far, o: deal.near }
      yield 0.35
      k.pal.gesture('salut')
      const lead = k.strike(m, { by: 'mate' })
      lead.free = true
      k.window = 0.4 * k.slack
      k.judge = listener([{ bell: o, at: lead.at, state: 'wait' }], k.window)
      k.hint = k.follow
      yield () => k.judge.over && !k.sounds.length
      k.hint = k.judge = null
      yield 0.5
    }
    yield* k.scene([['mate', ...voice.fin[k.mood > -0.3 ? 'bon' : 'froid']]])
    yield 0.6
  }
  return { k, play }
}
