import * as T from 'three'
import { Batch, V, LIGHT } from '../../../geo.js'
import { conversation } from '../../talk.js'
import { fresh } from '../../state.js'
import { presence } from '../../monde/presence.js'
import { dice, hash } from './hasard.js'
import { panel, reading } from './panneau.js'
import { field, settle, trunks, water } from './rue.js'
import { terrace } from './terrasse.js'
import { boxOf, girth, outside, pushed, route, slip } from './trajet.js'
import sites from './sites.js'

const place = V()
// Two lines of about the same length, cut at a space.
const halves = (t) => {
  if (t.length < 23) return [t]
  const cuts = [...t.matchAll(/ /g)].map((c) => c.index).sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2))
  return cuts.length ? [t.slice(0, cuts[0]), t.slice(cuts[0] + 1)] : [t]
}
const zero = { x: 0, z: 0 }, opened = new WeakSet()
const nobody = () => ({ x: 0, y: 0, z: 0, yaw: 0, speed: 0, grounded: true })
export const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const facing = (from, to) => Math.atan2(from.x - to.x, from.z - to.z)
export const ease = (t) => t * t * (3 - 2 * t)
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const capital = (id) => String(id).charAt(0).toUpperCase() + String(id).slice(1)

// The stage of one phase: people, props, voices, camera, panel and clock.
// Every position is in world metres, like the contract in cadre.js.
export function stage(given, seed = '') {
  // Nobody is put down against a piece of furniture: the game would lift them onto it.
  const ctx = given.place ? { ...given, place(x, z, ...how) { const q = s.beside({ x, y: 0, z }, 0.45); given.place(q.x, q.z, ...how) } } : given
  const root = new T.Group()
  ctx.root?.add(root)
  const at = { yaw: Math.PI, r: 3, x: 0, z: 0, ...ctx.at }
  const mats = new Set(), actors = new Set(), signs = new Set(), walls = new Set(), fences = new Set(), stuck = new Map(), moved = new Set(), unseen = new Map()
  let stage = null
  const mat = ctx.game?.celMat ?? new T.MeshBasicMaterial({ vertexColors: false })
  const ui = panel(), b = new Batch()
  // {nom} is the hero, in a question as in a line.
  const called = (x) => (typeof x === 'string' ? x.replaceAll('{nom}', ctx.save?.name ?? 'toi') : x && { ...x, text: called(x.text) }), { ask } = ui
  ui.ask = (question, reply) => ask({ ...called(question), options: question.options.map(called) }, reply)
  const u = -Math.sin(at.yaw + Math.PI), w = -Math.cos(at.yaw + Math.PI)
  const cues = []
  let deck = null, first = true, timers = [], voices = [], quiet = 0, shot = null, wanted = null, over = false, talking = false, dim = 0, hidden = false
  // The dark lasts a quarter of a second, then lifts: the voices wait for the picture.
  const { veil } = ui
  ui.veil = (hold) => {
    dim = hold ? Infinity : 0.5
    veil(hold)
  }
  const s = {
    ctx, root, at, ui, mat,
    run: ctx.run ?? {}, options: ctx.options ?? {}, twist: ctx.options?.twist ?? null,
    dice: dice(hash(JSON.stringify([ctx.options ?? {}, seed]))),
    base: { x: at.x, y: 0, z: at.z },
    time: 0,
    // The player asked for less movement: cuts instead of glides, and no shaking set.
    still: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    get hero() { return ctx.hero?.() ?? nobody() },
    // The set may bring its own floor: it counts from the very first frame.
    floor(x, z, y) {
      const h = ctx.floor?.(x, z, y ?? s.hero.y) ?? 0
      return deck ? Math.max(deck(x, z), h) : h
    },
    // forward: away from an arriving player. right: to their right.
    spot(forward, right = 0, up = 0) {
      const x = s.base.x + u * forward - w * right, z = s.base.z + w * forward + u * right
      return V(x, s.floor(x, z) + up, z)
    },
    // The same, turned into a yaw: 0 looks forward, like an arriving player.
    yaw: (turn = 0) => at.yaw + Math.PI + turn,
    near: (q, r = 1.8) => near(s.hero, q) < r,
    // Trees within reach of a point: a trunk in the middle of a set is noticed.
    trunks: (p = at, reach = 40) => trunks(ctx, p, reach),
    wet: water(ctx),
    // Finds where everything in a plan can stand: see rue.js.
    site: (plan, how) => {
      const p = settle(s, plan, how)
      s.found = p.score
      return p
    },
    // Slides the stage to the nearest open disc, so that no prop ends in a wall.
    clearing(r, reach) {
      const { x, y, z } = s.site(field(r), { reach })
      return (s.base = { x, y, z })
    },
    // The ground of the whole trial: found once, kept in `kept` (an object of run),
    // levelled when the street climbs or when there is only water, and the hero is
    // brought there. Every phase calls it first, with the same `kept`.
    //   r      radius of the floor     plan, how   see rue.js, when a disc is not enough
    //   from   metres from the middle where the hero arrives
    //   centre [forward, right] of the floor, when the plan is not round its middle
    //   slab   what the trial lays on the ground and that feet must feel: { r, up } for a
    //          disc, or (forward, right) => height above the ground, -Infinity elsewhere
    ground(kept, r, { plan = field(r), centre = [0, 0], from = r - 1, near: close = r + 3.5, slab = null, ...how } = {}) {
      const known = sites[[r, Math.round(at.x), Math.round(at.z)]], hint = known && { x: known[0], z: known[1], yaw: known[2], clear: known[3] }
      const p = (kept.site ??= { ...s.site(plan, { drop: 2.6, hint, ...how }), r }), [f, q] = centre, a = -Math.sin(p.yaw), c = -Math.cos(p.yaw)
      const mid = { x: p.x + a * f - c * q, y: p.y, z: p.z + c * f + a * q, r, low: p.low, wet: p.wet, yaw: p.yaw }
      s.base = { x: p.x, y: p.y, z: p.z }
      const raised = p.y - p.low > 0.07 || p.wet, origin = () => ctx.game?.env?.origin ?? zero
      if (raised || slab) {
        const laid = typeof slab === 'function' ? slab : (f, q) => (slab && Math.hypot(f, q) < slab.r ? slab.up : -Infinity)
        const top = (x, z) => {
          const dx = x - p.x, dz = z - p.z, up = laid(dx * a + dz * c, dz * a - dx * c)
          return up > -1 ? p.y + up : raised && Math.hypot(x - mid.x, z - mid.z) < r ? p.y : -Infinity
        }
        const wide = r + Math.hypot(f, q), off = ctx.solids?.([{ x: p.x, z: p.z, w: wide, d: wide, h: p.y, a: 0, surface: (x, z) => top(x + origin().x, z + origin().z) }])
        if (off) fences.add(off)
        const { rails } = raised ? terrace(s, { ...mid, feel: (x, z) => ctx.floor?.(x, z, p.y + 0.4) ?? p.low }) : { rails: [] }
        deck = top
        if (rails.length) s.walls(rails)
      }
      // The street empties, once, behind a short cut.
      if (!opened.has(kept)) {
        opened.add(kept)
        ui.veil()
      }
      ctx.passers?.(false)
      stage = mid
      aside()
      const me = s.hero, gap = near(me, p)
      if (gap > close || (raised && near(me, mid) < r + 1 && me.y < p.y - 0.3)) {
        const x = p.x - a * from, z = p.z - c * from
        ui.veil()
        ctx.place?.(x, z, p.yaw, s.floor(x, z, p.y + 0.4))
      }
      return p
    },
    // draw(batch) builds around the origin; returns a group placed in the street.
    prop(draw, p = s.base, yaw = 0, parent = root) {
      const g = new T.Group()
      g.name = draw.name
      g.position.set(p.x, p.y ?? 0, p.z)
      g.rotation.y = yaw
      draw(b)
      b.mesh(g, mat)
      parent.add(g)
      return g
    },
    glow(geometry, color, opacity = 1, parent = root) {
      const m = new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, side: T.DoubleSide })
      mats.add(m)
      const mesh = new T.Mesh(geometry, m)
      parent.add(mesh)
      return mesh
    },
    // A material made elsewhere, freed with the others.
    owns(m) {
      mats.add(m)
      return m
    },
    // A circle painted on the ground.
    zone(p, r, color = 0xffc442) {
      const g = new T.Group()
      const ring = s.glow(new T.RingGeometry(r - 0.09, r, 48), color, 0.95, g), disc = s.glow(new T.CircleGeometry(r - 0.09, 40), color, 0.16, g)
      ring.rotation.x = disc.rotation.x = -Math.PI / 2
      g.position.set(p.x, (p.y ?? s.floor(p.x, p.z)) + 0.05, p.z)
      root.add(g)
      return {
        g, p: g.position, r,
        color(c) { ring.material.color.set(c); disc.material.color.set(c) },
        fill(k) { disc.material.opacity = 0.1 + 0.5 * k },
        show(v) { g.visible = v },
        move(q) { g.position.set(q.x, (q.y ?? s.floor(q.x, q.z)) + 0.05, q.z) },
      }
    },
    // Text floating in the street. Nothing to draw outside a page. It stays whole on
    // the screen, never bigger than a line of the panel, and long texts take two lines.
    // keep: even when the speaker is just out of the picture.
    sign(text, p, { size = 0.42, color = '#fff6db', back = '#11192de0', up = 2.3, parent = root, keep = false } = {}) {
      const g = new T.Group()
      g.position.set(p.x, (p.y ?? 0) + up, p.z)
      parent.add(g)
      const sign = { g, keep, text: '', set() {}, show(v) { g.visible = v }, clear() { g.removeFromParent() } }
      signs.add(sign)
      if (typeof document === 'undefined') {
        sign.set = (t) => (sign.text = t)
        sign.set(text)
        return sign
      }
      const canvas = document.createElement('canvas'), pen = canvas.getContext('2d')
      let texture, sprite
      const m = new T.SpriteMaterial({ transparent: true, depthWrite: false })
      mats.add(m)
      sprite = sign.sprite = new T.Sprite(m)
      g.add(sprite)
      sign.set = (t) => {
        if (t === sign.text) return
        sign.text = t
        const font = '700 58px LeafText, system-ui, sans-serif'
        pen.font = font
        const lines = halves(t)
        canvas.width = Math.ceil(Math.max(...lines.map((l) => pen.measureText(l).width))) + 56
        canvas.height = 32 + 64 * lines.length
        pen.font = font
        pen.fillStyle = back
        pen.beginPath()
        pen.roundRect(2, 4, canvas.width - 4, canvas.height - 8, 14)
        pen.fill()
        pen.fillStyle = color
        pen.textBaseline = 'middle'
        pen.textAlign = 'center'
        lines.forEach((l, i) => pen.fillText(l, canvas.width / 2, 51 + 64 * i))
        texture?.dispose()
        texture = new T.CanvasTexture(canvas)
        texture.colorSpace = T.SRGBColorSpace
        m.map = texture
        m.needsUpdate = true
        sign.w = (size * canvas.width) / 96
        sign.h = (size * canvas.height) / 96
        sign.line = size
        sprite.scale.set(sign.w, sign.h, 1)
      }
      sign.clear = () => {
        texture?.dispose()
        g.removeFromParent()
        signs.delete(sign)
      }
      sign.set(text)
      return sign
    },
    // who: an id of the book, or { kind, seed, name } for a passer-by.
    actor(who, spot) {
      const p = { yaw: 0, ...spot }
      // Dressing a person takes a few frames of time: extras come one per frame, and
      // whatever they are told meanwhile is told again to the real one.
      const early = ctx.actor && typeof who === 'object' ? understudy(s, p) : null
      // Somebody who was waiting out of sight comes back to play.
      if (typeof who === 'string' && unseen.has(selfOf(who))) {
        unseen.get(selfOf(who)).clear()
        unseen.delete(selfOf(who))
      }
      let a = early ?? ctx.actor?.(who, p) ?? ghost(s, p), gone = false, trip = [], speed = 1.7
      if (early) cues.push(() => {
        if (gone) return
        a = ctx.actor(who, early.place()) ?? ghost(s, p)
        early.brief(a)
      })
      const name = s.name(who)
      const self = {
        // cast: whose body this is. `who` may change, to speak under a plain name.
        ...pick(() => a), who, name, cast: who,
        get p() { return a.p },
        get root() { return a.root },
        look: (q) => a.face(facing(a.p, q)),
        // Round the walls of the trial, never through a table.
        walk(to, pace = 1.7) {
          trip = route(a.p, to, walls)
          a.walk(trip[0], (speed = pace))
        },
        drive(q) {
          trip = []
          a.drive(q)
        },
        say: (text, extra) => s.say(who, text, extra),
        clear() {
          gone = true
          actors.delete(self)
          a.clear()
        },
        step(dt) {
          a.step?.(dt)
          // The world stops a person 0.18 m before the point: never ask for less.
          if (trip.length > 1 && near(a.p, trip[0]) < 0.2) {
            trip.shift()
            a.walk(trip[0], speed)
          }
        },
      }
      // The world draws a person a little later: run(root) waits for the body.
      const waiting = []
      self.dress = (run) => (a.root ? run(a.root) : waiting.push(run))
      self.settle = () => { if (waiting.length && a.root) for (const run of waiting.splice(0)) run(a.root) }
      actors.add(self)
      return self
    },
    name: (who) => (typeof who === 'object' ? who.name : who === 'hero' ? ctx.save?.name ?? 'Toi' : ctx.book?.people?.[who]?.name ?? capital(who)),
    // Lines wait for each other. now: cuts in and drops what was waiting.
    say(who, text, { mood = 'calme', now = false } = {}) {
      if (now) {
        voices = []
        quiet = 0
      }
      voices.push({ who, text: called(text), mood })
    },
    get speaking() { return quiet > 0 || voices.length > 0 },
    // A written conversation of the story. The trial waits meanwhile.
    talk(id, done) {
      if (ctx.talk) {
        talking = true
        return ctx.talk(id, () => {
          talking = false
          done?.()
        })
      }
      const c = conversation(ctx.save ?? fresh(), ctx.book, { run() {} }, id)
      const next = () => {
        if (over || c.over) return done?.()
        const { name, text } = c.line, list = c.choices
        ui.ask({ who: name, text, options: list.length ? list.map((o) => o.text) : ['Continuer'] }, (i) => {
          list.length ? c.pick(i) : c.next()
          next()
        })
      }
      next()
    },
    get talking() { return talking },
    // Props the player bumps into: { x, z, w, d, h, a }, half sizes, h above the
    // ground. s.floor() ignores them, and whoever walks goes round them. One set down on the player
    // only becomes hard once they have walked out of it. Returns what removes them.
    walls(list) {
      const mine = list.map((o) => {
        const top = o.top ?? s.floor(o.x, o.z) + o.h, wall = { ...o, h: top, hard: false }
        // The game climbs on whatever is lower than 0.79 m. Here a table is walked round,
        // and only somebody who comes down on it stands on it. Whoever asks from closer
        // than the hero can come is an actor: route() leads them, and nothing lifts them.
        wall.surface = (x, z, feet, point) => {
          if (point || !wall.hard) return -Infinity
          const o = ctx.game?.env?.origin ?? zero
          if (outside(wall, { x: x + o.x, z: z + o.z }) < 0.3 && outside(wall, s.hero) > 0.3) return -Infinity
          return feet > top - 0.12 || !Number.isFinite(feet) ? top : Math.max(top, feet + 0.9)
        }
        walls.add(wall)
        return wall
      })
      harden()
      const off = ctx.solids?.(mine), remove = () => {
        for (const o of mine) walls.delete(o)
        fences.delete(remove)
        off?.()
      }
      fences.add(remove)
      return remove
    },
    // As far as `far` on the way from `p`, before the first house, tree or wall of the
    // street: where somebody can come from, or go to, on foot.
    reach(p, far) {
      const { sim, env } = ctx.game ?? {}, o = env?.origin ?? zero, d = near(p, far), n = Math.ceil(d / 0.3)
      if (!sim?.floor || !n) return far
      let last = p, y = p.y ?? s.floor(p.x, p.z)
      for (let i = 1; i <= n; i++) {
        const q = { x: p.x + ((far.x - p.x) * i) / n, z: p.z + ((far.z - p.z) * i) / n }, h = sim.floor(q.x - o.x, q.z - o.z, 0.34, y + 0.35, false, 1.8)
        if (!(Math.abs(h - y) < 0.4) || s.wet(q.x, q.z, h)) break
        last = { ...q, y: (y = h) }
      }
      return last
    },
    // Where the player stands to touch something kept in a piece of furniture.
    beside(p, m = 0.46) {
      const q = V(p.x, p.y, p.z)
      for (let n = 0; n < 4; n++) for (const o of walls) if (o.hard) Object.assign(q, pushed(o, q, m))
      return q
    },
    // The same, measured on props. They stop people while they stand still, above the
    // ground and in sight. Returns the prop, to write s.hard(s.prop(...)). A list of
    // boxes { x, z, w, d, h, turn } in the frame of the prop replaces the measure.
    hard(g, slim) {
      const sizes = Array.isArray(slim) ? slim : [girth(g, slim)].filter(Boolean)
      if (sizes.length) stuck.set(g, { sizes, mark: '', calm: 0, off: null })
      return g
    },
    get blocks() { return walls },
    // Everybody the trial has called, present or not.
    get crowd() { return actors },
    // The way somebody walks from a to b, corner by corner.
    way: (a, b) => route(a, b, walls),
    later(seconds, run) {
      const t = { left: seconds, run }
      timers.push(t)
      return () => (timers = timers.filter((x) => x !== t))
    },
    // run(0 → 1) every frame, then end().
    tween(seconds, run, end) {
      timers.push({ left: seconds, total: seconds, step: run, run: () => { run(1); end?.() } })
    },
    // Takes the camera. seconds: time to glide there from the previous shot.
    cam(from, to, fov = 48, seconds = 0.7) {
      const next = { from: { ...xyz(from) }, to: { ...xyz(to) }, fov }
      if (!wanted || !shot) shot = clone(next)
      wanted = { ...next, rate: seconds > 0 && !s.still ? 3.2 / seconds : 1e6 }
    },
    free() { shot = wanted = null },
    get view() { return shot },
    bell: (f = 440) => ctx.game?.bell?.(f),
    string: (f = 440, lag = 0) => ctx.game?.music?.string?.(f, lag),
    good() { s.string(587); s.string(880, 0.1) },
    bad() { s.string(196); s.string(147, 0.12) },
    burst(p) { ctx.game?.burst?.(V(p.x, (p.y ?? 0) + 0.8, p.z).sub(ctx.game.env?.origin ?? V())) },
    // Suggested action for the current situation.
    hint: null,
    // The ground of the trial, once asked for: { x, z, r }.
    get extent() { return stage },
    frame(dt, time, input) {
      s.time = time
      slide(dt, input)
      // A full house arrives in the dark.
      if (first) {
        first = false
        if (cues.length > 2) ui.veil(true)
      }
      if (cues.length) {
        cues.shift()()
        if (!cues.length) ui.veil()
      }
      firm(dt)
      aside()
      harden()
      for (const t of [...timers]) {
        t.left -= dt
        if (t.left <= 0) {
          timers = timers.filter((x) => x !== t)
          t.run()
          if (over) return
        } else t.step?.(1 - t.left / t.total)
      }
      quiet = Math.max(0, quiet - dt)
      // Nobody speaks in the dark.
      dim = Math.max(0, dim - dt)
      if (!dim && !quiet && voices.length && !ui.asking) {
        const { who, text, mood } = voices.shift()
        quiet = reading(text) + 0.35
        ui.log.push({ kind: 'say', who: s.name(who), text })
        for (const a of actors) if (a.who === who) a.mood(mood)
        if (ctx.say && (who === 'hero' || ctx.book?.people?.[who])) ctx.say(who, text, { mood })
        else ui.speak(s.name(who), text)
      }
      for (const a of actors) {
        a.settle()
        a.step?.(dt)
      }
      if (wanted) {
        const k = 1 - Math.exp(-dt * wanted.rate)
        for (const part of ['from', 'to']) for (const axis of ['x', 'y', 'z']) shot[part][axis] += (wanted[part][axis] - shot[part][axis]) * k
        shot.fov += (wanted.fov - shot.fov) * k
      }
      // The lens often stands where the player does: that head would fill the picture.
      const me = shot && s.hero, tucked = !!me && Math.hypot(shot.from.x - me.x, shot.from.y - me.y - (me.eye ?? 1.6), shot.from.z - me.z) < (hidden ? 0.95 : 0.85)
      if (tucked) ctx.game?.pose?.({ visible: false })
      else if (hidden) ctx.game?.pose?.(null)
      hidden = tucked
      tidy()
    },
    clear() {
      if (over) return
      over = true
      if (hidden) ctx.game?.pose?.(null)
      ui.clear()
      timers = []
      voices = []
      for (const a of [...actors]) a.clear()
      for (const g of [...signs]) g.clear()
      for (const remove of [...fences]) remove()
      for (const person of moved) person.dueling = false
      moved.clear()
      for (const a of unseen.values()) a.clear()
      unseen.clear()
      root.traverse((o) => o.geometry?.dispose())
      root.removeFromParent()
      for (const m of mats) m.dispose()
      if (!ctx.game?.celMat) mat.dispose()
    },
  }
  // Signs: whole, and of a readable size.
  function tidy() {
    const eye = ctx.game?.camera
    if (!eye?.matrixWorldInverse) return
    for (const o of signs) {
      if (!o.sprite || !o.g.visible) continue
      const p = o.g.getWorldPosition(place).applyMatrix4(eye.matrixWorldInverse), tall = -p.z * Math.tan((eye.fov * Math.PI) / 360), wide = tall * eye.aspect
      if (tall < 0.1) continue
      const k = Math.min(1, (0.12 * tall) / o.line, (0.8 * wide) / o.w), w = o.w * k, h = o.h * k
      const x = o.keep || Math.abs(p.x) < 1.15 * wide ? Math.max(w / 2 - 0.97 * wide, Math.min(0.97 * wide - w / 2, p.x)) - p.x : 0
      const y = Math.abs(p.y) < 1.15 * tall ? Math.min(0, 0.6 * tall - h / 2 - p.y) : 0
      o.sprite.scale.set(w, h, 1)
      o.sprite.center.set(0.5 - x / w, 0.5 - y / h)
    }
  }
  // The world leaves its named residents in the street. Those who have their post
  // where the trial stands step aside with the same flag, and come back after it.
  // The people of the story too, unless the trial itself calls them.
  let looked = -Infinity
  function aside() {
    const env = ctx.game?.env, o = env?.origin ?? zero
    if (!stage || !env) return
    const inside = (x, z) => Math.hypot(x - stage.x, z - stage.z) < stage.r + 1.2
    for (const list of [env.people, env.guests, env.leaf && ctx.game.roster]) for (const person of list || []) {
      if (!(person.character || list === ctx.game.roster) || person.dueling || !Number.isFinite(person.x) || (list === ctx.game.roster && person.siteId)) continue
      if (!inside(person.x + o.x, person.z + o.z) || Math.abs((person.y ?? stage.y) - stage.y) > 3) continue
      person.dueling = true
      moved.add(person)
    }
    // The small pages of the tools have no story.
    if (s.time - looked < 1 || !ctx.save?.quests || !ctx.book?.quests) return
    looked = s.time
    const mine = new Set([...actors].map((a) => selfOf(a.cast)))
    for (const c of presence(ctx.save, ctx.book, s.hero).values()) {
      const id = selfOf(c.id), follows = c.mode === 'follow'
      if (mine.has(id) || unseen.has(id) || (!follows && (c.site !== ctx.at.site || !inside(c.x, c.z)))) continue
      const a = ctx.actor(c.id, follows ? undefined : { x: c.x, z: c.z })
      a.show(false)
      unseen.set(id, a)
    }
  }
  const selfOf = (who) => ctx.book?.people?.[who]?.self || who
  function firm(dt) {
    for (const [g, o] of stuck) {
      let seen = g.visible
      for (let up = g.parent; seen && up && up !== root; up = up.parent) seen = up.visible
      g.updateWorldMatrix(true, false)
      const e = g.matrixWorld.elements, mark = seen && e[13] > s.base.y - 0.3 ? [e[12], e[14], e[0], e[8]].map((v) => v.toFixed(2)).join() : ''
      if (mark !== o.mark) {
        o.off?.()
        Object.assign(o, { mark, calm: 0, off: null })
      } else if (mark && !o.off && (o.calm += dt) > 0.12) o.off = s.walls(o.sizes.map((size) => boxOf(g, size)))
    }
  }
  // The furniture of a trial is rarely square to the map: along it the hero slides.
  let was = null
  function slide(dt, input) {
    const { sim, env, yaw } = ctx.game ?? {}, h = s.hero, from = was, push = Math.min(1, Math.hypot(input?.x || 0, input?.y || 0))
    was = { x: h.x, z: h.z }
    if (!sim?.p || !yaw || !from || push < 0.2 || h.grounded === false || !walls.size) return
    const a = yaw(), o = env?.origin ?? zero, far = (input.run ? 6 : 4.2) * dt, { x = 0, y = 0 } = input, size = Math.hypot(x, y) / push
    const dx = ((x * Math.cos(a) - y * Math.sin(a)) / size) * far, dz = ((-x * Math.sin(a) - y * Math.cos(a)) / size) * far
    for (const wall of walls) {
      const to = wall.hard && h.y < wall.h - 0.12 && slip(wall, h, dx, dz, h.x - from.x, h.z - from.z, 0.437)
      if (!to || near(to, h) > far + 0.05 || Math.abs(sim.floor(to.x - o.x, to.z - o.z, 0.437, h.y) - h.y) > 0.3) continue
      sim.p.x = to.x - o.x
      sim.p.z = to.z - o.z
      was = to
      return
    }
  }
  // The hero is 0.44 m wide on each side.
  function harden() {
    for (const o of walls) if (!o.hard) {
      const { x, z } = s.hero, a = o.a ?? 0, dx = x - o.x, dz = z - o.z
      o.hard = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) > o.w + 0.46 || Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) > o.d + 0.46
    }
  }
  ctx.probe?.(s)
  return s
}
const xyz = ({ x, y = 0, z }) => ({ x, y, z })
const clone = (v) => ({ from: { ...v.from }, to: { ...v.to }, fov: v.fov })
const pick = (who) => ({
  face: (yaw) => who().face(yaw), walk: (to, pace) => who().walk(to, pace), drive: (q) => who().drive(q), gesture: (name) => who().gesture?.(name),
  // calme, joie, colère, peur, peine, doute, ruse, épuisé. show(false) hides the person.
  mood: (name) => who().mood?.(name), show: (on) => who().show?.(on),
})

// Holds the place of an extra until the real one is dressed.
function understudy(s, spot) {
  const body = ghost(s, spot), told = new Map(), given = spot.y !== undefined
  let yaw = spot.yaw, moved = given
  body.clear()
  const keep = (name) => (...args) => { told.set(name, args); body[name]?.(...args) }
  return {
    get p() { return body.p },
    root: null,
    face(angle) { yaw = angle; told.delete('face') },
    walk(to, pace) { told.delete('drive'); keep('walk')(to, pace) },
    drive(q) { told.delete('walk'); keep('drive')(q); if (q.yaw !== undefined) yaw = q.yaw; moved ||= q.y !== undefined },
    gesture: keep('gesture'), mood: keep('mood'), show: keep('show'),
    step: body.step,
    place: () => ({ x: body.p.x, z: body.p.z, yaw, ...(moved && { y: body.p.y }) }),
    brief(real) { for (const [name, args] of told) real[name]?.(...args) },
    clear() {},
  }
}

// Without the game, a person is only a place that moves.
function ghost(s, spot) {
  const p = V(spot.x, spot.y ?? s.floor(spot.x, spot.z), spot.z), root = new T.Group()
  s.root.add(root)
  let goal = null, pace = 1.6
  return {
    p, root,
    face(yaw) { root.rotation.y = yaw },
    walk(to, speed = 1.6) { goal = to; pace = speed },
    drive({ x, y, z, yaw }) {
      goal = null
      p.set(x, y ?? p.y, z)
      if (yaw !== undefined) root.rotation.y = yaw
    },
    gesture() {},
    step(dt) {
      if (goal) {
        const gap = near(p, goal), move = Math.min(gap, pace * dt)
        if (gap > 0.01) {
          p.x += ((goal.x - p.x) / gap) * move
          p.z += ((goal.z - p.z) / gap) * move
        } else goal = null
      }
      root.position.copy(p)
    },
    clear() { root.removeFromParent() },
  }
}

// One phase. build(s) prepares the stage and returns tick(dt, time, command).
// tick returns what cadre.js expects; camera, hold and menus are added here.
//   { target, text, meter, score, hold, done, failed }
// The first set of a trial takes a fraction of a second to build: the screen goes dark
// one picture before, so that nobody ever sees the street stand still.
const begun = new WeakSet()
export const phase = (id, name, goal, build) => ({
  id, name, goal,
  start(ctx) {
    const s = stage(ctx, id), cold = s.ui.shown && ctx.run && !begun.has(ctx.run)
    let tick = null, wait = cold ? 2 : 0
    const open = () => { tick = build(s) }
    if (ctx.run) begun.add(ctx.run)
    if (cold) s.ui.veil(true)
    else open()
    return {
      stage: s,
      update(dt, time, input) {
        if (!tick) {
          if (--wait > 0) return { hold: true }
          open()
          s.ui.veil()
        }
        const c = s.ui.read(input, dt)
        s.frame(dt, time, input)
        const out = (s.talking ? {} : tick(dt, time, c)) || {}
        const { view } = s
        return { ...out, hold: !!(out.hold || view || s.ui.asking || c.asking), ...(view && { view }) }
      },
      clear: s.clear,
    }
  },
})
export { Batch, V, LIGHT, T }
