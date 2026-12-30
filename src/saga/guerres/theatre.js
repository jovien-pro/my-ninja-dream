import { Vector3 } from 'three'
import { corps } from './armee/corps.js'
import { GESTES } from './armee/gestes.js'
import { etendards } from './armee/etendard.js'
import { marques } from './armee/marques.js'
import { brise, tamis } from './armee/nuancier.js'
import { trombes } from './armee/trombe.js'
import { vent } from './armee/vent.js'
import { ciel } from './armee/ciel.js'
import { eau } from './armee/eau.js'
import { feu } from './armee/feu.js'
import { lanternes } from './armee/lanternes.js'
import { nuee, volees } from './armee/nuee.js'
import { sons } from './armee/sons.js'
import { legion, preparer } from './armee/troupe.js'
import { affiche } from './affiche.js'
import { bataille } from './bataille.js'
import { percee } from './percee.js'

// The stage of a war: an army, its banners, its dust, its noise, the shots of
// the camera and the lines spoken in the middle of it all. It is built once per
// war and emptied between two phases, so that a phase starts without a wait.
const known = new WeakMap(), CORPS = [0, 1, 2, 3, 4, 5, 6, 7]
let loading = null
const prets = new Set() // bodies already cut, for the whole visit
const ease = (x) => x * x * (3 - 2 * x), mix = (a, b, t) => a + (b - a) * t
const nothing = () => {}
const mute = () => new Proxy({}, { get: (o, k) => (k === 'then' ? undefined : nothing) })

// Same calls as `legion`, without a picture: enough for the rules under Node.
function fantomes() {
  const all = new Set()
  return {
    all, table: GESTES, seconds: (n) => GESTES[n][0],
    enlist(o) {
      const s = { p: new Vector3(o.x, o.y, o.z), yaw: o.yaw ?? 0, rank: o.body ?? 0, body: o.body ?? 0, os: o.body ?? 0, gear: o.gear, scale: 1, nx: 0, nz: 0, lift: 0, flash: 0, shown: true, g: o.geste ?? 'regarde' }
      all.add(s)
      return s
    },
    play(s, name) {
      if (!GESTES[name]) throw new Error('Geste inconnu : ' + name)
      s.g = name
    },
    advance: nothing, dismiss: (s) => all.delete(s), paint: nothing,
    bone: (s, b, m) => m.makeTranslation(s.p.x, s.p.y + 1, s.p.z),
    draw: nothing, clear: () => all.clear(), drawn: [0, 0, 0, 0],
  }
}

function build(ctx) {
  const { root, game } = ctx, page = typeof document !== 'undefined', seen = (page || !!ctx.croquis) && !!(game?.scene && game.celMat && root)
  const origin = new Vector3()
  const base = () => (root ? origin.copy(root.position).negate() : origin)
  const floor = ctx.floor ?? (() => 0)
  // The land itself: the floor of water we lend to the hero is not part of it.
  // Under a roof, heights are read from below it: see `abrite`.
  // A shut leaf of a gate is a wall eleven metres high, and nobody's ground: next
  // to it, what is wanted is the pavement beside. `minces`: { x, z, w, d }.
  let aSec = false, toit = null
  const minces = new Set()
  const sol = (x, z, y = 1e4) => {
    if (y >= 1e4) for (const m of minces) if (Math.abs(x - m.x) < m.w + 0.22 && Math.abs(z - m.z) < m.d + 0.22) { z = m.z + (z < m.z ? -1 : 1) * (m.d + 0.3); break }
    aSec = true
    // In the real game a branch and a roof are floors too, for whoever asks from
    // above. Without a height, what is wanted is the ground, or a deck a man high.
    if (y >= 1e4) y = floor(x, z, -1e4) + 2.3
    const h = floor(x, z, toit ? Math.min(y, toit(x, z) ?? y) : y)
    aSec = false
    return Number.isFinite(h) ? h : 0
  }
  const hero = () => ctx.hero?.() ?? { x: ctx.at.x, y: 0, z: ctx.at.z, yaw: 0, speed: 0, grounded: true }
  const light = seen && page ? { u: game.celMat.uniforms } : null
  const son = seen && page ? sons() : mute()
  const dust = seen && page ? nuee({ parent: root, light, brise }) : mute()
  const army = seen ? legion({ parent: root, celMat: game.celMat, bodies: CORPS }) : fantomes()
  const flags = seen && page ? etendards({ parent: root, celMat: game.celMat }) : null
  const arrows = seen ? volees({ parent: root, celMat: game.celMat, dust }) : null
  const signs = seen && page ? marques({ parent: root, light, floor: sol }) : null
  let airs = null
  // Lamps are counted around the hero, and around the lens while a film shows somewhere else.
  const pres = () => {
    if (!film || !game?.camera) return hero()
    const o = base(), p = game.camera.position
    return { x: p.x + o.x, z: p.z + o.z }
  }
  const lampes = lanternes({ parent: seen && page ? root : null, light, hero: pres, porteurs: () => b.tous.filter((f) => (f.style === 'eclaire' || f.basse) && f.shown !== false && !f.eteint) })
  // Under a thumb the button has a name, not a letter.
  const ui = affiche({ touche: () => (page && document.body.classList.contains('touch') ? 'Agir' : game?.key?.() || 'C') })
  const fov = game?.camera?.fov ?? 54
  let fixe = false, demande = null, film = null, lines = [], line = null, wait = 0, alive = true, later = [], shake = 0, cris = 0, crisGoal = 0, neuf = true
  // Whoever walks to a war looks where he likes, and a plain step leaves the view
  // there. Set down by a phase, a cut or a film, the hero has the view behind him:
  // the lake he has to run on is in front, not in his back.
  const coupe = (x, z) => { const h = hero(); return neuf || !!film || Math.hypot(x - h.x, z - h.z) > 2 }
  const marche = ctx.marche ??= ctx.place
  if (marche) ctx.place = (x, z, yaw = hero().yaw, y) => {
    const cut = coupe(x, z)
    marche(x, z, yaw, y)
    if (cut) game?.turn?.(yaw, 1)
  }
  const airborne = []
  // Trunks and walls of the street within reach, in world metres.
  const murs = () => {
    const { sim, env } = game ?? {}, h = hero()
    if (!sim?.solids) return []
    const ox = env?.origin?.x ?? 0, oz = env?.origin?.z ?? 0
    return sim.solids.flatMap((o) => {
      if ((o.surface && o.eau) || o.h < -100) return []
      if (Math.hypot(o.x + ox - h.x, o.z + oz - h.z) > 75 + o.w) return []
      const tree = o.kind === 'tree' || o.kind === 'pine'
      return [{ x: o.x + ox, z: o.z + oz, w: tree ? Math.min(o.w, 0.75) : o.w, d: o.d, a: o.a, round: o.round || tree }]
    })
  }
  // Soldiers do not walk on rivers: under their feet, the bed replaces the surface.
  let lit = null
  const pied = (x, z, y) => { const h = sol(x, z, y); return lit ? lit(x, z, h) : h }
  const b = bataille({ army, floor: pied, dust: seen ? dust : null, son, hero, murs, hasard: () => t.hasard(),
    // Where the player's own camera stands. A framed shot needs nobody to move.
    oeil: () => {
      if (!seen || film || fixe || !game.camera) return null
      const o = base(), p = game.camera.position
      return { x: p.x + o.x, z: p.z + o.z }
    },
  })

  // The army is drawn for the camera of this very frame, whatever moved it.
  const kept = seen ? game.scene.onBeforeRender : null
  const crochet = function (renderer, scene, camera, target) {
    kept?.call(this, renderer, scene, camera, target)
    // A stage that is over stays silent in the chain: a later one hangs from it.
    if (!alive) return
    if (!root.parent) return dispose()
    if (camera === game.camera) lampes.eclaire(base()), army.draw(camera, base())
  }
  if (seen) game.scene.onBeforeRender = crochet
  function dispose() {
    if (!alive) return
    alive = false
    if (seen && game.scene.onBeforeRender === crochet) game.scene.onBeforeRender = kept ?? nothing
    wipe()
    son.clear()
    army.clear()
    flags?.clear()
    arrows?.clear()
    signs?.clear()
    airs?.clear()
    airs = null
    lampes.dispose()
    dust.clear?.()
    ui.clear()
    if (game?.camera && game.camera.fov !== fov) {
      game.camera.fov = fov
      game.camera.updateProjectionMatrix()
    }
    known.delete(root ?? ctx)
  }
  function wipe() {
    neuf = true
    b.clear()
    for (const f of [...(flags?.all ?? [])]) f.clear()
    signs?.clear()
    airs?.clear()
    airs = null
    lampes.clear()
    b.eau = null
    toit = null
    for (const a of props) a.clear?.()
    props.clear()
    film = line = demande = null
    caches = []
    tamis.value = 1
    lines = []
    later = []
    airborne.length = 0
    ui.vide()
    t.brise(0.8, 0.5, 1)
    b.tempo = b.ardeur = 1
    graine = ctx.graine ?? 71
    t.voile = 0
    b.aTerre = null
    t.noms = {}
    crisGoal = 0
  }
  const props = new Set()
  // The lens. Close to somebody, it holds the face of whoever is talking and lets
  // the crowd go soft, as the talks of the game do; from further, all is sharp.
  // Left alone, the picture would focus on the hero, wherever the hero stands.
  const PRES = 4.9, MOI = { net: true }, net = { x: 0, y: 0, z: 0, plan: null }
  let parleur = '', caches = []
  function vise(view, shot, dt) {
    const { u } = light
    if (!u.speaking || !u.subjectPoint) return
    const { from, to } = view, dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, l = Math.hypot(dx, dy, dz) || 1, o = base()
    const large = Math.cos(Math.min(1.2, ((view.fov ?? 46) * Math.PI) / 360 * 1.75))
    let best = null, prix = PRES
    const voir = (who, p) => {
      if (!p || !Number.isFinite(p.x)) return
      const x = p.x - from.x, y = (p.y ?? 0) + 1.4 - from.y, z = p.z - from.z, d = Math.hypot(x, y, z)
      if (d > PRES || d < 0.45 || (x * dx + y * dy + z * dz) / (d * l) < large) return
      const q = who === parleur ? 0 : 1 + Math.hypot(p.x - to.x, p.z - to.z)
      if (q < prix) (prix = q), (best = { x: p.x, y: p.y ?? 0, z: p.z, d })
    }
    if (shot?.net !== true && l < PRES) {
      voir('hero', hero())
      for (const p of props) if (p.who) voir(p.who.name ?? p.who, p)
      for (const f of b.tous) if (f.nom) voir(f.nom, f.p)
      best ??= prix === PRES ? { x: to.x, y: to.y - 1.4, z: to.z, d: l } : null
    }
    // Nobody close: the plane of the picture is far behind everything. In a mist it
    // stands `flou` metres behind the subject, and what is further goes soft: the
    // picture draws the corners of things over any mist, and it looked like a pencil.
    const D = t.flou === null ? 400 : l + t.flou
    const but = best ?? { x: from.x + (dx / l) * D, y: from.y + (dy / l) * D - 1.515, z: from.z + (dz / l) * D }, cle = shot ?? 'vue', loin = !best
    const k = net.plan !== cle || net.loin !== loin ? 1 : 1 - Math.exp(-dt * 7)
    for (const a of 'xyz') net[a] += (but[a] - net[a]) * k
    net.plan = cle
    net.loin = loin
    u.subjectPoint.value.set(net.x - o.x, net.y - o.y, net.z - o.z)
    u.speaking.value = 1
  }
  // Nobody of the crowd stands against the lens. `vide` gives more room to a shot.
  // Somebody who has a name stays when they speak, or when the shot is about them.
  const parle = (nom, shot) => shot?.dit?.some(([, who]) => String(who).toLowerCase() === nom.toLowerCase())
  function degage(from, shot, to) {
    const r = shot?.vide ?? 1.05
    for (const f of b.tous) if (f.shown !== false && Math.hypot(f.p.x - from.x, f.p.z - from.z) < r && Math.abs(f.p.y + 1 - from.y) < 1.3) {
      if (f.nom && (!to || Math.hypot(f.p.x - to.x, f.p.z - to.z) < 0.9 || parle(String(f.nom), shot))) continue
      f.shown = false
      caches.push({ f, shot })
    }
  }
  const montre = (shot = null) => { caches = caches.filter((c) => shot && c.shot === shot || (c.f.shown = true, false)) }
  // Whoever is held by the bones moves their own lips.
  // `t.noms`: the short names of a phase, and what is written over their lines.
  const dire = (who, text, extra) => { parleur = t.noms[who] ?? who; for (const p of props) p.entend?.(who, text); ctx.say?.(parleur, text, extra) }
  const point = ([x, h, z]) => ({ x, y: sol(x, z) + h, z })
  const between = (a, c, k) => ({ x: mix(a.x, c.x, k), y: mix(a.y, c.y, k), z: mix(a.z, c.z, k) })

  let graine = ctx.graine ?? 71
  const t = {
    // The same people come back at every phase and after every fall.
    hasard: () => ((graine = (graine * 16807) % 2147483647) - 1) / 2147483646,
    ctx, b, army, dust, son, ui, sol, minces, hero, run: ctx.run, props, wipe, dispose, vu: seen,
    get alive() { return alive },
    essai: 0,
    noms: {},
    // A line that was heard is not heard again: the next one of the list, or nobody speaks.
    pioche(cle, list) {
      const n = ((ctx.run.dits ??= {})[cle] ?? 0)
      ctx.run.dits[cle] = n + 1
      return list[n] ?? null
    },
    cadre(on, view = null, dt = 0) {
      fixe = on
      if (view && light) vise(view, film ? film.shots[film.i] : null, dt)
      else if (light && t.flou !== null && light.u.eye) {
        // The camera of the game: the same softness behind the hero.
        const e = light.u.eye.value, o = base(), h = hero()
        vise({ from: { x: e.x + o.x, y: e.y + o.y, z: e.z + o.z }, to: { x: h.x, y: (h.y ?? 0) + 1.2, z: h.z }, fov: game.camera?.fov }, MOI, dt)
      }
    },
    // Where a phase is played under a roof: (x, z) gives the height to look down from.
    abrite(fn) { toit = fn },
    flou: null, // metres behind the subject where a mist begins to soften the picture
    brise(x, z, w = 1) { brise.value.set(x, z, 0, w) },
    get film() { return !!film },
    get plan_() { return film ? film.i : -1 },
    get shot() { return film ? film.shots[film.i] : null },
    get parle() { return !!line || lines.length > 0 },
    // A shot: { de, vers, de2, vers2, fov, fov2, s, dit: [[second, who, text, extra]], quand: [[second, fn]] }
    // Points are [x, height above the ground, z]. The action button cuts to the end.
    plan(shots, puis = nothing, { noir = 0.35 } = {}) {
      // A film silences what was still waiting to be said.
      lines = lines.filter((l) => l.fn)
      line = null
      film = { shots, i: 0, age: 0, said: 0, done: 0, pret: false, puis, noir }
      ui.etat.touche = null
    },
    // Lines one after the other, at the pace of someone reading them.
    dis(list, puis = null) {
      lines.push(...list.map(([who, text, extra]) => ({ who, text, extra })))
      if (puis) lines.push({ fn: puis })
    },
    // Whoever was speaking stops. What follows deserves a silence.
    tais() { lines = lines.filter((l) => l.fn), (line = null) },
    // A shout cuts in. Whoever was cut says it again, or gives up.
    crie(who, text, extra) {
      if (line?.said && !line.said.redit && line.left > line.all * 0.5) lines.unshift({ ...line.said, redit: true })
      line = { left: 1 + text.length / 17 }
      dire(who, text, extra)
    },
    // Something to answer, in the middle of the noise. The stick points at an
    // answer and it stays pointed; the button says it. The battle waits, slowly.
    // `tait: [i, seconds]`: when nothing is touched for that long, silence is answer i.
    choix(answers, puis, { tait = null } = {}) {
      demande = { answers, puis, tait, ici: answers.findIndex(Boolean), tempo: b.tempo, age: 0, bas: false, seul: 0 }
      b.tempo = Math.min(b.tempo, 0.12)
    },
    get choisit() { return !!demande },
    apres(seconds, fn) { later.push({ left: seconds, fn }) },
    foule(level) { crisGoal = level },
    secoue(k) { shake = Math.max(shake, globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0.12 * k : k) },
    // Close by, a plain step: ctx.place would reload the whole place.
    pose(x, z, yaw = 0) {
      const { sim, env } = game ?? {}, h = hero(), cut = coupe(x, z)
      if (!sim?.reset || !env?.origin || Math.hypot(x - h.x, z - h.z) > 120) return ctx.place?.(x, z, yaw)
      sim.reset(new Vector3(x - env.origin.x, Math.max(sol(x, z, h.y + 3), b.eau?.surface(x, z) ?? -1e3), z - env.origin.z), yaw)
      if (cut) game.turn?.(yaw, 1)
    },
    acteur(who, spot) {
      const a = ctx.actor?.(who, spot) ?? { p: { x: spot.x, y: 0, z: spot.z }, face: nothing, walk: nothing, drive: nothing, gesture: nothing, clear: nothing }
      return a
    },
    etendard(o) {
      const f = flags ? flags.add({ ...o, y: sol(o.x, o.z) }) : { ...(ctx.croquis ? { dessin: o } : {}), p: new Vector3(o.x, 0, o.z), names: o.names ?? [], goal: 1, open: 1, rage: 0, bearer: null, light: nothing, rewrite: nothing, clear: nothing }
      if (o.porteur) f.bearer = o.porteur
      ctx.croquis?.drapeaux.push(f)
      return f
    },
    // Breaths that can be seen, one ribbon for each entry (see armee/vent.js).
    vent(list) { if (seen && page && light) (airs ??= vent({ parent: root, light, floor: sol })).lance(list) },
    // Columns of sand (see armee/trombe.js). They turn with the stage, a film included.
    trombes(o = {}) {
      const c = trombes({ ...o, parent: seen && page ? root : null, light, floor: sol, croquis: seen && !page ? root : null, celMat: game?.celMat })
      props.add({ update: (dt) => c.update(dt * Math.max(0.3, b.tempo), base()), clear: () => c.clear() })
      return c
    },
    marque(o) { return signs ? signs.pose({ ...o, y: o.y ?? sol(o.x, o.z) }) : { value: 0, force: 1, move: nothing, colour: nothing, clear: nothing } },
    // A volley over a disc: the shadow tightens, then everything falls at once.
    volee({ x, z, r = 4, de, n = 26, life = 1.7, high = 11, impact = nothing, abri = null, marque = true, eau = null }) {
      // On water a shadow does not show: a pale ring closes there instead.
      const v = { x, z, r, t: 0, life, impact, sign: marque ? t.marque(eau === null ? { kind: 0, x, z, w: r * 1.12, colour: [0.05, 0.05, 0.09], value: 0, force: 1 } : { kind: 1, x, z, y: eau, w: r * 1.05, colour: [1, 0.62, 0.4], value: 0, force: 0.7 }) : null }
      airborne.push(v)
      son.volee(life)
      for (let i = 0; i < n && arrows; i++) {
        const a = Math.random() * 6.283, d = r * Math.sqrt(Math.random()), u = x + d * Math.sin(a), w = z + d * Math.cos(a)
        const door = abri?.(u, w)
        const y = door ? door.y : eau === null ? sol(u, w, 9e3) : eau - 0.5
        arrows.tire({ x: de.x + (Math.random() - 0.5) * 14, y: de.y + Math.random() * 2, z: de.z + (Math.random() - 0.5) * 6 }, door ?? { x: u, y, z: w }, {
          life: life * (0.93 + 0.14 * Math.random()), high: high * (0.85 + 0.3 * Math.random()), stay: 9 + 9 * Math.random(),
          land: (p) => {
            const h = hero()
            if (Math.random() < 0.4) son.fleche(Math.hypot(p.x - h.x, p.z - h.z))
            if (door) return dust.copeaux(p.x, p.y, p.z, { n: 2, force: 1.6, size: 0.05 }), door.porteur
            if (Math.random() < 0.5) dust.souffle(p.x, eau ?? p.y, p.z, eau === null ? { n: 1, r: 0.1, size: 0.35, life: 0.7, alpha: 0.25 } : { n: 2, r: 0.1, size: 0.3, colour: 0xe4f0f2, force: 1.6, life: 0.5, alpha: 0.5 })
            return null
          },
        })
      }
      return v
    },
    fleches: arrows,
    // A fire that walks from z0 to z1. It lives with the stage: give it a line and a strength.
    feu(o) {
      const f = seen && page ? feu({ parent: root, light, floor: sol, brise, hasard: t.hasard, ...o }) : { ligne: o.z0, force: 0, plie: 0, ...o, update: nothing, clear: nothing }
      const p = { update: (dt) => f.update(dt, base()), clear: () => f.clear() }
      props.add(p)
      return f
    },
    // Water over the land. The crowd wades and floats in it; those who learnt how
    // run on it, the hero first: the street is given a floor made of water.
    // `porte(x, z)` may take that floor away, where nobody can stand.
    eau({ porte = null, ...o }) {
      const e = eau({ parent: seen && page ? root : null, light, floor: sol, ...o }), w = (o.x1 - o.x0) / 2, d = (o.z1 - o.z0) / 2
      const plancher = [{ x: o.x0 + w, z: o.z0 + d, w, d, h: -1e3, eau: true, kind: 'eau', surface: (x, z) => {
        if (aSec) return -1e3
        const u = x + (game?.env?.origin?.x ?? 0), v = z + (game?.env?.origin?.z ?? 0)
        return porte && !porte(u, v) ? -1e3 : e.surface(u, v)
      } }]
      const ote = ctx.solids?.(plancher)
      const p = { update: (dt) => e.update(dt, base()), clear() { ote?.(), e.clear(), b.eau === e && (b.eau = null) } }
      props.add(p)
      b.eau = e
      e.retire = () => (props.delete(p), p.clear())
      return e
    },
    // A river that is already in the street. `lit(x, z)` gives its bed, or null
    // on dry land; bridges stay above. The hero keeps walking on the surface.
    riviere({ surface = -0.62, lit: fond, courant = () => ({ x: 0.5, z: 0 }), vif = 1 }) {
      const e = { surface: () => surface, niveau: () => surface, courant, vif, dir: { x: 1, z: 0 } }
      lit = (x, z, h) => (h > surface + 0.06 ? h : fond(x, z) ?? h)
      b.eau = e
      const p = { update() {}, clear() { lit = null, b.eau === e && (b.eau = null) } }
      props.add(p)
      return e
    },
    // The end of a night, inside a phase: 0 the night as it was, 1 the sun about to
    // show. Above 1 it is morning, and that is a jump: ask for it behind a cut.
    heure(k) {
      let c = [...props].find((p) => p.jour)
      if (!c) props.add((c = ciel({ ctx, vu: seen })))
      return c.va(k)
    },
    lanterne: (o) => lampes.pose({ ...o, y: o.y ?? sol(o.x, o.z) }),
    lampes,
    // Everything that lives without being asked, during a duel too.
    anime(dt, time) {
      const o = base()
      // What a shot moves on its first image is moved before anything is drawn:
      // the new lens never sees the old places.
      if (film && !film.pret) {
        film.pret = true
        for (const [at, fn] of film.shots[film.i].quand ?? []) if (at <= 0) fn()
      }
      b.update(dt)
      flags?.update(dt * Math.max(0.25, b.tempo), o, army)
      for (let i = airborne.length - 1; i >= 0; i--) {
        const v = airborne[i]
        v.t += dt * b.tempo
        if (v.sign) v.sign.value = Math.min(1, v.t / v.life)
        if (v.t >= v.life) {
          airborne.splice(i, 1)
          v.sign?.clear()
          v.impact(v)
        }
      }
      arrows?.update(dt * b.tempo, o)
      dust.update?.(dt * Math.max(0.3, b.tempo), o)
      signs?.update(dt, o)
      airs?.update(dt * Math.max(0.3, b.tempo), o)
      lampes.update(dt, o)
      for (const p of props) p.update?.(dt, time)
      cris += (crisGoal - cris) * (1 - Math.exp(-dt * 1.5))
      let steps = 0
      for (const f of b.tous) steps += (f.pas ?? f.v) > 0.4 ? 1 : 0 // `pas`: carried by a phase
      son.foule?.(cris, Math.min(1, steps / 70))
      ui.etat.film = !!film
      ui.update(dt)
      shake = Math.max(0, shake - dt * 1.4)
      neuf = false
    },
    // Called last by the frame of a phase: completes what it returned.
    rend(dt, time, input, out) {
      for (const l of [...later]) if ((l.left -= dt) <= 0) {
        later.splice(later.indexOf(l), 1)
        l.fn()
      }
      if (line && (line.left -= dt) <= 0) line = null
      if (!line && lines.length && (wait -= dt) <= 0) {
        const next = lines.shift()
        if (next.fn) next.fn()
        else {
          line = { left: 1.15 + next.text.length / 16, all: 1.15 + next.text.length / 16, said: next }
          wait = 0.12
          dire(next.who, next.text, next.extra)
        }
      }
      if (demande) {
        const d = demande
        out.hold = true
        d.age += dt
        d.seul += dt
        if (Math.hypot(input.x, input.y) > 0.45) {
          d.seul = 0
          const k = Math.abs(input.x) > Math.abs(input.y) ? (input.x > 0 ? 1 : 3) : input.y > 0 ? 0 : 2
          if (d.answers[k] && k !== d.ici) {
            d.ici = k
            son.toc(0)
          }
        }
        ui.etat.roue = { choix: d.answers, ici: d.ici }
        ui.etat.touche = null
        const tu = d.tait && d.seul > d.tait[1]
        if (tu) d.ici = d.tait[0]
        if (tu || (input.pressed && d.age > 0.35)) {
          demande = null
          b.tempo = d.tempo
          ui.etat.roue = null
          d.puis(d.ici)
        }
      }
      // A film called from here waits one image: its places are not set yet.
      if (film && !film.pret) out.hold = true
      else if (film) {
        const s = film.shots[film.i], k = Math.min(1, film.age / s.s), e = s.dur ? k : ease(k)
        const a = point(s.de), c = point(s.vers), from = s.de2 ? between(a, point(s.de2), e) : a, to = s.vers2 ? between(c, point(s.vers2), e) : c
        if (s.suit) {
          const p = s.suit()
          to.x = p.x
          to.y = p.y + (s.haut ?? 1.3)
          to.z = p.z
        }
        const j = shake * 0.12
        if (j > 0) {
          from.y += j * Math.sin(time * 47)
          to.x += j * Math.sin(time * 39)
        }
        out.view = { from, to, fov: mix(s.fov ?? 46, s.fov2 ?? s.fov ?? 46, e) }
        if (caches.length) montre(s)
        degage(from, s, to)
        out.hold = true
        tamis.value = 0
        const before = film.age
        film.age += dt
        for (const [at, who, text, extra] of s.dit ?? []) if (at >= before && at < film.age) dire(who, text, extra)
        for (const [at, fn] of s.quand ?? []) if (at > 0 && at >= before && at < film.age) fn()
        const skip = input.pressed && (film.i > 0 || film.age > 0.6) && film.age >= (s.sourd ?? 0)
        if (film.age >= s.s || skip) {
          if (skip) for (const [at, fn] of s.quand ?? []) if (at >= film.age) fn()
          film.i++
          film.age = 0
          film.pret = false
          if (film.i >= film.shots.length) {
            const { puis } = film
            film = null
            ui.etat.carte = null
            tamis.value = 1
            // The last picture stays for this very image: what follows brings its own.
            neuf = true
            puis()
            neuf = false
          }
        }
      } else if (caches.length) montre()
      return out
    },
    finFilm() { if (film) film.i = film.shots.length - 1, film.age = 1e3 },
  }
  if (seen && game.camera) {
    // A shot may leave another lens on the camera of the game.
    t.lentille = (ouverture = 0) => {
      const angle = fov + Math.min(Math.max(0, 78 - fov), ouverture)
      if (game.camera.fov === angle) return
      game.camera.fov = angle
      game.camera.updateProjectionMatrix()
    }
  } else t.lentille = nothing
  return t
}
export function theatre(ctx) {
  const key = ctx.root ?? ctx
  let t = known.get(key)
  if (!t?.alive) known.set(key, (t = build(ctx)))
  t.wipe()
  return t
}

// A phase of a war. Bodies are modelled over the first frames, under a card.
//   acte((t, ctx) => ({ update(dt, time, input), clear() }))
export const courant = { acte: null, scene: null, entree: null } // read by the tests only
// `heure` on a card: the story knows what time it is, whatever the town says. Somebody
// may have pushed the clock between the quest and the war. What was borrowed is given
// back a little later, or the sun would show for one image between two phases.
let pretee = false, tour = 0
function regle(game, heure) {
  tour++
  const L = game.light, ville = game.hour?.() ?? 0
  if (heure === undefined || !L?.hour) return pretee && (L.hour(ville), (pretee = false))
  if (pretee === heure || (pretee === false && ville === heure)) return
  L.hour(heure)
  pretee = heure
}
function rendre(game) {
  const n = ++tour
  if (pretee !== false) setTimeout(() => n === tour && pretee !== false && (game.light.hour(game.hour?.() ?? 0), (pretee = false)), 2400)
}
export const acte = (carte, construire) => (ctx) => {
  const seen = typeof document !== 'undefined' && ctx.game?.celMat
  let t = null, play = null, front = null, card = 0, held = false, dark = 1, prete = false
  // The night of a cut lifts by itself, in a duel too: a round can be the very
  // first thing of a phase, for whoever comes back in the middle of it.
  const leve = (dt) => (dark = Math.max(0, dark - dt * 0.9), t.ui.etat.noir = Math.max(dark, t.voile ?? 0))
  return {
    update(dt, time, input) {
      if (!prete) prete = true, seen && regle(ctx.game, carte?.heure)
      // The army once, then whoever has a name in this phase: `gens` on its card.
      if (seen && !play) {
        const manque = [...CORPS, ...(carte?.gens ?? [])].filter((k) => !prets.has(k))
        if (manque.length) {
          loading ??= preparer(manque)
          // The card does not move: most of the image is for the bodies.
          const until = performance.now() + 24
          let fini = false
          do fini = loading.next().done
          while (!fini && performance.now() < until)
          if (!fini) return { hold: true, text: prets.size ? '' : 'Tout le monde prend sa place' }
          for (const k of manque) prets.add(k)
          loading = null
        }
      }
      if (!play) {
        t = theatre(ctx)
        if (carte) t.ui.etat.carte = { ...carte, reste: 3.8 }
        // How many times this very phase was lost: a fall elsewhere does not count.
        const { run } = ctx, vus = (run.vus ??= {}), nom = carte?.nom ?? ''
        t.essai = (run.failures ?? 0) - (vus[nom] ??= run.failures ?? 0)
        play = construire(t, ctx)
        front = percee(t)
        Object.assign(courant, { acte: play, scene: t })
        card = 1
      }
      // The world gives `held`; the moment it stops is told here.
      input = { ...input, held: !!input.held, released: input.released || (held && !input.held) }
      held = input.held
      courant.entree = input
      const out = play.update(dt, time, input) || {}
      const ouverture = front(dt, input, out)
      leve(dt)
      t.anime(dt, time)
      t.rend(dt, time, input, out)
      if (!out.view && card) t.lentille(ouverture)
      t.cadre(!!out.view, out.view, dt)
      return out
    },
    watch(dt, time) {
      play?.watch?.(dt, time)
      if (t) leve(dt)
      t?.anime(dt, time)
      t?.rend(dt, time, { x: 0, y: 0 }, {})
      t?.cadre(false)
    },
    clear() {
      // The picture stays as it is until the next phase: a fall freezes.
      play?.clear?.()
      t?.ui.vide()
      if (t) t.son.foule?.(0, 0)
      if (seen && prete) prete = false, rendre(ctx.game)
    },
  }
}
