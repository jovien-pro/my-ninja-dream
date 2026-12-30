import { patch } from './regles.js'
import { carillon, facing, tell, walk } from './jeu.js'
import { rock } from './meteo.js'
import { count, rules, scenes, titles, turned } from './textes.js'
import { blow } from './terrain.js'

// Second phase, at the ropes. The score asks for arrivals, not for strikes.
// Then the ropes lie, a bell breaks, or the stone itself walks away: nobody is in
// a hurry to be good, except the neighbour.
export function ordre(s) {
  const k = carillon(s, 'ordre', 7), { deal, bells, notes, slots, set } = k
  // She has counted the slippers, and the minutes.
  const remark = () => (!notes.hits ? [] : notes.slow > 1 ? scenes.racine : !notes.slips ? scenes.propre : notes.slips < 3 ? scenes.peu : scenes.jonche)

  const story = k.story([
    ['premier', function* () {
      k.title = titles.lente
      k.help = true
      k.rule('arrivee')
      if (k.fresh) yield* k.scene([...remark(), ...k.tale('repas')], { n: count(notes.slips) })
      yield* k.until(deal.tunes.premier, { window: 0.5, title: titles.lente })
      yield* k.scene(k.tale('cheveu'))
    }],
    ['air', function* () {
      // Your answer about the knocks: one mark, a pot that beats time, or two taps from the egg.
      const how = notes.egg || 'tu'
      k.title = titles.air
      k.help = null
      k.rule('effacee')
      if (how === 'dit') k.invite(true)
      if (k.fresh) yield* k.scene(scenes.lavee[how], { b: bells[deal.far].name })
      k.beat = { dit: 'voisin', ri: 'oeuf' }[how] ?? null
      yield* k.until(deal.tunes.air, { window: 0.45, help: how === 'tu' ? [deal.far] : false, title: titles.air })
      k.beat = null
      k.invite(true)
      yield* k.scene(k.tale('planches'))
    }],
    ['noeud', k.sky.crack ? crack : swap],
    ['ailleurs', move],
  ])
  const play = tell((function* () {
    k.toBoard(0)
    k.show(k.sky.pull ? 'mouille' : 'cordes')
    yield* story
  })())

  function* swap() {
    const [a, b] = deal.swap.map((i) => slots.find((o) => o.i === i))
    k.rule('echange')
    if (k.fresh) {
      k.go('mate', walk(k.loomAt, set.yaw, 0.9), 3)
      k.play([...scenes.crochets, ['mate', k.voice.echange, 'ruse']])
      yield 1.8
    }
    ;[a.rings, b.rings] = [b.rings, a.rings]
    k.rig()
    s.string(220)
    yield k.quiet
    if (k.fresh) k.go('mate', walk(set.stone, set.yaw, -2, 0.75), 2.4)
    yield* k.until(deal.tunes.noeud, { window: 0.42, title: titles.noeud })
    yield* k.cheer()
    ;[a.rings, b.rings] = [b.rings, a.rings]
    k.rig()
  }

  // A rock lands on a bell. Its notes now need two others at once.
  const lost = bells[deal.third], bed = k.p3(walk(lost, Math.PI + facing(set.stone, lost), 0.4), lost.h)
  function ruin() {
    if (lost.cracked) return
    lost.cracked = true
    k.sel = slots.findIndex((o) => o.i !== lost.i)
    rock(s, bed, bed.y)
  }
  function* crack() {
    k.rule('fendue')
    if (k.fresh) {
      const from = k.p3({ x: lost.x + 5, z: lost.z - 4 }, 11), stone = rock(s, from, from.y)
      k.view({ from: k.p3(walk(set.stone, set.yaw, -5, 1.5), 4.4), to: k.p3(lost, 1.8), fov: 46 }, 0.8)
      yield 0.8
      s.tween(0.9, (t) => {
        stone.position.set(from.x + (bed.x - from.x) * t, from.y + (bed.y - from.y) * t * t, from.z + (bed.z - from.z) * t)
        stone.rotation.set(5 * t, 0, 3 * t)
      }, () => {
        stone.removeFromParent()
        stone.traverse((o) => o.geometry?.dispose())
        ruin()
        s.bell(98)
        s.string(73)
        s.burst(k.p3(lost, 1))
        s.burst(k.p3(lost, 2))
      })
      yield 2
      k.view(set.view)
      yield* k.scene(scenes.rocher, { b: lost.name })
    } else ruin()
    yield* k.until(patch(deal.tunes.noeud, deal.third, deal.pair), { window: 0.5, title: titles.fendue })
    yield* k.cheer()
  }

  // New place, new delays. One free try of each bell, then the last tune.
  function* move() {
    if (k.sky.crack) ruin()
    const usable = bells.filter((b) => !b.cracked), known = new Set()
    if (k.fresh) k.play([...k.tale('ombre'), ...k.tale(k.sky.gust ? 'marmiteVent' : 'marmite')])
    if (k.sky.gust) {
      const wind = blow(set, k.sky, k.sky.gust, k.sky.wind)
      Object.assign(k.sky.wind, wind)
      k.weather.turn(wind)
    }
    k.go('mamie', walk(set.stone, set.yaw, -1.3, 0.4), 2.6)
    yield 0.8
    k.moveStone(k.other)
    yield 2.9
    k.go('mamie', walk(k.other, set.yaw, -0.4, 1.8), 2.4)
    s.ui.banner(k.sky.gust ? turned : rules.ailleurs)
    k.title = titles.libre
    k.help = []
    let last = null
    k.tried = (i) => {
      known.add(i)
      k.help = [...known]
      last = s.time
    }
    k.onLand = () => true
    k.hint = () => {
      const next = usable.find((b) => !known.has(b.i))
      return next ? k.reach(next.i) ?? (k.sky.pull ? { hold: s.time - (last ?? 0) > 0.4 } : { press: s.time - (last ?? 0) > 0.4 }) : {}
    }
    const end = s.time + 16
    yield () => (known.size === usable.length && !k.sounds.length) || s.time > end
    k.hint = k.tried = k.onLand = null
    yield k.quiet
    const tune = k.sky.crack ? patch(deal.tunes.ailleurs, deal.third, deal.pair) : deal.tunes.ailleurs
    yield* k.until(tune, { window: 0.38, help: [...known], title: titles.ailleurs })
    k.go('mamie', walk(set.stone, set.yaw, -0.3, 1.9), 2.4)
    k.moveStone(set.stone, 2)
    yield* k.scene(k.tale('heure'))
    yield 1
  }
  return { k, play }
}
