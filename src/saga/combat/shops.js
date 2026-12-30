import { levelOf } from '../rules.js'
import { bellCount, check } from '../state.js'
import { locate } from '../places.js'
import { items as catalogue, owned, pointStats } from './gear.js'

// Two counters per city: someone who sells and mends equipment, someone who
// feeds people. Greetings follow the story, the first whose condition passes.
const shop = (site, ward, name, keeper, sells, hello, more = {}) => ({ at: { site, ward, r: 2.4, ...more.at }, name, keeper, sells, hello, craft: !!more.craft, if: more.if })
export const shops = {
  'konoha.atelier': shop('konoha', 'bazaar', 'L’Aiguille et le Clou', 'Dame Fusae',
    ['couteau-relais', 'baton-porteur', 'chapeau-paille', 'gilet-courrier', 'bandes-lin', 'mitaines-tri', 'sac-tournee', 'couverture-roulee', 'sandales-paille', 'sandales-relais', 'charme-osselet', 'charme-couture'],
    [
      [{ rank: 4 }, 'Je fais un prix aux Hokage. Le même qu’aux autres, mais je le dis plus fort.'],
      [{ rank: 3 }, 'Le conseil, hein. Tourne-toi. Non, l’épaule est encore trop haute. Ça viendra.'],
      [{ rank: 2 }, 'Une équipe entière ! Quatre ourlets à refaire, donc. Je suis ravie pour moi.'],
      [{ rank: 1 }, 'Voilà un bandeau bien noué. C’est Genjirô. Il serre toujours comme si on allait s’envoler.'],
      [null, 'Touche avec les yeux. Bon, touche. Mais repose à l’endroit.'],
    ], { craft: true, at: { ahead: 7, side: 4 } }),
  'konoha.cuisine': shop('konoha', 'bath', 'Le Bol d’après', 'Monsieur Tobei',
    ['boulette-riz', 'the-relais', 'brioche-porte', 'repas-festin'],
    [
      [{ bells: 3 }, 'Tu manges debout, tu parles la bouche pleine et tu regardes la porte. Assieds-toi au moins pour la soupe.'],
      [{ rank: 1 }, 'Première paie ? Alors on ne prend pas la boulette. On prend deux boulettes.'],
      [null, 'C’est pour livrer ou pour manger ? Je demande parce que la dernière fois, tu as mangé la livraison.'],
    ], { at: { ahead: 5, side: -3 } }),
  'suna.atelier': shop('suna', 'artisan', 'Au Souffle court', 'Maître Zahir',
    ['canne-verrier', 'cheche-dunes', 'tablier-souffleur', 'gourde-double', 'bottes-dune', 'charme-perle'],
    [
      [{ flag: 'cloche.suna' }, 'Depuis que la cloche s’est tue, je refais des gourdes au nom des gens. Donne-moi le tien, je l’écris.'],
      [null, 'Tout ce qui est en verre se casse. C’est écrit à l’entrée, à la sortie et sur mon pouce.'],
    ], { craft: true, at: { ahead: 7, side: 3 } }),
  'suna.table': shop('suna', 'bazaar', 'La Datte honnête', 'Yamina',
    ['datte-suna', 'boulette-riz', 'the-relais'],
    [
      [{ rank: 3 }, 'Pour le conseil, je compte juste. Pour les autres aussi, mais avec toi j’ai peur que ça se sache.'],
      [null, 'Goûte. Si tu grimaces, c’est le sel. Si tu souris, c’est le sel aussi.'],
    ], { at: { ahead: 5, side: 4 } }),
  'iwa.atelier': shop('iwa', 'forge', 'Chez Deux Marteaux', 'Tagane et Tagane',
    ['masse-carriere', 'casque-mineur', 'plastron-ardoise', 'gants-poterie', 'bottes-galerie', 'charme-caillou'],
    [
      [{ flag: 'cloche.iwa' }, 'Ma sœur ne me parlait plus depuis dix ans et on ne savait plus pourquoi. Maintenant on sait. On se tape dessus, c’est mieux.'],
      [null, 'Elle, c’est Tagane. Moi aussi. Nos parents n’avaient qu’une idée, mais ils y tenaient.'],
    ], { craft: true, at: { ahead: 7, side: -3 } }),
  'iwa.table': shop('iwa', 'caravan', 'La Halte du mulet', 'Papi Ganzo',
    ['pain-pierre', 'boulette-riz', 'the-relais'],
    [
      [{ bells: 2 }, 'Le mulet t’aime bien. Il n’aime personne. Je serais toi, je me méfierais.'],
      [null, 'Le pain est d’hier. Il était déjà d’hier hier. C’est la recette.'],
    ], { at: { ahead: 5, side: 3 } }),
  'kumo.atelier': shop('kumo', 'sky', 'Le Dernier Barreau', 'Tsumugi',
    ['lame-perchoir', 'lunettes-vent', 'combinaison-cimes', 'gants-grimpe', 'cape-altitude', 'chaussons-toits', 'charme-ruban'],
    [
      [{ flag: 'cloche.kumo' }, 'Quelqu’un est venu acheter deux rubans. Deux. Ça faisait dix ans que je n’en vendais qu’un.'],
      [null, 'Ne regarde pas en bas. Enfin si, regarde, tout le monde regarde. Mais tiens la corde.'],
    ], { craft: true, at: { ahead: 5, side: 3 } }),
  'kumo.table': shop('kumo', 'court', 'La Table qui penche', 'Oncle Raiden',
    ['bonbon-foudre', 'brioche-porte', 'the-relais'],
    [
      [{ rank: 2 }, 'Les chefs d’équipe paient pour l’équipe. C’est une coutume. Je viens de l’inventer.'],
      [null, 'Pose ton bol côté montagne. Côté vide, il part avec la sauce.'],
    ], { at: { ahead: 6, side: -4 } }),
  'kiri.atelier': shop('kiri', 'forge', 'Ancre et Doublure', 'Capitaine Mebari',
    ['gaffe-quai', 'bonnet-equipage', 'cire-brume', 'moufles-filet', 'bottes-ponton', 'charme-ecaille'],
    [
      [{ flag: 'cloche.kiri' }, 'J’ai retrouvé une paire de bottes à la taille de personne. Je les garde. Quelqu’un finira par avoir froid aux pieds.'],
      [null, 'Capitaine de quoi ? De la boutique. Le bateau, c’est une longue histoire et il est au fond.'],
    ], { craft: true, at: { ahead: 7, side: 3 } }),
  'kiri.table': shop('kiri', 'fish', 'Le Couvercle', 'Mère Asari',
    ['soupe-quai', 'boulette-riz', 'the-relais'],
    [
      [{ bond: ['nao', 3] }, 'Ton ami a mangé trois bols et il a dit que c’était toi qui payais. Il avait l’air très sûr.'],
      [null, 'On ne soulève pas le couvercle. C’est le nom, et c’est la règle.'],
    ], { at: { ahead: 5, side: -3 } }),
  'ame.atelier': shop('ame', 'crane', 'Joints et Boutons', 'Madame Tsuyu',
    ['cle-accordeur', 'casquette-fontainier', 'manteau-gouttiere', 'tambour-pluie', 'charme-vis'],
    [
      [{ flag: 'cloche.ame' }, 'Hier soir, à l’heure habituelle, j’ai attendu de pleurer. Rien. J’ai recousu un bouton à la place.'],
      [null, 'Essuie tes pieds. Je sais, ça ne sert à rien. Essuie quand même.'],
    ], { craft: true, at: { ahead: 7, side: 3 } }),
  'ame.table': shop('ame', 'bazaar', 'Le Parapluie retourné', 'Sutematsu',
    ['gateau-gris', 'boulette-riz', 'the-relais'],
    [
      [{ rank: 4 }, 'Un Hokage sous mon parapluie. Il fuit à gauche. Je préviens tout le monde pareil.'],
      [null, 'Le gâteau est gris, le ciel est gris, le chat est gris. Il est bon. Le gâteau.'],
    ], { at: { ahead: 5, side: 3 } }),
  'ruin.atelier': shop('ruin', null, 'L’établi du Refuge', 'Personne en particulier',
    ['battant-bronze', 'charme-grelot', 'repas-festin'],
    [[null, 'Un carton : « Prends, laisse des pièces, répare ce que tu peux. » Quelqu’un a ajouté : « Merci. »']],
    { craft: true, if: { bells: 3 }, at: { ward: undefined, x: 6, z: 9 } }),
}
for (const [id, s] of Object.entries(shops)) s.id = id

export const greeting = (save, s) => s.hello.find(([condition]) => check(save, condition))[1]
export const isOpen = (save, s) => check(save, s.if)
// A mended reputation: four per cent less for each silent bell, never for food.
export const discount = (save) => 1 - 0.04 * bellCount(save)
export const price = (save, item) => Math.max(1, Math.round((item.price || 0) * (item.kind === 'food' ? 1 : discount(save))))
export const resale = (item) => Math.floor((item.price || 0) * 0.4)

export function shelf(save, s, book = catalogue) {
  return s.sells.map((id) => book[id] || catalogue[id]).filter((item) => bellCount(save) >= (item.bells || 0)).map((item) => ({
    item, price: price(save, item), have: save.items[item.id] || 0, why: refusal(save, item),
  }))
}
export function refusal(save, item) {
  if (item.kind === 'gear' && save.items[item.id]) return 'Déjà à toi'
  if (item.kind === 'food' && (save.items[item.id] || 0) >= 9) return 'Le sac est plein'
  const missing = price(save, item) - save.money
  return missing > 0 ? 'Il manque ' + missing + (missing > 1 ? ' ryôs' : ' ryô') : ''
}
export function buy(save, item) {
  if (refusal(save, item)) return false
  save.money -= price(save, item)
  save.items[item.id] = (save.items[item.id] || 0) + 1
  return true
}
// Only what was bought can be sold back, and never what is being worn.
export const sellable = (save, item) => !!item?.price && save.items[item.id] > 0 && !Object.values(save.worn).includes(item.id)
export function sell(save, item) {
  if (!sellable(save, item)) return false
  save.money += resale(item)
  if (--save.items[item.id] <= 0) delete save.items[item.id]
  return true
}
// What a craftsman can work on here: everything the player owns that has numbers.
export const bench = (save, book = catalogue) => owned(save, book).filter((item) => item.kind === 'gear' && Object.keys(pointStats(item)).length)

let placed
export function shopNear(save, x, z) {
  placed ??= Object.values(shops).map((s) => ({ s, ...locate(s.at) }))
  let best = null, reach = Infinity
  for (const q of placed) {
    const d = Math.hypot(q.x - x, q.z - z)
    if (d <= q.r && d < reach && isOpen(save, q.s)) {
      best = q.s
      reach = d
    }
  }
  return best
}
export const levelNow = (save) => levelOf(save.xp).level
