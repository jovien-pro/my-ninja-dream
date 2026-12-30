import { acte } from '../theatre.js'
import { C, CHEFS, NORD, SUD, TENTE, bannieres, compagnon, gombei, laMarmite, laTente, lesTambours } from './lieu.js'
import { R, manche as regles } from './manches.js'

// 5. The generals. A fishmonger and a schoolteacher, against you, in the middle
// of a hundred and thirty people who end up more interested in the soup.

export default acte({ sur: 'Au milieu de tout le monde', nom: 'Les chefs' }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard
  t.pose(C.x, C.z + 3.4, NORD)
  t.brise(0.5, 0.3, 0.9)
  bannieres(t, 0, 1, C.x + 22)
  bannieres(t, 1, 1, C.x - 22)
  lesTambours(t)
  laTente(t)
  // The ring of people: camp facing camp, two rows, the wounded further back.
  const public_ = []
  for (let i = 0; i < 112; i++) {
    const row = i < 52 ? 0 : 1, n = row ? 60 : 52, a = ((row ? i - 52 : i) / n) * 6.283 + 0.05 * rnd(), q = R + 1.5 + row * 1.25 + 0.3 * rnd(), x = C.x + q * Math.sin(a), z = C.z + q * Math.cos(a)
    const f = b.recrute({ camp: Math.sin(a) > 0 ? 0 : 1, x, z, yaw: Math.atan2(x - C.x, z - C.z), kit: rnd() < 0.55 ? 'libre' : undefined })
    f.etat = 'public'
    f.angle = a
    f.regard = { x: C.x, z: C.z }
    public_.push(f)
  }
  const G = gombei(t, C.x + 4, C.z + R + 1.2, NORD), oren = compagnon(t, 'oren', C.x - 3.2, C.z + R + 0.9, NORD), takeru = compagnon(t, 'takeru', C.x + 1.2, C.z + R + 0.7, NORD), rino = compagnon(t, 'rino', C.x + 2.4, C.z + R + 0.8, NORD)
  G.etat = 'public'
  let D = null, S = null, etape = 'film', manche = 0, tour = null, moi = 1, cri = 0, assises = 0, dit = 0, temps = 0, resultat = null, choix = null
  const monte = (dx = -1.3, sx = 1.3, z = -2.4) => {
    D?.clear?.()
    S?.clear?.()
    t.props.delete(D)
    t.props.delete(S)
    D = compagnon(t, CHEFS.dojima, C.x + dx, C.z + z, SUD)
    S = compagnon(t, CHEFS.sadae, C.x + sx, C.z + z, SUD)
  }
  const demonte = () => { for (const a of [D, S]) a?.clear?.(), t.props.delete(a); D = S = null }
  monte()
  // A wave of raised arms, starting on one side.
  function ola(camp = null, part = 0.7, name = 'acclame') {
    for (const f of public_) if (f.etat === 'public' && f.fige <= 0 && (camp === null || f.camp === camp) && rnd() < part) t.apres(0.6 * rnd() + 0.18 * Math.abs(Math.sin(f.angle)), () => { if (f.etat === 'public' && f.fige <= 0) b.joue(f, name, { fade: 0.15 }) })
  }
  const face = { de: [C.x + 0.5, 1.55, C.z + 2.2], vers: [C.x, 1.4, C.z - 2.4], fov: 38 }
  t.foule(0.5)
  // Beaten in the second round, one starts again with the second round: the first
  // one is won, everybody saw it.
  if (run.manche === 2) duel(2)
  else t.plan([
    { de: [C.x + 5.6, 2.4, C.z + 6.6], vers: [C.x, 1.05, C.z - 1], de2: [C.x + 3.8, 2, C.z + 5], fov: 48, s: 5.6, dur: true, dit: [[0.4, 'Dojima', 'Cinq cents pas en arrière, tout le monde ! Quatre cents ! Trois cents, dernier prix !']], quand: [[1, () => ola(null, 0.3)]] },
    { ...face, s: 7.6, dit: [[0.2, 'Sadae', 'Qu’on lève la main si on veut voir ces trois-là sortir du milieu.'], [4, 'Sadae', 'Baissez, Hajime. Votre avis, on le connaît.']], quand: [[2.2, () => ola(1, 0.4)], [3, () => { t.foule(0.2) }]] },
    { de: [C.x + 3.6, 1.5, C.z + R - 1.2], vers: [C.x + 1.7, 1.3, C.z + R + 0.8], fov: 38, s: 8.4, dit: [[0.2, 'takeru', 'Je prends le gros.'], [1.9, 'rino', 'Tu as le dos en deux. Assieds-toi. Tu as une chaise.'], [4.8, 'takeru', 'Elle est pas pour moi.'], [6.6, 'rino', 'Alors elle est pour qui ?']] },
    { ...face, de: [C.x - 0.4, 1.5, C.z + 1.8], s: 3.4, dit: [[0.2, 'Dojima', 'À deux contre un, c’est pas joli. Mais c’est frais du jour.']], quand: [[2.4, () => { t.foule(0.9); ola() }]] },
  ], () => duel(1))

  function duel(n) {
    manche = run.manche = n
    etape = 'duel'
    temps = 0
    resultat = null
    demonte()
    t.lentille()
    t.pose(C.x, C.z + 2.6, NORD)
    t.foule(0.8)
    t.dis(n === 1
      ? [['Sadae', 'Chacun son tour. Non, Dojima. Chacun son tour.'], ['Dojima', 'C’est mon tour !'], ['Gombei', 'Allez, le tablier ! …Ah non. Pardon. Lui, c’est contre.']]
      : [['Dojima', 'Cette fois on compte jusqu’à trois. Un !'], ['Sadae', 'Il est parti à un. Évidemment.'], ['Quelqu’un', 'Il reste de la soupe ?'], ['Quelqu’un d’autre', 'Passe ton bol. L’autre bol. Le tien est troué.']])
    moi = tour?.moi ?? moi
    tour = regles(n, moi, (force) => (cri = Math.max(cri, force)))
    ctx.fight(tour.foes, (won) => (resultat = !!won), { hp: tour.hp, terms: tour.terms })
  }
  // Two generals who hit each other: nobody had laughed for ten days.
  function rire() {
    etape = 'film'
    monte(-0.7, 0.75, -1.8)
    D.regarde(S)
    S.regarde(D)
    t.foule(0)
    t.pose(C.x, C.z + 2.8, NORD)
    t.plan([
      { de: [C.x + 0.3, 1.5, C.z + 1.6], vers: [C.x, 1.35, C.z - 1.8], fov: 36, s: 9.4, dit: [[0.3, 'Dojima', 'Vous m’avez mis un coup.'], [2.4, 'Sadae', 'Vous étiez dans ma phrase.'], [4.6, 'Dojima', 'Avec une règle !'], [6.2, 'Sadae', 'C’est un sabre. Il est gradué, c’est tout.']], quand: [[8.6, () => D.geste('non')]] },
      { de: [C.x - 1, 1.5, C.z - 3.4], vers: [C.x + 3.2, 1.2, C.z - R - 1.5], fov: 40, s: 6.4, quand: [[0.8, () => { const f = proche(0.35); b.joue(f, 'acclame', { fade: 0.2 }) }], [1.6, () => (t.foule(0.35), ola(1, 0.4))], [2.8, () => (t.foule(0.75), ola(0, 0.6))]], dit: [[0.5, 'Quelqu’un', 'Il est gradué.'], [2.3, 'Quelqu’un d’autre', 'Arrête. Arrête, j’ai mal aux côtes, je suis tombé dessus.']] },
      { de: [C.x + 0.15, 1.42, C.z + 0.95], vers: [C.x, 1.38, C.z - 1.8], fov: 38, s: 6.4, dit: [[0.3, 'Sadae', 'Ils rient. Dojima, ils rient de nous.'], [2.8, 'Dojima', 'Les miens rient de vous. Les vôtres rient de moi. C’est très différent.']], quand: [[5, () => [D, S].forEach((a) => a.regarde({ x: C.x, z: C.z + 3 }))]] },
    ], () => duel(2))
  }
  const proche = (a) => public_.filter((f) => f.etat === 'public').sort((p, q) => Math.abs(p.angle - Math.PI + a) - Math.abs(q.angle - Math.PI + a))[0] ?? public_[0]
  function fin() {
    etape = 'film'
    monte(-0.85, 0.85, -1.4)
    t.foule(0.12)
    t.pose(C.x, C.z + 1.6, NORD)
    t.plan([
      { de: [C.x - 0.9, 1.42, C.z + 1.9], vers: [C.x, 1.3, C.z - 1.4], fov: 38, s: 7.6, dit: [[0.4, 'Dojima', 'Pourquoi ils ne crient plus ?'], [2.6, 'Sadae', 'Ils mangent.'], [4.4, 'Dojima', 'On se bat pour eux et ils mangent ?']], quand: [[1.8, () => (D.regarde({ x: C.x - 5, z: C.z + 7 }), S.regarde({ x: C.x + 4, z: C.z + 7 }))]] },
      { de: [C.x + 5.2, 1.5, C.z - 5.4], vers: [C.x - 1, 0.8, C.z - R - 1.8], de2: [C.x + 3.6, 1.4, C.z - 5.9], fov: 42, s: 6.6, dur: true, dit: [[0.3, 'Quelqu’un', 'C’est quoi, ton métier ?'], [2.1, 'Quelqu’un d’autre', 'Lanterne. Je fais des lanternes. Et toi ?'], [4.4, 'Quelqu’un', 'Je les allume.']] },
    ], () => {
      etape = 'main'
      t.lentille()
      t.choix([
        { nom: 'S’asseoir par terre', note: 'devant eux' },
        { nom: 'Tendre la main', note: 'à Sadae' },
        null,
        { nom: 'Tendre la main', note: 'à Dojima' },
      ], (k) => {
        choix = run.chefs = ['assis', 'sadae', '', 'dojima'][k]
        const suite = {
          assis: [['Sadae', 'Qu’est-ce que vous faites ?'], ['hero', 'J’ai mal aux jambes.'], ['Dojima', '…Moi aussi. Depuis hier. J’osais pas le dire devant le personnel.']],
          sadae: [['Sadae', 'Merci. Vous avez de la terre sous les ongles, vous savez.'], ['Dojima', 'Et moi, je reste par terre ?'], ['Sadae', 'Levez la main, Dojima. Voilà. Maintenant demandez.']],
          dojima: [['Dojima', 'Ah. Merci. J’avais tout le poisson de la semaine dans ce genou.'], ['Sadae', 'Je me relève seule, je vous remercie. J’ai eu trente-deux élèves.'], ['Dojima', 'Prenez l’autre bras, Sadae. Je suis lourd, il en faut deux.']],
        }[choix]
        t.dis(suite, brule)
      })
    })
  }
  function brule() {
    etape = 'film'
    const x = C.x - 4, z = C.z - 17, pot = laMarmite(t, { x, z, yaw: 0.6 })
    // The lid leaves first, straight up, then everybody understands.
    const saute = () => {
      let u = 0
      const vol = { update(dt) {
        u += dt
        const h = 0.386 + 5.2 * u - 4.9 * u * u, lid = pot.couvercle
        if (h > 0.03) return lid.position.set(0.55 * u, h, 0.2 * u), lid.rotation.set(9 * u, 0, 5 * u)
        lid.position.y = 0.03
        lid.rotation.set(0.1, 0, 0)
        t.son.bois(2, 0.7)
        t.props.delete(vol)
      }, clear() {} }
      t.son.impact(0.6)
      if (pot.couvercle) t.props.add(vol)
    }
    t.plan([
      { de: [C.x + 0.8, 1.4, C.z - 4.4], vers: [C.x, 1.36, C.z - 1.4], fov: 36, s: 5.6, dit: [[0.3, 'Sadae', 'Dites-moi. Si tout le monde a un bol…'], [3, 'Sadae', '…qui surveille la marmite ?']], quand: [[2.8, () => S.regarde({ x, z })]] },
      { de: [x + 1.5, 0.75, z + 2.3], vers: [x, 0.62, z], de2: [x + 1.7, 0.95, z + 2.6], vers2: [x, 0.95, z], fov: 40, s: 2.2, dur: true, quand: [[0.7, saute], [0.75, () => t.dust.souffle(x, t.sol(x, z) + 0.4, z, { n: 10, r: 0.3, size: 0.7 })]] },
      { de: [C.x - 1, 2, C.z - 3.4], vers: [x + 1.6, 1.2, z], fov: 44, s: 6, quand: [[0, () => { oren.place(C.x - 0.7, C.z - 6.8, SUD); rino.place(C.x - 2.5, C.z - 6.2, NORD); const f = t.feu({ x0: C.x - 26, x1: C.x + 14, z0: C.z - 26, z1: C.z - 6, count: 300 }); f.force = 1; f.ligne = C.z - 20; f.marche = true; feu = f }], [0.3, () => t.son.souffle(3, 0.8)], [0.4, () => { for (let i = 0; i < 12; i++) t.dust.voile(x - 14 + 3 * i, t.sol(x, z), z - 2, 2, { n: 2, size: 5, life: 6, alpha: 0.5, colour: 0x4a4440 }) }]], dit: [[1, 'oren', 'Pardon. L’herbe brûle. Je crois que c’est la soupe.'], [4, 'rino', 'Le vent est au nord.']] },
      { de: [TENTE.x + 7, 1.7, TENTE.z - 6.4], vers: [TENTE.x, 1.4, TENTE.z], de2: [TENTE.x + 6, 1.6, TENTE.z - 5.6], fov: 44, s: 4.6, quand: [[0, () => { rino.place(TENTE.x + 5.6, TENTE.z - 4.6, SUD); rino.regarde({ x: TENTE.x + 7, z: TENTE.z - 6.4 }) }], [1.9, () => rino.va(TENTE.x + 1.8, TENTE.z - 2.2, 4.2)]], dit: [[0.3, 'rino', 'Et mes trente et un sont dans la tente.']] },
    ], () => (etape = 'fini'))
  }
  let feu = null

  return {
    get etat() { return { etape, manche, pv: tour?.pv ?? {}, moi: tour?.moi ?? moi, assises, choix } },
    watch(dt) {
      temps += dt
      cri = Math.max(0, cri - dt * 0.8)
      const calme = manche > 1 ? Math.max(0.12, 0.7 - temps / 60) : 0.55
      t.foule(Math.max(calme, cri))
      if (cri > 0.45 && b.time > dit) {
        dit = b.time + 1.3
        ola(null, manche > 1 ? 0.25 : 0.6)
      }
      // Round after round, somebody sits down with somebody else.
      if (manche > 1 && temps > 6 + assises * 1.1) {
        assises++
        const a = rnd() * 6.283, f = public_.filter((p) => p.etat === 'public').sort((p, q) => Math.abs(Math.sin((p.angle - a) / 2)) - Math.abs(Math.sin((q.angle - a) / 2)))
        for (const p of f.slice(0, 2)) b.depose(p), b.assied(p, { doux: true })
      }
    },
    update(dt) {
      if (etape === 'fini') return { done: true }
      if (feu?.marche) feu.ligne += dt * 0.5
      if (etape === 'duel') {
        if (resultat === false) return { failed: manche === 1 ? 'Dojima t’a relevé en deux fois. Il dit que tu fais le poids, mais pas le kilo.' : 'Sadae te tend un mouchoir et te demande de recommencer, proprement.' }
        if (resultat) {
          resultat = null
          t.foule(0.4)
          manche === 1 ? rire() : fin()
        }
        return { text: '' }
      }
      if (etape === 'main') return { hold: true, view: { from: haut([C.x + 0.4, 1.7, C.z + 3.2]), to: haut([C.x, 1.1, C.z - 1.4]), fov: 42 } }
      return {}
    },
  }
  function haut([x, y, z]) { return { x, y: t.sol(x, z) + y, z } }
})
