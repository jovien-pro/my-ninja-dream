import { cueAt, direction, lamps } from './regie.js'
import { packet } from './plis.js'
import { phrasing } from './voice.js'
import { around, circle, clear, fit, framing, headless, masked, pickSide, taken, ways } from './shots.js'

// Plays one conversation of the director: who looks at whom, from where the
// camera sees it, how the mouth moves, and what the player can answer.
//   ports: { screen, camera, people, hero(), height(x, z, y), pose(options),
//            resident(id), bodies(except) with their actor, free(x, z), still, aspect(),
//            standing()  true when nobody may move to speak: a duel is only held }
export function stage(ports) {
  const { screen, people } = ports
  const lighting = lamps()
  let beat = null, number = 0, reaction = false, listener = null, cutAt = 0, parcel = null
  const subject = () => reaction ? listener : line?.who
  const heardBy = () => listener && listener !== 'hero' ? spot(listener) : heroSpot()
  let convo = null, say, frame, side, line, speech, age = 0, view, partner, heroSpot, anchor = null, lead = null, room = null, shape = 0, lens = null
  // The camera aims at the real eyes and follows them softly: a bowed head, a foot
  // on a lower step. At a cut it is there at once.
  const sights = new Map(), straight = (a) => a.body?.eye ?? 1.6
  const sight = (a) => Math.min(straight(a) + 0.15, Math.max(straight(a) * 0.45, a.body?.eyes?.() ?? straight(a)))
  const hair = { kaede:.275, nao:.268, takeru:.28, mio:.289 }
  const spot = (id) => {
    if (id === 'hero') return heroSpot()
    const a = people.get(id)
    // Somebody of the town who is not in this scene is only a voice.
    if (a && !a.scene && !a.stays && Math.hypot(a.p.x - heroSpot().x, a.p.z - heroSpot().z) > (ports.standing?.() ? 30 : 16)) return null
    // Someone who is coming closer is framed where they will stand.
    if (a) return { x: (a.scene || a.p).x, y: a.p.y, z: (a.scene || a.p).z, eye: sights.get(a) ?? straight(a), hair: a.person?.character ? 0.31 : hair[id] }
    return ports.resident(id)
  }
  heroSpot = () => {
    const h = ports.hero()
    return { x: h.x, y: h.y, z: h.z, eye: sights.get('hero') ?? h.eye }
  }
  // Softly for a nod, quickly for somebody who sits down.
  const nearer = (y, goal, dt) => y + (goal - y) * (1 - Math.exp(-dt * (2.2 + 12 * Math.min(0.5, Math.abs(goal - y)))))
  const heroSight = (h = ports.hero()) => (h.eyes == null ? h.eye : Math.min(h.eye + 0.15, Math.max(h.eye * 0.4, h.eyes)))
  // Who sits down or gets up in this scene, from `assis` on the conversation or on
  // a line: { hero: 'sol', dogo: 'debout' }. A word alone is for the hero. At the
  // end everybody is again as their sheet says, and the hero stands.
  let seat = null, planted = false
  const moved = new Set()
  // It takes them half a second. The camera is already where the eyes will be: they
  // sit down into the picture, and never behind the words.
  const low = { sol: 0.46, chaise: 0.74, lit: 0.42 }, due = new Map()
  function sit(asked) {
    for (const [id, kind] of Object.entries(typeof asked === 'string' ? { hero: asked } : asked || {})) {
      const down = kind === 'debout' ? null : kind, a = id === 'hero' ? null : people.get(id)
      if (id === 'hero') {
        if (down !== seat && ports.hero().eyes != null) due.set('hero', { eye: ports.hero().eye * (low[down] ?? 1) })
        seat = down
      } else if (a) {
        if (down !== (a.seat || null) && a.body?.sit) due.set(a, { eye: (straight(a) / (low[a.seat] ?? 1)) * (low[down] ?? 1), down })
        a.sits = down
        moved.add(a)
      }
    }
  }
  // Until they are there; somebody still turning, or on the way, sits a little later.
  const settled = (who, now) => {
    const d = due.get(who)
    if (!d) return now
    if (age < 0.7 || (d.down !== undefined && (who.seat || null) !== d.down && age < 1.6)) return d.eye
    due.delete(who)
    return now
  }
  // A voice without a body, or somebody who already left: we see who listens.
  const onHero = () => subject() === 'hero' || !(spot(subject()) || spot(partner))
  const aim = () => {
    if (onHero()) return [heroSpot(), spot(partner) || ahead(heroSpot())]
    const id = spot(subject()) ? subject() : partner
    const to = reaction ? spot(line.who) : heardBy()
    return [spot(id), averted(id) ? front(people.get(id)) : to || heroSpot()]
  }
  // Somebody seated only turns the head. With the hero behind them, a stool or the
  // ground turns while the camera cuts. A seat of the scenery and a bed stay as they
  // are: the face is then filmed from the front.
  const aside = (a) => { const h = heroSpot(), d = Math.atan2(a.p.x - h.x, a.p.z - h.z) - a.yaw; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) }
  const averted = (id) => { const a = people.get(id); return !!a?.seat && aside(a) > 1.2 }
  const front = (a) => ({ x: a.p.x - 1.6 * Math.sin(a.yaw), y: a.p.y, z: a.p.z - 1.6 * Math.cos(a.yaw), eye: a.body?.eye ?? 1.6 })
  const ahead = (p) => {
    const { yaw } = ports.hero()
    return { x: p.x - 1.8 * Math.sin(yaw), y: p.y, z: p.z - 1.8 * Math.cos(yaw), eye: p.eye }
  }
  const options = () => {
    const bodies = ports.bodies?.([line?.who, partner, listener]) || []
    if (line && listener && line.who !== 'hero' && listener !== 'hero') bodies.push(heroSpot())
    return { aspect: ports.aspect(), age: age-cutAt, still: ports.still, mood: line?.mood, pair: beat?.handover, bodies }
  }
  // The framing wanted. When a wall or somebody of the scene stands in front of
  // the face, the same line is filmed from elsewhere before anything else.
  let kept = null
  function film(a, b, turn, o) {
    // Once found, a place is kept for the whole line: no jump.
    if (kept?.line !== line) kept = null
    // With three or more, a wide shot is the one the scene opened on: the first who
    // spoke, the hero, and the others behind them. Nobody changes sides.
    const first = view === 'wide' && !beat?.handover && lead && lead !== 'hero' && spot(lead), h = heroSpot(), all = first ? [...o.bodies, first, h, a] : o.bodies
    const make = ([kind, s, swing, master, longer], when = o) => {
      const shown = taken([kind, s, swing, master, longer], ...(master ? [first, h] : [a, b]), when)
      return master ? { ...shown, faces: [a, first, h].map((p) => ({ ...p, y: p.y + p.eye })) } : shown
    }
    // The one who speaks looks at b, or straight ahead of their seat: enough of the
    // face has to be on this side.
    const own = !onHero() && people.get(spot(subject()) ? subject() : partner), sits = !!own?.seat, to = sits ? { x: a.x - Math.sin(own.yaw), z: a.z - Math.cos(own.yaw) } : b
    const turned = ({ from }) => ((from.x - a.x) * (to.x - a.x) + (from.z - a.z) * (to.z - a.z)) / (Math.hypot(from.x - a.x, from.z - a.z) * Math.hypot(to.x - a.x, to.z - a.z) || 1)
    // And a wide shot has to hold every face it is made for, and nobody without a head.
    const holds = ({ from, to, span, faces }, edge = 0.88) => faces.every((p) => {
      const dx = to.x - from.x, dz = to.z - from.z
      return Math.abs((p.x - from.x) * dz - (p.z - from.z) * dx) < edge * span * ((p.x - from.x) * dx + (p.z - from.z) * dz)
    })
    // The lens moves slowly forward: good now, and good at the end of the line.
    const times = o.still ? [o] : [o, { ...o, age: Infinity }]
    const good = (way) => times.every((when) => {
      const shown = make(way, when), master = way[3]
      return (!(master || sits) || turned(shown) > 0.24) && (way[0] !== 'wide' || (holds(shown) && !fit({ ...shown, others: beheld(shown) }, room).cut)) && clear(shown, ports.height, master ? all : o.bodies)
    })
    // And nobody beside them loses their head: the same face is then filmed through a
    // longer lens or from a little further round, never smaller. When there is no such
    // place, the one that cuts the fewest is kept.
    const beyond = o.bodies.filter((q) => q.actor && !q.actor.body?.tall)
    const neatest = (list) => {
      let best = null, least = Infinity
      for (const way of list) {
        if (!good(way)) continue
        const cut = Math.max(...times.map((when) => headless(make(way, when), beyond, room)))
        if (cut < least) (best = way), (least = cut)
        if (!cut) break
      }
      return best
    }
    // On screen already, it is only given up for a face really hidden, and for a while.
    if (kept) {
      const shown = make(kept.way), master = kept.way[3]
      if (age < kept.until) return shown
      if (!masked(shown, ports.height, o.bodies) && (!(master || sits) || turned(shown) > 0) && (!master || holds(shown, 1))) return (kept.since = null), shown
      if (age - (kept.since ??= age) < 0.4) return shown
    }
    // A close-up the story asks for is never given up for somebody who only listens,
    // nor the only side where a seated person shows their face.
    const alone = (way) => {
      const shown = make(way), takes = times.map((when) => make(way, when)), hiding = o.bodies.filter((q) => takes.some((take) => !clear(take, () => -1e3, [q])))
      if (hiding.some((q) => !q.actor) || takes.some((take) => !clear(take, ports.height))) return null
      for (const q of hiding) (q.actor.aside = true), left.add(q.actor)
      kept = { line, way, until: 0 }
      return shown
    }
    if (view === 'close' && (line.shot === 'close' || beat?.shot === 'close' || reaction || averted(spot(line.who) ? line.who : partner)) && !ports.standing?.()) {
      const ask = [['close', turn, 0], ['close', -turn, 0]], way = neatest(around('close', turn).filter(([kind]) => kind === 'close'))
      const shown = way ? ((kept = { line, way, until: 0 }), make(way)) : alone(ask[0]) || alone(ask[1])
      if (shown) return shown
    }
    const wide = (s, master) => (view === 'wide' ? ways('wide', s).filter(([k]) => k === 'wide').map((way) => [...way, master]) : [])
    const found = [...(first && Math.hypot(first.x - h.x, first.z - h.z) < 4 ? wide(side, true) : []), ...wide(turn), ...wide(-turn)].find(good)
      || (beyond.length && neatest(around(view === 'wide' ? 'over' : view, turn))) || [...ways(view, turn), ...ways(view, -turn), ...ways('wide', -turn)].find(good)
    if (found) return (kept = { line, way: found, until: 0 }), make(found)
    // Nowhere: like on a film set, whoever hides the face leaves the picture.
    // Between walls, no need to look everywhere again at every frame.
    const way = ['close', turn, 0], shown = taken(way, a, b, o)
    kept = { line, way, until: age + 0.5 }
    if (clear(shown, ports.height)) for (const other of o.bodies) if (other.actor && !clear(shown, () => -1e3, [other])) {
      other.actor.aside = true
      left.add(other.actor)
    }
    return shown
  }
  const left = new Set(), called = new Set()
  function back() {
    for (const who of left) {
      who.aside = false
      // An in-line countershot is selected after the actors have animated.
      // Bring the listener back immediately, even for this first frame.
      if (reaction && who === people.get(listener) && !who.unseen && who.body?.root) who.body.root.visible = true
    }
    left.clear()
  }

  // Those who will speak come and stand together, instead of shouting.
  function gather() {
    // `reste` or `assis` on a sheet: that one speaks from where they are, whatever happens.
    const all = (convo.voices || [convo.line?.who]).filter((id) => id && id !== 'hero' && people.get(id)), voices = all.filter((id) => !people.get(id).stays)
    // Nobody who will speak may still be waiting for their body.
    for (const id of all) called.add(people.get(id)), (people.get(id).called = true)
    for (const id of all) {
      const a = people.get(id), h = heroSpot()
      if (['sol', 'chaise'].includes(a.seat) && !a.person.siege && (a.turns ?? a.person.turns) !== false && aside(a) > 1) a.yaw = a.swivel = Math.atan2(a.p.x - h.x, a.p.z - h.z)
    }
    const h = (anchor = heroSpot()), far = (id) => { const { p } = people.get(id); return Math.hypot(p.x - h.x, p.z - h.z) + (Math.abs(p.y - h.y) > 1 ? 6 : 0) }
    lead = partner && people.get(partner) && !people.get(partner).stays ? partner : voices.sort((a, b) => far(a) - far(b))[0]
    // A companion who fell behind, held up by a wall or a crowd, is here too.
    // So is anybody of the scene who lives in this street: nobody sees them come.
    const here = (id) => far(id) < 48 || people.get(id).mode === 'follow'
    if (!lead || !here(lead)) return
    partner ||= lead
    if (ports.standing?.()) return
    const others = voices.filter((id) => id !== lead && here(id)), first = people.get(lead)
    // On the very spot of the hero, as after a duel: they stand in front.
    const from = Math.hypot(first.p.x - h.x, first.p.z - h.z) < 0.3 ? ahead(h) : first.p
    side = pickSide({ ...from, y: Math.abs(first.p.y - h.y) > 1 ? h.y : first.p.y ?? h.y, eye: first.body?.eye ?? 1.6 }, h, ports.height, options())
    const handoff = convo.id === 'feuille.kaede.depart' && lead === 'kaede'
    const [place, ...places] = circle(h, from, others.length, side, ports.free || (() => true), handoff ? 1.17 : undefined)
    // The camera cuts at this very moment: the first speaker is already there and
    // looks at the hero, the others are about to arrive.
    // Against a wall, somebody who is far away still needs a place to talk from.
    const spare = (id) => {
      if (far(id) < 6) return null
      for (const r of [1.6, 1.2, 0.9]) for (let k = 0; k < 12; k++) {
        const to = { x: h.x + r * Math.sin(k * Math.PI / 6), z: h.z + r * Math.cos(k * Math.PI / 6) }
        if ((!ports.free || ports.free(to.x, to.z)) && voices.every((o) => o === id || Math.hypot(people.get(o).p.x - to.x, people.get(o).p.z - to.z) > 0.78)) return to
      }
      return null
    }
    const send = (id, to, short) => {
      const a = people.get(id), d = to ? Math.hypot(to.x - a.p.x, to.z - a.p.z) : 0
      a.order = null
      a.scene = { x: a.p.x, z: a.p.z }
      if (d > 0.05) {
        const k = Math.min(1, short / d), x = to.x + (a.p.x - to.x) * k, z = to.z + (a.p.z - to.z) * k
        const put = k < 1 && (!ports.free || ports.free(x, z)) ? { x, z } : far(id) > 6 ? { x: to.x, z: to.z } : null
        if (put) {
          Object.assign(a.p, put)
          const y = ports.height(put.x, put.z, h.y + 0.6)
          if (Number.isFinite(y)) a.p.y = y
        }
        a.scene = to
        if (Math.hypot(to.x - a.p.x, to.z - a.p.z) > 0.2) a.order = { ...to, pace: 2.7 }
      }
      if ((a.turns ?? a.person?.turns) !== false) a.yaw = Math.atan2(a.p.x - h.x, a.p.z - h.z)
    }
    cast.add(lead)
    send(lead, place ?? spare(lead), 0)
    // Each one takes the nearest free place, so that nobody crosses the circle.
    for (const id of others) {
      const a = people.get(id), at = places.sort((p, q) => Math.hypot(p.x - a.p.x, p.z - a.p.z) - Math.hypot(q.x - a.p.x, q.z - a.p.z)).shift()
      cast.add(id)
      // The first to speak is already in place, whoever was called.
      send(id, at ?? spare(id), id === convo.line?.who ? 0 : 1.1)
    }
    // Whoever only listens leaves a step to those who speak.
    const speaking = new Set(voices.map((id) => people.get(id)).filter((a) => a?.scene)), taken = [h, ...[...speaking].map((a) => a.scene)]
    for (const id of cast) {
      const a = people.get(id)
      if (!a || speaking.has(a) || a.borrowed || a.stays || Math.abs(a.p.y - h.y) > 1 || taken.every((o) => Math.hypot(o.x - a.p.x, o.z - a.p.z) > 0.7)) continue
      search: for (const r of [1.7, 2.3, 3]) for (let k = 0; k < 12; k++) {
        const to = { x: h.x + r * Math.sin(k * Math.PI / 6), z: h.z + r * Math.cos(k * Math.PI / 6) }
        if ((ports.free && !ports.free(to.x, to.z)) || taken.some((o) => Math.hypot(o.x - to.x, o.z - to.z) < 0.85)) continue
        send(id, to, 0)
        taken.push(to)
        break search
      }
    }
  }

  // The participants fill the frame in a dialogue between two companions.
  // Keep the other guests out of the near foreground. This also keeps an
  // outstretched elbow from appearing at the listener’s temple.
  function clearEdges() {
    if ((!beat?.to && !beat?.handover) || ports.standing?.()) return
    const talking = people.get(line.who), hearing = people.get(listener)
    for (const actor of called) {
      if (actor === talking || actor === hearing) continue
      actor.aside = true
      if (actor.body?.root) actor.body.root.visible = false
      left.add(actor)
    }
  }

  function present() {
    parcel?.dispose()
    parcel = null
    reaction = false
    cutAt = 0
    line = convo.line
    if (!line) return
    if (line.who !== 'hero' && spot(line.who)) partner = line.who
    const own = people.get(line.who)
    if (own) cast.add(line.who)
    // Their first line only became possible during the scene: they join it now.
    if (own && anchor && !own.scene && !own.stays && Math.hypot(own.p.x - heroSpot().x, own.p.z - heroSpot().z) < 48) gather()
    age = 0
    kept = null
    back()
    sit(line.assis)
    speech = phrasing(line.text, line.mood === 'épuisé' ? 1.2 : line.mood === 'colère' ? 0.88 : 1)
    beat = direction(line,speech.duration,number++,convo.choices.length)
    listener = line.who === 'hero' ? partner : beat.to && people.get(beat.to)?.scene && spot(beat.to) ? beat.to : 'hero'
    if (beat.handover && own?.scene && !ports.standing?.()) {
      // If the player spoke across an obstacle, do not float a packet
      // across it. Present the bundle from this side instead.
      const h = heroSpot()
      if (Math.hypot(own.p.x-h.x,own.p.y-h.y,own.p.z-h.z) < 1.48) parcel = packet()
      else beat = { ...beat, action:'donne', handover:false, listen:'acquiesce' }
    }
    clearEdges()
    screen.line(line)
    measure()
    faceless.clear()
    for (const id of cast) if (people.get(id) && !people.get(id).body) faceless.add(people.get(id))
    for (const id of [line.who, partner]) if (people.get(id)) sights.set(people.get(id), sight(people.get(id)))
    sights.set('hero', heroSight())
    for (const [who, { eye }] of due) sights.set(who, eye)
    const [a, b] = aim()
    side ??= pickSide(a, b, ports.height, options()) * (onHero() ? -1 : 1)
    view = frame(line)
    if (beat.shot) view = beat.shot
    if (!onHero() && averted(spot(line.who) ? line.who : partner)) view = 'close'
    // From far away, one after the other: over the hero's shoulder, then the face.
    if (Math.hypot(a.x - b.x, a.z - b.z) > 6) view = view === 'wide' && !onHero() && !ports.standing?.() ? 'over' : 'close'
    for (const id of cast) {
      const actor = people.get(id)
      if (!actor) continue
      actor.voice = null
      actor.mood = id === line.who ? line.mood : 'calme'
      if (actor.gesture?.dialogue) actor.gesture = null
    }
    regard(a)
  }
  // What the text and the answers of this line leave free of the picture.
  function measure() {
    shape = ports.aspect()
    room = screen.room?.(convo.choices) ?? null
  }
  // The people of the scene a wide shot holds besides those it is made for: nobody
  // stands there without a head.
  function beheld({ from, to, span }) {
    const dx = to.x - from.x, dz = to.z - from.z, flat = Math.hypot(dx, dz) || 1
    return options().bodies.filter((q) => {
      const along = ((q.x - from.x) * dx + (q.z - from.z) * dz) / flat, off = Math.abs((q.x - from.x) * dz - (q.z - from.z) * dx) / flat
      return q.actor && cast.has(q.actor.id) && along > 0.5 && off < span * along + 0.2
    }).map((q) => ({ x: q.x, y: q.y + (q.eye ?? 1.6), z: q.z }))
  }
  // The lens opens and tilts for what is written: softly, except where it cuts.
  function softly(raw, dt) {
    const shown = fit(raw.kind === 'wide' ? { ...raw, others: beheld(raw) } : raw, room), k = lens?.kept === kept ? 1 - Math.exp(-dt * 7) : 1, lift = shown.to.y - raw.to.y
    lens = { kept, fov: k < 1 ? lens.fov + (shown.fov - lens.fov) * k : shown.fov, lift: k < 1 ? lens.lift + (lift - lens.lift) * k : lift }
    return { ...shown, fov: lens.fov, to: { ...shown.to, y: raw.to.y + lens.lift } }
  }
  // Continuing on the same face, carry the previous lens into the new
  // composition. Reverse angles stay real cuts, never a sweep through a wall.
  let previous = null, bridge = null
  const gap = (p,q) => Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)
  const between = (p,q,k) => ({x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,z:p.z+(q.z-p.z)*k})
  function transition(shot) {
    if (ports.still) return shot
    if (previous?.kept !== kept) {
      bridge = null
      if (previous && previous.subject === subject() && previous.shape === shape &&
          previous.bottom <= (room?.bottom ?? 1) + .02 && gap(previous.shot.from,shot.from) < 1.28 &&
          gap(previous.shot.to,shot.to) < .44 && previous.shot.hide === shot.hide) {
        bridge = { start:age, shot:previous.shot }
      }
    }
    if (bridge) {
      const t = Math.min(1,(age-bridge.start)/.41), k = t*t*(3-2*t), old = bridge.shot
      const moved = { ...shot, from:between(old.from,shot.from,k), to:between(old.to,shot.to,k), fov:old.fov+(shot.fov-old.fov)*k }
      if (t<1 && !masked(moved,ports.height,options().bodies)) shot = moved
      else bridge = null
    }
    previous = { kept, shot, shape, subject:subject(), bottom:room?.bottom ?? 1 }
    return shot
  }
  // Everyone present turns to the one who speaks, wherever the hero ends up.
  function regard(a) {
    // One person can be there under two names: their sheet here, and their own.
    // When the voice has no body here, we see who hears it: they look at the hero.
    const h = heroSpot(), own = people.get(spot(line.who) ? line.who : partner)
    for (const id of cast) {
      const actor = people.get(id)
      if (actor) actor.focus = actor === own ? (line.who === 'hero' ? h : heardBy() || h) : { ...a }
    }
  }
  let cast = new Set()
  const faceless = new Set()
  return {
    get active() { return !!convo },
    get subject() { return convo ? subject() : null },
    get speaker() { return convo && line ? line.who : null },
    // The framing on screen: 'over', 'close' or 'wide'.
    get framed() { return convo && kept ? kept.way[0] : null },
    get facing() { return convo ? partner : null },
    get longer() { return kept?.way[4] ?? 1 },
    open(next, act, who) {
      convo = next
      say = act
      partner = who || null
      side = undefined
      frame = framing()
      number = 0
      listener = beat = null
      cast = new Set(who ? [who] : [])
      anchor = lead = null
      seat = null
      due.clear()
      people.invite?.(convo.voices || [])
      sit(convo.assis)
      for (const id of people.nearby?.() || []) cast.add(id)
      gather()
      screen.bars(true)
      present()
    },
    update(dt) {
      if (!convo) return null
      age += dt
      const done = screen.reveal(dt)
      if (done) screen.ready(convo.choices)
      // The hero was still falling, or was pushed: the circle forms again there.
      const h = heroSpot()
      if (anchor && (Math.hypot(h.x - anchor.x, h.z - anchor.z) > 0.7 || (Math.abs(h.y - anchor.y) > 0.5 && ports.hero().grounded !== false))) gather()
      if (shape !== ports.aspect()) { measure(); kept = null }
      for (const a of new Set([...cast].map(people.get))) if (a) sights.set(a, nearer(sights.get(a) ?? sight(a), settled(a, sight(a)), dt))
      // A body that was still being prepared: only now is it known how tall they are.
      for (const a of faceless) if (a.body) {
        faceless.delete(a)
        sights.set(a, due.get(a)?.eye ?? sight(a))
        if (age < 0.6) kept = null
      }
      sights.set('hero', nearer(h.eye, settled('hero', heroSight()), dt))
      // Cut to the listener after the last stressed syllable. Dialogue,
      // subtitles and lip sync remain with the person who actually spoke.
      if (!reaction && !ports.still && !ports.standing?.() && age >= beat.cut && listener &&
        listener !== line.who && spot(listener) && spot(line.who) && !averted(listener)) {
        reaction = true
        cutAt = age
        view = 'close'
        kept = null
        back()
        clearEdges()
      }
      regard(spot(line.who) || aim()[0])
      const [a, b] = aim(), hero = onHero(), own = line.who === 'hero'
      const actor = people.get(line.who), voice = speech.at(age)
      const talking = age < speech.duration + 0.2 && !(done && age > speech.duration)
      const other = listener && listener !== 'hero' && people.get(listener), figure = ports.hero().figure
      const speakerCue = cueAt(beat,age,false), listenerCue = cueAt(beat,age,true)
      if (actor) {
        actor.voice = talking ? voice : null
        if (speakerCue || actor.gesture?.dialogue) actor.gesture = speakerCue
      }
      if (other && other !== actor) {
        if (listenerCue || other.gesture?.dialogue) other.gesture = listenerCue
        if (age >= beat.reply) other.mood = beat.reaction
      }
      lighting.on(figure,line.mood,dt)
      for (const id of cast) lighting.on(people.get(id)?.body?.figure, line.mood, dt)
      parcel?.update(actor?.body?.figure, figure, age)
      const reverse = listener !== 'hero' && !own ? reaction : hero
      const shown = transition(softly(film(a, b, reverse ? -side : side, options()), dt))
      const behind = reaction ? line.who : listener
      const hidden = shown.hide && behind && behind !== 'hero' && people.get(behind)
      if (hidden && hidden !== people.get(subject()) && !ports.standing?.()) {
        hidden.aside = true
        if (hidden.body?.root) hidden.body.root.visible = false
        left.add(hidden)
      }
      const { camera } = ports
      camera.position.set(shown.from.x, shown.from.y, shown.from.z)
      camera.lookAt(shown.to.x, shown.to.y, shown.to.z)
      if (camera.fov !== shown.fov) {
        camera.fov = shown.fov
        camera.updateProjectionMatrix()
      }
      ports.clear?.(camera, shown.to, a)
      // Once seated, the hero turns the head, never the seat.
      const to = spot(partner)
      const hidesHero = !hero && shown.hide && (listener === 'hero' || own)
      ports.pose({ visible: !hidesHero, facing: seat && planted ? null : to, look: to, assis: seat,
        gesture: own ? speakerCue : listener === 'hero' ? listenerCue : null,
        voice: own && talking ? voice : null, mood: own ? line.mood : listener === 'hero' && age>=beat.reply ? beat.reaction : 'calme', hidden: hidesHero })
      planted = !!seat
      return { speaker: line.who, voice: talking ? voice : null }
    },
    press(choice) {
      if (!convo) return false
      if (!screen.revealed) {
        screen.finish()
        return true
      }
      const list = convo.choices
      if (list.length && choice === undefined) choice = screen.choice
      say(list.length ? choice : undefined)
      if (convo && !convo.over) present()
      else this.close()
      return true
    },
    // Jumps to the next decision. Nothing is lost: effects still apply.
    skip() {
      if (!convo) return
      for (let i = 0; i < 400 && convo && !convo.over && !convo.choices.length; i++) say(), sit(convo?.line?.assis)
      if (!convo || convo.over) return this.close()
      present()
      screen.finish()
    },
    close() {
      const finished = convo?.over
      convo = null
      line = null
      lighting.clear()
      previous = bridge = lens = kept = null
      parcel?.dispose()
      parcel = null
      back()
      for (const a of called) a.called = false
      called.clear()
      sights.clear()
      for (const a of moved) a.sits = undefined
      moved.clear()
      seat = null
      planted = false
      for (const id of cast) {
        const actor = people.get(id)
        if (actor) {
          actor.voice = actor.focus = actor.scene = null
          if (actor.gesture?.dialogue) actor.gesture = null
          actor.mood = 'calme'
        }
      }
      people.dismiss?.(finished)
      screen.closeTalk()
      screen.bars(false)
      ports.clear?.()
      ports.pose(null)
    },
  }
}
