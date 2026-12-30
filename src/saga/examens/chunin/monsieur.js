import { Matrix4 } from 'three'
import { V, PI, clamp, group, mix } from '../../../geo.js'
import { plateau } from '../outils/plateau.js'
import { lumieres } from '../outils/lumieres.js'
import { tour, portable, battant, chemin, marche, portes, lignes, passe, FIN } from '../modeles/tour.js'
import { nuit } from '../modeles/nuit.js'
import { manteau } from '../modeles/manteau.js'
import * as larcins from '../modeles/larcins.js'
import { main as mainNue } from '../modeles/main.js'
import { E } from '../genin/troupe.js'
import { cris } from '../textes/chunin.js'
import { TANE, duree, objectif } from './salle.js'
import { noir } from './pince.js'
import { habiller } from './blouse.js'
import { lessive } from './draps.js'

// Round three. The council's coats are very long and nobody ever asks a doctor
// anything. So: Takeru is the head, Rinô the arms, the player the legs, and the
// chair is somewhere in the middle. One walks, one stops, one bows to the doors.
// The faster the legs, the more the pile sways; at rest it finds itself again.
const c = cris.monsieur, Q = 'rino', T = E('takeru'), S = E('setsu'), I = E('isao')
const O = { x: 0, y: 150, z: -95 }, monde = (x, y, z) => ({ x: O.x + x, y: O.y + y, z: O.z + z })
// On the screen the stairs go right, then left, then right again.
const signe = (s) => (s < 21.6 ? 1 : s < 44.3 ? -1 : 1)
const obstacles = [...portes.map((p, i) => ({ s: p.s, h: p.h, porte: i, dur: true, coups: 0 })), ...lignes.map((l, i) => ({ s: l.s, h: l.h, ligne: i, coups: 0 }))].sort((a, b) => a.s - b.s)
const MARCHE = 1.5, doux = (k) => k * k * (3 - 2 * k), tourne = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k

export default {
  id: 'monsieur',
  name: 'Le grand monsieur',
  goal: 'Sortez de la tour. À trois, dans un seul manteau.',
  start(ctx) {
    const st = plateau(ctx, 'monsieur', { rayon: 60, passants: false }), { run } = st, oeil = objectif(), voile = noir(st)
    const q = tour(st.root, st.mat), ciel = nuit(q.root), lum = lumieres(st.game.light, st.root)
    q.root.position.set(O.x, O.y, O.z)
    const lui = manteau(q.root, st.mat, { teinte: 'gris' }), autre = manteau(q.root, st.mat, { teinte: 'prune', pose: 0.075, peau: 0xf4c49a, bande: 0xe9dcc0, manches: 0xf3b83a })
    const feuille = battant(q.root, st.mat), chaise = larcins.chaise(q.root, st.mat), bol = q.bols[11], bolChezLui = bol.position.clone()
    const portee = portable(q.root, st.mat)
    portee.removeFromParent()
    lui.root.visible = autre.root.visible = chaise.visible = false
    for (const o of obstacles) { o.coups = 0; o.vu = false; o.passe = false }

    // ------------------------------------------------------------------ The people
    const gens = {}
    const venir = (id, x, y, z, yaw) => {
      const a = (gens[id] = st.acteur(id, { ...monde(x, y, z), yaw }))
      a.libre = false
      a.tenu = { ...monde(x, y, z), yaw, speed: 0 }
      return a
    }
    const takeru = venir(T, -8.1, 8, -1.75, PI / 2), rino = venir(Q, -8.35, 8, -0.75, PI / 2), setsu = venir(S, 2.9, 4, -2.5, 0).show(false)
    const tane = venir(TANE, 9.9, 4, -1.15, PI).show(false), isao = venir(I, 17.92, 0.4, -2.76, PI).show(false)
    tane.pose.carry = { object: portee, where: 'hand', at: [0, -0.06, -0.02], turn: [0, 0, 0] }
    let ici = { x: -9.35, y: 8, z: -1.25, yaw: PI / 2 }, cache = null
    const montre = (on) => { if (cache === !on) return; cache = !on; st.masque(cache) }

    // ------------------------------------------------------------------ The lights
    for (const [i, l] of q.lampes.entries()) lum.ajoute(monde(l.x, l.y - 0.05, l.z + 0.25), { power: i === 2 ? 3 : 5.5, soft: 1.6, color: i === 2 ? [0.95, 0.8, 0.6] : [1, 0.72, 0.4] })
    const lune = lum.ajoute(monde(0.8, 5.6, -2.5), { power: 3.4, soft: 2.2, color: [0.42, 0.56, 1], souffle: 0 })
    lum.ajoute(monde(q.poele.x, q.poele.y, q.poele.z + 0.2), { power: 6, soft: 1.5, color: [1, 0.45, 0.18], souffle: 0.16 })
    const lampeTane = lum.ajoute(() => ({ x: tane.p.x - 0.3 * Math.cos(tane.yaw), y: tane.p.y + 0.85, z: tane.p.z + 0.35 }), { power: 0, soft: 1.5, color: [1, 0.74, 0.42] })

    // ------------------------------------------------------------------- The voices
    let fil = null, parle = false, calme = 0
    // Lines one after the other. A newer talk cuts the older one short, and a
    // press goes on to the next line whenever there is nothing else to do.
    function dis(liste, fin, crochets = {}) {
      // What the older one was leading to happens all the same.
      const avant = fil?.fin
      fil = null
      avant?.()
      fil = { liste, fin, crochets, i: 0, reste: 0, dure: 0 }
      parle = true
      ligne()
    }
    function ligne() {
      const f = fil
      if (f.i >= f.liste.length) { fil = null; parle = false; calme = 0; return f.fin?.() }
      const [who, brut, humeur] = f.liste[f.i++], texte = brut.replace('{nom}', ctx.save?.name || 'toi')
      st.say(who, texte, { urgent: true })
      if (humeur) gens[who]?.mood(humeur)
      f.crochets[f.i - 1]?.()
      f.reste = f.dure = duree(texte)
    }
    const couper = () => { fil = null; parle = false; calme = 0 }
    const parler = (dt, presse) => { if (fil && ((fil.reste -= dt) <= 0 || (presse && fil.dure - fil.reste > 0.35))) ligne() }
    const mot = (l) => l && !parle && calme > 0.8 && (dis([l]), true)
    const tours = {}
    const prochain = (nom, liste) => liste[(tours[nom] = (tours[nom] ?? -1) + 1) % liste.length]

    // -------------------------------------------------------- One's own hands, seen
    const vue_ = group(st.root), regardM = new Matrix4(), nue = { peau: 0xe0ac86, ample: 0.86, bras: 0.6, bande: 0 }, gauche = mainNue(vue_, st.mat, { ...nue, gauche: true }), droite = mainNue(vue_, st.mat, nue)
    vue_.visible = false
    const tiens = (view, base) => {
      vue_.position.set(view.from.x, view.from.y, view.from.z)
      vue_.quaternion.setFromRotationMatrix(regardM.lookAt(vue_.position, V(view.to.x, view.to.y, view.to.z), V(0, 1, 0)))
      const k = Math.tan((view.fov * PI) / 360) / Math.tan((base * PI) / 360)
      vue_.scale.set(k, k, 1)
      vue_.updateMatrixWorld(true)
    }
    const partage = { st, monde, vue: vue_, tiens, gauche, droite, oeil, takeru, rino, isao, chaise, c, dis, parle: () => parle }
    const habits = habiller(partage), linge = lessive(partage)

    // ------------------------------------------------------------- Three in one coat
    const w = { s: 3.9, v: 0, a: 0, va: 0, salut: 0, y: 8, yaw: -PI / 2, z: 0, cmd: { sx: 0, av: 1 }, tenu: 0, appui: 0, hoches: 0, bas: 0, froid: 0, loin: 3.9, lent: 0, seul: false, marche: 0, grace: 2, bras: null, tas: 0, porte: false, niveau: 1, bloque: 0 }
    const tete = V(), centre = V()
    let secoue = 0, sommet = 2.7, avance = 0
    const limite = () => ((run.chutes || 0) > 1 ? 0.52 : 0.42)
    const tombeur = () => (run.chutes || 0) < 4
    const pousse = (f) => { w.va += f }
    function tremble(f = 1) { secoue = Math.max(secoue, f); for (let i = 0; i < 3; i++) q.frole(i, 0.5 * f) }

    // One frame of legs. x: the stick on the screen. held: the bow.
    function marcher(dt, input, { max = MARCHE, mur = FIN, fige = false, instable = false, droit = false } = {}) {
      const av0 = w.s, sg = signe(w.s), x = fige ? 0 : input.x || 0, sx = Math.abs(x) > 0.25 ? Math.sign(x) : 0
      // A push keeps its meaning around the corners, until the stick is let go.
      if (sx !== w.cmd.sx) w.cmd = { sx, av: sx * sg }
      const devant = obstacles.find((o) => av0 > o.s - 1.7 && av0 < o.s + 0.3)
      // Nobody moves for a long time: the legs decide by themselves.
      w.lent = av0 > w.loin + 0.4 ? ((w.loin = av0), 0) : fige ? w.lent : w.lent + dt
      if (w.lent > 42 && !w.seul) { w.seul = true; mot(prochain('attend', c.attend)) }
      if (w.seul && w.lent === 0 && (sx || devant)) w.seul = !!devant && !sx
      const auto = w.seul && !sx
      const plie = !droit && (!!input.held || !!input.pressed || (devant && (auto || devant.coups > 2)))
      if (!droit && (input.held || input.pressed)) w.appui += dt
      else { if (w.appui > 0 && w.appui < 0.3) hoche(); w.appui = 0 }
      w.salut = clamp(w.salut + (plie ? 3.4 : -2.8) * dt)
      // Under a lintel nobody can stand up. The wood says so, kindly.
      for (const o of obstacles) if (av0 + avance > o.s + 0.05 && av0 < o.s + 0.24) w.salut = Math.max(w.salut, 0.96)
      w.bas = w.salut > 0.9 ? w.bas + dt : 0
      const p = chemin(av0), vmax = max * (p.escalier ? 0.7 : 1) * (1 - 0.42 * w.salut)
      const voulu = (auto ? 0.72 : Math.abs(x) * w.cmd.av) * vmax, k = clamp(voulu - w.v, -(voulu * w.v > 0 ? 2.6 : 3.6) * dt, (voulu * w.v < 0 ? 3.6 : 2.6) * dt)
      w.v += k
      const acc = k / Math.max(dt, 1e-3)
      let s = clamp(av0 + w.v * dt, 3.4, mur)
      if (s !== av0 + w.v * dt) w.v = 0
      // What is lower than the hat.
      w.froid -= dt
      for (const o of obstacles) {
        const h = s + avance, dedans = Math.abs(h - o.s) < 0.17
        if (!dedans || sommet <= o.h) continue
        const sens = Math.sign(w.v) || 1
        if (o.dur) {
          s = av0
          w.v = -sens * 0.65
          if (w.froid < 0) { w.froid = 0.7; o.coups++; run.linteaux = (run.linteaux || 0) + 1; pousse(-sens * 1); coup(o) }
        } else if (w.froid < 0) { w.froid = 0.9; o.coups++; pousse(-sens * 0.55); q.frole(o.ligne, 1.6 * sens); st.bell(660); if (w.porte) renverse(0.16) }
      }
      w.s = s
      w.marche += w.v * dt
      // Each tread is felt upstairs. The seventh lies.
      const n = marche(w.s)
      if (n !== w.y0) {
        if (w.y0 !== undefined && p.escalier) {
          const i = Math.round((8 - n) / (4 / 15.99999)), premiere = w.s < 21
          pousse(0.085 * Math.sign(w.v || 1))
          st.bell(98 + (i % 2) * 8)
          if (premiere && w.v > 0 && !run.sept && w.s > 16.6) { run.sept = true; pousse(0.42); st.bell(73); tremble(0.5); mot(c.septieme) }
        }
        w.y0 = n
      }
      w.y += (n - w.y) * (1 - Math.exp(-dt * 13))
      // The pile: firm at rest, looser and looser with speed.
      const u = Math.min(1, Math.abs(w.v) / MARCHE) ** 1.5
      if (instable) w.va += (instable.k * w.a - 0.7 * w.va + instable.bruit + (input.x || 0) * sg * 4.6) * dt
      else w.va += (-mix(16, 3.2, u) * w.a - mix(2.4, -0.42, u) * w.va - 0.24 * acc) * dt
      w.a += w.va * dt
      if ((w.grace -= dt) > 0 || !tombeur() || fige) { const m = 0.34; if (Math.abs(w.a) > m) { w.a = Math.sign(w.a) * m; w.va *= -0.3 } }
      return acc
    }
    function hoche() { w.hoches++; w.hoche = 1; st.bell(147) }
    function coup(o) {
      st.bell(185)
      st.after(0.07, () => st.bell(123))
      secoue = Math.max(secoue, 0.4)
      const m = lui.monde(tete)
      st.poussiere.spray({ x: m.x, y: m.y + 0.2, z: m.z }, { count: 12, color: 0xd9c9a0, speed: 1.2, up: 0.8, size: 0.04, life: 0.6, fall: 4 })
      if (!parle) dis([[T, c.linteau[Math.min(c.linteau.length - 1, (run.linteaux || 1) - 1)]]])
      void o
    }

    // ------------------------------------------------------------------- The fall
    let chute = null
    function tomber() {
      chute = { t: 0, n: run.chutes || 0 }
      run.chutes = chute.n + 1
      w.v = 0
      st.bell(82)
      st.after(0.12, () => st.bell(61))
      tremble(1)
      const p = monde(chemin(w.s).x, w.y + 0.1, chemin(w.s).z)
      st.poussiere.spray(p, { count: 34, color: 0xcfc4a4, speed: 2.6, up: 1.6, size: 0.08, life: 0.8, fall: 5 })
      if (w.porte) renverse(0.5)
      const pres = tane.visible && Math.abs(taneS - w.s) < 9 && !chute.n
      dis([...c.chute[chute.n % c.chute.length], ...(pres ? [c.craque] : [])], () => chute && (chute.dit = true))
    }
    function auSol(dt) {
      chute.t += dt
      w.tas = chute.t < 0.3 ? chute.t / 0.3 : w.tas
      w.a *= Math.exp(-dt * 6)
      w.va = 0
      w.salut = Math.max(0, w.salut - dt * 3)
      if ((chute.dit && chute.t > 2.2) || chute.t > 9) {
        w.tas = Math.max(0, w.tas - dt * 1.5)
        if (!chute.debout) { chute.debout = true; st.bell(196); st.after(0.3, () => st.bell(262)) }
        if (w.tas <= 0) { const n = chute.n; chute = null; w.a = w.va = 0; w.grace = n > 1 ? 3 : 1.6; calme = 1; mot(c.remonte[n % c.remonte.length]) }
      }
    }

    // ---------------------------------------------------------------- Tane, her lamp
    let taneS = 21.4, taneV = 0, taneBut = null, taneY = 4, taneYaw = PI / 2, taneLibre = null, eternue = 0
    function tanePas(dt) {
      if (!tane.visible) return
      if (eternue > 0 && (eternue -= dt) <= 0) tane.pose_(null)
      if (taneLibre) {
        // Off the way, in her own kitchen.
        const p = tane.tenu, x = O.x + taneLibre.x, z = O.z + taneLibre.z, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), pas = Math.min(d, 1.9 * dt)
        const yaw = d > 0.06 ? Math.atan2(-dx, -dz) : taneLibre.yaw
        taneYaw = tourne(taneYaw, yaw, 1 - Math.exp(-dt * 8))
        tane.tenu = { x: p.x + (d ? (dx / d) * pas : 0), y: O.y, z: p.z + (d ? (dz / d) * pas : 0), yaw: taneYaw, speed: d > 0.06 ? 1.9 : 0 }
        return
      }
      const but = eternue > 0 ? taneS : taneBut?.s ?? taneS, vite = taneBut?.v ?? 1.6, ecart = but - taneS
      taneV += (clamp(ecart * 3, -vite, vite) - taneV) * (1 - Math.exp(-dt * 7))
      taneS += taneV * dt
      const p = chemin(taneS), n = marche(taneS)
      taneY += (n - taneY) * (1 - Math.exp(-dt * 13))
      const vers = Math.abs(taneV) > 0.25 ? p.yaw + (taneV < 0 ? PI : 0) : taneBut?.vers === 'nous' ? p.yaw + (w.s < taneS ? PI : 0) : p.yaw
      taneYaw = tourne(taneYaw, vers, 1 - Math.exp(-dt * 8))
      tane.tenu = { ...monde(p.x, taneY, p.z), yaw: taneYaw, speed: Math.abs(taneV) > 0.2 ? Math.abs(taneV) : 0 }
    }
    function pfrrt() {
      const long = st.fait('tane.nuit') === 'mouchoir'
      eternue = 1.3
      tane.pose_('mouche')
      st.say(...(long ? c.nez2 : c.nez), { urgent: !parle })
      st.bell(233)
      st.after(0.25, () => { tremble(1); pousse(0.5); st.bell(110) })
      if (long) st.after(0.95, () => { tremble(0.7); pousse(-0.34); st.bell(123) })
    }

    // ---------------------------------------------------------------- The other one
    let bs = 29.6, bLibre = { x: 2.9, z: -2.72, yaw: 0 }, bYaw = 0, bz = 0, bv = 0, bPas = 0, bSalut = 0, bA = 0, bTas = 0
    function autrePas(dt, time) {
      if (!autre.root.visible) return
      const e = autre.etat
      let x, y, z, yaw
      if (bLibre) ({ x, z, yaw } = bLibre), (y = 4)
      else { const p = chemin(bs); x = p.x; y = marche(bs); z = p.z; yaw = p.yaw + PI }
      bYaw = tourne(bYaw, yaw, 1 - Math.exp(-dt * 4))
      const f = 1 - Math.exp(-dt * 6)
      e.x = bLibre ? x : mix(e.x, x, f)
      e.y = y
      e.z = mix(e.z, z + bz, f)
      bPas += Math.abs(bv) * dt
      Object.assign(e, { yaw: bYaw, vitesse: Math.abs(bv), pas: bPas, salut: bSalut, penche: bA + 0.02 * Math.sin(time * 1.7), roulis: 0.03 * Math.sin(time * 1.1 + 2), tas: bTas })
      e.bras = e.brasVoulu || (Math.abs(bv) > 0.2 ? 'marche' : 'repos')
      autre.update(dt, time)
      const m = autre.monde(tete)
      setsu.pose.cou = m
      setsu.tenu = { x: m.x, y: O.y + y, z: m.z, yaw: m.yaw, speed: 0 }
    }

    // -------------------------------------------------------------------- The picture
    function peint(dt, time) {
      const p = chemin(w.s), e = lui.etat
      w.yaw = tourne(w.yaw, p.yaw, 1 - Math.exp(-dt * 7))
      w.hoche = Math.max(0, (w.hoche || 0) - dt * 2.6)
      Object.assign(e, {
        x: p.x, y: w.y, z: p.z + w.z, yaw: w.yaw, pas: w.marche, vitesse: w.v, tas: w.tas, penche: w.a * (1 - 0.6 * w.salut), roulis: 0.025 * Math.sin(time * 1.3) + 0.05 * w.va * Math.sin(time * 3),
        salut: Math.max(1.24 * w.salut, 0.32 * Math.sin(clamp(w.hoche) * PI)), sol: (d) => marche(w.s + d),
        bras: w.porte ? 'porte' : w.bras || (!tombeur() ? 'mur' : Math.abs(w.v) > 0.2 ? 'marche' : w.salut > 0.3 ? 'salut' : 'repos'),
      })
      lui.update(dt, time)
      const m = lui.monde(tete)
      takeru.pose.cou = m
      takeru.tenu = { x: m.x, y: O.y + w.y, z: m.z, yaw: m.yaw, speed: 0 }
      lui.tete(centre)
      sommet = lui.hauteur()
      avance = -centre.z
      if (w.porte) {
        centre.copy(lui.bras[0].w).add(lui.bras[1].w).multiplyScalar(0.5)
        centre.y += 0.03
        centre.z -= 0.05
        lui.root.updateMatrix()
        bol.position.copy(centre.applyMatrix4(lui.root.matrix))
        bol.rotation.set(0.5 * w.va * 0.2, 0, -signe(w.s) * w.a * 0.5)
      }
      ici = { x: p.x, y: w.y, z: p.z, yaw: w.yaw }
      if (Math.abs(w.a) > 0.27 && !chute && etape === 'marche') mot((tours.p = (tours.p || 0) + 1) % 2 && w.penche ? null : (w.penche = 1, prochain('penche', c.penche)))
    }

    // ------------------------------------------------------------------------ The soup
    function renverse(n) {
      if (w.couvert) n *= 0.1
      w.niveau -= n
      if (n > 0.02) { st.poussiere.spray(monde(bol.position.x, bol.position.y + 0.05, bol.position.z), { count: 7, color: 0xd9963f, speed: 0.9, up: 1.1, size: 0.035, life: 0.5, fall: 8 }); st.bell(880) }
      if (w.niveau < 0.4) {
        w.pleins = (w.pleins || 0) + 1
        w.niveau = 1
        run.soupe = (run.soupe || 0) + 1
        if (w.pleins >= 2) { w.couvert = true; dis([c.couvre]) } else dis([c.deborde[0]])
        tane.pose_('salue')
        st.after(1.4, () => tane.pose_(null))
      }
    }

    // --------------------------------------------------------------- Round of politeness
    const duel = { n: 0, gagnes: 0, perdus: 0, t: 0, etat: 'mots', attente: 0 }
    const tenir = [2.4, 4.6, 3.4]
    function politesse(dt, time, input) {
      const d = duel
      d.t += dt
      const facile = 1 - 0.3 * d.perdus
      if (d.etat === 'mots') { marcher(dt, input, { fige: true, droit: true }); d.nod = Math.max(0, (d.nod || 0) - dt * 1.9); bSalut = 0.42 * Math.sin(d.nod * PI); return }
      if (d.etat === 'attend') {
        d.attente += dt
        const force = d.attente > 8
        marcher(dt, { ...input, held: input.held || force, x: 0 }, { fige: true })
        bSalut = Math.min(1, bSalut + dt * (d.attente > 0.5 ? 2.4 : 0))
        if (w.salut > 0.95 && bSalut >= 1) { Object.assign(d, { etat: 'tient', t: 0, force: force && !input.held, feinte: false, dit: false }); w.a = 0.05 * (d.n % 2 ? -1 : 1); w.va = 0; st.bell(330) }
        return
      }
      if (d.etat === 'tient') {
        if (input.held) d.force = false
        const T0 = tenir[Math.min(d.n, 2)], bruit = (0.95 * Math.sin(time * 2.1 + d.n * 2) + 0.55 * Math.sin(time * 3.7 + 1)) * facile
        marcher(dt, { x: input.x, held: input.held || d.force }, { instable: { k: 2.4 * facile, bruit: d.force ? -w.va * 6 - w.a * 9 : bruit } })
        w.s = d.s
        w.v = 0
        bA = 0.05 + 0.16 * (d.t / T0) * Math.sin(time * (3 + d.t))
        if (!d.dit && d.t > 0.7) { d.dit = true; const [texte, who] = c.tiens[Math.min(d.n, c.tiens.length - 1)]; st.say(who, texte, { urgent: true }) }
        // The second time she only pretends to stand up.
        const f = d.n === 1 ? clamp((d.t - 2.2) * 3) * clamp((3.1 - d.t) * 3) : 0
        if (f > 0.2 && !d.feinte) { d.feinte = true; st.say(...c.ruse, { urgent: true }); setsu.mood('ruse') }
        bSalut = 1 - 0.5 * f
        if (w.salut < 0.72 || Math.abs(w.a) > 0.5) return tranche(false)
        if (d.t > T0) return tranche(true)
        return
      }
      if (d.etat === 'apres') {
        marcher(dt, { x: 0, held: false }, { fige: true })
        bSalut = Math.max(0, bSalut - dt * 2.4)
        bA *= Math.exp(-dt * 4)
        if (d.gagne) bs += (d.bs - bs) * (1 - Math.exp(-dt * 3))
        else w.s += (d.s - w.s) * (1 - Math.exp(-dt * 3))
        bv = d.gagne ? (d.bs - bs) * 2 : 0
        if (d.t < 1.4 || !d.fini) return
        d.n++
        if (d.gagnes >= 2 || d.perdus >= 2) return cede()
        Object.assign(d, { etat: 'attend', attente: 0, t: 0 })
        return
      }
      if (d.etat === 'croise') {
        // Belly to belly. Nobody has ever measured this corridor.
        // One has to push: sideways, all of it, buttons included.
        const sg = signe(a_(d)), x = Math.abs(input.x || 0) > 0.25 ? Math.sign(input.x) : 0
        d.mou = x === sg ? 0 : (d.mou || 0) + dt
        d.elan = mix(d.elan || 0, x === sg ? 1.25 : d.mou > 5 ? 0.8 : 0.12, 1 - Math.exp(-dt * 5))
        d.k = Math.min(1, (d.k || 0) + (dt * d.elan) / 6.4)
        if (d.k < 0.92) st.invite(sg > 0 ? '▶' : '◀', c.gestes.glisse, x === sg)
        const k = d.k, u = doux(k), a = d.de, b = d.vers
        w.s = mix(a, b + 0.9, u)
        bs = mix(b, a - 1.2, u)
        w.v = bv = 4.4 * k * (1 - k) * d.elan
        w.marche += w.v * dt
        const colle = Math.sin(k * PI)
        w.z = 0.44 * Math.min(1, colle * 2.2)
        bz = -0.44 * Math.min(1, colle * 2.2)
        w.a = 0.07 * Math.sin(time * 5) * colle
        bA = 0.07 * Math.sin(time * 5 + 2) * colle
        w.bras = autre.etat.brasVoulu = k > 0.28 && k < 0.72 ? 'prie' : null
        if (k >= 1) { w.bras = autre.etat.brasVoulu = null; w.v = 0; w.a = w.va = 0; w.loin = w.s; etape = 'marche'; d.etat = 'fini'; duel.sorti = true }
      }
    }
    const a_ = (d) => (d.de + d.vers) / 2
    function tranche(gagne) {
      const d = duel
      Object.assign(d, { etat: 'apres', t: 0, gagne, fini: false })
      d[gagne ? 'gagnes' : 'perdus']++
      w.va = 0
      w.a *= 0.4
      if (gagne) { d.bs = bs + 1.1; st.bell(523); st.after(0.14, () => st.bell(784)); dis([c.gagne[(d.gagnes - 1) % 2]], () => (d.fini = true)) } else {
        run.perdus = (run.perdus || 0) + 1
        d.s -= 0.8
        st.bell(196)
        st.after(0.14, () => st.bell(147))
        dis([c.perd[(d.perdus - 1) % 2]], () => (d.fini = true))
      }
    }
    function cede() {
      const d = duel, va = () => { Object.assign(d, { etat: 'croise', t: 0, k: 0, elan: 0, mou: 0, de: w.s, vers: bs }); dis(c.ventre) }
      Object.assign(d, { etat: 'mots', t: 0 })
      if (d.gagnes >= 2) return dis(c.cede, va)
      st.say(...c.atchoum, { urgent: true })
      st.bell(233)
      st.after(0.4, () => { tremble(0.8); bA = 0.3; bs += 0.5; st.bell(98) })
      st.after(1.3, () => { bA = 0; dis(c.cede, va) })
    }

    // ----------------------------------------------------------------- The whole way
    let etape = 'serrure', t = 0, u = 0, k = 0, porte = 0, clac = null, fermes = 0, texte = '', but = FIN, ouverte = 0, volet = 0, sortie = 0, fini = null, pose = 0
    const fait = new Set(), une = (nom, on) => on && !fait.has(nom) && !!fait.add(nom)
    const passer = (e) => { etape = e; u = 0 }
    let attente = null
    // While she talks the pile leans, and the legs hold it up. Nobody falls for
    // this: she only asks a question.
    let laisse = 0, remarque = 0
    function retient(dt, time, input) {
      const libre = parle && !attente && !w.porte && laisse <= 0 && !regard, sg = signe(w.s)
      laisse -= dt
      const bruit = 0.62 * Math.sin(time * 1.1 + 2) + 0.42 * Math.sin(time * 2.3)
      marcher(dt, libre ? { x: input.x } : {}, { fige: true, droit: !attente, instable: libre ? { k: 1.7, bruit } : false })
      if (!libre) return (remarque = 0)
      if (Math.abs(w.a) > 0.07) { const x = -Math.sign(w.a) * sg; st.invite(x > 0 ? '▶' : '◀', c.gestes.droit, Math.sign(input.x || 0) === x) }
      remarque = Math.abs(w.a) > 0.29 ? remarque + dt : 0
      if (remarque > 0.9) { laisse = 4; remarque = 0; w.va = -w.a * 2; run.penches = (run.penches || 0) + 1; if (!w.dit && tane.visible) { w.dit = true; fil?.liste.splice(fil.i, 0, c.penchez) } }
    }
    // Waits for something from the player, never for ever.
    const attend = (test, secondes, suite, libelle) => (attente = { test, reste: secondes, suite, libelle })

    dis([c.serrure[0]])
    function serrure(dt, input) {
      if (clac) {
        clac.t += dt
        porte = clac.t < 0.28 ? doux(clac.t / 0.28) : clac.t < clac.tient ? 1 : Math.max(0, 1 - doux(clamp((clac.t - clac.tient) / 0.7)))
        q.langue.position.z = 1.09 + (clac.t > clac.tient - 0.14 ? -0.03 : 0)
        if (une('clac' + fermes, clac.t > 0.28)) { st.bell(165); st.after(0.05, () => st.bell(110)); secoue = 0.3 }
        if (une('clic' + fermes, clac.t > clac.tient - 0.14)) st.bell(1175)
        if (clac.t > clac.tient + 0.9) { clac = null; if (fermes === 1) dis([c.serrure[1]]); if (fermes >= 2) { passer('blouse'); dis([c.serrure[2], c.blouse[0]], () => (k = 1)) } }
      } else if (input.pressed || u > 11) { u = 0; fermes++; clac = { t: 0, tient: fermes === 1 ? 1.1 : 1.7 } }
      q.porte(porte)
    }
    const va = { [T]: [-6.35, -1.35], [Q]: [-5.65, -1.5], hero: [-6.0, -1.15] }
    function avancent(dt) {
      const pas = (p, [x, z], v) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), n = Math.min(d, v * dt); return d < 0.03 ? null : { x: p.x + (dx / d) * n, z: p.z + (dz / d) * n, yaw: Math.atan2(-dx, -dz) } }
      for (const a of [takeru, rino]) {
        const l = { x: a.tenu.x - O.x, z: a.tenu.z - O.z }, n = pas(l, va[a.id], 1.9)
        a.tenu = n ? { ...monde(n.x, 8, n.z), yaw: n.yaw, speed: 1.9 } : { ...a.tenu, yaw: a === takeru ? PI : PI + 0.5, speed: 0 }
      }
      const h = pas(ici, va.hero, 1.9)
      Object.assign(ici, h || { yaw: tourne(ici.yaw, PI + 0.1, 1 - Math.exp(-dt * 5)) })
    }
    function rideau(dt, time) {
      if (une('sort', true)) {
        lui.root.visible = true
        takeru.show(true)
        habits.range()
        q.rideau(0)
        k = 1
        for (const [i, f] of [262, 330, 392, 523].entries()) st.after(0.3 + i * 0.13, () => st.bell(f))
        st.after(1.1, () => { passer('marche'); dis([...c.debout, c.porte]) })
      }
      peint(dt, time)
    }
    // The bag, the coat, the chair, the friends: all of it in one's own hands.
    let dits = false
    function habille(dt, input) {
      habits.pas(dt, input)
      if (habits.etape === 'fouille' && !dits && k) { dits = true; dis(c.blouse.slice(1)) }
      if (habits.etape === 'dessous' && une('ferme', true)) { q.rideau(1); secoue = 0 }
      if (habits.fini) { passer('rideau'); k = 0 }
    }

    // What waits along the way, by distance walked.
    function rencontres(dt, time, input) {
      const s = w.s
      if (une('p0', s > portes[0].s + 0.7)) mot(obstacles.find((o) => o.porte === 0).coups ? [T, c.passe[0][0]] : [T, c.passe[0][1]])
      if (une('monte', s > 7.4)) { tane.show(true); taneS = 20.4; taneBut = { s: 13.95, v: 1.5, vers: 'nous' }; lampeTane.power = 6; mot(c.monte) }
      if (!fait.has('vue')) but = 11.95
      if (une('vue', s > 11.6 && Math.abs(taneS - 13.95) < 0.2)) {
        passer('vue')
        dis([c.docteur, c.reponds], null)
        w.hoches = 0
        attend(() => w.hoches > 0 || w.bas > 0.8, 7.5, () => {
          couper()
          hoche()
          dis([c.hum, ...c.voix, c.salue], () => attend(() => w.bas > 0.6, 8, () => {
            st.bell(392)
            // The clean handkerchief is shown face to face. The cup is told on the way down.
            const montre = st.fait('tane.nuit') === 'mouchoir'
            if (montre) tane.gesture('montre')
            dis([...c.visite, ...(montre ? c.mouchoir : []), ...c.suivez], () => { but = FIN; passer('marche'); if (!montre) st.after(1.2, () => fil || dis(c.tasse)) })
          }, c.gestes.bas))
        }, c.gestes.hoche)
      }
      if (fait.has('vue') && !fait.has('pieds')) {
        if (etape === 'marche') taneBut = { s: Math.min(21.95, Math.max(taneS, s + 3)), v: 1.7, vers: s > 19.6 ? 'nous' : null }
        but = Math.min(20.9, taneS - 1.15)
        if (une('nez1', s > 15.7)) pfrrt()
        if (une('nez1b', s > 18.6)) pfrrt()
        if (une('pieds', s > 20.3 && taneS > 21.7)) {
          passer('vue')
          w.hoches = 0
          dis([c.pieds[0]], () => attend(() => w.hoches > 0 || w.bas > 0.4, 6, () => {
            couper()
            hoche()
            autre.root.visible = true
            setsu.show(true)
            // She goes on, and the lens goes with her: there is somebody by the window.
            dis([c.pieds[1], ...c.soupe], () => { taneBut = { s: 43, v: 2.3 }; regard = { x: 5.6, loin: 9.6 } })
          }, c.gestes.hoche))
        }
      }
      // She greets another doctor, over there, in the light of the moon.
      if (une('encore', taneS > 27.4 && fait.has('pieds'))) { taneBut = { s: 27.6, v: 2.3 }; dis(c.encore, () => { taneBut = { s: 43, v: 2.5 }; st.after(1.1, () => { regard = null; but = FIN; passer('marche') }) }); bSalut = 0.001; st.after(0.4, () => (bSalut = 0.4)); st.after(1.6, () => (bSalut = 0)) }
      if (taneS > 42 && !fait.has('bol')) { tane.show(taneS < 42.4); lampeTane.power = 0 }
      if (une('autre', s > 23.6 && fait.has('encore') && taneS > 33)) { bLibre = null; bs = 29.6; duel.arrive = true; st.after(0.5, () => dis(c.autre)) }
      if (duel.arrive && !duel.sorti) {
        const v = clamp((bs - 28.2) * 2, 0, 0.9)
        if (etape === 'marche') { bv = v; bs -= v * dt }
        but = bs - 2.3
        if (une('bonsoir', etape === 'marche' && s > bs - 2.5 && bv < 0.1)) {
          passer('politesse')
          duel.s = w.s
          
          // After you. No, after you: every answer costs a bow.
          const [b0, b1, b2, b3, b4] = c.bonsoir, eux = () => { duel.nod = 1; st.bell(131) }, salut = (suite) => attend(() => input_.pressed, 4, () => { hoche(); suite() }, c.gestes.bonsoir)
          dis([b0], () => salut(() => dis([b1, b2], () => salut(() => dis([b3, b4, c.regle], () => { duel.etat = 'attend'; duel.attente = 0; bSalut = 0 }, { 1: eux })), { 1: eux })), { 0: eux })
        }
      } else if (duel.sorti && !fait.has('file')) {
        but = FIN
        bv = 1.3
        bs -= bv * dt
        bz *= Math.exp(-dt * 2)
        w.z *= Math.exp(-dt * 2)
        if (une('file', bs < 21.2)) { autre.root.visible = false; setsu.show(false); setsu.pose.cou = null }
      }
      // The door that nobody holds.
      volet = mix(volet, s > 31.2 && !fait.has('referme') ? 1 : 0, 1 - Math.exp(-dt * (fait.has('referme') ? 2 : 3)))
      feuille.ouvre(volet)
      if (une('ouvre', s > 31.2)) st.bell(277)
      if (une('merci', s > portes[2].s + 1.1)) dis(c.merci, () => { st.after(0.5, () => { fait.add('referme'); st.bell(139) }); st.after(1.5, () => dis(c.qui, () => st.after(1.6, () => { st.say(...c.tousse, { urgent: true }); st.bell(104) }))) })
      if (une('loin', s > 40)) { tremble(0.8); pousse(0.32); mot(c.nez) }
      // The lodge.
      if (une('loge', s > 44)) { tane.show(true).pose_(null); lampeTane.power = 3; taneLibre = { x: 3.35, z: -2.0, yaw: 0.15 }; tane.tenu = { ...monde(3.35, 0, -2.0), yaw: 0.15, speed: 0 }; taneYaw = 0.15; taneY = 0; taneS = 58.4 }
      if (une('repete', s > 47)) dis(c.repete, () => fait.add('repetee'))
      if (fait.has('loge') && !fait.has('bol')) {
        but = 56.4
        if (une('bol', s > 56 && fait.has('repetee'))) {
          passer('vue')
          taneLibre = { x: 2.45, z: -1.15, yaw: PI / 2 }
          let tendu = 0
          dis(c.tenez)
          attend(() => { const oui = !!input_.held && u > 0.6; tendu = oui ? tendu + st.pas_ : 0; w.bras = oui ? 'porte' : null; return tendu > 0.7 && u > 3.6 }, 9, () => {
            couper()
            w.bras = null
            w.porte = true
            w.niveau = 1
            st.bell(330)
            taneLibre = { x: 9.3, z: -2.05, yaw: PI / 2 + 0.5 }
            dis([c.plein])
            but = passe(0, 7.35)
            passer('marche')
          }, c.gestes.tend)
          tane.gesture('donne')
        }
      }
      if (une('linge', w.porte && s > lignes[1].s - 2.2)) mot(c.linge)
      if (une('poser', w.porte && s > passe(0, 7.35) - 0.12)) {
        passer('vue')
        attend(() => input_.pressed || w.appui > 0, 6, () => {
          w.porte = false
          pose = 0.001
          st.bell(294)
          dis(c.pose, () => { taneLibre = { x: 3.35, z: -2.0, yaw: 0.15 }; but = FIN; passer('marche'); st.after(2.4, () => mot(c.derniere)) })
        }, c.gestes.pose)
      }
      if (pose > 0 && pose < 1) { pose = Math.min(1, pose + dt * 2); bol.position.lerp(bolChezLui, doux(pose)); bol.rotation.set(0, 0, 0); if (pose >= 1) { bol.position.copy(bolChezLui); st.bell(659) } }
      sortie = mix(sortie, s > 63.7 ? 1 : 0, 1 - Math.exp(-dt * 3))
      q.ouvre(sortie)
      if (une('nuit', s > portes[3].s + 0.7)) dis([c.nuit, c.nuit2])
      if (une('dehors', s > 70.3)) tombe()
      void input; void time
    }
    let input_ = {}

    // ------------------------------------------------------------------------- Outside
    function tombe() {
      passer('dehors')
      couper()
    }
    const debout = () => {
      // Behind the dark, everybody gets out of the coat.
      lui.root.visible = false
      takeru.pose.cou = null
      montre(false)
      takeru.tenu = { ...monde(15.7, 0, -1.5), yaw: PI / 2 + 0.35, speed: 0 }
      takeru.show(true).pose_('assis').mood('joie')
      chaise.visible = true
      chaise.position.set(14.75, 0, -2.05)
      chaise.rotation.y = PI - 0.4
      isao.pose_('siege')
      tane.show(false)
    }
    function dehors(dt, time) {
      if (u < 0.7) { w.v = 1.3; w.s = Math.min(FIN, w.s + w.v * dt); w.marche += w.v * dt; w.a = mix(0, 0.62, doux(u / 0.7)); w.salut = 0.7 * doux(u / 0.7) } else {
        if (une('plouf', true)) {
          st.bell(82)
          const p = monde(16.9, 0.7, -1.6)
          for (const [color, count] of [[0xf4efe4, 46], [0xdfe8ee, 30]]) st.poussiere.spray(p, { count, color, speed: 2.8, up: 3, size: 0.12, life: 1.3, fall: 4 })
          st.after(0.9, () => { voile.vers(1, 4); st.after(0.4, () => { debout(); oeil.coupe(); voile.vers(0, 3); passer('draps'); linge.commence() }) })
        }
        w.v = 0
        w.tas = Math.min(1, w.tas + dt * 3.4)
        w.a *= Math.exp(-dt * 3)
        w.salut *= Math.exp(-dt * 3)
      }
      if (lui.root.visible) peint(dt, time)
    }
    // -------------------------------------------------------------------- The lens
    let loin = 7.4, regard = null
    function cadre(dt) {
      if (etape === 'habille') return habits.cadre(dt)
      if (etape === 'draps') return linge.cadre(dt)
      if (etape === 'blouse' && u > 1.2) return oeil.vers(dt, monde(-5.35, 9.62, 2.5), monde(-6.0, 9.28, -1.3), 34, 2.2)
      if (etape === 'serrure' || etape === 'blouse') return oeil.vers(dt, monde(-6.7, 9.75, 4.4), monde(-8.75, 9.25, -1.3), 34, 3)
      if (etape === 'rideau') return oeil.vers(dt, monde(-5.4, 9.75, 6.6), monde(-6, 9.4, -1.1), 34, 3)
      if (etape === 'dehors') return oeil.vers(dt, monde(15.4, 1.5, 4.9), monde(16.5, 0.75, -1.8), 32, 3)
      const p = chemin(w.s), face = etape === 'vue' || etape === 'politesse', sens = signe(w.s) * (w.cmd.av || 1), d = face ? 6 : chute ? 5.6 : 8.6
      loin += (d - loin) * (1 - Math.exp(-dt * 2.2))
      const milieu = etape === 'politesse' ? (chemin(bs).x - p.x) / 2 : etape === 'vue' ? signe(w.s) * 0.95 : sens * 1.25
      if (regard) return oeil.vers(dt, monde(regard.x, 6.2, regard.loin), monde(regard.x, 5.6, -1.3), 32, 1.7)
      const b = 0.045 * secoue, x = p.x + milieu, y = w.y + (face ? 1.72 : p.escalier ? 0.86 : 1.62) // on the stairs, whoever walks below stays above the lines
      return oeil.vers(dt, monde(x + b * Math.sin(t * 61), y + 0.45 + b * Math.sin(t * 47), loin), monde(x, y - 0.06, -1.3), 32, 3.4)
    }

    q.porte(0)
    q.rideau(0)
    st.lampes = () => [...lum.liste?.() ?? []]
    st.etat = () => ({ etape, s: +w.s.toFixed(2), v: +w.v.toFixed(2), a: +w.a.toFixed(2), salut: +w.salut.toFixed(2), haut: +sommet.toFixed(2), av: +avance.toFixed(2), chutes: run.chutes || 0, linteaux: run.linteaux || 0, duel: duel.etat + duel.gagnes + duel.perdus, bs: +bs.toFixed(1), tane: +taneS.toFixed(1), niveau: +w.niveau.toFixed(2) })
    let pause = false
    st.aide = () => {
      const pique = (st.clock ?? t) % 0.9 < 0.1
      if (st.filming || chute) return {}
      if (etape === 'serrure') return { act: !clac && pique }
      if (etape === 'habille') return habits.aide(pique)
      if (etape === 'draps') return linge.aide(pique)
      if (attente) return { hold: true, act: attente.libelle.startsWith('maintenu') || pique }
      const sg = signe(w.s)
      if (etape === 'vue') return { x: Math.abs(w.a) + 0.4 * Math.abs(w.va) > 0.06 ? -sg * clamp(w.a * 6 + w.va * 2.2, -1, 1) : 0 }
      if (etape === 'politesse' && duel.etat === 'croise') return { x: signe(w.s) }
      if (etape === 'politesse') return duel.etat === 'attend' || duel.etat === 'tient' ? { hold: true, act: true, x: duel.etat === 'tient' ? -sg * clamp(w.a * 6 + w.va * 2.2, -1, 1) : 0 } : { hold: true, act: false }
      if (etape !== 'marche') return {}
      const m = Math.abs(w.a) + 0.32 * Math.abs(w.va)
      pause = pause ? m > 0.07 : m > (w.porte ? 0.15 : 0.24)
      return { hold: true, act: obstacles.some((o) => w.s > o.s - 1.6 && w.s < o.s + 0.26), x: pause ? 0 : sg }
    }

    return {
      update(dt, time, input) {
        const film = st.update(dt, time, input)
        t += dt
        u += dt
        input_ = input
        st.pas_ = dt
        if (!parle) calme += dt
        parler(dt, input.pressed && !attente && !film && (etape === 'blouse' || etape === 'vue' || etape === 'dehors' || (etape === 'politesse' && duel.etat === 'mots')))
        secoue *= Math.exp(-dt * 4)
        lum.update(dt, time)
        q.update(dt, time)
        texte = ''
        if (attente) {
          const a = attente
          st.invite(st.touche(), a.libelle, a.libelle.startsWith('maintenu') && !!input.held)
          if (a.test() || (a.reste -= dt) < 0) { attente = null; a.suite() }
        }
        if (etape === 'serrure') { serrure(dt, input); if (!clac && etape === 'serrure') st.invite(st.touche(), c.gestes.pousse) } else if (etape === 'blouse') {
          if (u > 1.2) avancent(dt)
          if (u > 3.4) { passer('habille'); montre(false); habits.commence() }
        } else if (etape === 'habille') habille(dt, input)
        else if (etape === 'rideau') rideau(dt, time)
        else if (etape === 'draps') linge.pas(dt, input)
        else if (etape === 'marche' || etape === 'vue') {
          if (chute) auSol(dt)
          else {
            if (etape === 'vue') retient(dt, time, input)
            else marcher(dt, input, { max: w.porte ? 1.15 : MARCHE, mur: Math.max(w.s, but) })
            if (w.porte) { const n = Math.max(0, Math.abs(w.a) - 0.15) * 1.5 + Math.max(0, Math.abs(w.va) - 0.75) * 0.35; if (n > 0) { w.niveau -= n * dt * (w.couvert ? 0.1 : 1); w.goutte = (w.goutte || 0) - dt; if (w.goutte < 0) { w.goutte = 0.3; renverse(0.021) } } }
            if (etape === 'marche' && w.grace <= 0 && tombeur() && Math.abs(w.a) > limite()) tomber()
          }
          rencontres(dt, time, input)
          if (etape !== 'dehors') peint(dt, time)
          if (etape === 'marche' && !texte && !chute) {
            const o = obstacles.find((x) => w.s > x.s - 2.6 && w.s < x.s)
            if (o && !fait.has('sait' + (o.dur ? 1 : 2)) ) st.invite(st.touche(), c.gestes.salue, !!input.held)
            else if (w.s < 9) texte = 'Avance, arrête-toi : à l’arrêt, la pile se redresse.'
            for (const x of obstacles) if (w.s > x.s + 0.6 && !x.coups) fait.add('sait' + (x.dur ? (x.porte > 0 ? 1 : 0) : 2))
          }
        } else if (etape === 'politesse') {
          politesse(dt, time, input)
          if (duel.etat === 'attend') st.invite(st.touche(), c.gestes.reste, !!input.held)
          else if (duel.etat === 'tient') texte = 'Garde le salut. Penche du côté opposé à la chute.'
          peint(dt, time)
        }
        if (etape === 'dehors' && !st.filming && !fini) dehors(dt, time)
        if (etape === 'draps' && linge.fini && !fini) { voile.vers(1, 1.6); fini = false; if (une('noir', true)) st.after(0.8, () => (fini = true)) }
        // Hidden, but never far from the eye.
        const cache_ = etape === 'habille' && habits.dedans ? habits.ici() : etape === 'draps' ? linge.ici() : null
        if (cache_) Object.assign(ici, cache_)
        vue_.visible = !!cache_ && !film
        autrePas(dt, time)
        tanePas(dt)
        if (etape === 'marche' || etape === 'vue' || etape === 'politesse' || (etape === 'dehors' && lui.root.visible)) montre(false)
        st.place(O.x + ici.x, O.z + ici.z, ici.yaw, O.y + ici.y)
        if (fini) { run.butin = ['chaise', 'assiette', 'encrier']; return { done: true } }
        if (film) { voile.suit(film.view.from); return st.cine(film) }
        const view = cadre(dt), vers_ = c.buts[etape === 'habille' ? (habits.etape === 'fouille' ? 'fouille' : 'dessous') : etape === 'draps' ? linge.etape : etape]
        voile.suit(view.from)
        return { hold: true, view, text: texte, ...(vers_ && { goal: vers_ }), ...(w.porte && { meter: clamp((w.niveau - 0.4) / 0.6) }) }
      },
      clear() {
        for (const a of [takeru, setsu]) a.pose.cou = null
        tane.pose.carry = null
        portee.traverse((o) => o.isMesh && o.geometry.dispose())
        gauche.dispose()
        droite.dispose()
        vue_.traverse((o) => o.isMesh && o.geometry.dispose())
        habits.dispose()
        linge.dispose()
        lui.dispose()
        autre.dispose()
        ciel.dispose()
        lum.clear()
        q.dispose()
        st.clear()
        void lune
      },
    }
  },
}
