// The night itself: what the hero does, what it sounds like, who sees it, and
// when it is over. The three phases share it and only write their own rules.
import { stage } from '../action/stage.js'
import { circle, motes, ripples } from '../action/props.js'
import { walking } from '../action/lampes.js'
import { LEAF } from '../../../geo.js'
import { quartier, oublie } from './quartier.js'
import { reglage, bruitPas, bruitChute, enRafale, jauge, donne, rapide } from './regles.js'
import * as D from './decor.js'
import { cible, dire } from './texte.js'
import { conte } from './histoire.js'

export const tour = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const vers = (a, b) => Math.atan2(a.x - b.x, a.z - b.z)
export const devant = (p, yaw, d) => ({ x: p.x - Math.sin(yaw) * d, z: p.z - Math.cos(yaw) * d })
// Live state of each run, for the bench and for debugging. Never saved.
export const vues = new WeakMap()
// Hides an actor for good: the street only obeys its own switch.
export const voile = (p, visible) => {
  p.body?.show?.(visible)
  p.show(visible)
}

// Seconds a line needs on screen. A shot lasts at least as long as what is said in it.
export const lecture = (texte = '') => 0.9 + texte.split(/\s+/).length / 3.2

export function nuit(ctx, phase, { cape = false, retour = null } = {}) {
  const { run } = ctx, carnet = (run.nuit ??= {}), { own, cast, words: t, props } = conte(ctx.options, ctx.book)
  // The passers-by of an ordinary day would walk through the guards and the props.
  ctx.passers?.(false)
  // On screen, a page of the book speaks under its id, anybody else under their name.
  const qui = (role) => (cast[role] ? cast[role].name ?? cast[role].who : role)
  const q = quartier(ctx), { map } = q
  carnet.essais ??= [0, 0, 0]
  carnet.alertes ??= [0, 0, 0]
  carnet.exploits ??= []
  carnet.donne ??= donne(q.graine('mots'), t.potager)
  const essai = carnet.essais[phase]++
  const st = stage(ctx, 'infiltration-' + phase), r = reglage(ctx.options?.twist, essai), j = jauge(r)
  const but = cible(ctx.options, ctx.book), d = carnet.donne
  const mots = { cible: but.nom, Cible: but.Nom, mot: d.mot, hier: d.hier, diner: d.diner, nouveau: d.nouveau, courge: d.courge[0], repas: d.repas[0], n: r.sonnerie }
  // The hour of the story falls for the trial, and the player's own comes back after it.
  // The world gives it back at the very end. On a bench without a world, we do.
  const { light } = ctx.game ?? {}, heure = !ctx.hour && light?.hour && light.u ? (light.u.night?.value ? 2 : light.u.dusk?.value ? 1 : 0) : null
  if (ctx.hour) ctx.hour(props.heure)
  else if (heure !== null && heure !== props.heure) light.hour(props.heure)

  const ondes = st.add(ripples(st.root, 14)), poussiere = st.add(motes(st.root, 360))
  const manteau = cape ? D.capeDuHeros(st.root, st.mat, props.cape) : null
  const gardes = [], capacites = { perches: D.perches(st.root, st.mat, 12), n: 0 }
  // Whoever carries a lantern is lit by it, and so is the street around them.
  const lueurs = walking(ctx, st.root), feux = new Map()
  st.add({ update() {
    const image = st.picture, liste = [...feux.values()].sort((a, b) => q.ecart(a, h) - q.ecart(b, h))
    feux.clear()
    // At night a face in a film gets a small light of its own, beside the lens.
    if (image && props.heure === 2) {
      const { from: o, to: c } = image, d = Math.hypot(o.x - c.x, o.z - c.z), k = 1.7 / Math.max(1.7, d)
      if (d < 9) liste.unshift({ x: c.x + (o.x - c.x) * k + (o.z - c.z) * k * 0.6, y: c.y + 0.7, z: c.z + (o.z - c.z) * k - (o.x - c.x) * k * 0.6, power: 0.6 })
    }
    lueurs.set(liste)
  } })
  const h = { x: 0, y: 0, z: 0, yaw: 0, vitesse: 0, sol: q.base.y, toit: false, air: false, plaque: null, cache: false }
  const mesures = { pas: 0, chutes: 0, tuiles: 0, pistes: 0, masques: 0, rafales: 0, vu: 0 }
  let avant = null, chuteV = 0, prochainPas = 0, temps = 0, inertie = 0, envoi = 0, dehors = 0, surToit = 0, fini = null, grille = 0, acte = 0, enAlerte = 0, dit = {}
  let porteCape = cape

  // ---- Patches, tracks and buckets
  const plaques = [], traces = []
  if (r.plaques) {
    const luck = q.graine('plaques')
    for (const c of map.spots(r.plaques.nombre, luck, { far: [8, 78], room: 2, spread: 9 })) {
      D.plaque(st.root, st.mat, c, r.plaques.genre, r.plaques.rayon, luck.range(0, 6))
      plaques.push(c)
    }
  }
  if (r.variante === 'crue') for (const c of map.spots(16, q.graine('eau'), { far: [4, 80], room: 3, spread: 11 })) D.plaque(st.root, st.mat, c, 'eau', 5.5, c.x)
  const sable = r.traces ? D.empreintes(st.root, st.mat, 60, 0xb08a52, LEAF) : null
  let pied = 0
  const clefs = [q.base, q.depot, q.feu, q.feu2, q.linge, q.dormeur, q.barriere, q.burette, ...q.lanternes]
  const seaux = q.map.spots(7, q.graine('seaux'), { far: [12, 74], room: 1, spread: 15, avoid: clefs }).map((c, i) => ({ ...c, root: D.seaux(st.root, st.mat, c, i), la: true }))
  const vol = D.seauxVolants(st.root, st.mat, 12), chutes = []

  // ---- Noise: a ring everybody can see, and ears
  function bruit(p, rayon, force, { heros = true, couleur = 0xfff0c8 } = {}) {
    if (!(rayon > 0.5)) return 0
    ondes.ring({ x: p.x, y: p.y ?? h.y, z: p.z }, rayon, couleur, 0.55)
    let oreilles = 0
    for (const g of gardes) if (g.entend(p, rayon)) oreilles++
    if (heros && oreilles) j.entendre(force)
    return oreilles
  }
  function culbute(s) {
    s.la = false
    s.root.visible = false
    for (let i = 0; i < 3; i++) chutes.push({ i: (chutes.length % 12), x: s.x, y: s.y + 0.4 + i * 0.2, z: s.z, vx: (i - 1) * 2.6 - Math.sin(h.yaw) * 3, vy: 4 + i, vz: (1 - i) * 1.7 - Math.cos(h.yaw) * 3, t: 0 })
    poussiere.spray(s, { count: 14, color: 0xb99b6b })
    bruit(s, 17 * r.ouie, 0.4)
    st.bell(180)
  }

  // ---- The hero, read from the world: his speed is measured, never assumed
  function lis(dt) {
    const v = st.hero(), dx = avant ? v.x - avant.x : 0, dz = avant ? v.z - avant.z : 0, pas = Math.hypot(dx, dz)
    const vite = pas > 4 ? 0 : pas / Math.max(dt, 1e-3), vy = avant && pas <= 4 ? (v.y - avant.y) / Math.max(dt, 1e-3) : 0
    const tombe = h.air && v.grounded !== false
    h.vitesse += (vite - h.vitesse) * (1 - Math.exp(-dt * 18))
    Object.assign(h, { x: v.x, y: v.y, z: v.z, yaw: v.yaw ?? 0, air: v.grounded === false })
    avant = { x: v.x, y: v.y, z: v.z }
    const y = map.height(h.x, h.z)
    if (Number.isFinite(y)) h.sol = y
    h.toit = !h.air && h.y - h.sol > 2.2
    h.plaque = plaques.find((p) => Math.hypot(p.x - h.x, p.z - h.z) < r.plaques.rayon && h.y - p.y < 1) ?? null
    h.cache = r.cachette && !!h.plaque && st.still > 0.7
    if (h.air) chuteV = Math.max(vy < 0 ? -vy : 0, chuteV * 0.6)
    return tombe
  }
  function sons(dt, tombe) {
    const rafale = enRafale(r, temps)
    if (rafale && !h.rafale) mesures.rafales++
    h.rafale = rafale
    if (tombe) {
      const R = bruitChute(r, chuteV, rafale)
      if (R > 3) {
        mesures.chutes++
        poussiere.spray(h, { count: 10, speed: 3, up: 2 })
        if (bruit(h, R, 0.24)) self.remark('rino', t.rino.chute, { every: 25 })
      } else if (h.y - h.sol < 1 && surToit > 1) self.remark('rino', t.rino.plume, { every: 40 })
      chuteV = 0
      prochainPas = 0.2
    }
    surToit = h.toit ? surToit + dt : h.air ? surToit : 0
    if (h.toit && surToit > 1.2 && !dit.toit) dit.toit = self.remark('rino', t.rino.toit)
    // Loose tiles: a roof that has carried the hero too long lets go.
    if (r.fragile && h.toit && surToit > r.fragile) {
      surToit = 0.4
      mesures.tuiles++
      poussiere.spray(h, { count: 18, color: 0x7a7d84, speed: 4 })
      bruit(h, r.eboulis * r.ouie, 0.2, { couleur: 0xd9b48a })
    }
    if (h.air) return
    prochainPas -= dt
    if (prochainPas > 0) return
    const R = bruitPas(r, { vitesse: h.vitesse, toit: h.toit, plaque: !!h.plaque, rafale })
    if (R > 0.5) {
      prochainPas = 0.36
      mesures.pas++
      if (bruit(h, R, 0.075)) self.remark('rino', t.rino.bruit, { every: 22 })
    }
    if (h.vitesse > rapide && !h.toit) for (const s of seaux) if (s.la && Math.hypot(s.x - h.x, s.z - h.z) < 0.8) culbute(s)
    if (sable && !h.toit && h.vitesse > 0.8 && (!traces.length || Math.hypot(traces.at(-1).x - h.x, traces.at(-1).z - h.z) > 1.1)) {
      traces.push({ x: h.x, z: h.z, t: temps })
      if (traces.length > 40) traces.shift()
      const c = (pied++ % 2 ? 1 : -1) * 0.13
      sable.set(pied % 60, { x: h.x + c * Math.cos(h.yaw), y: h.sol + 0.02, z: h.z - c * Math.sin(h.yaw), yaw: h.yaw })
    }
  }

  // ---- Eyes
  function yeux(dt) {
    let e = 0, qui = null
    for (const g of gardes) {
      const v = g.voit(h)
      if (v > e) [e, qui] = [v, g]
    }
    if (e > 0) {
      mesures.vu += dt
      j.voir(e, dt)
    }
    if (j.valeur > 0.5) self.remark('rino', t.rino.doute, { every: 14 })
    if (j.tick(dt)) sonne(qui)
    // Caught by the sleeve: shown the way out, back to the start of the phase.
    if (enAlerte > 0 && (enAlerte -= dt) <= 0 && !j.perdu) self.remark('rino', t.rino.passee, { every: 20 })
    for (const g of gardes) if (g.etat === 'chasse' && j.repit < 2.4 && Math.hypot(g.p.x - h.x, g.p.z - h.z) < 1.2 && Math.abs(g.p.y - h.y) < 2) {
      j.pris()
      st.say(g.nom, t.garde.pris[j.alertes % t.garde.pris.length], { urgent: true })
      st.after(2.6, () => self.remark('rino', t.rino.sorti, { every: 5, urgent: true }))
      for (const o of gardes) o.rentre()
      const p = retour?.() ?? q.base
      ctx.place?.(p.x, p.z, p.yaw)
      break
    }
  }
  function sonne(qui) {
    const proches = gardes.filter((g) => g.court).sort((a, b) => Math.hypot(a.p.x - h.x, a.p.z - h.z) - Math.hypot(b.p.x - h.x, b.p.z - h.z))
    const crie = qui ?? proches[0]
    st.bell(880)
    if (crie) ondes.ring(crie.p, 24, 0xff6a4a, 1.1)
    if (crie) st.remark(crie.nom, crie.cris ?? t.garde.alerte, { every: 0, urgent: true })
    st.after(2.4, () => self.remark('rino', t.rino.alerte, { every: 8 }))
    for (const g of proches.slice(0, 2)) if (Math.hypot(g.p.x - h.x, g.p.z - h.z) < 42) g.chasse()
    enAlerte = 9
    grille = 18
    self.surAlerte?.()
  }

  // ---- Time, distance, and standing about
  let muet = 0
  const parle = (dit) => {
    if (dit) muet = 0
    return dit
  }
  function patience(dt) {
    const reste = r.aube[phase] - temps
    if (reste < 60 && !dit.aube) dit.aube = self.say('rino', t.rino.aube, { urgent: true })
    if (reste <= 0) return echec('aube')
    const loin = q.ecart(h, q.base)
    dehors = loin > 104 ? dehors + dt : 0
    if (dehors > 0) self.remark('rino', dit.loin ??= [t.rino.loin], { every: 8 })
    if (dehors > 16) return echec('loin')
    inertie += dt
    // Whoever hears nothing for long thinks the night has stopped.
    muet += dt
    if (inertie > 36 || (muet > 21 && inertie > 10)) self.remark('rino', t.rino.lent, { every: 20 })
    if (inertie > 46 && (envoi -= dt) <= 0) {
      // Send somebody the cloak does not fool, if there is anybody.
      const g = gardes.filter((o) => o.court && o.etat === 'ronde').sort((a, b) => a.dupe - b.dupe || q.ecart(a.p, h) - q.ecart(b.p, h))[0]
      envoi = 15
      if (g) {
        g.enquete(h, 2.6)
        self.remark('rino', t.rino.ronde, { every: 14 })
      }
    }
    return null
  }
  const echec = (cause, phrase = null) => (fini ??= { failed: dire(phrase ?? [].concat(t.echecs[cause])[(run.failures ?? 0) % [].concat(t.echecs[cause]).length], mots) })

  const self = {
    ctx, st, q, map, r, j, h, run, carnet, mots, but, essai, gardes, plaques, traces, seaux, mesures, ondes, poussiere, bruit, echec, manteau,
    phase, connu: !ctx.save?.flags?.['coeur.oubli'] || !!ctx.save?.flags?.['liens.takeru.retour'],
    get temps() { return temps },
    get cape() { return porteCape },
    get grille() { return grille },
    // In a cloak and walking, a guard sees a recruit.
    get louche() { return !porteCape || grille > 0 || acte > 0 || h.vitesse > rapide + 0.4 || (h.air && h.y - h.sol > 1.2) },
    act(s = 0.4) { acte = Math.max(acte, s) },
    enCape(v) {
      porteCape = v
      manteau?.show(v)
    },
    t, own, props, qui,
    corps: (role) => cast[role]?.body ?? role,
    dire: (texte) => dire(texte, mots),
    say: (role, texte, o) => parle(st.say(qui(role), dire(texte, mots), o)),
    remark: (role, lignes, o) => parle(st.remark(qui(role), lignes, o)),
    // Answers laid on the ground: stand on one for a moment, or press the key.
    // New words under a hero who has not moved ask for the time to read them first.
    reponses(places) {
      let ici = -1, pose = 0
      return {
        change() { pose = -4 },
        // The answer given at this frame, or -1.
        lit(dt, act) {
          const i = places.findIndex((x) => Math.hypot(h.x - x.p.x, h.z - x.p.z) < 1.2)
          if (i !== ici) pose = 0
          ici = i
          pose = i < 0 || h.air ? 0 : st.still > 0 ? pose + dt : Math.min(pose, 0)
          places.forEach((x, k) => x.rond.fill(k === i ? Math.max(0, pose / 0.9) : 0))
          return i >= 0 && !h.air && (pose >= 0.9 || act) ? i : -1
        },
      }
    },
    // Plays a film whose shots wait for their own words.
    // `cadre()` frames a shot at the moment it starts, for people who have walked since.
    film: (plans, fin) => st.film(plans.map((s) => ({ ...s, seconds: Math.max(s.seconds, s.text ? lecture(s.text) : 0), start() {
      Object.assign(this, s.cadre?.())
      s.start?.()
    } })), fin),
    // Posts and props a camera cannot see through: [{ x, z }].
    ecrans: [],
    // A place in the open street, about d metres from c on its `cap` side, that sees it.
    // Never right next to the hero either: the picture would be sharp on them alone.
    recul(c, cap, d) {
      const entre = (g, p) => {
        const x = c.x - p.x, z = c.z - p.z, k = Math.max(0, Math.min(1, ((g.x - p.x) * x + (g.z - p.z) * z) / (x * x + z * z || 1)))
        return Math.hypot(g.x - p.x - x * k, g.z - p.z - z * k) < 1.1
      }
      // Nobody else between the two, if the street allows it.
      const gene = (p) => (q.ecart(h, c) > 0.6 && q.ecart(h, p) < 3.5) || self.ecrans.some((e) => q.ecart(e, c) > 0.6 && entre(e, p))
        || gardes.some((g) => !g.phare && g.visible !== false && q.ecart(g.p, c) >= 0.6 && entre(g.p, p))
      for (const seul of [true, false]) for (const loin of [d, d * 0.75, d * 0.5]) for (const a of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.6, -2.6]) {
        const p = { x: c.x - Math.sin(cap + a) * loin, z: c.z - Math.cos(cap + a) * loin }
        if (map.open(p.x, p.z) && self.ligne(p, c) && !(seul && gene(p))) return p
      }
      return { x: c.x - Math.sin(cap) * d * 0.5, z: c.z - Math.cos(cap) * d * 0.5 }
    },
    progres() { inertie = 0 },
    // Close to something that must be waited for: patience runs at half speed.
    progres2(dt) { inertie = Math.max(0, inertie - dt * 0.5) },
    exploit(nom) { if (!carnet.exploits.includes(nom)) carnet.exploits.push(nom) },
    perche: () => capacites.n++,
    porte(i, p, yaw, visible = true) {
      const x = p.x + Math.cos(yaw) * 0.42, z = p.z - Math.sin(yaw) * 0.42
      if (visible) feux.set(i, { x: x - Math.sin(yaw) * 0.24, y: p.y + 1.82, z: z - Math.cos(yaw) * 0.24 })
      if (visible) capacites.perches.set(i, { x, y: p.y, z, yaw })
      else capacites.perches.hide(i)
    },
    // Ground under a moving foot. Off the street, the last known height will do:
    // looking for the nearest cell would scan the whole district.
    pied(x, z, avant) {
      const y = map.height(x, z)
      return Number.isFinite(y) ? y : avant
    },
    // Straight line of sight over the street plan. The last step may be a stall.
    // `fin`: how close to b one stops looking.
    ligne(a, b, fin = 1.6) {
      const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(fin < 1 ? l * 2 : l)
      for (let i = 1; i < n; i++) {
        const s = i / n
        if (l * (1 - s) < fin) break
        if (!map.open(a.x + (b.x - a.x) * s, a.z + (b.z - a.z) * s)) return false
      }
      return true
    },
    // From above, the roofs themselves are what hides a street.
    surplomb(a, b) {
      for (let i = 1; i < 6; i++) {
        const s = i / 6, y = a.y + 1.5 + (b.y + 1.2 - a.y - 1.5) * s
        if (st.floor(a.x + (b.x - a.x) * s, a.z + (b.z - a.z) * s, y) > y + 0.3) return false
      }
      return true
    },
    // Camera at a height that clears the roofs around it.
    oeil(p, haut = 9) {
      const y = q.hauteur(p), toit = st.floor(p.x, p.z, y + 45)
      // An arch or an awning over the street: a low lens goes under it, not on top.
      if (haut < 4 && map.open(p.x, p.z) && st.floor(p.x, p.z, y + haut + 0.4) < y + haut - 0.3) return { x: p.x, y: y + haut, z: p.z }
      return { x: p.x, y: Math.max(y + haut, (Number.isFinite(toit) ? toit : y) + 2.4), z: p.z }
    },
    rond: (p, rayon, couleur) => st.add(circle(st.root, { ...p, y: p.y ?? q.hauteur(p), r: rayon, color: couleur })),
    tick(dt, time, input) {
      const film = st.update(dt, time, input), tombe = lis(dt)
      if (manteau) manteau.suit(h, dt, time)
      for (const s of [...chutes]) {
        s.t += dt
        s.vy -= 16 * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.z += s.vz * dt
        if (s.y < h.sol + 0.2 && s.vy < 0) s.vy *= -0.4
        s.t > 2.6 ? (vol.hide(s.i), chutes.splice(chutes.indexOf(s), 1)) : vol.set(s.i, { x: s.x, y: s.y, z: s.z, yaw: s.t * 6, pitch: s.t * 9 })
      }
      if (film) {
        chuteV = 0
        return { ...film, text: '' }
      }
      temps += dt
      grille = Math.max(0, grille - dt)
      acte = Math.max(0, acte - dt)
      sons(dt, tombe)
      yeux(dt)
      const tard = patience(dt)
      if (j.perdu) echec('alertes')
      return fini ?? tard
    },
    statut({ target, text = '', ...reste } = {}) {
      const bouts = [h.rafale ? t.infos.rafale : h.cache ? t.infos.cachette : text]
      if (j.alertes) bouts.push(dire(t.infos.alertes, { n: j.alertes, total: r.limite }))
      if (target) target = { name: target.name, x: target.x, z: target.z }
      return { target, text: bouts.filter(Boolean).join(' · '), meter: j.valeur, ...reste }
    },
    reussi() {
      carnet.alertes[phase] = j.alertes
      // One quiet phase is luck, two are a style.
      carnet.calmes = (carnet.calmes ?? 0) + (j.alertes ? 0 : 1)
      if (carnet.calmes >= 2) self.exploit('ombre')
      return { done: true }
    },
    clear() {
      const total = (carnet.mesures ??= {})
      for (const [cle, v] of Object.entries(mesures)) total[cle] = +((total[cle] ?? 0) + v).toFixed(2)
      vues.delete(run)
      lueurs.clear()
      st.clear()
      if (heure !== null && heure !== props.heure) light.hour(heure)
      if (phase === 2 && fini === null) oublie(run)
    },
  }
  vues.set(run, self)
  lis(0.05)
  h.vitesse = 0
  // A restart, or a phase opened on its own, puts the hero back in the street.
  const p = retour?.() ?? q.base
  if (essai || (phase && q.ecart(st.hero(), p) > 14)) {
    ctx.place?.(p.x, p.z, p.yaw ?? 0)
    // Films and lights are set up around where the hero stands now.
    avant = null
    lis(0.05)
    h.vitesse = 0
  }
  return self
}
