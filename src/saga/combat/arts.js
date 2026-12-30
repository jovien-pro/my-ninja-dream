import { prepare } from '../../discipline.js'
import { levelOf, ranks } from '../rules.js'
import { bellCount } from '../state.js'

// The tree of original techniques. A node is either a technique or a lasting
// habit of the body. Everything the player owns is in save.arts, so points are
// derived and a pack can teach a technique with the effect { learn: id }.
export const branches = {
  vent: { name: 'Vent', affinity: 'wind', text: 'Bouger, déséquilibrer, frapper là où personne ne regarde.' },
  eau: { name: 'Eau', affinity: 'water', text: 'Retenir, rendre les coups, durer plus longtemps que l’autre.' },
  feu: { name: 'Feu', affinity: 'fire', text: 'Occuper le terrain et ne jamais laisser respirer.' },
  cloche: { name: 'Clochette', text: 'Ce que ta clochette sait faire, et que personne ne t’a appris. Elle s’ouvre à mesure que les grandes cloches se taisent.' },
  relais: { name: 'Relais', text: 'Les tours des courriers : arriver avant, repartir après, ne rien perdre en route.' },
  rempart: { name: 'Rempart', text: 'Rester debout. C’est moins spectaculaire et ça finit par impressionner.' },
  equipe: { name: 'Équipe', text: 'Ces gestes ne s’achètent pas. Quelqu’un doit avoir envie de te les montrer.' },
}
const art = (name, style, kind, rank, cost, text, more = {}) => ({ name, style, kind, grade: rank, cost, text, ...more })
const habit = (name, cost, text, stats, more = {}) => ({ name, cost, text, stats, habit: true, ...more })
const gift = (name, style, kind, rank, from, text, more = {}) => art(name, style, kind, rank, 0, text, { from, gift: true, ...more })

const tree = {
  // Vent
  'vent.plume': art('Plume du vent', 'wind', 'shot', 'D', 1, 'Une plume, un souffle, et l’autre cherche encore d’où c’est venu.'),
  'vent.pas': art('Pas de la bourrasque', 'wind', 'rush', 'C', 2, 'Tu pars avant ta décision.', { needs: ['vent.plume'], rank: 1 }),
  'vent.haleine': habit('Poumons de coureur', 1, 'Tu montes les marches du relais en chantant. Faux, mais en chantant.', { elan: 6 }, { needs: ['vent.plume'] }),
  'vent.drap': art('Drap qui claque', 'wind', 'guard', 'C', 2, 'Le vent se tend devant toi comme un drap un jour de lessive.', { needs: ['vent.plume'], rank: 1 }),
  'vent.cerfs': art('Lâcher de cerfs-volants', 'wind', 'volley', 'C', 2, 'Cinq lames légères partent en arc et reviennent rarement seules.', { needs: ['vent.pas'], rank: 1, tune: { count: 5, pattern: 'arc' } }),
  'vent.appel': art('Appel d’air', 'wind', 'field', 'B', 3, 'Quelqu’un a laissé une porte ouverte au milieu de la rue. Tout y va.', { needs: ['vent.cerfs'], rank: 2, tune: { pull: true } }),
  'vent.saute': art('Saute de vent', 'wind', 'blink', 'B', 2, 'Le vent tourne. Toi aussi.', { needs: ['vent.pas'], rank: 1 }),
  'vent.fil': habit('Fil du vent', 3, 'Tes techniques trouvent la couture de la garde adverse.', { souffle: 7, rupture: 6 }, { needs: ['vent.cerfs'], rank: 2 }),
  'vent.echarpe': art('Écharpe de tempête', 'wind', 'mode', 'B', 3, 'Elle flotte même à l’intérieur. Les gens trouvent ça malpoli.', { needs: ['vent.drap', 'vent.saute'], rank: 2 }),
  'vent.cimes': art('Ouragan des cimes', 'wind', 'shot', 'A', 5, 'Il monte d’abord, il tombe ensuite. Mieux vaut avoir quitté le milieu.', { needs: ['vent.appel', 'vent.echarpe'], rank: 3, tune: { storm: true } }),
  // Eau
  'eau.perle': art('Perle de pluie', 'water', 'shot', 'D', 1, 'Une seule goutte, lancée comme si elle comptait.'),
  'eau.prison': art('Marée aux genoux', 'water', 'bind', 'C', 2, 'Elle ne monte pas plus haut. Essaie quand même de courir.', { needs: ['eau.perle'], rank: 1, tune: { knee: true } }),
  'eau.patience': habit('Patience de l’eau', 1, 'Tu as attendu des destinataires sous la pluie. Un adversaire, ce n’est rien.', { vie: 30 }, { needs: ['eau.perle'] }),
  'eau.gouttiere': art('Gouttière percée', 'water', 'volley', 'C', 2, 'Cinq gouttes au même endroit. C’est la troisième qui agace.', { needs: ['eau.perle'], rank: 1, tune: { count: 5, pattern: 'drill' } }),
  'eau.lessive': art('Grande lessive', 'water', 'burst', 'C', 2, 'Tout ce qui se trouvait autour de toi se trouve maintenant plus loin, et propre.', { needs: ['eau.gouttiere'], rank: 1 }),
  'eau.puits': art('Eau du puits', 'water', 'heal', 'B', 3, 'Fraîche, un peu de fer, un goût de corde. Elle remet debout.', { needs: ['eau.prison'], rank: 1 }),
  'eau.digue': art('Digue de fortune', 'water', 'wall', 'B', 3, 'Trois planches d’eau clouées à la hâte. Elles tiennent, c’est vexant pour les vraies digues.', { needs: ['eau.lessive'], rank: 2 }),
  'eau.crue': habit('Lent, puis d’un coup', 3, 'Tes techniques pèsent leur poids d’eau, et les coups des autres le perdent en route.', { souffle: 6, garde: 5 }, { needs: ['eau.puits'], rank: 2 }),
  'eau.flaque': art('Flaque rancunière', 'water', 'guard', 'A', 4, 'Tout le monde marche dedans. Elle a décidé de rendre les coups.', { needs: ['eau.digue'], rank: 2, tune: { reflect: true, duration: 2.6 } }),
  'eau.sources': art('Vague des mille sources', 'water', 'beam', 'A', 5, 'Toutes les fontaines de la ville baissent d’un doigt au même moment.', { needs: ['eau.flaque', 'eau.crue'], rank: 3 }),
  // Feu
  'feu.braise': art('Braise vive', 'fire', 'shot', 'D', 1, 'Petite, orange, rancunière.'),
  'feu.salve': art('Salve de braises', 'fire', 'volley', 'C', 2, 'Le brasero du marché éternue.', { needs: ['feu.braise'], rank: 1 }),
  'feu.mains': habit('Mains de cuisinier', 1, 'Tu attrapes les casseroles sans torchon. Kaede n’aime pas ça.', { force: 4 }, { needs: ['feu.braise'] }),
  'feu.tisonnier': art('Coup de tisonnier', 'fire', 'strike', 'C', 2, 'De près, le feu n’a plus besoin de viser.', { needs: ['feu.braise'], rank: 1, tune: { hits: 2 } }),
  'feu.brasero': art('Brasero renversé', 'fire', 'field', 'C', 2, 'Le sol devient un endroit où il vaut mieux ne pas être.', { needs: ['feu.salve'], rank: 1 }),
  'feu.meche': art('Course de la mèche', 'fire', 'rush', 'B', 3, 'Une ligne droite, une étincelle au bout, et la surprise à l’arrivée.', { needs: ['feu.tisonnier'], rank: 2, tune: { echo: 2 } }),
  'feu.cendre': art('Manteau de cendre', 'fire', 'guard', 'B', 3, 'Il tombe en poussière au premier vrai coup. C’est le deuxième qui te trouve prêt·e.', { needs: ['feu.brasero'], rank: 2 }),
  'feu.appetit': habit('Appétit du feu', 3, 'Au début, on te trouve calme. C’est une question de minutes.', { force: 5, souffle: 5 }, { needs: ['feu.brasero'], rank: 2, trait: 'appetit' }),
  'feu.foyer': art('Cœur du foyer', 'fire', 'mode', 'B', 3, 'La chaleur d’une cuisine un soir d’hiver, avec de l’élan.', { needs: ['feu.meche', 'feu.cendre'], rank: 2 }),
  'feu.sommets': art('Incendie des sommets', 'fire', 'field', 'A', 5, 'Les veilleurs des autres villes le notent dans leur carnet, avec l’heure.', { needs: ['feu.foyer', 'feu.appetit'], rank: 3 }),
  // Clochette
  'cloche.tinte': art('La cloche écoute', 'chakra', 'sense', 'D', 1, 'Un tintement, et tu sais où est l’autre. Il sait aussi où tu es.'),
  'cloche.battant': art('Battant de cloche', 'chakra', 'strike', 'C', 2, 'Un seul coup, qui sonne après.', { needs: ['cloche.tinte'], rank: 1, tune: { color: 0xe8b04a, sound: true } }),
  'cloche.onde': art('Petite onde de cloche', 'chakra', 'burst', 'C', 2, 'Un cercle de bronze s’élargit autour de toi, poli mais ferme.', { needs: ['cloche.tinte'], bells: 1, tune: { color: 0xe8b04a, sound: true } }),
  'cloche.muette': art('Cloche muette', 'chakra', 'bind', 'B', 3, 'Le son s’arrête. Celui qui l’écoutait aussi.', { needs: ['cloche.onde'], bells: 2, tune: { color: 0xc9a25d, sound: true } }),
  'cloche.oreille': habit('Oreille absolue', 2, 'Tu entends un coup partir avant de le voir.', { riposte: 20 }, { needs: ['cloche.battant'], bells: 1 }),
  'cloche.volee': art('Cloches à la volée', 'chakra', 'volley', 'B', 3, 'Cinq petites cloches, cinq accents différents.', { needs: ['cloche.battant', 'cloche.onde'], bells: 3, tune: { color: 0xf0c163, sound: true, count: 5, pattern: 'arc' } }),
  'cloche.nom': art('Cloche au nom perdu', 'chakra', 'mode', 'A', 4, 'Tu prononces un nom que tout le monde a oublié. L’air se souvient, et il se range de ton côté.', { needs: ['cloche.muette', 'cloche.volee'], bells: 4, tune: { color: 0xffd98a, sound: true } }),
  'cloche.cinq': art('Cloche des cinq nuits', 'chakra', 'burst', 'S', 6, 'Cinq villes, un seul coup. Après, on entend enfin la rue.', { needs: ['cloche.nom'], bells: 5, tune: { color: 0xffd27a, sound: true, echo: 2 } }),
  // Relais
  'relais.mains': art('Écho des mains', 'chakra', 'burst', 'D', 1, 'La première chose qu’Isao enseigne, et la dernière qu’on fait correctement.'),
  'relais.raccourci': art('Raccourci du facteur', 'wind', 'blink', 'C', 1, 'Il n’est sur aucun plan. Tu l’as promis à une vieille dame.', { needs: ['relais.mains'] }),
  'relais.pli': art('Pli cacheté', 'paper', 'shot', 'C', 2, 'Distribué en main propre, à grande vitesse.', { needs: ['relais.mains'], rank: 1 }),
  'relais.semelles': habit('Semelles du relais', 2, 'Ressemelées trois fois. Elles connaissent le chemin.', { elan: 8 }, { needs: ['relais.raccourci'], rank: 1 }),
  'relais.sacoche': habit('Double fond', 1, 'Tu trouves toujours une pièce de plus au fond de la sacoche.', { butin: 15 }, { needs: ['relais.pli'], rank: 1 }),
  'relais.liasse': art('Liasse envolée', 'paper', 'volley', 'B', 3, 'Une semaine de courrier en retard, livrée d’un coup.', { needs: ['relais.pli'], rank: 2, tune: { count: 6, pattern: 'fan' } }),
  'relais.double': art('Remplaçants de tournée', 'paper', 'clone', 'B', 3, 'Quand tu as du retard, le relais envoie du monde. Ils te ressemblent, en plus ponctuels.', { needs: ['relais.semelles'], rank: 2 }),
  'relais.recommande': art('Pli recommandé', 'paper', 'shot', 'A', 4, 'Il faut signer. Deux fois.', { needs: ['relais.liasse', 'relais.double'], rank: 3, tune: { echo: 2 } }),
  // Rempart
  'rempart.pieds': habit('Pieds plantés', 1, 'On te bouscule, on s’excuse.', { vie: 25, garde: 2 }),
  'rempart.epaule': art('Coup d’épaule du portier', 'taijutsu', 'rush', 'C', 2, 'Genjirô ouvre les portes comme ça quand il a oublié sa clé.', { needs: ['rempart.pieds'], rank: 1 }),
  'rempart.garde': art('Garde du fugitif', 'chakra', 'guard', 'B', 2, 'Une garde inventée par quelqu’un qui courait. Elle marche mieux à l’arrêt.', { needs: ['rempart.pieds'], rank: 1 }),
  'rempart.doublure': habit('Doublure de soie', 2, 'Cousue à l’envers, pour toi. On ne la voit pas, elle si.', { garde: 7 }, { needs: ['rempart.garde'], rank: 1 }),
  'rempart.main': habit('Main ferme', 2, 'Ta main ne tremble plus après une parade. L’autre, si.', { riposte: 25 }, { needs: ['rempart.garde'], rank: 1 }),
  'rempart.baume': art('Baume de Nao', 'heal', 'heal', 'B', 3, 'La recette tient au dos d’une enveloppe. Il manque un ingrédient, il a dessiné un visage à la place.', { needs: ['rempart.epaule'], rank: 1 }),
  'rempart.lueur': habit('Dernière lueur', 3, 'Une fois par combat, le coup qui devait t’abattre te laisse debout.', { vie: 20 }, { needs: ['rempart.doublure'], rank: 2, trait: 'lueur' }),
  'rempart.faille': art('Faille de la digue', 'earth', 'field', 'A', 4, 'Tu connais l’endroit exact où une digue cède. Tu l’as vu de trop près.', { needs: ['rempart.main', 'rempart.baume'], rank: 2 }),
  'rempart.onde': art('Onde du rempart', 'chakra', 'burst', 'S', 5, 'Le mur recule d’un pas pour prendre son élan.', { needs: ['rempart.faille', 'rempart.lueur'], rank: 3 }),
  'rempart.serment': art('Serment des quatre rives', 'heal', 'mode', 'S', 6, 'Tant que tu tiens, ils tiennent. Et l’inverse, surtout.', { needs: ['rempart.onde'], rank: 4 }),
  // Équipe : taught by people, through the effect { learn } of the bond quests.
  'equipe.kaede': gift('Compte juste', 'steel', 'volley', 'B', 'kaede', 'Quatre lames, jamais trois. Kaede recompte au vol.', { tune: { count: 4, pattern: 'fan' } }),
  'equipe.rino': gift('Bandage de campagne', 'heal', 'heal', 'C', 'rino', 'Trop serré, efficace, et accompagné d’une remarque sur tes chaussures.'),
  'equipe.takeru': gift('Je passe devant', 'taijutsu', 'wall', 'B', 'takeru', 'Une manière très bruyante de protéger quelqu’un.'),
  'equipe.nao': gift('À ta gauche', 'chakra', 'clone', 'A', 'nao', 'Quelqu’un marche à ta gauche. Il a toujours été là.', { tune: { copies: 1 } }),
  'equipe.genjiro': gift('Entaille haute', 'steel', 'strike', 'B', 'genjiro', 'Un seul trait, à la hauteur de quelqu’un qu’on attend.'),
  'equipe.isao': gift('Leçon particulière', 'chakra', 'bind', 'B', 'isao', '« Ne bouge plus. Voilà. C’était ça, la leçon. »'),
  'equipe.neri': gift('Larmes de verre', 'ice', 'volley', 'B', 'neri', 'Neri les souffle, tu les lances. Elle te demandera de rapporter les morceaux.', { tune: { crystal: true, color: 0x7fd8c9, count: 5, pattern: 'arc' } }),
  'equipe.dogo': gift('Pierre qui tient', 'earth', 'wall', 'A', 'dogo', 'Dôgo n’a pas donné de nom à ce geste. Il a posé ta main au bon endroit.'),
  'equipe.sena': gift('Un seul souffle', 'lightning', 'rush', 'A', 'sena', 'Sena n’en a qu’un, alors elle le dépense bien.'),
  'equipe.hisa': gift('Note tenue', 'chakra', 'beam', 'A', 'hisa', 'Un tuyau bien accordé, une note qui refuse de finir.', { tune: { color: 0x9fc8e8, sound: true } }),
}
export const arts = Object.fromEntries(Object.entries(tree).map(([id, node]) => [id, { ...node, id, branch: id.split('.')[0] }]))
export const starters = { wind: 'vent.plume', water: 'eau.perle', fire: 'feu.braise' }

// Another affinity can be studied once leading a team, at a higher price.
const foreign = (save, node) => {
  const { affinity } = branches[node.branch]
  return !!affinity && affinity !== save.affinity
}
export const price = (save, id) => (arts[id].cost ? arts[id].cost + (foreign(save, arts[id]) ? 1 : 0) : 0)
export const owned = (save) => {
  const list = save.arts.filter((id) => arts[id])
  const first = starters[save.affinity]
  return list.includes(first) ? list : [first, ...list]
}
const known = (save, id) => owned(save).includes(id)
export const spent = (save) => save.arts.reduce((n, id) => n + (arts[id] && id !== starters[save.affinity] ? price(save, id) : 0), 0)
export const earned = (save) => levelOf(save.xp).level - 1 + 2 * save.rank
export const spare = (save) => earned(save) - spent(save)

// Why a node is closed, in the words shown under it. Empty when it can be learned.
export function closed(save, id) {
  const node = arts[id]
  if (!node) return 'Technique inconnue'
  if (known(save, id)) return 'Déjà apprise'
  if (node.gift) return 'Quelqu’un te la montrera'
  const rank = Math.max(node.rank || 0, foreign(save, node) ? 2 : 0)
  if (save.rank < rank) return 'Grade ' + ranks[rank]
  if (node.bells && bellCount(save) < node.bells) return node.bells === 1 ? 'Après une cloche' : 'Après ' + node.bells + ' cloches'
  const missing = (node.needs || []).filter((n) => !known(save, n))
  if (missing.length) return 'Demande « ' + missing.map((n) => arts[n].name).join(' » et « ') + ' »'
  const cost = price(save, id)
  return spare(save) < cost ? (cost > 1 ? 'Il faut ' + cost + ' points' : 'Il faut un point') : ''
}
export function study(save, id) {
  if (closed(save, id)) return false
  save.arts.push(id)
  return true
}
// Starting over costs money, never a gift: people do not take back a lesson.
export const relearnCost = (save) => 40 + 12 * levelOf(save.xp).level
export function relearn(save) {
  const cost = relearnCost(save)
  if (save.money < cost || !spent(save)) return false
  save.money -= cost
  save.arts = save.arts.filter((id) => !arts[id] || arts[id].gift)
  return true
}
export const passives = (save) => owned(save).map((id) => arts[id]).filter((n) => n.habit)

const spread = { pair: 'côte à côte', fan: 'en éventail', drill: 'en rafale concentrée', arc: 'en arc de cercle', stars: 'en rotation' }
const cooked = new Map()
export function technique(id) {
  const node = arts[id]
  if (!node || node.habit) return null
  if (!cooked.has(id)) {
    const { name, style, kind, grade, text, tune } = node
    // The index only seeds the generic identifier, replaced right after.
    const a = prepare({ name, style, kind, rank: grade, original: true }, 'saga', 0)
    Object.assign(a, tune, { id, desc: text + ' ' + a.desc })
    if (tune?.reflect) a.desc = text + ' Renvoie les coups pendant ' + String(a.duration).replace('.', ',') + ' s.'
    // prepare() wrote its sentence before the tuning above.
    if (kind === 'volley') a.desc = a.desc.replace(/Lance \d+ projectiles [^.]*/, 'Lance ' + a.count + ' projectiles ' + spread[a.pattern])
    if (kind === 'clone' && a.copies === 1) a.desc = a.desc.replace(/Crée \d+ doubles/, 'Crée un double').replace('qui te suivent et reproduisent', 'qui te suit et reproduit')
    cooked.set(id, a)
  }
  return cooked.get(id)
}
// Same shape as schoolFor(): the scroll of techniques can load it directly.
export function repertoire(save) {
  const list = owned(save).map(technique).filter(Boolean)
  return { arts: list, defaults: list.slice(0, 9).map((a) => a.id), groups: ['Tirs', 'Salves et jets', 'Zone', 'Combat', 'Soutien', 'Alliés'] }
}
