import { stage } from '../action/stage.js'
import { motes, ripples } from '../action/props.js'
import { reword } from '../action/roles.js'
import { memory, rulesFor, habits } from './regles.js'
import { words, company, facts } from './texte.js'
import { affaires } from './affaires/index.js'
import { voices, reading } from './voix.js'
import { someone } from './gens.js'
import { streets, shot, flat, towards, turn } from './rue.js'
import { hats, moustache, notebook } from './formes.js'
import { cachettes, coiffes, falot, caisse, bourse } from './accessoires.js'

// What is drawn when the story asks for nothing else.
//   cachette   what the partner hides in         roulant  what falls off the cart
//   avant      hat of the suspect at the start   chapeau, cape  what he changes for
//   corps      a coiffe he never takes off       outil    'caisse' or 'bourse', in hand until he changes
//   enqueteur  what the follower wears           etal, toile  goods and cloth of the first stall
//   oiseaux    colour of the birds, for magpies or gulls
//   mangeur    'moineaux' or 'vent', who takes the trail away
//   pas        his steps are heard and seen      adieu    'fuite', 'marche', 'pose' or 'salut'
//   vif        the first minute goes faster
const usual = {
  cachette: 'tonneau', roulant: 'melon', avant: 'paille', chapeau: 'plume', cape: 0x7d8794, corps: null, outil: null,
  enqueteur: ['chapeau', 'moustache', 'carnet'], etal: null, toile: undefined, mangeur: 'moineaux', oiseaux: null, pas: false, adieu: 'fuite', vif: false,
}
// The words and the people of this quest: ours, then the story's, then what
// the quest itself insists on.
export function script(ctx, habits = null) {
  const own = affaires[ctx.options?.suspect] ?? null, who = company(ctx, own), t = facts(ctx, who, habits)
  return { own, who, props: { ...usual, ...own?.props, ...ctx.options?.props }, w: reword(reword(words(t), own?.texts?.(t)), ctx.options?.texts) }
}

// What the three phases have in common: the same street, the same company of
// players, the same notes from one to the next.
export function open(ctx, id) {
  const { run } = ctx, notes = memory(run), tries = (notes.tries[id] = (notes.tries[id] ?? -1) + 1)
  const st = stage(ctx, 'filature.' + id), rules = rulesFor(ctx.options?.twist, tries)
  const h = st.hero()
  const start = (notes.start[id] ??= { x: h.x, y: h.y, z: h.z, yaw: h.yaw })
  if (tries) ctx.place?.(start.x, start.z, start.yaw)
  // Our market brings its own crowd: the usual people of the street go home.
  ctx.passers?.(false)
  const map = Object.assign(streets(st, start, notes.street), { hides: st.hides, hero: st.hero, props: [] }), bare = st.floor
  // People and props belong to the street: never on a roof because a wall was
  // half a step away, nor on an awning because the town slopes down.
  st.floor = (x, z, y) => {
    const g = map.height(x, z)
    if (Number.isFinite(g)) return bare(x, z, g)
    const f = bare(x, z, y)
    return Number.isFinite(y) && !(Math.abs(f - y) < 1.4) ? y : f
  }
  // The survey may have started from below a roof: that is where we stand.
  const origin = map.start
  notes.street = { x: origin.x, y: origin.y, z: origin.z }
  notes.habits ??= { ...habits(st.luck), ...affaires[ctx.options?.suspect]?.habits }
  const { who, w, props } = script(ctx, notes.habits)
  const voice = voices(st, notes.said), dust = st.add(motes(st.root, 320)), rings = st.add(ripples(st.root, 8)), company = []
  const look = { avant: coiffes[props.avant], corps: coiffes[props.corps], chapeau: coiffes[props.chapeau], cape: props.cape }
  const base = {
    ctx, st, run, notes, tries, rules, who, map, w, props, voice, dust, rings, start: origin, company, guide: who.guide,
    voix: (role) => (role === 'hero' ? 'hero' : who[role]?.who ?? role),
    say: (role, text) => voice.play([[base.voix(role), text]]),
    scene: (list, then) => voice.play(list.map(([role, text]) => [base.voix(role), text]), then),
    // A shot that lasts as long as its line. The third word says what it looks at.
    shots: (list, views) => list.map(([role, text, view]) => ({ ...views[view ?? role](), seconds: reading(text), who: base.voix(role), text })),
    // A thing that stands in the street: cameras look past it, and it steps out of the
    // picture when the lens ends up against it. at: what moves it, if anything does.
    prop(node, { r = 1, h = 2, at = node.position, shown = null } = {}) {
      map.props.push({ at, r })
      return st.veil(node, { r, h, shown })
    },
    actor: (role) => company.find((p) => p.role === role && p.shown) ?? null,
    // A conversation worth stopping for: one shot for each line, on whoever speaks, and
    // they look at whoever they answer. The camera stays on one side of the talkers. The
    // action key goes to the next line. views: what else a line shows, by its third word.
    talk(list, then = null, views = {}) {
      const start = () => {
        if (st.filming) return st.after(0.2, start)
        const left = list.filter(([, text]) => text && !notes.said.includes(text))
        if (!left.length) return then?.()
        const h = st.hero(), roles = [...new Set(left.map(([role]) => role))], first = roles.map(base.actor).find(Boolean)
        const place = (role) => (role === 'hero' ? h : base.actor(role)?.p ?? null)
        if (first) ctx.game?.turn?.(towards(h, first.p), 1)
        let watching = null
        const shots = left.map(([role, text, view], i) => {
          const me = place(role) ?? first?.p ?? h, mine = role === 'hero' ? null : base.actor(role)
          // Whoever spoke just before, or answers just after, or the hero.
          const other = [left[i - 1], left[i + 1]].map((line) => line && line[0] !== role && place(line[0])).find((p) => p && p !== me) ?? (me === h ? first?.p : h)
          const aim = other && flat(me, other) > 0.3 ? towards(me, other) : me.yaw ?? 0, tall = mine?.person.body?.eye ?? 1.6
          const front = () => (me === h
            ? shot(map, st.floor, h, { yaw: aim + Math.PI - 0.5, d: 2.9, h: 1.55, look: 1.36, fov: 36, turn: 0.4 })
            : shot(map, st.floor, me, { yaw: aim + Math.PI + 0.5, d: 4.3, h: tall - 0.05, look: tall - 0.24, fov: 26, turn: 0.4 }))
          const special = views[view]?.(), { start: before, ...frame } = special ?? front()
          // Three quarters to the lens, on the side of whoever listens: a face, always.
          const facing = (from) => { const eye = towards(me, from), off = turn(aim - eye); return special || Math.abs(off) < 0.8 ? aim : eye + Math.sign(off) * 0.62 }
          const face = facing(frame.from)
          if (!special) (notes.poses ??= []).push(Math.abs(turn(face - towards(me, frame.from))))
          return {
            ...frame, who: base.voix(role), text, seconds: Math.min(6.4, 1 + text.split(/\s+/).length / 2.9),
            start() {
              notes.said.push(text)
              if (me === h && face !== aim) ctx.game?.turn?.(face, 1)
              mine?.face(face)
              watching?.eyes(null)
              watching = special ? null : mine
              watching?.eyes(frame.from)
              for (const o of roles) if (o !== role && o !== 'hero') base.actor(o)?.look(me)
              if (/!/.test(text)) mine?.gesture('montre')
              else if (i % 2) mine?.gesture('donne')
              before?.()
            },
            follow(from) {
              if (frame.follow) return frame.follow(from)
              if (me === h) ctx.game?.turn?.(facing(from), 1)
              mine?.face(facing(from))
              watching?.eyes(from)
            },
          }
        })
        st.film(shots, () => {
          watching?.eyes(null)
          voice.quiet(0.8)
          then?.()
        })
      }
      if (voice.busy) voice.play([], start)
      else start()
    },
    // A member of the company, dressed for the part. Always the same faces.
    cast(role, spot, options) {
      const p = someone(st, who[role].body, spot, { look, ...options })
      if (role === 'fin') {
        if (props.enqueteur.includes('chapeau')) p.wear(hats.enquete, { dy: 0.1 })
        if (props.enqueteur.includes('moustache')) p.wear(moustache, { dy: -0.06, dz: -0.125 })
        if (props.enqueteur.includes('carnet')) p.wear(notebook, { dy: -0.42, dz: -0.34, dx: 0.08 })
        if (props.enqueteur.includes('falot')) p.wear(falot, { dy: -0.66, dz: -0.2, dx: 0.34 })
      }
      p.role = role
      company.push(p)
      return p
    },
    // Until he changes, the suspect carries what he went out with.
    burden(p) {
      if (props.outil === 'caisse') p.wear(caisse, { dy: 0.56, dx: 0.36, from: 'feet', name: 'outil' })
      if (props.outil === 'bourse') p.wear(bourse, { dy: 0.86, dx: 0.21, dz: -0.06, from: 'feet', name: 'outil' })
      return p
    },
    hide(p) {
      const [thing, top] = cachettes[props.cachette] ?? cachettes.tonneau
      return p.wear(thing, { dy: 0, from: 'feet', name: 'cachette' }).wear(top, { dy: 0.13, name: 'cachette' })
    },
    fail(cause) {
      notes.why = voice.pick(w.echecs[cause] ?? w.echecs.vu)
      return { failed: notes.why }
    },
    // The reason of the last failure stays long enough to be read.
    text: (value) => (tries && notes.why && st.clock < 2.4 ? notes.why : value),
    again: () => voice.play([[who.guide.who, voice.pick(w.encore)]]),
    // Last thing of every frame: everybody has moved, dress them.
    dress(dt, time) { for (const p of company) p.update(dt, time) },
  }
  return base
}

// The one who follows us: he walks in our steps, some way behind, and hides
// badly. He is there from the first minute, for whoever cares to look back.
export function shadow(st, map, p, { back = 22 } = {}) {
  const steps = wake(st, map)
  let s = 0
  return {
    steps,
    update(dt) {
      steps.update()
      const h = st.hero(), d = Math.hypot(h.x - p.x, h.z - p.z), goal = steps.length - back
      if (d < 11) {
        // Caught looking: he studies the nearest wall.
        p.face(Math.atan2(h.x - p.x, h.z - p.z))
        return
      }
      p.face(null)
      if (goal > s) s = Math.min(goal, s + dt * (goal - s > 30 ? 12 : 4.4))
      if (steps.length > 1) p.move(steps.at(s))
    },
  }
}
// The hero's path, kept as points half a metre apart, always on the street.
export function wake(st, map) {
  const points = []
  const push = (p) => points.push({ x: p.x, y: p.y, z: p.z })
  return {
    points,
    get last() { return points[points.length - 1] ?? null },
    get length() { return points.length * 0.5 },
    at(s) {
      const k = Math.min(points.length - 1, Math.max(0, s * 2)), i = Math.floor(k), a = points[i], b = points[Math.min(points.length - 1, i + 1)], t = k - i
      return { x: a.x + (b.x - a.x) * t, y: a.y, z: a.z + (b.z - a.z) * t, yaw: Math.atan2(a.x - b.x, a.z - b.z) }
    },
    // False while the hero is up on a roof: nobody can follow him there.
    update() {
      const h = st.hero(), last = points[points.length - 1]
      if (h.grounded === false || !map.open(h.x, h.z) || Math.abs(map.height(h.x, h.z) - h.y) > 1.6) return !last || Math.hypot(h.x - last.x, h.z - last.z) < 6
      if (!last) return push(h), true
      const d = Math.hypot(h.x - last.x, h.z - last.z)
      if (d < 0.5) return true
      // Down from a roof somewhere else: go round by the streets.
      const way = d > 4 ? map.path(last, h) : [last, h]
      for (let i = 1; i < way.length; i++) {
        const a = way[i - 1], b = way[i], l = Math.hypot(b.x - a.x, b.z - a.z)
        for (let t = 0.5; t <= l; t += 0.5) push({ x: a.x + ((b.x - a.x) * t) / l, y: a.y + ((b.y - a.y) * t) / l, z: a.z + ((b.z - a.z) * t) / l })
      }
      return true
    },
  }
}
