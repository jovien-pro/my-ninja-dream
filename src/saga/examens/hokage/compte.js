import './ici.js'
import { PI, V, clamp, group } from '../../../geo.js'
import { plateau } from '../outils/plateau.js'
import { lumieres } from '../outils/lumieres.js'
import { scene, de, vers, doux } from '../outils/scene.js'
import { heure } from '../outils/heure.js'
import { cortege, allongees } from '../outils/cortege.js'
import { prets } from '../outils/gradins.js'
import { rumeur } from '../outils/rumeur.js'
import { noir } from '../chunin/pince.js'
import { avenue, ADRESSES, NUIT, offrande, devant } from '../modeles/avenue.js'
import { barriere, guerite, camp } from '../modeles/porte.js'
import { cri } from '../modeles/decor.js'
import { lampe } from '../modeles/lampe.js'
import { main } from '../modeles/main.js'
import { poule } from '../modeles/poule.js'
import { air as AIR, neuvieme } from '../modeles/enfants.js'
import { cris } from '../textes/hokage.js'
import { G } from './porte.js'

// « Un, deux, trois. » The first game of the first exam, from the other side. The
// one who counts wants to lose. Nobody comes while one looks, so the whole thing is
// to take one's time, and in the end not to turn round at all.
const c = cris.compte, { sin, cos, min, max, exp, abs, hypot, floor } = Math
const E = (n) => 'examen.' + n, BETE = 'examens.caporal', HI = 'examens.hisao', Z = 'zenroku', KM = E('koma')
const H = { x: 0.1, z: 122.6 }, OEIL = 1.5, CINQ = 5
// How far the first of them has come, look after look.
const FRONT = [88, 100.5, 107.5, 113, 116.6, 118.2], COMBIEN = [0, 3, 22, 80, 170, 262]
// Who stands in front, from which look on, where, and how they were caught.
const GENS = [
  { id: HI, des: 1, x: 1.5, d: -14, pose: 'statue3' }, { id: 'coeur.tane', des: 1, x: -2.1, d: 1.6, pose: 'statue1' },
  { id: E('piro'), des: 2, x: -0.8, d: 0, pose: 'equilibre', fuit: [2, 4] }, { id: E('daigo'), des: 2, x: 1.9, d: 0.8, pose: 'statue0' }, { id: E('toki'), des: 2, x: -2.9, d: 0.5, pose: 'statue3' },
  { id: E('moko'), des: 2, x: 0.6, d: 1.9, pose: 'statue1' }, { id: E('kobo'), des: 3, x: 3.1, d: 0.1, pose: 'statue4', fuit: [3, 4] }, { id: E('yatsu'), des: 3, x: -1.7, d: 1.4, pose: 'statue0', fuit: [4] },
  { id: E('gonta'), des: 3, x: 2.7, d: 2.6, pose: 'tient', fuit: [3] }, { id: 'gorobei', des: 3, x: -3.6, d: 2.5, pose: 'statue4' }, { id: E('setsu'), des: 3, x: -2.4, d: 3.4, pose: 'statue3' },
  { id: E('ritsu'), des: 3, x: 1.0, d: 3.2, pose: 'statue2' }, { id: 'kaede', des: 4, x: -0.5, d: 2.9, pose: 'statue1' },
]

export default {
  id: 'compte',
  name: 'Un, deux, trois',
  goal: c.but,
  start(ctx) {
    ctx.hour?.(2)
    const st = plateau(ctx, 'compte', { rayon: 110, passants: false, cacher: ['genjiro'], garde: [G, Z, ...GENS.map((q) => q.id)], vide: { x: [-14, 14], z: [70, 178] } })
    scene(st)
    const { run, gens, mets, marche, tourne, plan, recit } = st, voile = noir(st), lum = st.add(lumieres(st.game.light, st.root)), rue = avenue(st.root, st.mat), bruit = rumeur()
    st.add({ clear: () => { rue.clear(); bruit.clear() } })
    heure(st, 2)
    voile.a(1)
    { const reste = st.add(barriere(st.root, st.mat)); reste.debris(); for (const i of [0, 1, 2, 3]) reste.morceau(i) }
    const coin = st.add(guerite(st.root, st.mat)), tentes = camp(st.root, st.mat)
    tentes.allume(1)
    lum.ajoute(coin.feu, { color: [1, 0.55, 0.24], power: 3.4, soft: 1.3, souffle: 0.16 })
    const sol = (x, z) => st.floor(x, z, 0.6), y0 = sol(H.x, H.z)

    // ------------------------------------------------ The village, row after row
    const places = []
    for (let r = 0; places.length < 262 && r < 40; r++) for (let k = 0; k < 9; k++) {
      const w = (j) => { const s = sin((r * 9 + k) * 12.99 + j * 78.2) * 43758.5; return s - floor(s) }, x = -4.1 + k * 1.03 + 0.5 * (w(1) - 0.5) + (r % 2) * 0.3, d = 4.2 + r * 1.28 + 0.5 * (w(2) - 0.5)
      if (abs(x) < 4.25) places.push({ x, y: 0, z: 0, d, yaw: PI + 0.24 * (w(3) - 0.5) })
    }
    const foule = st.add(cortege({ parent: st.root, game: st.game, places }))
    // Never on a crate, never past the tower.
    const place = (front) => (g) => { const z = front - g.d, y = sol(g.x, z); return z < 80.6 || y > 0.5 || (z > 96 && z < 97.4 && abs(g.x) > 3.6) ? null : { x: g.x, z, y } }
    const ombres = st.add(allongees(st.root, 26))
    const portes = rue.lots.filter((l) => l.a.i >= NUIT && !l.a.relais && l.a.g !== 'serrure' && l.a.z > 71), hesite = portes.find((l) => l.a.hesite)
    for (const l of rue.lots) if (l.a.i < NUIT) l.tel(!l.a.ferme); else if (l.a.g === 'serrure') { l.tel(true); for (let k = 0; k < 5; k++) rue.tourne(k) } else l.tel(false)
    rue.geste.k = rue.geste.but = 0
    { const l = rue.lots.find((q) => q.a.relais), p = devant(l.a, 1.3), o = offrande(st.root, st.mat, 'kaede'); o.position.set(p.x, sol(p.x, p.z), p.z); o.rotation.y = l.a.yaw; l.claire = true; st.add({ clear: () => o.removeFromParent() }) }
    { const s = rue.lots.find((l) => l.a.g === 'serrure').a, p = devant(s, 1.36, -0.3), o = offrande(st.root, st.mat, HI); o.position.set(p.x, sol(p.x, p.z), p.z); o.rotation.y = s.yaw; st.add({ clear: () => o.removeFromParent() }) }
    // The doors open while nobody looks. Only what one finds afterwards.
    function maisons(p) { portes.forEach((l, i) => { if (l !== hesite && !l.la && p >= 1.4 + (i / portes.length) * 3) { l.la = true; l.tel(true) } }) }

    // -------------------------------------------------- Those one knows by name
    const front = (p) => { const k = clamp(p, 0, CINQ), i = min(4, floor(k)); return FRONT[i] + (FRONT[i + 1] - FRONT[i]) * (k - i) }
    const tous = GENS.map((q) => ({ ...q, la: false, recule: 0, ecart: 0, t: 9, lampe: null })), lampes = group(st.root)
    const hen = st.add((() => { const p = poule(st.root, st.mat); p.root.visible = false; return { p, clear: () => p.root.removeFromParent() } })()).p
    const allume = (q) => { q.lampe ??= lampe(lampes, st.mat); q.main ??= V(); return q }
    // A lamp hangs from the fist, whatever the rest of the body is doing.
    function tiennent(dt, time) {
      for (const q of [...tous, vieux]) {
        const a = gens[q.id]
        if (!q.lampe) continue
        q.lampe.visible = q.la && !!a?.visible
        if (!q.la || !a) continue
        const h = (a.body?.eye ?? 1.45) * (q.haut ? 1.02 : 0.74), s = min(1, h), p = de({ ...a.p, yaw: a.yaw }, 0.36 * s, 0.25 * s, h)
        const bat = q.bouge ? 0.16 * sin(time * 9) : 0
        q.main.set(p.x, p.y, p.z)
        st.root.localToWorld(q.main)
        a.pose.reach = [{ hand: 1, point: q.main, w: 1, pole: [0.6, -0.8, 0.1] }]
        q.lampe.position.set(p.x, p.y, p.z)
        q.lampe.rotation.set(0.05 * sin(time * 1.6 + q.x) + bat, a.yaw, bat * 0.7, 'YXZ')
        q.lampe.scale.setScalar(q === vise ? 1.24 + 0.05 * sin(time * 9) : 1)
      }
    }
    // Sixty years old, and he has never once lost at this game.
    const vieux = { id: Z, des: 3, x: -3.3, z: 0, la: false, retard: 0, pas: 0, pris: 0, lampe: null }
    const BUT_V = { x: -0.3, z: H.z - 3.1 }

    // ------------------------------------------------------------------ What one sees
    const mains = group(st.vue), paires = [0, 1].map((k) => { const m = main(mains, st.mat, { gauche: !k, bras: 0.5, manche: 0x3b4f78, bord: 0xd9a441, taille: 1.15 }); m.pose('paume'); return m })
    const doigt = main(group(st.vue), st.mat, { bras: 0.6, manche: 0x3b4f78, bord: 0xd9a441 })
    doigt.pose('pointe')
    mains.visible = doigt.root.visible = false
    const mots = st.add(cri(st.root, { x: H.x, y: y0 + 0.3, z: H.z + 3.1, h: 0.8 }))
    // Said low, towards the ground: that is where the words fall.
    mots.root.rotation.set(-1.05, PI, 0, 'YXZ')
    let p = clamp(run.compte5 || 0, 0, CINQ), etape = 'noir', u = 0, mot = -1, t0 = 0, vise = null, ax = 0, tour = 0, k1 = 0, doigtK = 0, suivi = null, der = null, but = '', silence = 0, ferme = false, fini = false, secousse = 0, pousse = 0, plein = 0, chuts = 0, vus = false, part = false, regards = 0, fin = 0, reste = 0
    const va = (e) => { etape = e; u = 0 }, joue = (plans, f) => { va('film'); recit.tais(); mains.visible = doigt.root.visible = false; st.masque(false); return st.film(plans, f) }
    const nom = () => ctx.save?.name || 'Toi'

    // Everybody where this look finds them.
    function range(q = p) {
      const n = floor(q + 1e-6), z = front(q), i = min(CINQ, floor(q))
      // The first time there are two lamps, and that is all.
      foule.pose(q < 1 ? 0 : Math.round(COMBIEN[i] + ((COMBIEN[i + 1] ?? COMBIEN[i]) - COMBIEN[i]) * (q - i)), place(z), 1.2)
      for (const g of tous) {
        g.la = n >= g.des || (n + 1 >= g.des && q > 0.45 && g.des === 1)
        if (!g.la) continue
        allume(g)
        const zz = g.id === HI ? max(z + g.d * (1 - min(1, q / 3)), 103.4) : z - g.d - g.recule
        g.recule = max(0, g.recule - 2)
        mets(g.id, { x: g.x, y: sol(g.x, zz), z: zz }, vers({ x: g.x, z: zz }, { x: g.x * 0.6, z: H.z + 6 }), g.pose).mood('calme')
        g.bouge = false
        g.fini = !g.fuit?.includes(n)
        g.t = 0
      }
      if (n >= 3) {
        const r = gens[E('ritsu')], b = gens[BETE]
        hen.root.visible = true
        hen.root.position.set(r.p.x + 0.7, r.p.y, r.p.z + 0.5)
        hen.root.rotation.y = PI
        const bz = z + 0.5
        mets(BETE, { x: 0.7, y: sol(0.7, bz), z: bz }, PI + 0.2)
        if (!b) st.bell(123)
        vieux.la = true
        allume(vieux)
        vieux.z = vieux.z ? min(vieux.z + 0.6, BUT_V.z) : z - 1.2
        if (!gens[Z]) vieux.x = -3.3
        mets(Z, { x: vieux.x, y: sol(vieux.x, vieux.z), z: vieux.z }, vers(vieux, H), 'statue3').mood('calme')
        vieux.fige = true
        vieux.libre = 0
      }
      maisons(q)
    }

    // --------------------------------------------------------------------- Counting
    function compte() {
      run.compte5 = p
      vise = null
      mot = -1
      t0 = 0
      pousse = 0
      va('compte')
      but = c.but
      st.masque(true)
      mains.visible = true
      doigt.root.visible = false
      // The last time, there is nobody left who has not come.
      if (p >= CINQ - 0.001) plein = 1
    }
    // How long this count has lasted, once one has begun. Beyond that nobody dares.
    const elan = () => clamp(pousse / 3.4)
    function dit() {
      mot++
      if (plein && mot === 3) return silencieux()
      const w = c.mots[mot].replace('{nom}', nom())
      mots.dit(w, { size: 0.9 + 0.12 * mot, life: 1.1, color: mot === 3 ? '#ffb347' : '#fff3d2' })
      st.bell([262, 294, 330, 392][mot])
      if (mot < 3) return
      vus = false
      va('volte')
    }
    // Half turned already: this is where they have got to.
    function surprend() {
      vus = true
      ax = tour = 0
      p = min(CINQ, p + 0.5 + 0.75 * elan())
      regards++
      range()
      but = c.but2
      reste = p < 2 ? 3.4 : 6.6
      st.bell(466)
      bruit.retient?.()
    }

    // --------------------------------------------------------------------- Pointing
    const angle = (q) => { const d = vers(H, q) - ax; return Math.atan2(sin(d), cos(d)) }
    function montre() {
      doigtK = 1
      doigt.root.visible = true
      const q = vise
      if (!q) return
      st.bell(q === vieux ? (vieux.fige ? 131 : 587) : q.bouge ? 587 : 131)
      const a = gens[q.id]
      if (q === vieux) {
        if (vieux.fige) return a.gesture('non')
        // All the way back, with his hands behind him, as if it had been his idea.
        vieux.pris++
        vieux.libre = -9
        run.pris5 = (run.pris5 || 0) + 1
        const z = max(front(p) - 3.4, 90)
        a.mood('colère')
        a.gesture('aie')
        marche(Z, { x: -3.3, z }, 2.1, () => { vieux.x = -3.3; vieux.z = z; tourne(Z, vers(a.p, H)); vieux.fige = true; vieux.libre = 0 })
        reste = max(reste, u + 3.4)
        return
      }
      if (!q.bouge) return a.gesture('non')
      q.bouge = false
      q.fini = true
      run.pris5 = (run.pris5 || 0) + 1
      a.mood('colère')
      a.gesture('aie')
      const z = a.p.z - 3
      q.recule = 3
      st.after(0.55, () => marche(q.id, { x: q.x, z }, 1.9, () => { tourne(q.id, vers(a.p, H)); a.pose_('statue3') }))
      reste = max(reste, u + 2.6)
    }
    function trichent(dt) {
      // One foot in the air is a long time.
      for (const q of tous) {
        if (!q.la) continue
        q.t += dt
        if (q.fini || q.bouge || q.t < 0.9 + 0.8 * abs(q.x % 1)) continue
        q.bouge = true
        gens[q.id].pose_('equilibre')
      }
      if (!vieux.la || vieux.libre < 0) return
      // He walks as long as one looks at somebody else.
      const a = gens[Z], loin = abs(angle(a.p)) > 0.2, d = hypot(BUT_V.x - a.p.x, BUT_V.z - a.p.z)
      vieux.libre = loin && d > 0.3 ? vieux.libre + dt : max(0, min(0.34, vieux.libre) - dt)
      const va_ = d > 0.12 && (loin ? vieux.libre > 0.35 : !vieux.fige && vieux.libre > 0)
      if (va_) {
        if (vieux.fige) { a.pose_(null); vieux.fige = false }
        const s = min(d, 1.7 * dt), x = a.p.x + ((BUT_V.x - a.p.x) / d) * s, z = a.p.z + ((BUT_V.z - a.p.z) / d) * s
        a.tenu = { x, z, y: sol(x, z), yaw: vers(a.p, BUT_V), speed: 1.7 }
      } else if (!vieux.fige) {
        vieux.fige = true
        a.tenu = { ...a.tenu, yaw: vers(a.p, H), speed: 0 }
        a.pose_(['statue1', 'statue0', 'statue4', 'statue2'][vieux.pas++ % 4])
        st.bell(196)
      }
      vieux.x = a.p.x
      vieux.z = a.p.z
    }

    // ------------------------------------------------------ The time one does not look
    function silencieux() {
      va('silence')
      fin = st.calme ? 5.5 : 7.6
      but = c.reste
      mots.tait()
      bruit.retient?.()
      range(CINQ)
      // Now they really are right behind.
      ombres.liste.forEach((o, i) => ombrage(i, 1))
    }
    function huit() {
      va('huit')
      secousse = 1
      mets(KM, { x: H.x + 0.34, z: H.z - 0.52 }, vers({ x: H.x + 0.34, z: H.z - 0.52 }, H), null).mood('joie')
      gens[KM].mood('joie')
      st.say(KM, c.huit, { urgent: true })
      st.bell(AIR[7])
      but = ''
    }
    function ombrage(i, k) {
      const w = (j) => { const s = sin(i * 31.7 + j * 9.1) * 43758.5; return s - floor(s) }, cote = i ? (i % 2 ? 1 : -1) * (0.55 + floor((i - 1) / 2) * 0.36 + 0.2 * w(1)) : 0
      ombres.pose(i, { x: H.x + cote, y: y0, z: H.z + (i ? -0.5 + 0.4 * w(2) : 0.12), a: cote * 0.075, l: i ? 3.6 + 3.2 * w(3) : 4.4, k })
    }

    // ------------------------------------------------------------------------ The shots
    const pt = (x, y, z) => ({ x, y, z }), vif = (l, cam, extra) => plan(l, { ...cam, ...extra })
    const gp = { x: -1.05, z: 123.7 }, gd = { ...gp, y: 0, yaw: vers(gp, H) }, hd = { ...H, y: y0, yaw: vers(H, gp) }
    const lui = (s = 1, d = 1.6) => ({ from: de(gd, d, 0.55 * s, 1.5), from2: de(gd, d - 0.14, 0.5 * s, 1.48), to: de(gd, 0, 0.04 * s, 1.36), fov: 35 })
    const moi = (s = 1, d = 1.6) => ({ from: de(hd, d, 0.6 * s, 1.52), from2: de(hd, d - 0.12, 0.55 * s, 1.5), to: de(hd, 0, 0.05 * s, 1.38), fov: 35 })
    function ouverture() {
      const l = c.ouvre
      st.place(H.x, H.z, hd.yaw, y0)
      mets(G, gp, gd.yaw, 'bras').mood('calme')
      voile.vers(0, 1)
      joue([
        // The street first, once more: nobody in it.
        vif(null, { from: pt(0.9, 1.9, 125.6), from2: pt(0.7, 1.8, 125.2), to: pt(0, 1.2, 110) }, { fov: 44, seconds: 2.4 }),
        vif(l[0], lui(1), { plus: 0.6 }), vif(l[1], moi(-1)),
      ], () => {
        // The rest is learned the way he learned it: by losing. He cheats, of course.
        va('lecon')
        lec = 'dit'
        appris = true
        st.masque(true)
        mets(G, { x: -1.15, y: 0, z: 120.1 }, 0.1, 'bras')
        ax = 0.1
        // However fast one has skipped what came before, one hears him with one's eyes open.
        voile.vers(0, 0.3)
        st.after(0.45, () => recit.dis(l.slice(2, 4), () => { lec = 'dos'; but = c.butDos }, [null, () => tourne(G, vers(gens[G].p, H), 5)]))
      })
    }
    // Where he is found, look after look, and in what state.
    const CACHES = [{ x: 1.75, z: 118.7, pose: 'statue1', dit: [4, 6] }, { x: -0.95, z: 121.05, pose: 'statue4', dit: [6, 7] }]
    let lec = '', lecN = 0, lecK = 0, lecT = 0, appris = false, bouge = false, levK = 0
    function lecon(dt, input) {
      const x = clamp(input.x || 0, -1, 1), tient = lec === 'dos' && input.held
      tour += (x - tour) * (1 - exp(-dt * 9))
      if (lecK < 0.3) ax = clamp(ax - tour * dt * 1.25, -0.8, 0.8)
      const avant = lecK
      lecK = clamp(lecK + (tient ? dt / 0.45 : -dt / 0.4))
      if (lec === 'dos') {
        if (lecK > 0.95 && !bouge) {
          // Slippers on gravel, quicker than one would think.
          if (floor((lecT + dt) / 0.27) > floor(lecT / 0.27)) bruit.sable?.(0.32)
          lecT += dt
          if (lecT > 1.15) { const q = CACHES[lecN]; bouge = true; mets(G, { x: q.x, y: sol(q.x, q.z), z: q.z }, vers(q, H), q.pose).mood(lecN ? 'ruse' : 'calme'); st.bell(196) }
        }
        st.invite(st.touche(), bouge ? c.regarde : c.dos)
        if (bouge && lecK < 0.05 && avant >= 0.05) { lec = 'cherche'; but = c.cherche }
      } else if (lec === 'cherche' && abs(angle(gens[G].p)) < 0.13) {
        const { dit: [i, j] } = CACHES[lecN++]
        st.bell(587)
        lec = 'dit'
        but = ''
        bouge = false
        lecT = 0
        recit.dis(c.ouvre.slice(i, j), () => { lec = lecN < CACHES.length ? 'dos' : 'fin'; but = lec === 'dos' ? c.butDos : '' })
      } else if (lec === 'fin') {
        st.invite(st.touche(), c.leur)
        if (input.pressed) commence()
      }
    }
    function commence() {
      st.place(H.x, H.z, PI, y0)
      // He goes and sits by his fire, with his back to the street. He does not look either.
      st.after(appris ? 0.24 : 0, () => mets(G, { ...coin.siege, y: 0 }, coin.siege.yaw, 'siege').mood('calme'))
      for (let i = 0; i < 26; i++) ombrage(i, 0)
      ombres.liste[0].but = 0.0001
      compte()
    }
    let fete = null
    function image() {
      foule.respire = true
      foule.leve(null)
      for (const q of tous) if (q.la) { mets(q.id, { ...gens[q.id].p }, vers(gens[q.id].p, H), null).mood('joie'); q.bouge = false }
      mets(Z, { x: BUT_V.x - 0.9, z: BUT_V.z }, vers(BUT_V, H), 'bras').mood('ruse')
      vieux.la = true
      allume(vieux)
      ombres.tout(0)
      const notes = [...AIR.slice(0, 7)]
      joue([
        // A small hand, on the back of whoever was counting.
        vif(null, { from: pt(H.x + 2.0, 0.95, H.z + 0.5), from2: pt(H.x + 1.8, 0.95, H.z + 0.4), to: pt(H.x + 0.1, 0.86, H.z - 0.25) }, { fov: 34, seconds: 3.2, start: () => { st.place(H.x, H.z, PI, y0); const m = V(); m.set(H.x + 0.08, y0 + 0.98, H.z - 0.2); st.root.localToWorld(m); gens[KM].pose.reach = [{ hand: 0, point: m, w: 1, pole: [-0.5, -0.8, 0.2] }] } }),
      ], () => {
        // The whole street, and nobody runs away any more. One raises a hand.
        va('leve')
        levK = 0
        gens[KM].pose.reach = null
        doigt.pose('paume')
        st.masque(true)
        bruit.soupir?.()
      })
      fete = () => joue([
        vif(null, { from: pt(0.4, 2.3, 126.4), from2: pt(0.9, 12.6, 128.6), to: pt(0, 1.2, 116), to2: pt(0, 1.4, 101) }, { fov: 50, seconds: st.calme ? 6 : 8.4, start: () => {
          st.place(H.x, H.z, 0, y0)
          notes.forEach((f, i) => st.after(1 + i * 0.62, () => st.bell(f)))
          st.after(0.3, () => foule.leve({ x: H.x, z: H.z }))
          for (const q of tous) q.haut = true
          vieux.haut = true
        } }),
        // The one that only half opened. It has the last note.
        ...(hesite ? [vif(null, { from: devant(hesite.a, 5.2, 1.6, 2.7), from2: devant(hesite.a, 4.6, 1.3, 2.45), to: devant(hesite.a, 0.2, 0, 1.0) }, { fov: 38, seconds: 4.6, start: () => { hesite.surLampe = () => { st.bell(neuvieme * 2); st.bell(neuvieme) }; st.after(0.7, () => hesite.ouvre({ vite: 0.6 })) } })] : []),
        // And the other side of the gate.
        vif(null, { from: pt(0.5, 3.1, 115.6), from2: pt(0.4, 4.4, 114.2), to: pt(0, 2.0, 130), to2: pt(0, 3.2, 146) }, { fov: 48, seconds: 3.8 }),
        vif(null, { from: de({ ...H, y: y0, yaw: 0 }, 1.9, 0.5, 1.5), from2: de({ ...H, y: y0, yaw: 0 }, 1.6, 0.42, 1.48), to: de({ ...H, y: y0, yaw: 0 }, 0, 0.05, 1.36) }, { fov: 36, seconds: 3.6 }),
      ], () => { va('sort'); silence = 0 })
    }

    st.etat = () => ({ etape, p: +p.toFixed(2), mot, vise: vise?.id ?? '-', ax: +ax.toFixed(2), pris: run.pris5 || 0, vieux: vieux.z ? +vieux.z.toFixed(1) : '-' })
    st.aide = () => {
      if (etape === 'compte') return { act: t0 > 1.15 || (mot < 0 && u > 0.7 && Math.random() < 0.5) }
      if (etape === 'lecon') { const d = lec === 'cherche' ? angle(gens[G].p) : 0; return { ...(lec === 'dos' && !bouge && { hold: true, act: true }), ...(lec === 'fin' && { act: Math.random() < 0.3 }), x: abs(d) < 0.05 ? 0 : -Math.sign(d) * min(1, abs(d) * 5) } }
      if (etape === 'leve') return u > 0.8 ? { hold: true, act: true } : {}
      if (etape === 'huit') return { act: u > 1.8 && Math.random() < 0.5 }
      if (etape !== 'regarde') return {}
      const q = tous.find((g) => g.la && g.bouge)
      if (!q) return {}
      const d = angle(gens[q.id].p)
      return { x: abs(d) < 0.03 ? 0 : -Math.sign(d) * min(1, abs(d) * 5), act: vise === q && Math.random() < 0.5 }
    }
    if (p > 0) { voile.vers(0, 1); st.place(H.x, H.z, PI, y0); range(); commence() } else ouverture()

    const lueur = lum.ajoute(() => ({ x: H.x + 0.3 * sin(u * 0.7), y: 2.1, z: H.z - 1.8 }), { power: 0.01, soft: 2.2, souffle: 0.1 })
    return {
      update(dt, time, input = {}) {
        u += dt
        silence += dt
        // The film starts with the picture it is asked for, not one later.
        if (part) { part = false; image() }
        const film = st.update(dt, time, input)
        recit.update(dt)
        prets(5)
        rue.update(dt, time, H)
        tiennent(dt, time)
        hen.pose(time, dt, 0, null)
        bruit.update(dt, etape === 'compte' ? 0.05 + 0.5 * elan() * min(1, p / 2 + 0.2) : etape === 'silence' ? 0.02 : 0)
        paires.forEach((m) => m.update(dt, time))
        doigt.update(dt, time)
        // Their light reaches the gate before they do.
        const avant = etape === 'compte' || etape === 'volte' ? clamp((p + elan()) / 6) : etape === 'silence' || etape === 'huit' ? 1 : etape === 'regarde' ? p / 6 : 0.8
        lueur.power += (0.01 + 9 * avant ** 1.6 - lueur.power) * (1 - exp(-dt * 2))
        if (film) { der = film.view; voile.suit(der?.from ?? H); return st.cine(film) }
        if (fini) return { done: true }
        if (etape === 'sort') {
          voile.suit(der?.from ?? H)
          if (silence > 0.3 && !ferme) { ferme = true; voile.vers(1, 1.4) }
          if (silence > 2.1) fini = true
          return { hold: true, view: der, goal: '', text: '' }
        }

        secousse = max(0, secousse - dt * 1.8)
        doigtK = max(0, doigtK - dt * 1.3)
        // ------------------------------------------------------- From the inside
        const oeil = { x: H.x, y: y0 + OEIL + 0.006 * sin(time * 1.5), z: H.z }
        const dos = etape === 'regarde' ? 1 : etape === 'volte' ? doux(clamp((u - 0.35) / 0.42)) : etape === 'compte' ? 1 - doux(clamp(u / 0.5)) : 0, leve = etape === 'silence' ? doux((u - 1) / 3) : etape === 'huit' ? 1 : 0
        k1 = etape === 'lecon' ? 1 - doux(lecK) : etape === 'leve' ? 1 : etape === 'compte' && !regards && !appris ? 0 : dos
        // Facing the gate, one looks at the ground; facing the street, straight ahead.
        const yaw = PI * (1 - k1) + (k1 > 0.99 ? ax : ax * k1), plonge = (0.5 - 0.36 * leve) * (1 - k1) + 0.035 * k1, r = 5
        der = { from: oeil, to: { x: oeil.x - sin(yaw) * cos(plonge) * r, y: oeil.y - sin(plonge) * r + 0.12 * secousse * sin(time * 34), z: oeil.z - cos(yaw) * cos(plonge) * r }, fov: etape === 'lecon' || (appris && !regards) || etape === 'leve' ? 52 : 52 - (52 - min(50, 27 + 4.6 * p)) * k1 }
        if (secousse) der.to.z += 0.5 * secousse
        st.tiens(der, 52)
        voile.suit(oeil)
        // Two hands in front of one's own eyes: they come up from below.
        const couvre = etape === 'compte' ? doux(clamp((u - 0.3) / 0.45)) : etape === 'volte' ? 1 - doux(clamp(u / 0.35)) : etape === 'silence' ? 1 - 0.75 * doux(clamp((u - 0.6) / 1.4)) : 0
        mains.visible = couvre > 0.02
        paires.forEach((m, k) => { const s = k ? 1 : -1; m.root.position.set(s * (0.15 + 0.06 * (1 - couvre)), -0.015 - 0.42 * (1 - couvre) + 0.004 * sin(time * 1.5 + k), -0.225 - 0.014 * k); m.root.rotation.set(-1.4, PI, s * 0.62, 'ZXY') })
        doigt.root.visible = doigtK > 0.02
        const g1 = doux(clamp(doigtK * 2.2))
        doigt.root.position.set(0.17 - 0.03 * g1, -0.42 + 0.27 * g1, -0.36)
        doigt.root.rotation.set(0.16, 0.2, 0.05, 'YXZ')

        if (etape === 'lecon') { lecon(dt, input); return { hold: true, view: der, goal: but, text: '' } }
        if (etape === 'leve') {
          const avant = levK
          levK = clamp(levK + (input.held && u > 0.5 ? dt / 2.1 : -dt * 0.6))
          if (floor(levK * 7) > floor(avant * 7)) st.bell(AIR[min(6, floor(levK * 7) - 1)])
          const e = doux(levK)
          doigt.root.visible = levK > 0.01
          doigt.root.position.set(0.17 - 0.02 * e, -0.5 + 0.5 * e, -0.44)
          doigt.root.rotation.set(0.5 + 0.8 * e, -0.12, 0.06, 'YXZ')
          st.invite(st.touche(), c.lever)
          if (levK >= 1) fete()
          return { hold: true, view: der, goal: '', text: '', meter: levK || undefined }
        }
        if (etape === 'compte') {
          t0 = mot < 0 ? 0 : t0 + dt
          if (mot >= 0 && t0 < 1.6) pousse += dt
          // The more of them there are, the more of them the ground knows about.
          const n = 1 + floor((p + 1.25 * elan()) * 4.2)
          ombres.liste.forEach((o, i) => { if (i < n) o.but = i ? clamp((p + 1.25 * elan()) * 4.2 - i + 1) * (0.35 + 0.13 * p) : 0.6 + 0.08 * p })
          if (mot >= 0 && Math.random() < dt * (1 + 5 * elan()) * min(1.4, 0.4 + p / 3)) bruit.craque?.(0.12 + 0.1 * p)
          // After « trois », the last time, there is nothing more to say.
          const tenu = plein && mot === 2
          if (tenu ? t0 > 1.5 : input.pressed && u > 0.55 && (mot < 0 || t0 > 0.18)) dit()
          if (etape === 'compte' && !tenu) st.invite(st.touche(), c.mots[min(3, mot + 1)].replace('{nom}', nom()))
          return { hold: true, view: der, goal: but, meter: plein ? undefined : elan(), text: plein ? (mot < 0 ? c.dernier : '') : p < 2.5 ? c.lent : '' }
        }
        if (etape === 'volte') {
          if (!vus && u > 0.4) surprend()
          if (u > 0.8) va('regarde')
          return { hold: true, view: der, goal: but, text: '' }
        }
        if (etape === 'regarde') {
          const x = clamp((input.x || 0) + 0, -1, 1)
          tour += (x - tour) * (1 - exp(-dt * 9))
          ax = clamp(ax - tour * dt * 1.25, -0.62, 0.62)
          trichent(dt)
          // Whoever stands in the middle of one's eye.
          let m = null, v = 0.105
          for (const q of [...tous, vieux]) if (q.la) { const e = abs(angle(gens[q.id].p)) * (q.bouge || (q === vieux && !vieux.fige) ? 0.5 : 1); if (e < v) { v = e; m = q } }
          vise = m
          const libre = !tous.some((q) => q.la && !q.fini)
          if (input.pressed && u > 0.5) { if (vise) montre(); else if (u > 1.1) return retour() }
          if (u > reste || (libre && u > 3.4 && u > reste - 2.6)) return retour()
          st.invite(st.touche(), vise ? c.montre : c.tourne)
          return { hold: true, view: der, goal: but, text: '' }
        }
        if (etape === 'silence') {
          // One hears them not breathing.
          if (input.pressed && chuts < 3 && u > 0.6) { chuts++; fin += 1.1; bruit.chut?.(0.7); mots.dit('chut', { size: 0.7, life: 0.9 }) }
          for (const s of [1.6, 3.4, 5.2]) if (u - dt < s && u >= s) st.bell(55)
          if (u > fin) huit()
          return { hold: true, view: der, goal: but, text: '' }
        }
        if (etape === 'huit') {
          if (u > 1.5) st.invite(st.touche(), c.ouvre_)
          if ((u > 1.6 && input.pressed) || u > 9) part = true
          return { hold: true, view: der, goal: '', text: '' }
        }
        return { hold: true, view: der, goal: '', text: '' }
        function retour() { compte(); return { hold: true, view: der, goal: but, text: '' } }
      },
      clear() { for (const a of Object.values(gens)) { a.pose.carry = null; a.pose.reach = null } st.clear() },
    }
  },
}
