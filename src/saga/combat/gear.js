import { levelOf, ranks } from '../rules.js'
import { statNames, percents } from './stats.js'

// Equipment stays with the player: a craftsman improves it instead of the next
// city making it worthless. The five roads are open in any order, so an item is
// written for the first level and grows with its quality.
export const slots = {
  arme: 'Arme', tete: 'Bandeau', tenue: 'Tenue', mains: 'Mains', dos: 'Dos', pieds: 'Pieds', charme: 'Charme',
}
// Names other packs may use for the same place on the body.
export const aliases = { garde: 'mains', gants: 'mains', bandeau: 'tete', sandales: 'pieds', cape: 'dos', bijou: 'charme' }
export const slotOf = (item) => (slots[item?.slot] ? item.slot : aliases[item?.slot] || 'charme')

export const qualities = ['Usée', 'Reprise', 'Solide', 'Belle', 'Rare', 'Signée']
export const qualityLevel = [1, 6, 13, 20, 27, 34]
const growth = [1, 1.9, 3, 4.2, 5.5, 6.8]
const fee = [0, 45, 110, 220, 380, 580]
const flag = (id) => 'affutage.' + id
export const top = qualities.length - 1

export const quality = (save, item) => Math.min(top, Math.max(item.quality || 0, save.flags[flag(item.id)] || 0))
export const pointStats = (item) => Object.fromEntries(Object.entries(item?.stats || {}).filter(([k, v]) => statNames[k] && Number.isFinite(v)))
export function statsOf(item, q = 0) {
  return Object.fromEntries(Object.entries(pointStats(item)).map(([key, value]) =>
    [key, Math.round(value * (percents.includes(key) ? 1 + 0.16 * q : growth[q]))]))
}
export function improveCost(save, item) {
  const next = quality(save, item) + 1
  if (next > top) return null
  const big = ['arme', 'tenue'].includes(slotOf(item)) ? 1 : 0.6
  return { quality: next, money: Math.round((fee[next] * big) / 5) * 5, level: qualityLevel[next] }
}
export function improvable(save, item) {
  const next = improveCost(save, item)
  if (!next) return 'Rien à ajouter'
  if (levelOf(save.xp).level < next.level) return 'Niveau ' + next.level
  return save.money < next.money ? 'Il manque ' + (next.money - save.money) + ' ryôs' : ''
}
export function improve(save, item) {
  if (!save.items[item.id] || improvable(save, item)) return false
  const next = improveCost(save, item)
  save.money -= next.money
  save.flags[flag(item.id)] = next.quality
  return true
}

const gear = (slot, name, price, stats, text, more = {}) => ({ kind: 'gear', slot, name, price, stats, text, ...more })
const food = (name, price, stats, text, more = {}) => ({ kind: 'food', name, price, stats, text, ...more })

export const items = {
  // Armes. Force for blades, souffle for tools that carry a technique.
  'lame-exercice': gear('arme', 'Lame d’exercice', 0, { force: 2 }, 'Émoussée exprès. Les initiales d’un ancien élève sont gravées sous la garde, puis barrées.'),
  'couteau-relais': gear('arme', 'Coupe-ficelle du relais', 60, { force: 2, elan: 4 }, 'Il ouvre les colis, les pommes et, une fois, une porte.'),
  'baton-porteur': gear('arme', 'Bâton de portage', 90, { force: 2, garde: 1 }, 'Vingt ans d’épaule l’ont poli. Il a plus marché que toi.'),
  'canne-verrier': gear('arme', 'Canne de verrier', 130, { force: 1, souffle: 2 }, 'Longue, creuse, encore tiède. On souffle dedans avant de frapper avec.', { site: 'suna' }),
  'masse-carriere': gear('arme', 'Masse de carrière', 150, { force: 4, elan: -8 }, 'Le manche a été changé trois fois et la tête deux. C’est toujours la même masse.', { site: 'iwa' }),
  'lame-perchoir': gear('arme', 'Lame du perchoir', 160, { force: 3, rupture: 4 }, 'Si légère que Kumo la vend avec un plomb, pour les jours de vent.', { site: 'kumo' }),
  'gaffe-quai': gear('arme', 'Gaffe de quai', 140, { force: 2, garde: 1, rupture: 4 }, 'Elle ramène les amarres, les chapeaux et parfois les gens.', { site: 'kiri' }),
  'cle-accordeur': gear('arme', 'Clé d’accordeur', 150, { force: 1, souffle: 2, riposte: 8 }, 'Elle serre les tuyaux d’un quart de tour. Tout le monde sent la différence, personne ne sait dire laquelle.', { site: 'ame' }),
  'battant-bronze': gear('arme', 'Battant de bronze', 420, { force: 3, souffle: 3 }, 'Il vient d’une cloche qui n’a jamais sonné. Il en a gardé l’envie.', { site: 'ruin', bells: 4, quality: 3 }),

  // Bandeaux
  'bandeau-academie': gear('tete', 'Ruban d’aspirant', 0, { souffle: 1 }, 'Un ruban, pas un bandeau. La nuance est rappelée tous les matins.'),
  'bandeau-genin': gear('tete', 'Bandeau de la porte', 0, { garde: 1, souffle: 1 }, 'Genjirô l’a noué lui-même. Il a serré un peu fort et n’a rien dit.', { rank: 1 }),
  'chapeau-paille': gear('tete', 'Chapeau de route', 55, { vie: 8, butin: 6 }, 'Le nom du propriétaire précédent est écrit dedans. Il a l’air d’avoir bien voyagé.'),
  'cheche-dunes': gear('tete', 'Chèche bleu', 95, { souffle: 1, vie: 6 }, 'Il protège du sable et des questions.', { site: 'suna' }),
  'casque-mineur': gear('tete', 'Casque de mineur', 110, { garde: 2 }, 'La bosse sur le côté gauche a sauvé quelqu’un. Elle est comprise dans le prix.', { site: 'iwa' }),
  'lunettes-vent': gear('tete', 'Lunettes de coursière', 110, { force: 1, elan: 5 }, 'Un verre est rayé juste au milieu. On s’y habitue, disent ceux qui ne les portent pas.', { site: 'kumo' }),
  'bonnet-equipage': gear('tete', 'Bonnet d’équipage', 90, { vie: 10, garde: 1 }, 'Tricoté par dix personnes à la suite. On voit bien où chacune s’est lassée.', { site: 'kiri' }),
  'casquette-fontainier': gear('tete', 'Casquette de fontainier', 105, { souffle: 2 }, 'Une goutte tombe toujours du bord. Toujours. Même à l’intérieur.', { site: 'ame' }),

  // Tenues. The five of the ranks are handed over, never sold.
  'tenue-academie': gear('tenue', 'Tenue d’aspirant', 0, { garde: 1, vie: 6 }, 'Retaillée dans plus grand. Tu as le droit de grandir dedans.', { grade: 0 }),
  'tenue-relais': gear('tenue', 'Veste du relais', 0, { garde: 2, vie: 8 }, 'Six poches dehors, une dedans. Kaede dit que la septième est pour ce qu’on ne livre pas.', { grade: 1, rank: 1, quality: 1 }),
  'tenue-chef': gear('tenue', 'Veste d’équipe', 0, { garde: 2, force: 1, vie: 10 }, 'Coupe unique. Le col gratte : on se tient droit, et l’équipe croit que c’est de l’assurance.', { grade: 2, rank: 2, quality: 2 }),
  'tenue-conseil': gear('tenue', 'Manteau du conseil', 0, { garde: 2, souffle: 1, vie: 12 }, 'Il a une place pour les documents et aucune pour les mains.', { grade: 3, rank: 3, quality: 3 }),
  'tenue-charge': gear('tenue', 'Habit de la charge', 0, { garde: 3, force: 1, souffle: 1, vie: 14 }, 'Le tissu est neuf. L’ourlet, lui, a été décousu et recousu par tous ceux d’avant.', { grade: 4, rank: 4, quality: 4 }),
  'gilet-courrier': gear('tenue', 'Gilet matelassé', 80, { vie: 16 }, 'Bourré de vieilles lettres jamais réclamées. Elles arrêtent les coups, c’est déjà ça.'),
  'tablier-souffleur': gear('tenue', 'Tablier de souffleur', 140, { garde: 1, souffle: 2 }, 'Le cuir a pris la forme de quelqu’un de plus large. Il reste de la place pour respirer.', { site: 'suna' }),
  'plastron-ardoise': gear('tenue', 'Plastron d’ardoise', 170, { garde: 3, vie: 10, elan: -6 }, 'On peut écrire dessus à la craie. Les enfants d’Iwa ne s’en privent pas.', { site: 'iwa' }),
  'combinaison-cimes': gear('tenue', 'Combinaison des cimes', 165, { force: 2, elan: 5 }, 'Cousue pour tomber longtemps. Le manuel recommande de ne pas essayer.', { site: 'kumo' }),
  'cire-brume': gear('tenue', 'Ciré de brume', 150, { garde: 2, vie: 10 }, 'Jaune, pour qu’on te retrouve. À Kiri, c’est la seule couleur qui sert à quelque chose.', { site: 'kiri' }),
  'manteau-gouttiere': gear('tenue', 'Manteau à gouttières', 160, { garde: 2, riposte: 8 }, 'L’eau entre par le col et sort par la manche. C’est voulu.', { site: 'ame' }),

  // Mains
  'bandes-lin': gear('mains', 'Bandes de lin', 35, { force: 1 }, 'Rinô a montré comment les nouer. Elle a aussi montré comment ne pas les nouer, en te regardant.'),
  'mitaines-tri': gear('mains', 'Mitaines du tri', 70, { force: 1, butin: 6 }, 'Bouts coupés, pour sentir l’épaisseur des enveloppes. On apprend vite lesquelles contiennent des pièces.'),
  'gants-poterie': gear('mains', 'Gants de four', 100, { garde: 1, force: 1 }, 'On peut attraper une braise. On peut aussi la poser, c’est la leçon suivante.', { site: 'iwa' }),
  'gants-grimpe': gear('mains', 'Gants de cordée', 105, { force: 2 }, 'Une paume lisse, une paume rêche. La lisse, c’est celle qui a glissé.', { site: 'kumo' }),
  'moufles-filet': gear('mains', 'Moufles de filet', 90, { vie: 10, rupture: 4 }, 'Elles sentent la marée. Les chats de quatre villes te suivront.', { site: 'kiri' }),

  // Dos
  'sac-tournee': gear('dos', 'Sacoche de tournée', 50, { butin: 10 }, 'La sangle a laissé une marque sur l’épaule de tout le relais. On se reconnaît à ça.'),
  'couverture-roulee': gear('dos', 'Couverture roulée', 65, { vie: 14 }, 'Elle a dormi dans plus d’auberges que son vendeur ne veut l’avouer.'),
  'gourde-double': gear('dos', 'Gourde à deux becs', 95, { souffle: 1, vie: 8 }, 'Un bec pour toi, un bec pour la personne qui a oublié la sienne. Il y en a toujours une.', { site: 'suna' }),
  'cape-altitude': gear('dos', 'Cape d’altitude', 120, { elan: 8 }, 'Elle tire vers le haut par temps clair. Tenir la boucle.', { site: 'kumo' }),
  'tambour-pluie': gear('dos', 'Petit tambour de pluie', 115, { souffle: 1, riposte: 8 }, 'Chaque goutte y tombe juste. Ça agace les musiciens et ça rassure les autres.', { site: 'ame' }),

  // Pieds
  'sandales-paille': gear('pieds', 'Sandales de paille', 25, { elan: 5 }, 'Bonnes pour cent lieues. La cent unième se fait pieds nus.'),
  'sandales-relais': gear('pieds', 'Sandales ferrées', 75, { elan: 5, force: 1 }, 'On t’entend arriver. Au relais, c’est une politesse.'),
  'bottes-dune': gear('pieds', 'Bottines de dune', 95, { elan: 4, souffle: 1 }, 'Semelle large. Le sable te porte au lieu de te goûter.', { site: 'suna' }),
  'bottes-galerie': gear('pieds', 'Bottes de galerie', 110, { garde: 2, vie: 4 }, 'Lestées. Même le vent demande la permission.', { site: 'iwa' }),
  'chaussons-toits': gear('pieds', 'Chaussons de toit', 115, { elan: 8 }, 'Silencieux, sauf quand on tombe.', { site: 'kumo' }),
  'bottes-ponton': gear('pieds', 'Bottes de ponton', 95, { garde: 1, elan: 4 }, 'La gauche prend l’eau. Le vendeur jure que c’est la droite.', { site: 'kiri' }),

  // Charmes. Each one changes how a fight is played, through its trait.
  'charme-osselet': gear('charme', 'Osselet porte-chance', 45, { butin: 12 }, 'Il tombe presque toujours du bon côté. « Presque » est gravé dessous.'),
  'charme-perle': gear('charme', 'Perle de verre bleu', 120, { souffle: 1 }, 'Neri dit qu’il y a un souffle coincé dedans. On le voit bouger quand tu mens.', { site: 'suna', trait: 'premier' }),
  'charme-caillou': gear('charme', 'Caillou de poche', 120, { garde: 1 }, 'Un caillou. Dôgo te l’a choisi en une heure et demie.', { site: 'iwa', trait: 'socle' }),
  'charme-ruban': gear('charme', 'Ruban de mât', 125, { force: 1 }, 'Il a flotté en haut du plus haut mât pendant dix ans. Il n’a jamais regardé en bas.', { site: 'kumo', trait: 'elan-de-trois' }),
  'charme-ecaille': gear('charme', 'Écaille polie', 120, { vie: 10 }, 'Personne à Kiri ne sait de quel poisson. Personne à Kiri n’aime la question.', { site: 'kiri', trait: 'maree' }),
  'charme-vis': gear('charme', 'Vis en trop', 125, { riposte: 6 }, 'Il en reste toujours une après la réparation. Et pourtant ça marche.', { site: 'ame', trait: 'quart-de-tour' }),
  'charme-couture': gear('charme', 'Point de couture', 180, { garde: 1, vie: 6 }, 'Un seul point rouge sur un carré de lin. Fait par quelqu’un qui apprenait.', { rank: 1, trait: 'lueur' }),
  'charme-grelot': gear('charme', 'Grelot sans bille', 380, { souffle: 2 }, 'Il ne sonne pas. Les autres cloches baissent la voix quand il passe.', { site: 'ruin', bells: 3, quality: 2, trait: 'silence' }),

  // De quoi manger. soin gives back health, haleine gives back chakra, the rest
  // lasts for the next fight.
  'boulette-riz': food('Boulette de riz', 6, { soin: 22 }, 'Le milieu est meilleur. Le milieu est toujours meilleur.'),
  'the-relais': food('Thé trop infusé', 5, { haleine: 45 }, 'Il tient la cuillère debout. Il te tiendra aussi.'),
  'brioche-porte': food('Brioche de la porte', 14, { soin: 38 }, 'Genjirô en garde deux. Une pour lui, une pour qui rentrera.'),
  'datte-suna': food('Dattes au sel', 12, { soin: 18, haleine: 30 }, 'Le sel d’abord, le sucre ensuite. À Suna on dit que c’est l’ordre des choses.', { site: 'suna' }),
  'pain-pierre': food('Pain de pierre', 16, { soin: 26, garde: 2 }, 'Il faut le tremper. Ou l’utiliser comme bouclier, les avis divergent.', { site: 'iwa' }),
  'bonbon-foudre': food('Bonbon qui pique', 14, { haleine: 60, force: 1 }, 'Trois par personne, dit l’étiquette. Quelqu’un a corrigé en « deux ».', { site: 'kumo' }),
  'soupe-quai': food('Soupe de quai', 18, { soin: 50 }, 'On ne demande pas ce qu’il y a dedans. On demande s’il en reste.', { site: 'kiri' }),
  'gateau-gris': food('Gâteau des jours gris', 18, { soin: 30, souffle: 2 }, 'Pâte de sésame. Il a la couleur du ciel d’Ame et il console de la même façon.', { site: 'ame' }),
  'repas-festin': food('Panier de fête', 60, { soin: 70, haleine: 60, vie: 12 }, 'Pour quatre. Tu peux inviter, ou ne rien dire à personne.', { rank: 2 }),
}
for (const [id, item] of Object.entries(items)) item.id = id

// Traits, in the words of the equipment panel. Their effect is in battle.js.
export const traits = {
  lueur: 'Une fois par combat, le coup qui devait t’abattre te laisse debout.',
  premier: 'Ta première technique du combat frappe une fois et demie plus fort.',
  socle: 'Sous un tiers de ta vie, tu encaisses un cinquième de moins.',
  'elan-de-trois': 'Le dernier coup d’un enchaînement frappe un quart plus fort.',
  maree: 'Battre un adversaire, ou le mettre à genoux, te rend un peu de vie.',
  appetit: 'Plus le combat dure, plus tes coups portent.',
  'quart-de-tour': 'Une parade ou une esquive réussie renforce ta prochaine technique d’un tiers.',
  silence: 'Les attaques qui viennent du sol te font un tiers de moins.',
}

const found = (save, book, id) => (save.items[id] ? book[id] || items[id] : null)
export function worn(save, book = items) {
  return Object.entries(save.worn).map(([slot, id]) => {
    const item = found(save, book, id)
    if (!item || item.kind !== 'gear' || slotOf(item) !== slot || save.rank < (item.rank || 0)) return null
    return { ...item, stats: statsOf(item, quality(save, item)) }
  }).filter(Boolean)
}
export function wearable(save, item) {
  if (item?.kind !== 'gear' || !save.items[item.id]) return 'Tu ne l’as pas'
  return save.rank < (item.rank || 0) ? 'Grade ' + ranks[item.rank] : ''
}
export function wear(save, item) {
  if (wearable(save, item)) return false
  save.worn[slotOf(item)] = item.id
  return true
}
export function remove(save, slot) {
  delete save.worn[slot]
}
export const owned = (save, book = items) => Object.keys(save.items).map((id) => book[id]).filter(Boolean)

// A food written by another pack without numbers is still worth eating.
export const plate = (item) => {
  const known = Object.entries(item?.stats || {}).filter(([, v]) => Number.isFinite(v))
  return known.length ? Object.fromEntries(known) : { soin: 24 }
}
