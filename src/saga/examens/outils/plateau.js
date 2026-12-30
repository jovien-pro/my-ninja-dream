import { invite, habille } from './signes.js'
import { V } from '../../../geo.js'
import { claims, placed } from '../../monde/presence.js'
import { residents } from '../../../encounters.js'
import { stage } from '../../epreuves/action/stage.js'
import { circle, ripples, motes } from '../../epreuves/action/props.js'
import { hint } from '../../../padHints.js'
import { registerLooks } from '../../monde/bodies.js'
import { looks, teintes } from '../modeles/candidats.js'
import pack from '../textes/index.js'
import { acteur } from './acteur.js'
import { champ } from './champ.js'
import { absents } from './desert.js'

// The common ground of every round: the stage of the action trials, plus actors
// who really move, one voice at a time, help for the automatic player, and the
// people of the street put aside while their double plays the exam.
registerLooks(looks)
export const essai = { plateau: null }
export const temps = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')
export const ecart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const nomDe = (id) => pack.people[id]?.name || id

// Two people need two metres of the same roof to talk, not the top of a pole. The
// nearest such spot around p: { x, y, z }, and where the other one stands.
export function assise(st, p, rayon = 3) {
  const sol = (x, z) => st.floor(x, z, 60)
  for (let d = 0; d <= rayon; d += 0.35) for (let i = 0, n = d ? Math.ceil(d * 12) : 1; i < n; i++) {
    const x = p.x + d * Math.sin((i / n) * 6.283), z = p.z + d * Math.cos((i / n) * 6.283), y = sol(x, z)
    if (p.y !== undefined && Math.abs(y - p.y) > 3.5) continue
    for (let k = 0; k < 12; k++) {
      const u = Math.sin(k * 0.5236), v = Math.cos(k * 0.5236)
      if ([-0.45, 0.5, 1, 1.5, 1.95, 2.3].every((l) => Math.abs(sol(x + u * l, z + v * l) - y) < 0.4)) return { x, y, z, face: { x: x + u * 1.95, y: sol(x + u * 1.95, z + v * 1.95), z: z + v * 1.95 } }
    }
  }
  return null
}

const poses_basses = new Set(['assis', 'recroqueville', 'genou', 'accroupi', 'siege', 'somnole', 'pendu', 'ballotte'])
function cercle(st, ctx, talk) {
  const voix = new Set(Object.values(ctx.book?.talks?.[talk]?.nodes || {}).flatMap((n) => (n.say || []).map((l) => l[0]))), retour = []
  const dedans = st.acteurs.filter((a) => a.visible && voix.has(a.id) && !a.tenu), h = st.hero()
  // Somebody who sits stays there: the player comes close instead.
  const premier = dedans.map((a) => [ecart(a.p, h), a]).sort((a, b) => a[0] - b[0])[0]
  if (premier && poses_basses.has(premier[1].attitude) && premier[0] < 16 && (premier[0] < 1.8 || premier[0] > 2.25)) {
    const [d, a] = premier, k = 1.95 / Math.max(d, 0.1), x = a.p.x + (h.x - a.p.x) * k, z = a.p.z + (h.z - a.p.z) * k
    if (Math.abs(st.floor(x, z, h.y + 0.6) - h.y) < 0.6) st.place(x, z, Math.atan2(x - a.p.x, z - a.p.z))
  }
  // On a narrow roof nobody can step back: both are shown to a wider spot.
  if (premier && h.y > 2 && ecart(premier[1].p, st.hero()) < 1.3) {
    const a = premier[1], q = assise(st, a.p, 4)
    if (q) {
      a.put({ x: q.x, y: q.y, z: q.z, yaw: Math.atan2(q.x - q.face.x, q.z - q.face.z) })
      st.place(q.face.x, q.face.z, Math.atan2(q.face.x - q.x, q.face.z - q.z), q.face.y)
    }
  }
  const ici = st.hero()
  // Whoever stays seated turns to the one who came.
  if (premier && poses_basses.has(premier[1].attitude)) { const a = premier[1]; a.yaw = Math.atan2(a.p.x - ici.x, a.p.z - ici.z) }
  for (const a of dedans) {
    a.lache()
    // Called from afar, one stands up first.
    if (poses_basses.has(a.attitude) && a !== premier[1]) a.pose.name = null
    // Bent in two, a face speaks to its own shoes.
    if (a.pose.name === 'essouffle') a.pose.name = null
  }
  for (const a of st.acteurs) {
    const d = ecart(a.p, ici)
    if (!a.visible || a.tenu || dedans.includes(a) || d > 5 || Math.abs(a.p.y - ici.y) > 2) continue
    const angle = d > 0.05 ? Math.atan2(a.p.x - ici.x, a.p.z - ici.z) : 0
    const place = [0, 0.4, -0.4, 0.8, -0.8].map((o) => ({ x: ici.x + 5.4 * Math.sin(angle + o), z: ici.z + 5.4 * Math.cos(angle + o) }))
      .find((q) => Math.abs(st.floor(q.x, q.z, ici.y + 0.6) - ici.y) < 0.35 && st.acteurs.every((o) => o === a || !o.visible || ecart(o.p, q) > 0.8))
    const avant = { ...a.p, yaw: a.yaw }
    if (place && !poses_basses.has(a.attitude)) a.put({ ...place, yaw: Math.atan2(place.x - ici.x, place.z - ici.z) }).lache()
    else a.show(false)
    retour.push(() => a.show(true).put(avant))
  }
  return () => retour.forEach((f) => f())
}

// The people of the village stand where they like, sometimes in front of the lens.
// The camera then turns around its subject, a little more each time, until it
// sees it. A shot that follows somebody says suit: true and is left alone;
// one that must stay clear of the exam's own people too says net: true.
function degage(st, plan) {
  if (plan.suit || plan.libre) return plan
  const o = st.game.env?.leaf ? { x: 0, z: 0 } : st.game.env?.origin ?? { x: 0, z: 0 }
  const gens = (st.game.roster ?? []).filter((r) => !r.dueling && r.available !== false && Number.isFinite(r.x)).map((r) => ({ x: r.x + o.x, y: r.y ?? 0, z: r.z + o.z }))
    .concat(plan.exact && !plan.net ? [] : st.acteurs.filter((a) => a.visible && !a.tenu).map((a) => a.p))
  const tourne = (p, c, a, r) => { const dx = (p.x - c.x) * r, dz = (p.z - c.z) * r, k = Math.cos(a), s = Math.sin(a); return { ...p, x: c.x + dx * k + dz * s, z: c.z + dz * k - dx * s } }
  // How much is hidden: 0 nothing, more the nearer somebody stands to the lens.
  const gene = (from, to, sol) => {
    const dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz) || 1
    let mal = 0
    for (const p of gens) {
      if (from.y < p.y - 0.3 || from.y > p.y + 2.2 || ecart(p, to) < 0.7) continue
      const loin = ((p.x - from.x) * dx + (p.z - from.z) * dz) / d, cote = Math.abs((p.x - from.x) * dz - (p.z - from.z) * dx) / d
      if (loin > -0.35 && loin < Math.min(3, d - 0.8) && cote < 0.4 + 0.25 / Math.max(0.6, loin)) mal += 1 / Math.max(0.3, loin)
    }
    if (sol) for (let i = 0; i < 12; i++) {
      const k = (i / 12) * (1 - 0.7 / Math.max(1.4, Math.hypot(d, to.y - from.y))), x = from.x + dx * k, z = from.z + dz * k, y = from.y + (to.y - from.y) * k
      if (st.floor(x, z, y) > y - 0.12) return 99
    }
    return mal
  }
  const { from, to, from2 = from, to2 = to } = plan
  let mieux = plan, reste = gene(from, to) + gene(from2, to2)
  // Around the subject first, then nearer to it: a crowd leaves room in front.
  for (const r of [1, 0.74, 0.55]) for (const a of [0, 0.24, -0.24, 0.45, -0.45, 0.7, -0.7, 0.95, -0.95, 1.25, -1.25]) {
    if (!reste) return mieux
    if (r * Math.hypot(from2.x - to2.x, from2.z - to2.z) < 1.3 && r < 1) continue
    const f = tourne(from, to, a, r), g = tourne(from2, to2, a, r), mal = gene(f, to, true) + gene(g, to2, true)
    if (mal < reste - 0.05) { reste = mal; mieux = { ...plan, from: f, from2: g, exact: true } }
  }
  return mieux
}

export function plateau(ctx, id, { cacher = ['takeru', 'isao', 'genjiro'], rayon = 90, passants = true, vide = null, garde = [] } = {}) {
  // The village registers its own Rinô and Tane too, and may do so after us.
  registerLooks(looks)
  // The street empties for the rounds where one must see who moves.
  ctx.passers?.(passants)
  // Until the pack is on the shelves of the book, bring our own words.
  if (ctx.book) for (const shelf of ['people', 'talks', 'foes']) for (const [key, value] of Object.entries(pack[shelf] || {})) ctx.book[shelf][key] ??= { ...value, id: key, pack: 'examens' }
  const st = stage(ctx, id, { radius: rayon }), run = ctx.run ?? {}
  st.acteurs = []
  // Whatever happens while a round is put away, the rest is put away too: the
  // people of the village and the page of the game do not belong to us.
  const { add } = st
  const sauf = (f) => { try { f() } catch (error) { console.error('Examen, rangement de ' + id, error) } }
  st.add = (chose) => {
    const range = chose.clear
    if (range) chose.clear = () => sauf(() => range.call(chose))
    return add(chose)
  }
  // Several rounds play on a floor of their own, high above the roofs. When one is
  // cut short that floor goes away: the player is back in the street they came from.
  const venu = st.hero()
  if (venu.y < 100) run.rue ??= { x: venu.x, z: venu.z, yaw: venu.yaw, y: venu.y }
  const redescend = () => { const s = run.rue, h = st.hero(); if (s && h.y > s.y + 25 && ecart(h, s) < 110) ctx.place?.(s.x, s.z, s.yaw, s.y) }
  const doubles = []
  const clear = st.clear
  st.clear = () => {
    for (const back of doubles.splice(0)) sauf(back)
    champ.actif = false
    champ.jeu = null
    st.acteurs.length = 0
    if (essai.plateau === st) essai.plateau = null
    sauf(clear)
    sauf(redescend)
  }
  essai.plateau = st
  habille()
  // The news of the game wait outside an exam: nobody reads how much
  // money a duel brought over the face of the one who has just lost it.
  const page = globalThis.document?.body?.classList
  page?.add('examen')
  st.add({ clear: () => page?.remove('examen') })
  const { film } = st
  // Each shot is judged when it begins: people have moved since it was written.
  let vuFilm = 0
  st.film = (plans, done) => { vuFilm = 0; return film(plans.map((plan) => {
    const p = { ...plan }
    p.start = () => { plan.start?.(); Object.assign(p, degage(st, plan), { start: p.start }) }
    return p
  }), done) }
  const signe = invite()
  st.add({ update(dt) { vuFilm += dt; signe.tic() }, clear: signe.clear })
  st.invite = signe.montre
  st.invites = () => signe.dit
  // What a film shows of the screen: no goal, there is nothing to do, and after
  // a moment the key that moves on. Nobody has to guess that a scene can wait.
  st.cine = (vue, extra) => ({ ...vue, goal: '', text: vuFilm > 2.4 ? st.touche() + ' : suite' : '', ...extra })
  st.run = run
  st.game = ctx.game ?? {}
  const ici = () => { const h = st.hero(), o = ctx.game?.env?.origin; return { x: h.x - (o?.x || 0), z: h.z - (o?.z || 0) } }
  Object.assign(champ, { camera: ctx.game?.camera ?? null, hero: ici, parle: null, jeu: () => !st.filming })
  st.anneaux = st.add(ripples(st.root, 14))
  st.poussiere = st.add(motes(st.root, 460))
  // The player as an obstacle for the others.
  const corps = { p: { x: 0, y: 0, z: 0 }, rayon: 0.45 }
  st.corpsHeros = () => Object.assign(corps, { p: st.hero() })
  // The lens of the player. The game turns it only to face somebody, so moving
  // the hero with a direction gives it a point far ahead to look at, one image
  // long: a round never starts with its back to what must be seen.
  let cap = null, masque = false
  const pose = (next) => ctx.game?.pose?.(next), { place } = st
  const vise = () => {
    if (masque || !ctx.game?.pose) return
    const h = st.hero(), o = ctx.game.env?.leaf ? { x: 0, z: 0 } : ctx.game.env?.origin ?? { x: 0, z: 0 }
    pose({ visible: true, facing: { x: h.x - o.x - 9 * Math.sin(cap), z: h.z - o.z - 9 * Math.cos(cap) } })
    queueMicrotask(() => pose(masque ? { visible: false } : null))
  }
  st.place = (x, z, yaw, y) => {
    place(x, z, yaw, y)
    if (Number.isFinite(yaw)) { cap = yaw; vise() }
  }
  st.add({ update() { if (cap !== null) { vise(); cap = null } }, clear() { if (masque) pose(null) } })
  // Puts the hero out of the picture, for a double or for a view through their eyes.
  st.masque = (on) => { if (masque !== on) pose((masque = on) ? { visible: false } : null) }
  st.acteur = (who, spot, options) => acteur(st, who, spot, options)
  st.pose = (a) => st.poussiere.spray(a.p, { count: 9, color: 0xc9b78f, speed: 2.4, up: 1.1, size: 0.07, life: 0.5, fall: 5 })
  // On a screen that is touched the button of the trials has a name, not a letter.
  st.tactile = () => !!globalThis.document?.body?.classList?.contains('touch')
  st.touche = () => (st.tactile() ? 'Agir' : st.game.key?.() || 'C')
  // The other key, the one that lets go or takes: X, or whatever the pad calls it.
  st.autre = () => (globalThis.document?.body?.classList ? hint('X') : 'X')
  st.dire = (who, liste, options) => st.remark(who, liste, options)
  st.fait = (key) => ctx.save?.flags?.[key]
  // A conversation belongs to the world: it brings the speakers around the
  // player and frames them where it has put them. So they are let go for that
  // time, and those who say nothing step back, out of the way of the lens.
  // Nobody starts talking in the middle of a leap: the lens would aim at the sky.
  const parle = st.parler = (talk, done, patience = 1.6) => {
    const saut = st.hero()
    st.enScene = true
    if (patience > 0 && ctx.talk && saut.y - st.floor(saut.x, saut.z, saut.y + 0.2) > 0.12) return st.after(0.06, () => parle(talk, done, patience - 0.06))
    const rends = ctx.talk ? cercle(st, ctx, talk) : null
    Object.assign(champ, {
      actif: true, camera: ctx.game?.camera ?? null, parle: null, hero: ici,
    })
    // The talk has turned the lens to whoever spoke: it goes back to where the
    // player was looking, or a street would start again sideways.
    const cap = ctx.game?.yaw?.()
    const end = () => {
      champ.actif = false
      rends?.()
      st.enScene = false
      if (Number.isFinite(cap)) { const h = st.hero(); st.place(h.x, h.z, cap, h.y) }
      done?.()
    }
    ctx.talk ? ctx.talk(talk, end) : end()
  }
  // Those who are already in the street under their real name step aside.
  const chezEux = cacher.map((who) => residents.find((x) => x.id === { isao: 2, genjiro: 4 }[who])).filter(Boolean)
  absents(st, () => chezEux)
  for (const who of cacher) {
    // The story may have given them a body of its own: that one goes too.
    if (ctx.book?.people[who] && ctx.actor) {
      const h = st.hero(), a = ctx.actor(who, { x: h.x, z: h.z + 60, yaw: 0 })
      a?.show?.(false)
      doubles.push(() => a?.clear?.())
    }
  }
  // vide: { x: [a, b], z: [a, b] }, a street to clear of whoever the story posts
  // there, but for those the round calls itself. Their bodies are there already.
  if (vide && ctx.save && ctx.actor && ctx.book?.quests) {
    let ici = []
    try { ici = [...placed(claims(ctx.save, ctx.book), st.hero()).values()] } catch (error) { console.warn('Examen, rue à vider', error) }
    for (const e of ici) {
      if (cacher.includes(e.id) || garde.includes(e.id) || e.mode === 'follow' || !(e.x > vide.x[0] && e.x < vide.x[1] && e.z > vide.z[0] && e.z < vide.z[1])) continue
      const a = ctx.actor(e.id)
      a?.show?.(false)
      doubles.push(() => a?.clear?.())
    }
  }
  // What an automatic player would do now. Written by the rounds, read by the
  // bench and by the captures, never by the game.
  st.aide = null
  // Where the player looks: camera behind a point, for a short move.
  st.vue = (from, to, fov) => ({ from, to, fov })
  st.cercle = (q, r, color) => {
    const c = circle(st.root, { ...q, r, color })
    return st.add({ ...c, clear() { c.root.removeFromParent() } })
  }
  return st
}
export const couleur = (id) => teintes[id] ?? 0xffffff
export { V }
