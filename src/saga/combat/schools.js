import { prepare } from '../../discipline.js'

// Ways of fighting for the story. `trade` picks the weapon and the hands among
// the 23 trades of localRivals.js, `arts` are original. A pack may name either
// one of these schools or a trade directly. `temper` is a word of melee/.
const roles = {
  master: 'Maître', sentry: 'Garde', keeper: 'Gardien', scout: 'Éclaireur', patrol: 'Patrouilleur', messenger: 'Messager', scribe: 'Calligraphe',
  porter: 'Porteur', dance: 'Danseuse', music: 'Musicien', tea: 'Maison de thé', flowers: 'Fleuriste', herbs: 'Herboriste', weaver: 'Tisserand',
  mechanic: 'Mécanicien', potter: 'Potier', sweets: 'Confiseur', artisan: 'Charpentier', forge: 'Forgeron', fisher: 'Pêcheur', elder: 'Ancien',
  grocer: 'Primeur', traveller: 'Voyageur',
}
// master and keeper are reserved by the engine for two residents.
const stand = { master: 'elder', keeper: 'scribe' }
export const roleOf = (trade) => roles[stand[trade] || trade]
export const trades = Object.keys(roles)

export const schools = {
  'gants-de-cire': { trade: 'scribe', temper: 'ruse', fate: 'laisse ses gants par terre et s’enfuit pieds nus', arts: [
    ['Cachet brûlant', 'fire', 'shot'], ['Cire coulée', 'lava', 'field'], ['Doigts figés', 'shadow', 'bind'], ['Page consumée', 'fire', 'volley'],
  ] },
  verriers: { trade: 'forge', temper: 'mur', fate: 'pose sa canne et demande à s’asseoir', arts: [
    ['Goutte en fusion', 'lava', 'shot'], ['Éclats de rebut', 'ice', 'volley', { crystal: true }], ['Paraison tournante', 'fire', 'burst'], ['Verre trempé', 'ice', 'guard'],
  ] },
  'coupeurs-d-eau': { trade: 'scout', temper: 'vent', fate: 'file entre deux citernes', arts: [
    ['Outre crevée', 'water', 'shot'], ['Dune qui cède', 'sand', 'field'], ['Trois pas dans le sable', 'sand', 'blink'], ['Fronde de gravier', 'sand', 'volley'],
  ] },
  galerie: { trade: 'artisan', temper: 'brute', fate: 'lâche son pic et lève les mains', arts: [
    ['Coup de barre à mine', 'taijutsu', 'strike'], ['Étai renversé', 'wood', 'field'], ['Charge du wagonnet', 'earth', 'rush'], ['Paroi de déblais', 'earth', 'wall'],
  ] },
  voltige: { trade: 'dance', temper: 'fauve', fate: 'salue le public et saute de la plateforme voisine', arts: [
    ['Plongeon du perchoir', 'wind', 'rush'], ['Rafale de fanions', 'wind', 'volley'], ['Appui dans le vide', 'wind', 'blink'], ['Étincelle au bout du pied', 'lightning', 'strike'],
  ] },
  contrebande: { trade: 'fisher', temper: 'ruse', fate: 'saute dans une barque sans rames', arts: [
    ['Bouée lancée', 'steel', 'shot'], ['Brume de cale', 'poison', 'field'], ['Bout de quai', 'water', 'rush'], ['Nœud coulant', 'water', 'bind'],
  ] },
  tuyauterie: { trade: 'mechanic', temper: 'mur', fate: 'dévisse son arme pour prouver sa bonne foi', arts: [
    ['Jet de vapeur', 'water', 'beam'], ['Joint qui saute', 'steel', 'shot'], ['Purge du circuit', 'water', 'burst'], ['Vanne coincée', 'steel', 'guard'],
  ] },
  crieurs: { trade: 'music', temper: 'fauve', fate: 'a perdu la voix et s’en va en faisant des gestes', arts: [
    ['Annonce fracassante', 'wind', 'beam', { sound: true }], ['Édition du soir', 'paper', 'volley'], ['Rappel à l’ordre', 'mind', 'bind'],
  ] },
  sourdine: { trade: 'sentry', temper: 'mur', fate: 'retire son casque, écoute la rue, et ne se relève pas pour se battre', arts: [
    ['Pas étouffé', 'shadow', 'rush'], ['Battant retenu', 'chakra', 'strike', { sound: true }], ['Mur de feutre', 'shadow', 'wall'], ['Cloche étouffée', 'chakra', 'burst', { sound: true }],
  ] },
  doublures: { trade: 'traveller', temper: 'vent', fate: 'retourne sa veste, au sens propre, et part avec la foule', arts: [
    ['Visage de rechange', 'mind', 'clone'], ['Poignée de clous', 'steel', 'volley'], ['Sortie de secours', 'wind', 'blink'], ['Croche-pied', 'taijutsu', 'strike'],
  ] },
}
const fates = [
  'jette son arme et recule', 'détale sans se retourner', 'lève les deux mains', 's’assoit par terre pour reprendre son souffle', 'marmonne des excuses et s’éloigne en boitant',
]

const grade = (level) => (level < 9 ? 'D' : level < 17 ? 'C' : level < 27 ? 'B' : 'A')
export function moves(list, level, key = 'saga-ecole') {
  return list.map(([name, style, kind, tune], i) => {
    const a = prepare({ name, style, kind, rank: grade(level), original: true }, key, i)
    return Object.assign(a, tune, { id: key + '-' + i })
  })
}
// What the duel needs to know about someone, besides where they stand.
export function training(name, level) {
  const own = schools[name]
  const trade = own?.trade || (roles[name] ? name : 'traveller')
  return { role: roleOf(trade), trade, temper: own?.temper, techniques: own ? moves(own.arts, level, 'saga-' + name) : null }
}
export const fateOf = (foe, seed = 0) => foe.fate || schools[foe.school]?.fate || fates[Math.abs(seed) % fates.length]
