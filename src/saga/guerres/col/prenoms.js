import { acte } from '../theatre.js'
import { batteur } from './batteur.js'
import { visages } from '../visages.js'
import { C, CHEFS, EST, NOMS, OUEST, SUD, TAMBOUR, TENTE, bannieres, compagnon, gombei, laChaise, laTente, lesTambours } from './lieu.js'

// 7. The names. Nothing left to win. Someone has to read the banners aloud, and
// after each name, to say nothing for as long as it takes.
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
// Who answers when a name is read, and what comes out first.
const REPONSES = {
  Sen: 'Elle comptait les marches en montant. Jamais en descendant.',
  Mutsu: 'Mon frère. Il me doit encore un parapluie.',
  Aoi: 'Elle avait six ans. Cette lance, je crois que je la portais pour elle. Elle est trop lourde pour nous deux.',
  Tokuro: 'Il ne finissait jamais ses',
  Rei: 'On ne s’entendait pas. J’ai quand même gardé son bol.',
  Nami: 'C’est moi qui l’ai cousue. J’ai mis dix ans à me rappeler avec quelle main elle écrivait.',
  Uta: 'Elle chantait faux. Toute la rue le savait, sauf elle.',
  Hideo: 'Pardon, c’est qui, Hideo ? …Ah. Oui. Oui, c’est à moi.',
  Koto: 'Trois jours. Elle a eu un prénom pendant trois jours. Merci de l’avoir dit.',
  Benzo: 'Il réparait les seaux. Le mien fuit depuis dix ans et je refuse d’en changer.',
  Shiho: 'Ma mère. Elle aurait détesté cette bannière. L’ourlet, surtout.',
  Yori: 'Il aurait dit que je me tiens mal. Attendez. Voilà. Relisez-le.',
  Isuka: 'Elle vendait des peignes. Elle était chauve.',
  Tama: 'C’était la chienne. On m’a dit que ça ne comptait pas. Je l’ai cousue la nuit.',
  Tomeo: 'Mon mari. Il ronflait. Je dors très bien, depuis, et je déteste ça.',
  Miho: 'Ma jumelle. Quand on dit son prénom, je me retourne encore.',
  Tazu: 'Elle avait promis de rentrer avant la pluie. Il a plu un mois après. Elle était en avance, en fait.',
  Kikuno: 'Elle vendait des fleurs à ceux d’en face. Elle disait qu’ils payaient mieux.',
  Roku: 'On l’appelait le Grand. Il faisait la taille de cette porte.',
  Azami: 'Je ne sais plus sa voix. Je sais que je l’aimais bien.',
  Jin: 'Mon père. Il aurait eu très peur, aujourd’hui.',
  Hisae: 'Elle m’a appris à siffler. Je n’ai pas sifflé une fois en dix ans, et je croyais que c’étaient mes dents.',
  Wakaba: 'Moi aussi, je m’appelle Wakaba. C’était ma grand-mère. Elle éternuait encore plus fort.',
  Ume: 'Elle doit être furieuse. Elle est cousue à côté de sa belle-sœur.',
  Tatsuo: 'Mon apprenti. Je lui ai crié dessus le matin même, pour un clou.',
  Tokie: 'Elle m’a appris à lire. Vous l’avez bien prononcée.',
  Haruo: 'Il mettait du sel dans le thé. On faisait semblant d’aimer.',
  Mitsue: 'C’était l’herboriste. On était deux cents à son enterrement, et le lendemain, plus personne ne savait pourquoi on avait mal aux pieds.',
  Toma: 'Il est là ? Vous l’avez lu où ? Montrez. Montrez-moi où.',
}
const ASSEZ = 9

export default acte({ sur: 'Quand plus personne ne crie', nom: 'Les prénoms' }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard
  t.pose(C.x + 1.5, C.z + 1, OUEST)
  t.brise(0.35, 0.1, 0.55)
  t.foule(0)
  // The two camps came back to their banners by habit. Half way, they forgot.
  const drapeaux = []
  for (const camp of [0, 1]) {
    const list = bannieres(t, camp, 1, C.x + (camp ? -11.5 : 10.5)), noms = camp ? ['brique', 'brique2', 'brique3'] : ['indigo', 'indigo2']
    list.forEach((f, i) => drapeaux.push(Object.assign(f, { camp, cle: noms[i], lus: 0, x: C.x + (camp ? -11.5 : 10.5), z: C.z + (i - (list.length - 1) / 2) * 7.5, liste: NOMS[noms[i]].filter((n) => n !== 'Kenta') })))
  }
  const gens = []
  for (let i = 0; i < 104; i++) {
    const camp = i % 2, d = drapeaux.filter((f) => f.camp === camp)[(i >> 1) % (camp ? 3 : 2)], a = (rnd() - 0.5) * 2.4 + (camp ? Math.PI / 2 : -Math.PI / 2), q = 3 + 6 * Math.sqrt(rnd()), x = d.x + q * Math.sin(a) * 0.9, z = d.z + q * Math.cos(a) * 0.95
    if (gens.some((g) => dist(g.p, { x, z }) < 0.85)) continue
    const f = b.recrute({ camp, x, z, yaw: Math.atan2(x - d.x, z - d.z), kit: rnd() < 0.62 ? 'libre' : undefined })
    f.etat = 'veille'
    f.regard = { x: d.x, z: d.z }
    gens.push(f)
  }
  const { oren: caisse } = lesTambours(t), oren = batteur(t, caisse, { garde: 0 }), kiyose = compagnon(t, 'kiyose', C.x + 3.4, C.z - 1.2, OUEST), takeru = compagnon(t, 'takeru', C.x + 5, C.z + 6.5, OUEST), rino = compagnon(t, 'rino', TENTE.x + 6, TENTE.z - 4, 0)
  compagnon(t, CHEFS.dojima, C.x + 7.4, C.z + 4.6, OUEST)
  const sadae = compagnon(t, CHEFS.sadae, C.x - 7.8, C.z - 5.2, EST)
  laTente(t)
  const G = gombei(t, C.x + 6.2, C.z - 6.5, OUEST)
  G.etat = 'veille'
  const dame = b.recrute({ camp: 1, x: C.x - 8.6, z: C.z + 3.2, yaw: EST, kit: 'libre', extra: [], body: 4, nom: 'La vieille dame', size: 0.93, habits: { haut: 0x6d4a52, bas: 0x4a4038, cheveux: 0xd8d4cc, peau: 0xf0c4a0 } })
  dame.etat = 'scene'
  const cousine = compagnon(t, visages.couseuse, C.x - 13.4, C.z - 0.6, EST)
  let etape = 'film', lus = 0, silence = 0, total = 4, presse = 0, dit = 0, moitie = false, coups = 0
  const calme = []

  t.plan([
    { de: [C.x + 4.8, 2.6, C.z + 8.4], vers: [C.x - 2, 1.2, C.z], de2: [C.x + 3.4, 2.2, C.z + 7], fov: 46, s: 6, dur: true, dit: [[2, 'Quelqu’un', 'Et maintenant, on fait quoi ?']] },
    { de: [C.x + 0.4, 1.55, C.z + 0.8], vers: [C.x + 3.4, 1.42, C.z - 1.2], fov: 34, s: 9.4, dit: [[0.3, 'kiyose', 'On les a cousus pour qu’on les voie de loin. C’est tout ce qu’on demandait. Que quelqu’un les lise.'], [5.4, 'kiyose', 'Moi, je les connais trop. Je les avale. Lis, toi. À voix haute. Dans l’ordre que tu veux.']] },
  ], () => {
    etape = 'lire'
    t.lentille()
  })

  function lis(d) {
    const i = d.lus++, nom = d.liste[i], tous = NOMS[d.cle]
    lus++
    silence = 0
    total = 3 + REPONSES[nom].length / 17
    d.light(tous.indexOf(nom))
    t.ui.etat.prenom = { text: nom, note: '', reste: total - 0.4 }
    t.son.corde([196, 220, 247, 262, 294][lus % 5], 0, 1)
    ctx.say?.('hero', nom + '.')
    const cote = gens.filter((f) => f.etat === 'veille' && f.camp === d.camp).sort((p, q) => dist(p.p, d) - dist(q.p, d)), qui = cote[Math.min(cote.length - 1, 2 + Math.floor(3 * rnd()))]
    if (!qui) return
    t.apres(1.5, () => {
      ctx.say?.(d.camp ? 'Quelqu’un de l’autre camp' : 'Quelqu’un de la colonne', REPONSES[nom])
      const h = t.hero()
      b.depose(qui)
      qui.etat = 'scene'
      qui.regard = { x: h.x, z: h.z }
      qui.but = { x: qui.p.x + (h.x - qui.p.x) * 0.3, z: qui.p.z + (h.z - qui.p.z) * 0.3, pace: 1.1 }
    })
    t.apres(total - 0.7, () => {
      b.assied(qui, { doux: true })
      // Around them, a few more put their things down.
      for (const f of gens.filter((g) => g.etat === 'veille' && dist(g.p, qui.p) < 5).slice(0, 5)) t.apres(0.4 + 2 * rnd(), () => { if (f.etat === 'veille') b.depose(f), rnd() < 0.2 ? (b.joue(f, 'genou', { fade: 0.3, puis: () => b.joue(f, 'pleure', { fade: 0.6, tenir: true }) }), (f.etat = 'terre')) : b.assied(f, { doux: true }) })
    })
    calme.push(nom)
  }
  // Somebody else sewed the same name.
  function kenta() {
    etape = 'film'
    t.ui.etat.prenom = null
    run.noms = calme.slice()
    const d = drapeaux.find((f) => f.cle === 'brique')
    kiyose.place(d.x + 2.6, d.z + 0.6), kiyose.va(d.x + 0.9, d.z + 0.35, 1, OUEST)
    cousine.place(d.x + 1.1, d.z - 1.15, SUD)
    const chante = () => { const n = [220, 262, 247, 196, 220, 294, 277]; n.forEach((f, i) => t.apres(0.34 * i, () => t.son.corde(f * (i === 5 ? 1.03 : 1), 0, 0.8))) }
    t.plan([
      { de: [d.x - 0.2, 1.3, d.z + 0.9], vers: [d.x + 1.4, 1.42, d.z + 0.4], de2: [d.x - 0.35, 1.34, d.z + 1], fov: 38, s: 5, dur: true, dit: [[2.4, 'kiyose', 'I… su… ka. Tama.']] },
      { de: [d.x + 3.4, 1.65, d.z + 2.3], vers: [d.x + 0.3, 1.9, d.z], de2: [d.x + 2.9, 1.62, d.z + 1.9], fov: 40, s: 3.4, dur: true, dit: [[0.5, 'kiyose', 'Kenta.']], quand: [[0.5, () => { d.light(NOMS.brique.indexOf('Kenta')); t.son.corde(294, 0, 1); t.ui.etat.prenom = { text: 'Kenta', note: '', reste: 3 } }]] },
      // From below: the hem of the banner leaves the face of the other one free.
      { de: [d.x - 0.5, 0.86, d.z + 2.3], vers: [d.x + 1, 1.3, d.z - 0.4], fov: 38, s: 7.8, dit: [[0.6, 'kiyose', 'Il est cousu au point arrière. On voit que ça a été défait et refait. Ici. Et encore ici.'], [5.6, 'Une femme', 'La boucle filait.']] },
      { de: [d.x + 3.6, 1.34, d.z - 0.4], vers: [d.x + 1, 1.36, d.z - 0.4], de2: [d.x + 3.3, 1.35, d.z - 0.4], fov: 40, s: 8.6, quand: [[0, () => kiyose.regarde(cousine)]], dit: [[0.4, 'kiyose', 'Le mien chantait. Il était boucher, et il chantait.'], [4, 'Une femme', 'Mon fils aussi. Pas boucher. Il chantait.'], [7, 'kiyose', 'Faux ?']] },
      { de: [d.x + 2.35, 1.4, d.z + 0.75], vers: [d.x + 1.1, 1.4, d.z - 1.15], fov: 34, s: 3.4, quand: [[1.4, () => t.foule(0.12)]], dit: [[0.4, 'Une femme', 'C’était insupportable.']] },
      { de: [d.x + 2.3, 1.38, d.z - 1.55], vers: [d.x + 0.9, 1.38, d.z + 0.35], fov: 36, s: 5, dit: [[0.3, 'kiyose', 'Vous auriez une aiguille ? Je vais vous montrer comment on arrête le fil.']] },
      { de: [d.x + 4.6, 2.4, d.z + 4.4], vers: [d.x + 0.8, 1.6, d.z - 0.4], fov: 42, s: 4.8, dur: true, quand: [[0.8, chante]] },
    ], () => laPlace())
  }
  function laPlace() {
    t.foule(0)
    takeru.place(C.x + 6, C.z + 2.4), takeru.va(C.x + 0.9, C.z + 0.25, 1.7, OUEST)
    t.pose(C.x + 3.4, C.z + 4.4, OUEST * 0.6)
    dame.but = null
    const passe = b.tous.filter((f) => f.etat === 'veille')
    t.plan([
      { de: [C.x - 3, 1.5, C.z + 3.6], vers: [C.x + 2, 1.2, C.z + 0.6], suit: () => ({ x: takeru.x, y: takeru.y, z: takeru.z }), haut: 1.15, fov: 38, s: 5.6, dur: true, quand: [[3.4, () => { t.run.chaise = true; if (takeru.sac) takeru.sac.visible = false, (takeru.sac = null); laChaise(t, { x: C.x, z: C.z, yaw: OUEST }); t.son.bois(1, 0.6) }], [4.4, () => takeru.va(C.x + 5.4, C.z + 3.4, 1.5)]], dit: [[3.7, 'takeru', 'Voilà.']] },
      { de: [C.x + 6.6, 2.1, C.z + 6.4], vers: [C.x, 0.7, C.z], de2: [C.x + 5.8, 1.9, C.z + 5.6], fov: 36, s: 7.6, dur: true, dit: [[1, 'Quelqu’un', 'C’est pour qui ?'], [3.4, 'Quelqu’un d’autre', 'C’est peut-être un piège.'], [5.4, 'Quelqu’un', 'C’est une chaise.']] },
      { de: [C.x + 2.6, 1.15, C.z + 2.4], vers: [C.x - 1.4, 0.95, C.z + 0.6], suit: () => dame.p, haut: 0.95, fov: 36, s: 10, dur: true, quand: [[0, () => { dame.p.set(C.x - 5.4, t.sol(C.x - 5.4, C.z + 1), C.z + 1); dame.gy = dame.p.y; dame.but = { x: C.x - 0.75, z: C.z + 0.06, pace: 0.95, stop: 0.1, arrive: assise } }]] },
      { de: [C.x - 1.9, 1.15, C.z + 0.35], vers: [C.x, 0.98, C.z], fov: 32, s: 7.4, dit: [[0.6, 'La vieille dame', 'Oh. Elle est solide.'], [3, 'La vieille dame', 'Vous auriez du fil rouge ?']], quand: [[5, () => kiyose.va(C.x - 1.1, C.z + 0.9, 1.6)]] },
      { de: [C.x + 4.6, 1.6, C.z - 4.6], vers: [G.p.x, 1.3, G.p.z], fov: 38, s: 8.4, quand: [[0, () => { const v = passe.find((f) => f.camp === 1) ?? gens[0]; b.libre(v); v.etat = 'scene'; v.p.set(G.p.x - 1.15, G.p.y, G.p.z + 0.35); v.regard = G.p; G.regard = v.p; t.son.clef() }]], dit: [[0.4, 'Quelqu’un', 'Elle était sous mon pied. Deux tours à gauche, c’est ça ?'], [4, 'Gombei', 'Oui. Il faut soulever un peu. Vous voulez entrer cinq minutes ? Façon de parler.']] },
      { de: [TAMBOUR.x - 0.1, 1.32, TAMBOUR.z + 1.95], vers: [TAMBOUR.x - 1.25, 1.36, TAMBOUR.z - 0.3], fov: 38, s: 5.8, dit: [[0.6, 'oren', 'Je le range, ou je le garde au cas où ?'], [3.4, 'Sadae', 'Rangez, Oren. C’est l’heure.']], quand: [[0, () => sadae.place(TAMBOUR.x - 1.5, TAMBOUR.z - 1.15, EST)], [4.6, () => caisse.frappe(0.1)]] },
      { de: [C.x + 3.1, 1.36, C.z + 2], vers: [C.x + 5, 1.34, C.z + 3.2], fov: 38, s: 10.2, quand: [[0, () => { rino.place(C.x + 5, C.z + 2.6); rino.regarde({ x: C.x, z: C.z }); takeru.place(C.x + 4.75, C.z + 3.85); takeru.regarde({ x: C.x, z: C.z }) }]], dit: [[0.6, 'takeru', 'On devait dire stop.'], [2.8, 'rino', 'Et ?'], [4.2, 'takeru', 'On l’a pas dit.'], [6.4, 'rino', 'Non. On a eu trop de travail.']] },
      { de: [C.x + 2.6, 1.7, C.z + 6.4], vers: [C.x - 0.5, 0.9, C.z], de2: [C.x + 5.6, 3, C.z + 12.4], fov: 44, s: 10.6, dur: true, quand: [[0.4, () => passe.forEach((f) => t.apres(6 * rnd(), () => { if (f.etat === 'veille') b.depose(f), b.assied(f, { doux: true }) }))], [5, () => (t.ui.etat.carte = { sur: `31 personnes ressorties de la pente · ${run.blesses ?? 0} bandages`, nom: 'Personne n’est mort au col', reste: 4.4 })], [6.6, () => (t.voile = 0)]] },
    ], () => (etape = 'fini'))
  }
  function assise() {
    // On the chair, not on the grass.
    dame.yaw = OUEST
    dame.regard = null
    dame.solide = false
    dame.p.x = C.x
    dame.p.z = C.z
    b.joue(dame, 'surChaise', { fade: 0.5, tenir: true })
  }

  return {
    get etat() { return { etape, lus, drapeaux, silence, total, ASSEZ, presse } },
    update(dt, time, input) {
      if (etape === 'fini') {
        run.presse = presse
        return { done: true }
      }
      if (etape === 'film') return {}
      const h = t.hero(), d = drapeaux.filter((f) => f.lus < f.liste.length).sort((p, q) => dist(p, h) - dist(q, h))[0], pres = d && dist(d, h) < 5.2
      silence += dt
      const pret = silence >= total || !lus
      // Between two names, nothing is asked: the ring only closes, slowly.
      t.ui.etat.peau = lus && !pret ? Object.assign(t.ui.etat.peau ?? {}, { avance: silence / total }) : null
      t.ui.etat.touche = pret && pres ? { text: 'Lire « ' + d.liste[d.lus] + ' »', garde: true } : null
      if (input.pressed) {
        if (pret && pres) lis(d)
        else if (!pret && b.time > dit) {
          dit = b.time + 6
          presse++
          silence = Math.min(silence, total * 0.55)
          t.crie('kiyose', ['Attends. Laisse-lui le temps d’arriver.', 'Pas tout de suite. Quelqu’un est en train de se rappeler.', 'Doucement. Ils ont attendu dix ans.'][presse % 3])
        }
      }
      if (lus >= 5 && !moitie && silence > 1) {
        moitie = true
        t.apres(total, () => coups++ || t.crie('Quelqu’un', 'Lisez ceux d’en face, aussi. On écoute.'))
      }
      if (lus >= ASSEZ && silence > total + 0.6) kenta()
      return {
        text: !lus ? 'Approche-toi d’une bannière et lis un prénom.' : pret ? 'Lis le suivant. Celui que tu veux.' : 'Ne dis rien.',
        meter: lus / ASSEZ, target: pres || !d ? undefined : { name: 'Une bannière', x: d.x, z: d.z },
      }
    },
    clear() {
      delete run.chaise
    },
  }
})
