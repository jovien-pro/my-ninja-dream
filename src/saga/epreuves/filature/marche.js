import { build, shapes, glow, cart, troop } from '../action/props.js'
import { stalls, screen } from './formes.js'
import { coiffes, roulants, denrees } from './accessoires.js'
import { open, shadow } from './plateau.js'
import { crowd, groups, strollers } from './foule.js'
import { manners, watcher, flock } from './gens.js'
import { weather } from './meteo.js'
import { pursuit } from './suivi.js'
import { tortoise } from './tortue.js'
import { tour, edge, beside, shot, flat, towards, ahead } from './rue.js'

// 1. THE CROWD. One walk through the market, five changes of rule: his looks,
// the forgotten purse, the melons, the new hat, the tortoise.
export function foule(ctx) {
  const b = open(ctx, 'foule'), { st, map, rules, notes, w, props, voice, dust, rings, voix, tries, run } = b, fruit = roulants[props.roulant], { root, mat, floor, luck } = st
  const way = tour(map, luck, { legs: 5, leg: 45, limit: 74 }), { line } = way, L = way.length
  const [, m1, m2, m3, m4] = way.marks.map((m) => (m / L) * L)
  const shopS = Math.min(16, m1 * 0.5), purseS = m2, cartS = Math.max(m2 + 12, m3 - 10), hatS = Math.min(m4 - 14, m3 + (m4 - m3) * 0.55), paradeS = m4
  const at = (s, side = 0) => { const p = line.at(s), q = side ? beside(map, p, p.yaw, side) : p; return { x: q.x, z: q.z, y: floor(q.x, q.z, b.start.y), yaw: p.yaw } }

  // ---- The street
  const shop = (s, draw, side = 0) => {
    const p = line.at(s), e = edge(map, p, p.yaw, { inset: 0.6, side }), y = floor(e.x, e.z, b.start.y)
    b.prop(build(root, mat, { x: e.x, y, z: e.z, yaw: e.yaw }, draw), { r: 1.35, h: 2.7 })
    return { ...e, y, s, front: ahead(e, e.yaw, 1.9), inside: ahead(e, e.yaw, 0.15) }
  }
  const bakery = shop(shopS, (q) => stalls.galettes(q, denrees[props.etal], props.toile)), hatter = shop(hatS - 3.4, stalls.chapeaux)
  shop(m1 * 0.86, (q) => stalls.fruits(q, 1))
  shop((m1 + m2) / 2, (q) => stalls.tissus(q, 2))
  const cloth = shop((m2 + cartS) / 2, (q) => stalls.tissus(q, 4))
  shop(m3 + 5, (q) => stalls.fruits(q, 3))
  const e0 = line.at(hatS + 0.6), foldAt = edge(map, e0, e0.yaw, { inset: 2.3, side: hatter.side }), fold = { ...foldAt, y: floor(foldAt.x, foldAt.z, b.start.y) }
  b.prop(build(root, mat, { x: fold.x, y: fold.y, z: fold.z, yaw: fold.yaw }, screen), { r: 1.5, h: 2 })
  const hidden = ahead(fold, fold.yaw, -1)
  const lanterns = [0.3, 0.52, 0.74, 0.93, 1.16, 1.36].map((k, i) => {
    const s = m1 + (m2 - m1) * k, q = at(s, i % 2 ? 2.6 : -2.6), yaw = q.yaw + (i % 2 ? 0 : Math.PI)
    b.prop(build(root, mat, { ...q, yaw }, shapes.lantern), { r: 0.4, h: 2.4 })
    return { ...q, s, lamp: glow(root, { x: q.x + 0.52 * Math.cos(yaw), y: q.y + 1.83, z: q.z - 0.52 * Math.sin(yaw), r: 0.15, power: 1.6 }) }
  })
  const barrow = edge(map, line.at(cartS), line.at(cartS).yaw, { inset: 1.4 }), barrowY = floor(barrow.x, barrow.z, b.start.y)
  const wagon = cart(root, mat, { x: barrow.x, y: barrowY, z: barrow.z }, barrow.yaw)
  b.prop(wagon.root, { r: 1.3, h: 1.6 })

  // ---- The people
  const gaps = 14 / rules.groups, spots = []
  for (let s = shopS + 9, i = 0; s < paradeS - 6; s += gaps, i++) spots.push({ s, side: (i % 2 ? 1 : -1) * 2.1 })
  const people = crowd(st, spots.length * 5 + 9 + 6, { rain: rules.twist === 'pluie', bearers: 6 })
  const packs = groups(st, map, people, 0, rules, spots, { line }), walkers = strollers(st, map, people, packs.used, 9, line, paradeS)
  const beast = tortoise(st, map, line, paradeS - 1, L, people, packs.used + 9)
  const plumes = troop(root, mat, walkers.list.length, coiffes[props.chapeau].draw)
  let fashion = false, lostHim = false

  const again = notes.stage.foule === 'chapeau'
  let s = again ? hatS + 1 : shopS
  const q = b.cast('suspect', { ...at(s), yaw: line.at(s).yaw }, { habits: { pied: again ? notes.habits.pied : null, miettes: again ? notes.habits.miettes : null, manie: notes.habits.manie } })
  if (again) q.disguise()
  else b.burden(q.before()).move(bakery.front)
  const baker = b.cast('galettes', { ...bakery.inside, y: bakery.y, yaw: bakery.yaw }), milliner = b.cast('chapeaux', { ...hatter.inside, y: hatter.y, yaw: hatter.yaw })
  const porter = b.cast('melons', { ...ahead(barrow, barrow.yaw, 1.9), y: barrowY, yaw: barrow.yaw })
  const partner = b.hide(b.cast('guide', { ...at(3, 2.4), yaw: line.at(3).yaw })), nosy = b.cast('fin', { ...at(1, -2), yaw: 0 })
  nosy.show(false)
  if (again) ctx.place?.(at(hatS - 13).x, at(hatS - 13).z, line.at(hatS - 13).yaw)

  const sky = weather(st, map, rules, line, L, dust)
  let watch = watcher(st, map, rules)
  const habitsOf = manners(st, q, { color: notes.habits.miettes, rules, lanterns }), birds = flock(st, 7, props.oiseaux ?? undefined), tail = shadow(st, map, nosy)
  const chase = pursuit(st, map, rules, notes, voice, w, b.guide, { crowd: packs, sky, hides: (h) => (beast.on ? beast.hides(h) : null) })

  // ---- Melons
  const M = 34, balls = troop(root, mat, M, fruit.draw), melons = []
  const pile = () => { for (let i = 0; i < M; i++) { const r = i % 12, k = Math.floor(i / 12), p = ahead(barrow, barrow.yaw, -1.1 + (r % 4) * 0.62, -0.5 + Math.floor(r / 4) * 0.5); balls.set(i, { ...p, y: barrowY + 1.12 + k * 0.3, yaw: i }) } }
  // Back at the hatter's: the cart has already tipped over, and rolled away.
  if (again) wagon.root.rotation.x = -0.3
  else pile()
  let spill = again ? 1 : 0, stunned = 0, bumpsHere = 0
  function burst() {
    spill = 0.001
    voice.cut(voix('melons'), w.melons)
    st.bell(180)
    packs.scatter(q, 60, 10)
    wagon.root.rotation.x = -0.3
    dust.spray({ ...barrow, y: barrowY }, { count: 40, color: 0xcbb489, speed: 5, up: 4 })
    for (let i = 0; i < M; i++) melons.push({ i, wait: i * 0.1, s: cartS + luck.range(-0.5, 1), v: luck.range(5, 8.2), side: luck.range(-2.6, 2.6), y: null, a: luck.range(0, 6), dead: false, ahead: true })
  }
  function roll(dt, time, h) {
    spill += dt
    stunned = Math.max(0, stunned - dt)
    let left = 0
    for (const o of melons) {
      if (o.dead) continue
      left++
      if ((o.wait -= dt) > 0) continue
      o.s -= o.v * dt
      const p = line.at(o.s), k = Math.min(1, spill * 1.6), t = beside(map, p, p.yaw, o.side), x = barrow.x + (t.x - barrow.x) * k, z = barrow.z + (t.z - barrow.z) * k
      o.y = floor(x, z, o.y ?? barrowY)
      const hop = Math.abs(Math.sin(o.a + spill * 5)) * 0.32, y = o.y + 0.2 + hop
      balls.set(o.i, { x, y, z, yaw: p.yaw, pitch: (o.s * 5) % 6.28 })
      const d = Math.hypot(h.x - x, h.z - z)
      if (d < 0.8 && h.y < o.y + 0.65 && stunned <= 0) {
        stunned = 1.4
        notes.bumps++
        bumpsHere++
        o.dead = true
        chase.sus.noise(0.12 * 0.9 ** tries, 'melon')
        watch.eye.alert('bruit')
        voice.remark(b.guide.who, w.toc, { every: 1.5, urgent: true })
      } else if (o.ahead && d < 1.9 && flat(line.at(o.s), q) > flat(h, q) + 0.5) {
        o.ahead = false
        notes.dodged++
      }
      if (o.s < cartS - 46 || o.dead) {
        o.dead = true
        balls.hide(o.i)
        dust.spray({ x, y, z }, { count: 16, color: fruit.burst[o.i % 2], speed: 4, up: 4, size: 0.1 })
        rings.ring({ x, y: o.y, z }, 1.6, fruit.ring, 0.4)
      }
    }
    return left > 0
  }

  // ---- What he does
  let mode = 'film', t = 0, dir = 1, told = again ? { premier: true, bourse: true, tissus: true } : {}, blindfold = 0, over = 0, brushed = 0, spoke = false, steps = 0, planks = 0
  const seen = { miettes: 0, manie: 0, pied: 0 }, need = { miettes: 2.4, manie: 1.5, pied: 2 }
  const back = () => mode === 'bourse' || mode === 'retour'
  const scene = () => back() || mode === 'cherche' || (told.bourse && s < purseS - 3)
  // A few steps before something happens, nobody starts a sentence it would cut.
  const gates = [purseS, cartS, hatS, paradeS, L], soon = () => dir > 0 && gates.some((g) => s < g && g - s < 12)
  const once = (key, act) => { if (!told[key]) { told[key] = true; act() } }
  const enter = (next) => { mode = next; t = 0 }
  function learn(dt) {
    // A clue is worth hearing to the end: no look may cut it.
    if (!chase.visible || chase.gap > 17 || watch.warned || watch.looking || voice.left > 1) return
    const now = { miettes: habitsOf.snack && q.speed > 0.4, manie: habitsOf.odd, pied: !!q.habits.pied && q.speed > 0.6 }
    for (const k of ['miettes', 'manie', 'pied']) if (now[k] && !notes.notes.includes(k) && (seen[k] += dt) > need[k]) {
      notes.notes.push(k)
      st.bell(880)
      watch.eye.hush(5)
      b.say('guide', k === 'miettes' ? w.indiceMiettes : k === 'manie' ? w.indiceManie : w.indicePied)
    }
  }
  const stroll = (dt, pace = rules.pace) => {
    const slow = habitsOf.bowing || watch.looking || (sky.gusting && Math.sin(t * 3) > 0) ? 0 : watch.warned ? 0.5 : 1
    s = Math.min(L, Math.max(0, s + dir * pace * slow * dt))
    q.move(line.at(s))
    if (!habitsOf.bowing && !watch.looking) q.face(line.at(s).yaw + (dir < 0 ? Math.PI : 0))
  }
  // Off the path, straight to a point. True once there.
  const cross = (p, dt, pace = 2.4) => {
    const d = flat(p, q)
    if (d < 0.12) return true
    const k = Math.min(1, (pace * dt) / d)
    q.face(towards(q, p))
    q.move({ x: q.x + (p.x - q.x) * k, z: q.z + (p.z - q.z) * k })
    return false
  }

  if (tries) {
    b.again()
    enter(again ? 'marche' : 'achat')
    if (again) { blindfold = 0; birds.settle(q) }
  } else {
    const hero = st.hero(), y = b.start.y, c = line.at(shopS)
    const facing = towards(partner, hero) + Math.PI
    st.film(b.shots(w.ouverture, {
      suspect: () => shot(map, floor, { ...bakery.front, y: bakery.y }, { yaw: c.yaw + 0.5, d: 8, h: 3.4, look: 1.2, fov: 40 }),
      guide: () => shot(map, floor, partner.p, { yaw: facing - 0.5, d: 3.6, h: 1.7, look: 1.25, fov: 44 }),
      hero: () => shot(map, floor, partner.p, { yaw: facing + 0.35, d: 2.5, h: 1.6, look: 1.35, fov: 38 }),
      rue: () => ({ ...shot(map, floor, { x: hero.x, y, z: hero.z }, { yaw: line.at(2).yaw, d: 7, h: 4.2, look: 1.6, fov: 54 }), to2: { x: q.x, y: y + 1.4, z: q.z } }),
    }), () => {
      enter('achat')
    })
  }
  watch.eye.hush(9)

  function act(dt, time, h) {
    t += dt
    const held = mode !== 'marche' || sky.gusting || habitsOf.bowing || stunned > 1
    // Between two scenes, he walks. Each scene starts at its own place.
    if (mode === 'achat') {
      q.look(baker)
      if (!spoke) {
        spoke = true
        // What changes tonight comes after the purchase: one thing at a time.
        b.scene([...w.achat, ...(rules.twist && !tries ? [['guide', w.twist[rules.twist]]] : [])])
      }
      if (t > (props.vif ? 4 : 6) && (!voice.busy || t > (props.vif ? 7 : 11))) {
        q.habits.miettes = notes.habits.miettes
        birds.settle(q)
        birds.show(rules.crumbs && props.mangeur === 'moineaux')
        enter('rejoindre')
        baker.gesture('salut')
      }
    } else if (mode === 'rejoindre') {
      if (cross(line.at(s), dt)) enter('marche')
    } else if (mode === 'marche') {
      stroll(dt)
      if (soon()) voice.quiet(0.2)
      // Nobody has explained his looks yet: none before the rules have been heard.
      if (!told.premier) watch.eye.hush(3)
      if (s > shopS + 8 && (!voice.talking || s > shopS + 20)) once('premier', () => watch.eye.alert('premier'))
      if (s >= purseS && !told.bourse) {
        told.bourse = true
        watch.eye.hush(14)
        b.say('suspect', w.demiTour[0])
        q.gesture('non')
        enter('bourse')
      } else if (s >= (m2 + cartS) / 2 && !told.tissus && s < cartS - 4) {
        told.tissus = true
        enter('tissus')
      } else if (s >= cartS && !spill) {
        burst()
        enter('melon')
      } else if (s >= hatS - 0.5 && !fashion && !again) {
        watch.eye.hush(20)
        enter('vers')
      } else if (s >= paradeS - 1 && !beast.on) parade()
      // Whoever stayed on the spot has not seen where he went.
      if (s >= L - 0.4) chase.idle() > 12 || chase.roam() < 6 ? (lostHim = true) : enter('fini')
    } else if (mode === 'bourse') {
      if (t > rules.warn + 0.6) {
        b.say('guide', w.demiTour[1])
        dir = -1
        enter('retour')
      }
    } else if (mode === 'retour') {
      // He walks at us with his eyes open. No warning left: it was the purse.
      stroll(dt, rules.pace * 1.06)
      if (chase.gap < 3 && chase.hidden && time > brushed) {
        brushed = time + 30
        voice.remark(voix('suspect'), w.frole, { every: 20 })
      }
      if (s <= purseS - 15) enter('cherche')
    } else if (mode === 'cherche') {
      if (t > 1.6) {
        dir = 1
        b.say('guide', w.demiTourFin)
        watch.eye.hush(7)
        enter('marche')
      }
    } else if (mode === 'tissus') {
      q.look(cloth)
      if (t > 3.6) enter('marche')
    } else if (mode === 'melon') {
      if (t > 0.9 && !q.habits.pied) {
        q.habits.pied = notes.habits.pied
        q.gesture('non')
        dust.spray(q.p, { count: 20, color: fruit.burst[0], speed: 3.5, up: 4, size: 0.1 })
        st.bell(140)
      }
      q.sink(t > 0.9 && t < 2.6 ? 0.1 * Math.abs(Math.sin(t * 9)) : 0)
      if (t > 3) enter('marche')
    } else if (mode === 'vers') {
      if (cross(hidden, dt, 2.2)) {
        q.show(false)
        b.scene([['chapeaux', w.chapeau[0]], ['guide', w.chapeau[1]]])
        q.disguise()
        q.show(false)
        enter('paravent')
      }
    } else if (mode === 'paravent') {
      if (Math.random() < dt * 9) dust.spray({ x: hidden.x, y: fold.y + 1.7, z: hidden.z }, { count: 3, color: [0xe2543c, 0x4a5c8c, 0xd6a23a][Math.floor(t * 5) % 3], speed: 2, up: 3, size: 0.07 })
      if (t > 3.4) {
        q.show(true)
        fashion = true
        blindfold = 13
        notes.stage.foule = 'chapeau'
        watch.eye.hush(6)
        enter('rejoindre')
        s = hatS + 1.4
      }
    }
    return held
  }
  // The rule turns over: no groups any more, one single moving shelter.
  function parade() {
    beast.on = true
    for (const g of packs.all) if (g.s > paradeS - 30) {
      g.shut = true
      g.open = false
    }
    watch.quiet()
    watch = watcher(st, map, { ...rules, every: rules.every[0] < 5.5 ? [4, 5.5] : [5.5, 7.5], warn: rules.warn - 0.1 })
    b.scene([['guide', w.tortue[0]], ['guide', w.tortue[1]]])
    const { x, y, z, yaw } = beast
    st.film([{ ...shot(map, floor, { x, y, z }, { yaw: yaw + 2.5, d: 10.5, h: 2.2, look: 1.7, fov: 50 }), seconds: 3.6, start: () => { dust.spray({ x, y: y + 3, z }, { count: 60, color: 0xffd27a, power: 1.6, speed: 5, up: 5, size: 0.07, fall: 4, life: 1.8, spread: 2 }) } }])
    partner.bare('cachette')
  }

  return {
    update(dt, time, input) {
      const film = st.update(dt, time, input), h = st.hero()
      packs.update(dt, time, { alert: watch.warned || watch.looking || back() })
      walkers.update(dt)
      sky.update(dt, time, { mark: q, s, calm: scene() })
      if (rules.gust) {
        if (sky.gusting && watch.eye.state !== 'calme') watch.eye.hush(2)
        for (const g of packs.all) if (!g.shut) g.open = !sky.gusting
      }
      for (const [i, k] of walkers.list.entries()) if (fashion && k.x !== undefined && flat(k, h) < 70) plumes.set(i, { x: k.x, y: k.y + people.brow(k.i) - 0.1 + coiffes[props.chapeau].dy, z: k.z, yaw: line.at(k.s).yaw + (k.dir > 0 ? 0 : Math.PI) })
      const rolling = spill > 0 && roll(dt, time, h)
      if (told.fuite && !rolling) once('evites', () => { if (!bumpsHere && chase.gap < 45) b.say('guide', voice.pick(w.melonsEvites)) })
      if (rolling) told.fuite = true

      let failed = null
      const held = mode === 'film' || st.filming ? true : act(dt, time, h)
      if (!st.filming && mode !== 'film') {
        const behind = line.at(s).yaw + Math.PI
        if (mode === 'retour') watch.quiet()
        watch.update(dt, time, q, behind, held)
        if (watch.event === 'signe') {
          q.gesture('salut')
          once('signe', () => { if (!tries) voice.cut(b.guide.who, w.premierSigne) })
        }
        if (watch.looking) q.face(watch.yaw)
        blindfold = Math.max(0, blindfold - dt)
        habitsOf.update(dt, time, { active: q.person.body ? mode !== 'paravent' : true })
        if (props.pas && q.stride > steps + 1.5 && mode !== 'paravent') {
          // Heard before he is seen: one ring under each heavy step.
          steps = q.stride
          rings.ring(q.p, 3.4, ++planks % 2 ? 0xbfe4ff : 0xffe0a8, 0.7)
          if (planks % 4 === 0) st.bell(planks % 8 ? 98 : 116)
        }
        birds.update(dt, time, { ...ahead(q, q.yaw, -2.6), y: q.y })
        if (h.speed > 8 && !birds.flying && flat(h, ahead(q, q.yaw, -2.6)) < 4 && birds.scare()) chase.noise(0.07, 'moineaux', watch)
        const r = chase.update(dt, time, q, watch, { free: mode === 'achat' || mode === 'paravent' || mode === 'fini', sense: !beast.on, blind: mode === 'retour' })
        // Coming back towards us, he looks where he goes.
        if (mode === 'retour' && !chase.hidden && chase.gap < 14 && !(rules.still && h.speed < 0.5)) {
          const facing = Math.abs(Math.atan2(Math.sin(towards(q, h) - q.yaw), Math.cos(towards(q, h) - q.yaw)))
          if (facing < 0.75) {
            chase.sus.noise(rules.rate * 0.75 * dt, 'vu')
            if (!told.croise && chase.sus.level > 0.2) {
              told.croise = true
              notes.seen++
            }
          }
        }
        failed = r.failed ?? (chase.sus.level >= 1 ? 'vu' : lostHim ? 'loin' : null)
        learn(dt)
      }
      if (beast.on) {
        beast.walk(dt, time, watch.looking ? beast.s : s - 10.5, rules.pace + 1.1)
        partner.put(ahead(beast, beast.yaw, -1.75 * beast.k, -1.05 * beast.k), beast.yaw)
        if (beast.hides(h)) voice.remark(b.guide.who, w.pattes, { every: 8 })
        if (Math.random() < dt * 6) dust.spray({ x: beast.x, y: beast.y + 3.2, z: beast.z }, { count: 3, color: [0xffd27a, 0xe2543c, 0x7fd6c2][Math.floor(time * 3) % 3], power: 1.3, speed: 4, up: 3, size: 0.06, fall: 2.5, life: 2, spread: 1.6 })
      } else {
        beast.walk(dt, time, beast.s)
        // The barrel gets ahead of us as soon as nobody looks.
        if (flat(partner, h) > 34 && !st.filming) {
          const spot = at(Math.min(paradeS - 4, s + 17), 2.6)
          if (flat(spot, h) > 20) partner.put(spot, spot.yaw + Math.PI)
        }
        partner.look(flat(partner, h) < 12 ? h : q)
      }
      if (run.seconds > 24 || again) {
        nosy.show(true)
        tail.update(dt)
      } else tail.steps.update()
      if (mode === 'fini') {
        over += dt
        once('fin', () => voice.cut(b.guide.who, w.finFoule))
      }
      b.dress(dt, time)
      if (chase.sus.seen > (told.vus ?? 0)) {
        notes.seen += chase.sus.seen - (told.vus ?? 0)
        told.vus = chase.sus.seen
      }
      if (failed) return b.fail(failed)
      const blind = blindfold > 0 || (chase.gap > rules.compass && mode !== 'achat')
      return {
        done: over > 2.4 && (!voice.talking || over > 7), hold: !!film, view: film?.view,
        target: blind ? null : { name: w.cibles.suspect, x: q.x, z: q.z },
        meter: chase.sus.level,
        text: b.text(mode === 'film' ? null : mode === 'achat' ? w.debut : rolling && t < 6 ? w.melonsTexte : back() ? (chase.hidden ? w.etat.cache : w.demiTourTexte) : blindfold > 0 && !watch.warned && !watch.looking ? w.sansBoussole : beast.on && !watch.looking && !watch.warned && !chase.warn ? w.tortueTexte : chase.text(watch)),
        // What a player sees at a glance. The bench plays with it.
        indice: { rue: tail.steps.last, q: { x: q.x, z: q.z }, follow: chase.gap > 15 || chase.warn === 'devant' ? line.at(Math.max(0, dir > 0 ? s - 13 : s - 22)) : null, mode, gap: chase.gap, hidden: chase.hidden, how: chase.how, danger: watch.warned || watch.looking || scene(), looking: watch.looking, refuge: beast.on ? { x: beast.x, z: beast.z, r: 1.4 } : near(h), notes: notes.notes.length, rolling, twist: rules.twist, still: rules.still, gust: sky.gusting, beam: sky.beam, heaps: sky.heaps, s, L },
      }
    },
    clear: () => st.clear(),
  }
  function near(h) {
    let best = packs.nearest(h), gap = best ? flat(best, h) : Infinity
    for (const z of sky.zones) if (flat(z, h) < gap && flat(z, q) > rules.near) { best = z; gap = flat(z, h) }
    return best ? { x: best.x, z: best.z, r: 1.6 } : null
  }
}
