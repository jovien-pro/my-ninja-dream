import { ConeGeometry, CylinderGeometry } from 'three'
import { PI, sin, cos } from '../../../geo.js'
import { medals, mirror, relay } from './regles.js'
import { carillon, facing, gap, lasting, near, tell, walk } from './jeu.js'
import { along, cuts, strayed } from './terrain.js'
import { chick, goat } from './betail.js'
import { echoWall, futon } from './decor.js'
import { birth, chute, cries, goatName, matelas, pot, scenes, seconds, titles } from './textes.js'

// Last phase. One chord, prepared backwards: with a goat who has swallowed a
// bell, a mattress in the way, a wall that answers and the player as last bell.
// The nearer the chord, the more Mamie Coque wants it to fail.
export function accord(s) {
  const k = carillon(s, 'accord', 8), { deal, bells, notes, slots, set, sky, voice, been } = k, lost = slots.find((o) => o.i === deal.third)
  // Where a sound passes low enough for her. From the top of a tower, only the last steps before the stone.
  const path = Array.from({ length: 9 }, (_, i) => along(bells[deal.far], set.stone, 0.16 + i * 0.085)).filter((p) => gap(p, set.stone) > 1.75 && strayed(set, sky, deal.far, p) < 0.2)
  const seat = path[Math.floor(path.length * 0.6)] ?? along(bells[deal.far], set.stone, 0.85), done = (name) => ['chord', 'chevre', 'mur', 'final'].indexOf(notes.at.accord) >= ['chord', 'chevre', 'mur', 'final'].indexOf(name)
  let follow = false, pressed = false, leading = false
  k.invite()
  k.boils = done('chevre')
  const board = (rule, title) => {
    k.toBoard()
    k.show(sky.pull ? 'mouille' : 'cordes')
    if (rule) k.rule(rule)
    k.title = title
  }

  const story = k.story([
    ['chord', function* () {
      board('ensemble', titles.accord)
      k.help = true
      if (k.fresh) yield* k.scene([...k.tale('espoir')[medals(s.run)], ...k.tale('recette')])
      yield* chord([deal.far, deal.third, deal.near], { window: 0.42, title: titles.accord })
    }],
    ['chevre', function* () {
      if (!notes.seen.corde) yield* supper()
      notes.seen.corde = 1
      yield* lead()
    }],
    ['mur', echo],
    ['final', grand],
  ])
  const play = tell((function* () {
    // What was already done stays done, whether we lost it a minute or a day ago.
    k.toBoard(0)
    if (notes.seen.corde || done('mur')) eaten(done('mur') ? seat : null)
    if (done('final')) hang(false)
    yield* story
    yield* finale()
  })())

  // Every wanted bell lands at the same instant. Retried until most of it does.
  function* chord(list, options, enough = 0.66) {
    for (let again = false; ; again = true) {
      const build = (from) => {
        const at = from + 2.6 + Math.max(...list.map((i) => (i === 'stone' ? 0 : k.lead(i, from + 8)))), marks = list.map((bell) => ({ bell, at, state: 'wait' }))
        if (k.goat?.sings && list.includes(deal.far)) {
          const go = at - k.lead(deal.far, at) + sky.pull
          marks.push({ bell: 'goat', at: go + relay(bells[deal.far], k.goat.p, k.stone, sky, go), state: 'wait' })
        }
        options.start?.(at)
        return marks
      }
      const share = yield* k.perform(build, again ? { ...options, title: titles.encore } : options)
      if (k.grace && k.forgiven) {
        // The false note you offered her.
        k.grace = false
        notes.seen.faux = 1
        yield* k.scene(scenes.grace)
        continue
      }
      k.grace = false
      if (share >= enough) return
      k.react('encore')
    }
  }

  // She walks in, eats the rope like a noodle, and hiccups.
  function eaten(at) {
    k.goat ??= goat(s, k.p3(at ?? k.settleAt(walk(k.loomAt, set.yaw, 1.6, -0.6), 0.5, 4)))
    k.goat.look(bells[deal.third])
    k.goat.sings = !!at
    lost.off = true
    k.rig()
    if (slots[k.sel] === lost) k.sel = slots.findIndex((o) => !o.off)
  }
  function* supper() {
    const q = walk(k.loomAt, set.yaw, 1.05, (slots.indexOf(lost) - 1.5) * 0.5), from = k.settleAt(walk(k.loomAt, set.yaw, 1.4, -4.5), 0.5, 4)
    k.boils = true
    k.aside({ from: k.p3(walk(q, set.yaw, 2.6, 2.6), 1.7), to: k.p3(walk(q, set.yaw, -0.2, -0.1), 1), fov: 46 }, 1)
    k.play(k.tale('bout').slice(0, 1))
    yield 0.9
    // The whistle comes first. Her surprise comes a little late.
    k.bubble(k.old, cries.siffle, 1.2)
    s.string(1568)
    s.string(2093, 0.14)
    k.goat = goat(s, k.p3(from))
    k.goat.walk(q, 2.4)
    yield () => !k.goat.busy
    k.goat.look(k.loomAt)
    k.goat.noodle.visible = true
    k.goat.chew(3.4)
    k.play(k.tale('bout').slice(1))
    yield 1.6
    eaten()
    s.tween(1.7, (t) => k.goat.noodle.scale.set(1, 1 - t, 1), () => (k.goat.noodle.visible = false))
    yield 1.9
    k.goat.hiccup()
    s.bell(988)
    k.bubble(k.goat, cries.ding, 1.6)
    yield* k.scene(k.tale('soupir'))
  }

  // On foot: bring her where a sound passes on its way to the stone.
  function* lead() {
    const far = bells[deal.far], dots = path.map((p) => s.zone(k.p3(p), 0.16, far.color)), sign = s.sign(goatName, { x: 0, y: 0, z: 0 }, { size: 0.36, up: 1.75, parent: k.goat.root })
    k.toStreet()
    k.show('chevre')
    k.rule('chevre')
    if (k.fresh) k.play(k.tale('grelot'), { b: far.name })
    let told = false
    for (;;) {
      follow = leading = true
      const stray = () => strayed(set, sky, deal.far, k.goat.p), on = () => stray() < 0.24 && gap(k.goat.p, set.stone) > 1.7 && gap(k.goat.p, far) > 2.2
      // Go and fetch her, then walk down the path with her on the right hand.
      const way = facing(far, set.stone), stops = [along(far, seat, 0.45), seat].map((p) => walk(p, way, -0.2, -1.35))
      let leg = -1
      k.hint = () => {
        if (leg < 0) return near(s.hero, k.goat.p) < 3 ? { go: stops[++leg] } : { go: k.goat.p, r: 2 }
        if (near(s.hero, stops[leg]) < 0.7 && leg < 1) leg++
        return leg && near(s.hero, stops[1]) < 0.7 && on() && !k.goat.busy ? { press: true } : { go: stops[leg], r: 0.4, pace: 0.6 }
      }
      yield () => {
        k.out = { target: { name: goatName, x: k.goat.p.x, z: k.goat.p.z }, text: told ? 'Détour du son : ' + seconds(stray()) : '' }
        sign.set(told ? 'détour ' + seconds(stray()) : goatName)
        if (pressed && near(s.hero, k.goat.p) >= 5) {
          s.string(82)
          k.bubble('hero', cries.tropLoin, 1)
        }
        return pressed && near(s.hero, k.goat.p) < 5
      }
      k.hint = null
      k.out = {}
      follow = leading = false
      k.goat.stop()
      k.goat.look(far)
      k.goat.sings = true
      s.string(330)
      const ends = {}
      k.onLand = (o) => (ends[o.bell] = o.at)
      yield 0.4
      k.bubble(k.pal, cries.tire, 1)
      const o = k.strike(deal.far, { by: 'mate' })
      yield () => o && !k.sounds.length
      yield 0.3
      k.onLand = null
      const late = ends.goat - ends[deal.far]
      sign.set(late < 0.4 ? goatName : 'détour ' + seconds(late))
      if (late < 0.4) {
        notes.hits++
        if (late < 0.17) notes.sharp++
        k.react('chevreBon')
        break
      }
      k.goat.sings = false
      // The first try is only there to see what a detour costs.
      told ? k.fault('chevreRate', { g: seconds(late) }) : k.react('chevreRate', { g: seconds(late) })
      told = true
    }
    for (const z of dots) z.show(false)
    sign.clear()
    yield 0.8
  }

  // The mattress stops the near bell. The wall sends it back, later: chosen so that
  // the last chord, with whatever mood your words have left, fits in two hands.
  let quilt = null
  function hang(rise) {
    k.far = true
    const b = bells[deal.near], way = Math.atan2(set.stone.x - b.x, set.stone.z - b.z), at = { x: b.x + 2.35 * sin(way), z: b.z + 2.35 * cos(way) }
    const called = k.time(deal.fourth) + k.delay(lasting(notes.tone, notes.mood)), wall = k.wall([k.time(deal.far), called - sky.pull, -sky.pull])
    k.far = false
    s.prop(echoWall, k.p3(wall), Math.atan2(wall.nx, wall.nz))
    if (notes.end === 'juste') return
    quilt = s.prop(futon, k.p3(at), way)
    const quiltAt = { ...at, nx: sin(way), nz: cos(way) }, twin = mirror(b, wall)
    k.futon = {
      bell: deal.near, wall,
      direct: (x, z) => +!(cuts(b, { x, z }, quiltAt, 1.35) || cuts(b, { x, z }, wall, 2)),
      back: (x, z) => +(cuts(twin, { x, z }, wall, 2.3) && !cuts(wall, { x, z }, quiltAt, 1.35)),
    }
    if (rise) s.tween(0.6, (t) => (quilt.scale.y = Math.max(0.01, t + 0.12 * sin(t * PI))))
  }
  function* echo() {
    const b = bells[deal.near]
    hang(true)
    board('mur', titles.mur)
    k.help = [deal.far]
    // They may argue: the rope can already be tried.
    if (k.fresh) k.play([...k.tale('matelas'), ...(matelas[s.twist] ?? matelas['']), ...k.tale('mur')], { b: b.name })
    let tried = false
    k.tried = (i) => (tried ||= i === deal.near)
    k.hint = () => (tried ? {} : k.reach(deal.near) ?? (sky.pull ? { hold: true } : { press: true }))
    k.onLand = () => true
    const end = s.time + 18
    yield () => (tried && !k.sounds.length) || s.time > end
    k.hint = k.tried = k.onLand = null
    yield k.quiet
    k.help = true
    yield* chord([deal.far, deal.near], { window: 0.4, title: titles.mur })
  }

  // Four gestures, five sounds, one instant. The last one has no delay at all.
  function* grand() {
    const how = notes.tone
    k.show(null)
    if (!notes.end) {
      k.aside({ from: k.p3(walk(k.stone, set.yaw, -3.6, 1.6), 2.2), to: k.p3(walk(k.stone, set.yaw, 0, 1.5), 0.95), fov: 46 }, 1.1)
      yield* k.scene(k.tale('table'))
      k.wobble = 1.1
      k.knock()
      yield 0.9
      k.knock()
      yield 0.7
      yield* k.scene([...scenes.frappe[notes.egg || 'tu'], ...k.tale('aveu')])
      notes.end = yield* k.choose('mamie', pot, 'juste')
      k.play(pot.effets[notes.end])
      if (notes.end === 'feu') s.string(110)
      if (notes.end === 'juste') {
        k.futon = null
        s.tween(0.5, (t) => (quilt.scale.y = Math.max(0.01, 1 - t)), () => (quilt.visible = false))
      }
      yield k.quiet
    }
    k.voices = k.far = k.withStone = true
    slots.find((o) => o.i === deal.fourth).by = 'mate'
    k.mood = lasting(how, k.mood)
    k.crook()
    k.toBoard()
    k.title = titles.final
    k.help = true
    k.show('final')
    k.rule('toi')
    if (k.fresh) yield* k.scene([...scenes.place, ...(how ? [['mate', ...voice.retour[how]]] : [])])
    k.grace = notes.end === 'rate' && !notes.seen.grace
    notes.seen.grace = 1
    // The sober word: three seconds counted aloud before your own note.
    const start = how !== 'juste' ? null : (at) => cries.compte.forEach((word, i) => s.later(at - 3 + i - s.time, () => {
      k.bubble(k.pal, word, 0.7)
      s.string(294 + 40 * i)
    }))
    yield* chord([deal.far, deal.fourth, deal.near, 'stone'], { window: notes.end === 'feu' ? 0.46 : 0.36, title: titles.final, start }, 0.75)
  }

  // Everything rings. The water is ready, and she says one word.
  function* finale() {
    const medal = medals(s.run), top = k.p3(k.stone, 0.62), days = birth(been), nth = Math.min(been, 2)
    k.aside({ from: k.p3(walk(k.stone, set.yaw, -5.4, 3.2), 2.4), to: k.p3(k.stone, 1.1), fov: 50 }, 1)
    const beam = s.glow(new CylinderGeometry(0.75, 0.95, 9, 40, 1, true), 0xffe7a8, 0.5), cone = s.glow(new ConeGeometry(1.9, 6, 40, 1, true), 0xffd27a, 0.16)
    beam.position.set(top.x, top.y + 4.4, top.z)
    cone.position.set(top.x, top.y + 2.6, top.z)
    s.tween(4.2, (t) => {
      beam.material.opacity = 0.5 * (1 - t) ** 1.5
      cone.material.opacity = 0.16 * (1 - t)
      beam.scale.set(1 + t * 0.8, 1, 1 + t * 0.8)
      cone.rotation.y = 3 * t
    }, () => (beam.visible = cone.visible = false))
    for (const b of bells) {
      b.hit = 0
      s.bell(b.tone)
      s.burst(k.p3(b, b.h + 1.6))
      k.rings.wave({ from: k.stone, sky: { speed: 5, wind: { x: 0, z: 0 } }, start: s.time + b.i * 0.18, end: 2.6, aim: b, color: b.color, sign: null })
    }
    for (let i = 0; i < 6; i++) s.later(0.2 + i * 0.3, () => s.burst(k.p3({ x: k.stone.x + 1.6 * sin(i * 1.05), z: k.stone.z + 1.6 * cos(i * 1.05) }, 0.6 + 0.3 * (i % 3))))
    k.wobble = 0
    yield 2.6
    // Mamie, the pot and the neighbour, in one picture.
    k.view({ from: k.p3(walk(k.stone, set.yaw, -4.4, 1.2), 1.9), to: k.p3(walk(k.stone, set.yaw, -0.6, 2.3), 0.95), fov: 44 }, 1.1)
    if (notes.end === 'rate' && !notes.seen.faux) yield* k.scene(scenes.parole)
    yield* k.scene(notes.end === 'feu' ? [...scenes.sonne, ...scenes.froide] : scenes.sonne)
    yield 1.6
    yield* k.scene([scenes.non, null, null][nth]?.[notes.end] ?? [scenes.non[''], scenes.non2, scenes.non3][nth])
    yield 0.9

    // The cap is lifted by the only one who dares.
    const egg = k.cup.getWorldPosition(k.cup.position.clone()).sub(k.table.parent.getWorldPosition(k.cup.position.clone())), back = facing(k.pal.p, egg), eye = walk(egg, back, 1.6, 0.35)
    k.view({ from: { ...eye, y: egg.y + 0.62 }, to: { x: egg.x, y: egg.y + 0.24, z: egg.z }, fov: 38 }, 1.1)
    k.wobble = 1.6
    yield* k.scene(k.tale('ose'))
    k.rule('bonnet')
    k.show('bonnet')
    k.hint = () => ({ press: true })
    const end = s.time + 12
    yield () => pressed || s.time > end
    k.hint = null
    k.show(null)
    const dared = pressed, { y } = k.cosy.position
    s.string(587)
    s.tween(1.1, (t) => {
      k.cosy.position.set(0.16 * t, y + 0.34 * t, -0.1 * t)
      k.cosy.rotation.z = -0.5 * t
    })
    yield dared ? 1.3 : 0.5
    const bird = chick(s, { x: egg.x, y: egg.y + 0.1, z: egg.z }), home = { ...egg }
    bird.rotation.y = facing(eye, egg)
    bird.scale.setScalar(1.25)
    k.egg.visible = k.cosy.visible = false
    k.wobble = 0
    s.string(784)
    s.string(988, 0.12)
    s.burst({ x: egg.x, y: egg.y - 0.5, z: egg.z })
    const down = walk(home, set.yaw, -0.1, -0.44), look = bird.rotation.y
    s.tween(5.4, (t) => {
      const go = Math.min(1, Math.max(0, (t - 0.42) / 0.3))
      bird.position.set(home.x + (down.x - home.x) * go, home.y + 0.1 - 0.14 * go + 0.09 * Math.abs(sin(t * 34)) * (go > 0 && go < 1 ? 1 : 0.12), home.z + (down.z - home.z) * go)
      bird.rotation.y = look + (go < 1 ? 0.8 * sin(t * 13) * (1 - go) : 0) + (go > 0 && go < 1 ? PI / 2 : 0)
      bird.rotation.z = 0.07 * sin(t * 40)
    })
    yield 1.6
    yield* k.scene(voice.eclos)
    k.view({ from: k.p3(walk(k.stone, set.yaw, -4.4, 1.2), 1.9), to: k.p3(walk(k.stone, set.yaw, -0.6, 2.3), 0.95), fov: 44 }, 1)
    yield 0.6
    yield* k.scene([scenes.pain, scenes.pain2, scenes.pain3][nth], days)
    // Tonight the applause goes where it never went.
    // From the side where neither the post nor the pot stands in front of the face.
    const eyes = [[3, -0.2], [2.4, 1.6]].map((way) => s.reach(k.pal.p, walk(k.pal.p, set.yaw, ...way))), seat = near(eyes[0], k.pal.p) > 2 ? eyes[0] : eyes[1]
    k.view({ from: k.p3(seat, 1.75), to: k.p3(k.pal.p, 1.2), fov: 42 }, 1.2)
    if (medal === 3) for (let i = 0; i < 3; i++) s.later(1.4 + i * 0.5, () => s.burst(k.p3(walk(k.stone, set.yaw, 4 + i, i * 3 - 3), 2.5)))
    yield* k.scene([...scenes.bravo, ['mate', ...voice.salut]])
    k.view({ from: k.p3(walk(k.stone, set.yaw, -6.6, 2.4), 3), to: k.p3(walk(k.stone, set.yaw, 1.2, 0), 0.9), fov: 52 }, 1.2)
    yield 0.6
    yield* k.scene([['mamie', chute[nth][medal], 'joie']], days)
    // The goat always has the last word.
    k.goat.hiccup()
    s.bell(988)
    k.bubble(k.goat, cries.ding, 2)
    yield 2
  }

  return {
    k,
    tick(dt, time, c) {
      pressed = c.pressed
      // She walks on the player's right, so that both stay in sight.
      if (follow) {
        const h = s.hero, spot = walk(h, h.yaw, 0.2, 1.35)
        if (near(h, k.goat.p) < 6 && near(spot, k.goat.p) > 0.45) k.goat.walk(spot, Math.max(2.2, (h.speed ?? 0) * 1.1))
      }
      k.step(dt, c)
      k.nag(dt, leading)
      if (k.failed) return { failed: k.failed }
      const over = play(dt)
      return k.failed ? { failed: k.failed } : { ...k.out, done: over }
    },
  }
}
