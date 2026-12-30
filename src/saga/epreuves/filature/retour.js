import { build, circle } from '../action/props.js'
import { stalls, goat } from './formes.js'
import { denrees } from './accessoires.js'
import { medals, points, report } from './regles.js'
import { bribes } from './texte.js'
import { open } from './plateau.js'
import { crowd, groups, strollers } from './foule.js'
import { watcher } from './gens.js'
import { weather } from './meteo.js'
import { pursuit } from './suivi.js'
import { queue } from './file.js'
import { haunts, setPosts, setTable } from './rendezvous.js'
import { lane, edge, beside, shot, flat, towards, ahead, sees } from './rue.js'

const DEADLINE = 135, CREW = 3

// 3. THE TURNABOUT. Someone follows us, then a crowd follows him. Lose them or
// feed them, then go and hear what the Hat is really up to.
export function retour(ctx) {
  const b = open(ctx, 'retour'), { st, map, rules, notes, w, props, voice, dust, rings, voix, tries, run } = b, { root, mat, floor, luck } = st
  const y0 = b.start.y, high = (p) => floor(p.x, p.z, p.y ?? y0), withY = (p) => ({ ...p, y: high(p) })

  // ---- The places
  const wide = map.spots(14, luck, { far: [30, 120], room: 2, spread: 10 }).map((c) => ({ c, cost: Math.abs(map.away(c.x, c.z) - 52) - Math.min(4, c.room) * 2 + (flat(c, map.start) > 80 ? 50 : 0) })).sort((p, q) => p.cost - q.cost)[0]?.c ?? map.spots(1, luck, { far: [5, 90], room: 1, spread: 4 })[0] ?? b.start
  const road = lane(map, b.start, wide), stallAt = edge(map, wide, road.line.at(road.length).yaw, { inset: 0.6 }), shop = withY(stallAt), front = withY(ahead(shop, shop.yaw, 1.9))
  b.prop(build(root, mat, shop, (q) => stalls.galettes(q, denrees[props.etal], props.toile)), { r: 1.35, h: 2.7 })
  const { M1, M2 } = haunts(map, luck, b.start, { avoid: [shop] }), tables = [setTable(st, M1), setTable(st, M2)]
  const seats = [setPosts(st, map, M1.seats, M1), setPosts(st, map, M2.seats, M2)]
  for (const m of [M1, M2]) for (const p of m.seats) map.props.push({ ...ahead(p, towards(p, m), 1), r: 1 })
  const move = lane(map, M1, M2)
  const walk = lane(map, b.start, M1), whole = { at: (s) => (s < walk.length ? walk.line.at(s) : move.line.at(s - walk.length)) }, L = walk.length + move.length

  // ---- The people
  const Q = 10, around = []
  for (let s = 16; s < L - 8 && around.length < 4; s += 20) { const p = whole.at(s); if (flat(p, M1) > 15 && flat(p, M2) > 15) around.push({ ...beside(map, p, p.yaw, around.length % 2 ? 2.4 : -2.4), yaw: p.yaw }) }
  const people = crowd(st, Q + around.length * 5 + 6, { rain: rules.twist === 'pluie' }), packs = groups(st, map, people, Q, rules, around)
  const passers = strollers(st, map, people, Q + packs.used, 6, road.line, road.length)
  const again = notes.stage.retour, resumed = again === 'reunion' || again === 'reunion2'
  const nosy = b.cast('fin', withY(beside(map, ahead(b.start, st.hero().yaw, -7), st.hero().yaw, 1))), baker = b.cast('galettes', { ...withY(ahead(shop, shop.yaw, 0.15)), yaw: shop.yaw })
  const partner = b.cast('guide', withY(beside(map, b.start, 0, 4))), granny = b.cast('mamie', withY(beside(map, b.start, 2, 6)))
  const q = b.cast('suspect', { ...tables[0].seats[0] }, { habits: { pied: notes.habits.pied } }).disguise(), milliner = b.cast('chapeaux', { ...tables[0].seats[1] })
  const guards = [b.cast('comedien', withY(ahead(M1, tables[0].yaw, 2.8)), { habits: null }).disguise(), b.cast('egare', withY(ahead(M1, tables[0].yaw, -2.8)), { habits: null }).disguise()]
  const rival = b.cast('rival', withY(beside(map, M2, 1, 9)))
  granny.show(false)
  partner.show(false)
  rival.show(false)

  const sky = weather(st, map, rules, whole, L, dust), line = queue(st, map, people), door = st.add(circle(root, { ...front, r: 3.4, color: 0xffb65c }))
  door.show(false)
  // At the meeting only a guard looks round, and nobody loses anybody.
  const watching = { ...rules, far: 500, near: 3.4, compass: Infinity, every: rules.twist === 'sable' ? [3, 4.5] : [4.6, 7], gaze: { length: Math.min(15, rules.gaze.length), angle: 1.05 }, warn: Math.max(1.5, rules.warn - 0.2), look: 1.9 }
  const watch = watcher(st, map, watching)
  let where = 0
  const M = (i) => (i ? M2 : M1)
  const post = (h) => seats[where].find((p) => flat(p, h) < 1.8) ?? null
  const chase = pursuit(st, map, watching, notes, voice, { ...w, vu: w.pasVu, pres: w.pasVu, cache: w.cacheReunion, bien: [], toits: [] }, b.guide, { sky, hides: (h) => (post(h) ? 'cachette' : null) })

  // ---- State
  let mode = 'film', t = 0, caught = 0, left = DEADLINE + 25 * Math.min(2, tries), walked = 0, stood = 0, hint = 0, away = 0, talk = [], word = 0, heard = 0, said = 0, waited = 0, over = 0, sweep = 0, patrol = null, step = 0, calm = 2
  const last = { x: b.start.x, z: b.start.z }
  const told = {}, once = (key, act) => { if (!told[key]) { told[key] = true; act() } }, enter = (next) => { mode = next; t = 0 }
  line.join({ q: nosy }, nosy.p)

  const crew = [
    () => { granny.show(true); line.join({ q: granny }) },
    () => { line.join({ i: 0 }); partner.show(true); line.join({ q: partner }); for (const i of [1, 2]) line.join({ i }) },
    () => { for (let i = 3; i < Q; i++) line.join({ i }) },
  ]
  // The meeting moves to the other yard: everybody at the second table.
  function installed() {
    where = 1
    ;[q, milliner].forEach((p, i) => p.put(tables[1].seats[i], tables[1].seats[i].yaw))
    const spots = [ahead(M2, tables[1].yaw, 2.8), ahead(M2, tables[1].yaw, -2.8)].map(withY)
    guards.forEach((p, i) => { p.move(spots[i]); p.face(towards(spots[i], M2) + Math.PI) })
    nook()
    watch.eye.hush(4)
    sweep = 0
    notes.stage.retour = 'reunion2'
    talk = unheard(w.suite(notes, run.failures ?? 0, medals(run)))
    enter('approche2')
  }
  // What was understood before a restart is not said again.
  const unheard = (lines) => lines.filter(([, text]) => !notes.said.includes(text))
  function settle(tail) {
    notes.tail = tail
    notes.stage.retour = 'reunion'
    door.show(false)
    left = 999
  }
  // The hiding place is always there before us, one step from the table.
  function nook() {
    const p = withY(beside(map, ahead(M(where), tables[where].yaw + 0.8, 3.4), 0, 0.6))
    line.release(partner)
    partner.show(true)
    partner.put(p, towards(p, M(where)))
  }
  function toMeeting() {
    b.hide(partner)
    nook()
    b.say('guide', w.approche)
    watch.eye.hush(5)
    if (!where) enter('approche')
  }
  const film = () => {
    const h = { ...st.hero() }, n = nosy.p
    nosy.look(h)
    st.film(b.shots(w.suivis, {
      guide: () => ({ ...shot(map, floor, n, { yaw: towards(n, h), d: 3.4, h: 1.9, look: 1.5, fov: 48 }), to: { x: h.x, y: h.y + 1.2, z: h.z } }),
      fin: () => shot(map, floor, n, { yaw: towards(n, h) + Math.PI - 0.5, d: 4.2, h: 1.55, look: 1.38, fov: 27 }),
      hero: () => shot(map, floor, h, { yaw: h.yaw + 0.3, d: 7.5, h: 3.6, look: 1.2, fov: 52 }),
    }), () => enter('verifie'))
  }
  if (resumed) {
    const [from, d] = again === 'reunion2' ? [move, 20] : [walk, 24], p = from.line.at(Math.max(0, from.length - d))
    ctx.place?.(p.x, p.z, p.yaw)
    line.flee()
    nosy.show(false)
    b.again()
    if (again === 'reunion2') installed()
    toMeeting()
  } else if (tries) {
    b.again()
    if (again === 'choisir') {
      caught = CREW
      crew.forEach((come) => come())
      door.show(true)
      enter('choisir')
    } else enter('verifie')
  } else film()

  // ---- The queue
  function tailing(dt, h) {
    left -= dt
    const moved = flat(h, last)
    last.x = h.x
    last.z = h.z
    walked += moved
    stood = h.speed < 0.5 && h.grounded !== false ? stood + dt : 0
    // Advice comes after a real silence, and never to somebody who is right.
    hint = voice.busy || told.pret ? 0 : hint + dt
    line.update(dt, h.speed > 7)
    if (left < 45) once('tard', () => b.say('guide', w.presque[0]))
    if (left < 20) once('trop', () => voice.cut(b.guide.who, w.presque[1]))
    if (left <= 0) return 'file'
    if (h.speed > 8 && (mode === 'choisir' || walked < 4)) voice.remark(voix(line.length > 3 ? 'dame' : 'fin'), line.length > 3 ? w.fileCourt : w.finCourt, { every: 13 })
    if (line.stranded) voice.remark(voix(line.length > 1 ? 'mamie' : 'fin'), line.length > 1 ? w.fileToit : w.finToit, { every: 20 })
    const head = line.head, gap = flat(head, h)
    if (mode === 'verifie') {
      // He gives himself away when we stop dead while he is still walking.
      calm = voice.busy ? 0 : calm + dt
      told.pret = walked > 6.5 && gap < 24 && calm > 1.6
      if (told.pret && stood > 0.3) {
        walked = 0
        hint = 0
        const i = caught++
        voice.cut(voix(w.statues[i][0]), w.statues[i][1])
        nosy.gesture(['montre', 'non', 'donne'][i])
        rings.ring(nosy.p, 2.4, 0xffd27a, 0.5)
        st.bell(420 + i * 80)
        crew[i]()
        if (w.file[i]) b.scene(w.file[i])
        if (caught >= CREW) {
          for (let k = 0; k < 3; k++) dust.spray({ ...line.steps.at(line.steps.length - 12 - k * 4) }, { count: 14, color: 0xcbb489, speed: 3, up: 2 })
          b.scene(w.choisir)
          door.show(true)
          notes.stage.retour = 'choisir'
          enter('choisir')
        }
      } else if (hint > 12 && voice.remark(b.guide.who, w.verifieAide, { every: 10 })) hint = 0
      return null
    }
    // Lose them round a corner or over the roofs, or bring them to the counter.
    // Some quests happen where there is no corner at all: distance does it too.
    const reach = rules.twist === 'brume' ? 17.5 : 40, roof = rules.roofs && h.y - head.y > 2.4
    const unseen = gap > (roof ? 6 : 9.5) && (roof || gap > reach || !sees(map, h, head)) && !sky.lit(h)
    away = Math.max(0, Math.min(3.4, away + (unseen ? dt : -dt * 0.8)))
    if (t > 7) voice.remark(voix(luck.pick(['dame', 'monsieur'])), w.filePool, { every: 8 })
    if (stood > 7) voice.remark(b.guide.who, w.fileImmobile, { every: 16 })
    if (line.list.some((m, i) => i > 1 && flat(m.p, h) < 1.2)) voice.remark(voix('monsieur'), w.fileRecule, { every: 12 })
    if (flat(h, front) < 3.4 && gap < 13) {
      settle('piege')
      line.line(front, shop.yaw, (p, side) => { const q = beside(map, p, shop.yaw, side); return flat(q, p) > side - 1 ? q : beside(map, p, shop.yaw, -side) })
      baker.gesture('salut')
      dust.spray({ ...front, y: front.y + 1.6 }, { count: 60, color: 0xf0b45a, power: 1.3, speed: 5, up: 6, size: 0.12, fall: 6, spread: 1.4 })
      st.bell(780)
      // Everybody takes a place at the counter, then we go and see their faces.
      told.comptoir = true
      st.after(1.8, () => b.talk(w.piege, () => { told.comptoir = false }))
      enter('regle')
    } else if (away >= 3.4) {
      settle('seme')
      line.flee()
      dust.spray({ ...head }, { count: 50, color: 0xcbb489, speed: 6, up: 4 })
      st.bell(620)
      b.scene(w.seme)
      enter('regle')
    }
    return null
  }

  // ---- The meeting
  function guard(dt, time, h) {
    const g = guards[0], p = post(h)
    sweep += dt
    if (patrol) {
      // Straight for the place where you are: go to another one. He says so
      // first, and only then sets off: time to read, and to get up.
      patrol.notice -= dt
      const goal = patrol.back ? patrol.home : ahead(patrol.post, towards(patrol.post, g), 1.1), d = flat(goal, g)
      if (patrol.notice > 0) g.face(towards(g, patrol.post))
      else if (d > 0.3) { const k = Math.min(1, (1.75 * dt) / d); g.move({ x: g.x + (goal.x - g.x) * k, z: g.z + (goal.z - g.z) * k }) }
      else if (patrol.back) patrol = null
      else if ((patrol.wait += dt) > 1.6) patrol.back = true
      if (patrol && !patrol.back && patrol.notice <= 0 && flat(g, h) < 2.7) chase.sus.noise(rules.rate * 1.1 * dt, 'guet')
    }
    // He takes the hiding places in turn, with a weakness for the right one.
    if (watch.eye.state === 'calme') told.vers = p ?? seats[where][Math.floor(sweep / 5) % seats[where].length]
    const aim = patrol && !patrol.back ? patrol.post : told.vers
    const event = watch.update(dt, time, g, towards(g, aim), !!sky.gusting || mode === 'demenage')
    if (event === 'signe') g.gesture('salut')
    g.face(watch.looking || watch.warned ? watch.yaw : patrol ? null : tables[where].yaw + 0.8 * Math.sin(time * 0.5))
    if (sky.gusting && watch.eye.state !== 'calme') watch.eye.hush(2)
    // On his round he looks for a crate that moves, not for somebody who leaves.
    const r = chase.update(dt, time, g, watch, { sense: true, blind: true, near: patrol ? 2 : watching.near })
    if (h.speed > 7 && flat(h, M(where)) < 17 && h.grounded !== false) {
      chase.sus.noise(0.16 * dt, 'guet')
      voice.remark(b.guide.who, w.pasCourir, { every: 7 })
    }
    if (chase.sus.seen > (told.vus ?? 0)) {
      notes.seen += chase.sus.seen - (told.vus ?? 0)
      told.vus = chase.sus.seen
    }
    return r.failed || chase.sus.level >= 1 ? 'guet' : null
  }
  // The nearest place to listen from, except the one the guard walks to. Then
  // the choice is made once, and never sends the player through his arms.
  function freeSeat(h) {
    if (patrol?.to && !patrol.back) return patrol.to
    let best = null, d = Infinity
    for (const p of seats[where]) {
      if (patrol && !patrol.back && flat(p, patrol.post) <= 1) continue
      const e = flat(p, h) + (patrol ? 4 * Math.max(0, 5 - skims(h, p, guards[0])) : 0)
      if (e < d) { d = e; best = p }
    }
    return best ?? seats[where][0]
  }
  // How close to c somebody passes who walks from a to b.
  const skims = (a, b, c) => {
    const x = b.x - a.x, z = b.z - a.z, k = Math.min(1, Math.max(0, ((c.x - a.x) * x + (c.z - a.z) * z) / (x * x + z * z || 1)))
    return Math.hypot(a.x + x * k - c.x, a.z + z * k - c.z)
  }
  const ear = (h) => flat(h, M(where)) < 11.2 && (h.speed ?? 0) < 0.6
  // One sentence at a time. It waits a little for whoever is settling down.
  function listen(dt, h) {
    const near = ear(h)
    if (word > 0) { word -= dt; return false }
    if (!talk.length) return true
    if (voice.busy || sky.gusting || (patrol && !patrol.back)) return false
    if (!near && (waited += dt) < 5.5) return false
    const [role, text] = talk[0]
    if (!st.say(voix(role), near ? text : bribes(text))) return false
    talk.shift()
    waited = 0
    said++
    if (near) { heard++; notes.said.push(text) }
    else voice.remark(b.guide.who, w.loinEcoute, { every: 10 })
    notes.spoken++
    if (near) notes.heard++
    const who = role === 'suspect' ? q : milliner
    who.gesture(luck.pick(['montre', 'donne', 'non']))
    word = 0.4
    return false
  }
  function meeting(dt, time, h) {
    if (mode === 'approche') {
      if ((post(h) && st.still > 0.4) || t > 45) {
        talk = unheard(w.rendezvous)
        enter('ecoute')
      }
    } else if (mode === 'ecoute') {
      if (listen(dt, h)) {
        b.scene(w.demenage)
        partner.sink(0.12)
        rings.ring(partner.p, 3, 0xffd27a, 0.6)
        st.bell(240)
        step = 0
        enter('demenage')
      }
    } else if (mode === 'demenage') {
      if (t > 3) {
        step = Math.min(move.length, step + 2.9 * dt)
        const file = [q, milliner, ...guards]
        file.forEach((p, i) => { const at = move.line.at(Math.max(0, step - i * 1.3)); if (step - i * 1.3 > 0) { p.move(at); p.face(at.yaw) } })
        if (step >= move.length) installed()
      }
    } else if (mode === 'approche2') {
      if ((post(h) && st.still > 0.4) || t > 30) {
        sweep = 0
        enter('ecoute2')
      }
    } else if (mode === 'ecoute2') {
      const p = post(h)
      told.assis ||= !!p
      if (!patrol && p && sweep > 6.5 && watch.eye.state === 'calme' && talk.length > 1 && !told['ronde' + Math.floor(talk.length / 3)]) {
        told['ronde' + Math.floor(talk.length / 3)] = true
        sweep = 0
        patrol = { post: p, home: { x: guards[0].x, z: guards[0].z }, back: false, wait: 0, notice: 1.8 }
        patrol.to = freeSeat(h)
        st.bell(520)
        voice.remark(voix('comedien'), w.ronde, { every: 3 })
      }
      if (listen(dt, h) && !patrol) {
        // Hearing a word in passing is not listening: one has to have hidden there.
        if (!told.assis || heard < said * 0.35) return 'sourd'
        farewell(h)
      }
    }
    return null
  }

  // ---- The end. How he leaves belongs to the story: he runs, he walks away
  // without knowing, he bows, or he sits down and thinks he is hidden.
  function farewell(h) {
    enter('adieu')
    watch.quiet()
    voice.drop()
    const way = props.adieu, side = towards(h, q), knows = way === 'fuite' || way === 'salut'
    if (knows) q.look(h)
    st.film([
      { ...shot(map, floor, q.p, { yaw: side, d: 5, h: 1.7, look: 1.4, fov: 34 }), seconds: 2.2, start: () => { if (knows) { q.look(st.hero()); q.gesture(way === 'fuite' ? 'non' : 'salut') } } },
      ...b.shots(w.adieu, {
        guide: () => ({ ...shot(map, floor, q.p, { yaw: side + 0.5, d: 8, h: 2.8, look: 1.1, fov: 50 }), start: () => { told.depart = way } }),
        suspect: () => shot(map, floor, q.p, { yaw: side - 0.5, d: 3.4, h: 1.6, look: 1.35, fov: 38 }),
        hero: () => shot(map, floor, h, { yaw: side + Math.PI - 0.5, d: 3, h: 1.6, look: 1.35, fov: 40 }),
      }),
    ], () => {
      // Out from behind the crates, where the light is, to hear the report.
      const crowded = (o) => Math.min(...seats[1].map((e) => flat(e, o)), flat(o, M2) - 1)
      const clear = [4, 5, 6, 7, 8, 10, 12].map((k) => move.line.at(Math.max(0, move.length - k))).filter((o) => map.open(o.x, o.z)).sort((a, c) => Math.min(3, crowded(c)) + 0.3 * map.room(c.x, c.z) - Math.min(3, crowded(a)) - 0.3 * map.room(a.x, a.z))[0]
      const here = clear ? withY({ x: clear.x, z: clear.z }) : { ...st.hero() }
      if (clear) ctx.place?.(here.x, here.z, towards(here, M2) + Math.PI)
      const [p, g, m] = audience(here, towards(here, M2) + Math.PI).map(withY)
      for (const who of [nosy, partner, granny]) line.release(who)
      for (const [who, spot] of [[nosy, p], [partner, g], [granny, m]]) {
        who.show(true)
        who.put(spot, towards(spot, here))
      }
      const [page] = report(run), grade = medals(run)
      told.depart ??= way
      voice.drop()
      b.talk([...w.rapport, ['fin', w.pages[page[0]](page[1])], ['fin', w.conclusion[grade]], ['mamie', w.mamieFin[notes.tail ?? 'seme']], ...w.enquete], () => { told.lu = true })
      notes.points = points(run)
      enter('rapport')
    })
  }
  // Three free places in front of h, close enough to talk, whatever the street.
  function audience(h, yaw) {
    const centre = map.open(h.x, h.z) ? h : map.nearest(h.x, h.z) ?? h, list = []
    const spots = [3.2, 2.6, 2, 1.5].flatMap((r) => [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, Math.PI].map((a) => ahead(centre, yaw + a, r)))
    for (const p of [...spots.filter((q) => map.clear(centre, q, 0.35)), ...spots]) if (list.length < 3 && list.every((q) => flat(p, q) > 1.25)) list.push(p)
    return list
  }
  const beast = build(root, mat, {}, goat)
  beast.visible = false
  let trot = null
  function curtain() {
    const h = st.hero(), way = lane(map, beside(map, h, h.yaw, 5), move.line.at(move.length * 0.4)), p = way.line.at(3)
    trot = { line: way.line, s: 1 }
    beast.visible = true
    rival.show(true)
    rival.put(withY(way.line.at(0)))
    enter('chute')
    // First the walk, seen from ahead. Then the two of them side by side, who look at
    // us: it is not clear which one is being led.
    const stop = withY(way.line.at(6)), front = p.yaw + Math.PI
    let shown = 0
    st.film(b.shots(w.chute, {
      rival: () => {
        if (!shown++) return shot(map, floor, withY(p), { yaw: front - 0.75, d: 6.2, h: 1.5, look: 0.8, fov: 42 })
        const view = shot(map, floor, stop, { yaw: front + 0.35, d: 5, h: 1.25, look: 0.95, fov: 34 })
        return { ...view, start: () => { trot.s = 6; trot.stop = view.from } }
      },
      hero: () => shot(map, floor, { ...h }, { yaw: h.yaw + Math.PI - 0.5, d: 3, h: 1.6, look: 1.35, fov: 36 }),
    }), () => { over = 0.001 })
  }

  return {
    update(dt, time, input) {
      const film = st.update(dt, time, input), h = st.hero()
      t += dt
      packs.update(dt, time)
      passers.update(dt)
      sky.update(dt, time, { mark: mode === 'choisir' ? h : guards[0], s: mode === 'choisir' ? walk.length * 0.5 : walk.length + (where ? move.length : 0) })
      let failed = null
      if (!st.filming) {
        if (mode === 'verifie' || mode === 'choisir') failed = tailing(dt, h)
        else line.update(dt, false)
        if (mode === 'regle' && t > 4.5 && !told.comptoir) toMeeting()
        if (/^(approche|ecoute|demenage)/.test(mode)) failed ??= guard(dt, time, h) ?? meeting(dt, time, h)
        if (mode === 'rapport') {
          nosy.look(h)
          partner.look(h)
          granny.look(h)
          if (input?.act && t > 1) voice.skip()
          if (told.lu && (over += dt) > 0.7) { over = 0; curtain() }
        }
        if (over > 0 && mode === 'chute') over += dt
      } else if (mode === 'film') line.steps.update()
      else if (mode === 'regle') line.update(dt, false)
      if (told.depart === 'pose') q.sink(Math.min(0.62, (told.course = (told.course ?? 0) + dt * 0.5)))
      else if (told.depart) {
        // He runs badly, with that foot. Or he goes home, at his own pace.
        told.course = (told.course ?? 0) + dt * (told.depart === 'fuite' ? 5.4 : 1.7)
        q.face(null)
        if (told.course < move.length) q.move(move.line.at(Math.max(0, move.length - told.course)))
        else q.show(false)
      }
      if (trot) {
        trot.s += dt * (trot.stop && trot.s > 6 ? 0 : 1.5)
        const at = withY(trot.line.at(trot.s)), tail = trot.line.at(Math.max(0, trot.s - 3.2))
        beast.position.set(at.x, at.y + 0.04 * Math.abs(Math.sin(trot.s * 6)), at.z)
        beast.rotation.set(0, trot.stop ? towards(at, trot.stop) + 0.3 : at.yaw, 0)
        rival.move(trot.stop ? beside(map, at, at.yaw, 1.15) : tail)
        rival.look(trot.stop || at)
        rival.sink(0.14)
      }
      if (told.lu === undefined && partner.p && mode !== 'verifie' && mode !== 'choisir') partner.sink(0.05 * Math.max(0, Math.sin(time * 2)))
      if (failed) return b.fail(failed)
      b.dress(dt, time)
      const listening = /^ecoute/.test(mode), near = listening && ear(h), seat = freeSeat(h)
      const queuing = mode === 'verifie' || mode === 'choisir', gathering = /^approche|^ecoute/.test(mode)
      return {
        done: over > 1.4 && mode === 'chute', hold: !!film, view: film?.view,
        target: mode === 'choisir' ? { name: w.cibles.etal, x: front.x, z: front.z } : gathering && !post(h) ? { name: w.cibles.cachette, x: seat.x, z: seat.z } : mode === 'demenage' ? { name: w.cibles.suspect, x: q.x, z: q.z } : gathering && patrol && !patrol.back ? { name: w.cibles.autre, x: seat.x, z: seat.z } : null,
        meter: queuing ? (mode === 'choisir' ? away / 3.4 : Math.max(0, 1 - left / DEADLINE)) : gathering ? chase.sus.level : undefined,
        score: listening || mode === 'demenage' ? heard : undefined,
        text: b.text(mode === 'verifie' ? (told.pret ? w.arret : w.marche) : mode === 'choisir' ? w.choisirTexte(Math.max(0, Math.ceil(left))) : mode === 'demenage' ? w.demenageTexte
          : gathering ? (patrol && !patrol.back ? w.rondeTexte : watch.looking || watch.warned ? (post(h) ? w.etat.cache : rules.still ? w.etat.regardCrue : w.guetTexte) : near ? w.ecouteTexte : listening && !post(h) ? w.sourdTexte : w.approcheTexte) : mode === 'rapport' && voice.busy && t > 5 ? w.rapportTexte : null),
        indice: {
          rue: line.steps.last, mode, ready: !!told.pret, caught, queue: line.length, stranded: line.stranded, shop: { x: front.x, z: front.z }, left, away, still: rules.still, twist: rules.twist,
          seat: { x: seat.x, z: seat.z }, seated: !!post(h), patrol: !!patrol && !patrol.back, danger: watch.warned || watch.looking, level: chase.sus.level, heard, said, table: { x: M(where).x, z: M(where).z }, hat: { x: q.x, z: q.z }, stroll: walk.line, tour: [M1, M2, front], gap: line.head ? flat(line.head, h) : 0,
          talkers: mode === 'rapport' ? [nosy, partner, granny] : gathering ? [partner] : null,
        },
      }
    },
    clear: () => st.clear(),
  }
}
