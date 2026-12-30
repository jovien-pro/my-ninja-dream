import { equipmentV4, ownMoves } from './fightingKits.js'
import { styleOf } from './combatStyle.js'
import { phrase } from './comboIdentity.js'
export { comboStyle } from './comboIdentity.js'
// Combos are choreography invented for the game. The individual implements
// are shared between the loadout, pose solver, attack timing and collision.
const kit = (kind, name, model = kind, dual = false) => ({ kind, name, model, dual })
export const arsenal = {
  naruto: kit('sun', 'Sabre solaire'),
  sasuke: kit('sword', 'Kusanagi'),
  shisui: kit('sword', 'Tantô de Shisui', 'short'),
  orochimaru: kit('sword', 'Épée de Kusanagi', 'serpent'),
  boruto: kit('sword', 'Sabre de Boruto'),
  hidan: kit('hook', 'Faux à trois lames'),
  kamatari: kit('hook', 'Grande faux', 'sickle'),
  bee: kit('twins', 'Sept sabres', 'twins', true),
  kisame: kit('heavy', 'Samehada', 'samehada'),
  suigetsu: kit('heavy', 'Fendoir de Kiri', 'cleaver'),
  temari: kit('wind', 'Éventail aux trois lunes'),
  madara: kit('wind', 'Gunbai', 'gunbai'),
  obito: kit('wind', 'Éventail de guerre', 'gunbaiDark'),
  kawaki: kit('morph', 'Bras-lame rétractable'),
  tenten: kit('pole', 'Bâton de combat'),
  hiruzen: kit('pole', 'Bâton de diamant', 'enma'),
  iwabee: kit('pole', 'Bâton de roche', 'rock'),
  jigen: kit('pole', 'Bâton noir', 'rod'),
  asuma: kit('claws', 'Lames de chakra', 'claws', true),
  minato: kit('knife', 'Kunaï à trois pointes', 'trident'),
  haku: kit('knife', 'Aiguilles de glace', 'needles', true),
  kakashi: kit('knife', 'Kunaï'),
  itachi: kit('knife', 'Kunaï'),
  danzo: kit('knife', 'Kunaï de vent'),
  sarada: kit('knife', 'Kunaï'),
  anko: kit('knife', 'Kunaï'),
  iruka: kit('knife', 'Kunaï'),
  shikamaru: kit('knife', 'Kunaï à parchemin', 'tag'),
  tobirama: kit('sword', 'Sabre du Second'),
  sai: kit('ink', 'Pinceau de combat'),
  inojin: kit('ink', 'Pinceau de combat'),
  kankuro: kit('puppet', 'Marionnette de Suna'),
  sasori: kit('puppet', 'Marionnette de combat'),
  gaara: kit('sand', 'Épée de sable'),
  ...equipmentV4,
}
// Weapons reserved for the people of the world. The playable roster
// and its equipment filters stay independent of these local opponents.
const plain = (...args) => ({ ...kit(...args), local: true })
const localKit = {
  'local-master': plain('pole', 'Bâton à anneaux', 'rings'),
  'local-sentry': plain('pole', 'Lance de la garde', 'spear'),
  'local-scout': plain('knife', 'Kunaï de reconnaissance'),
  'local-patrol': plain('knife', 'Kunaï de patrouille'),
  'local-scribe': plain('ink', 'Pinceau de calligraphie'),
  'local-dance': plain('wind', 'Éventail de fête'),
}
export const weaponFor = (key) => arsenal[key === 'armor' ? 'naruto' : key] || localKit[key] || null
const handSchools = {
  roshi: 'smash', bunpuku: 'palm',
  raikage4: 'smash',
  raikage2: 'smash',
  choza: 'smash',
  fuguki: 'smash',
  ginkaku: 'smash',
  jinin: 'smash',
  jinpachi: 'smash',
  jirobo: 'smash',
  kinkaku: 'smash',
  shurado: 'smash',
  garo: 'smash',
  gozu: 'fang',
  hana: 'fang',
  meizu: 'fang',
  yugito: 'fang',
  gakido: 'palm',
  hagoromo: 'palm',
  hamura: 'palm',
  hizashi: 'palm',
  mito: 'palm',
  momoshiki: 'palm',
  pain: 'palm',
  torune: 'palm',
  atsui: 'kick',
  genma: 'kick',
  han: 'kick',
  kimimaro: 'kick',
  kurotsuchi: 'kick',
  dai: 'kick',
  mirai: 'kick',
  sakon: 'kick',
  ugai: 'palm',
  doki: 'smash',
  kinshiki: 'smash',
  sabu: 'smash',
  torifu: 'smash',
  koharu: 'palm',
  ishikawa: 'palm',
  gyuki: 'fox',
  isobu: 'fox',
  gamabunta: 'fox',
  gamahiro: 'fox',
  gamamaru: 'fox',
  ibuse: 'fox',
  manda: 'fox',
  gamatatsu: 'fang',
  tora: 'fang',
  kyodaigumo: 'fang',
  baku: 'fox',
  genbu: 'fox',
  kokuo: 'fox',
  gamaken: 'fox',
  enma: 'fox',
  shukaku: 'fox',
  songoku: 'fox',
  jubi: 'fox',
  aoda: 'fang',
  chomei: 'fang',
  fukasaku: 'fang',
  gama: 'fang',
  katsuyu: 'fang',
  kosuke: 'fang',
  matatabi: 'fang',
  pochi: 'fang',
  saiken: 'fang',
  shima: 'fang',
  shu: 'fang',
  ninkame: 'fang',
  hakuja: 'fang',

  'local-keeper': 'palm',
  'local-messenger': 'kick',
  'local-porter': 'smash',
  'local-dance': 'kick',
  'local-herbs': 'palm',
  'local-artisan': 'smash',
  'local-weaver': 'palm',
  'local-mechanic': 'smash',
  'local-potter': 'palm',
  'local-forge': 'smash',
  'local-elder': 'palm',
  'local-traveller': 'kick',
  lee: 'kick',
  metal: 'kick',
  guy: 'kick',
  hinata: 'palm',
  neji: 'palm',
  himawari: 'palm',
  sakura: 'smash',
  tsunade: 'smash',
  chocho: 'smash',
  choji: 'smash',
  jugo: 'smash',
  boro: 'smash',
  kurama: 'fox',
  akamaru: 'fang',
  kiba: 'fang',
  pakkun: 'fang',
  kamatari: 'fang',
  tonton: 'fang',
}
const move = (name, action, duration, range, damage, options = {}) => ({
  name,
  action,
  duration,
  range,
  damage,
  ...options,
})
const spin = { turn: 1, arc: -1 }
const drop = { dive: true, arc: 0.1 }
const reverse = { turn: -1, arc: -1 }
const styles = {
  sun: [
    move('Taille montante', 'rise', 0.43, 2.08, 17),
    move('Revers solaire', 'cut', 0.46, 2.14, 21),
    move('Frappe du zénith', 'split', 0.58, 2.27, 32),
  ],
  sword: [
    move('Coupe éclair', 'cut', 0.35, 2.07, 15),
    move('Contre-taille', 'rise', 0.36, 2.12, 16),
    move('Estoc du faucon', 'jab', 0.39, 2.31, 18),
    move('Croissant de lune', 'circle', 0.58, 2.25, 28, spin),
  ],
  hook: [
    move('Crochet sanglant', 'hook', 0.46, 2.18, 19),
    move('Retour de faux', 'rise', 0.44, 2.22, 21),
    move('Moisson écarlate', 'circle', 0.63, 2.41, 31, reverse),
  ],
  twins: [
    move('Lame droite', 'cut', 0.28, 1.94, 12),
    move('Lame gauche', 'left', 0.28, 1.94, 12),
    move('Taille croisée', 'cross', 0.34, 2, 17),
    move('Danse des sept sabres', 'circle', 0.56, 2.14, 26, spin),
  ],
  heavy: [
    move('Brise-garde', 'cut', 0.56, 2.4, 24),
    move('Revers de la Brume', 'rise', 0.55, 2.38, 26),
    move('Fendeur de roche', 'split', 0.72, 2.57, 38),
  ],
  wind: [
    move('Rafale', 'rise', 0.46, 2.57, 17),
    move('Vent de travers', 'cut', 0.43, 2.86, 21),
    move('Œil du cyclone', 'circle', 0.6, 3.15, 27, spin),
  ],
  pole: [
    move('Pointe haute', 'jab', 0.35, 2.28, 14),
    move('Balayage', 'low', 0.39, 2.15, 18),
    move('Revers du bâton', 'rise', 0.37, 2.26, 17),
    move('Moulinet', 'circle', 0.53, 2.32, 25, reverse),
  ],
  morph: [
    move('Lame du sceau', 'cut', 0.33, 2.01, 15),
    move('Pointe allongée', 'jab', 0.36, 2.39, 17),
    move('Revers du sceau', 'rise', 0.32, 2.04, 18),
    move('Tourbillon des lames', 'circle', 0.54, 2.26, 26, reverse),
  ],
  claws: [
    move('Griffe directe', 'jab', 0.27, 1.71, 12),
    move('Griffe inverse', 'left', 0.28, 1.71, 13),
    move('Cisailles', 'cross', 0.33, 1.83, 16),
    move('Serres du vent', 'rise', 0.41, 1.93, 24),
  ],
  knife: [
    move('Entaille', 'cut', 0.27, 1.62, 12),
    move('Riposte', 'rise', 0.29, 1.67, 13),
    move('Pointe furtive', 'jab', 0.35, 1.89, 17),
    move('Coup de talon', 'heel', 0.46, 1.91, 22, spin),
  ],
  ink: [
    move('Trait ascendant', 'rise', 0.33, 1.9, 14),
    move('Barre oblique', 'cut', 0.34, 1.94, 16),
    move('Sceau circulaire', 'circle', 0.49, 2.04, 22, reverse),
  ],
  puppet: [
    move('Fils tendus', 'jab', 0.43, 3.27, 17),
    move('Pince de bois', 'hook', 0.46, 3.36, 19),
    move('Piège articulé', 'split', 0.54, 3.68, 25),
  ],
  sand: [
    move('Lame des dunes', 'rise', 0.43, 2.14, 18),
    move('Vent de sable', 'cut', 0.43, 2.26, 19),
    move('Tempête du désert', 'circle', 0.56, 2.56, 26, spin),
  ],
  fist: [
    move('Direct', 'punch', 0.26, 1.57, 10),
    move('Crochet', 'back', 0.28, 1.58, 13),
    move('Coup de genou', 'knee', 0.34, 1.6, 15),
    move('Talon tournant', 'heel', 0.44, 1.94, 22, spin),
  ],
  palm: [
    move('Paume droite', 'punch', 0.23, 1.61, 10),
    move('Paume gauche', 'back', 0.23, 1.61, 10),
    move('Double paume', 'both', 0.33, 1.76, 16),
    move('Rotation céleste', 'circle', 0.46, 2.07, 23, reverse),
  ],
  kick: [
    move('Coup de pied bas', 'lowkick', 0.28, 1.8, 12),
    move('Genou levé', 'knee', 0.28, 1.68, 13),
    move('Coup de pied haut', 'kick', 0.34, 1.9, 17),
    move('Tornade de la Feuille', 'heel', 0.49, 2.06, 24, reverse),
  ],
  smash: [
    move('Coup de poing chargé', 'punch', 0.4, 1.72, 18),
    move('Crochet lourd', 'back', 0.41, 1.74, 21),
    move('Marteau du ciel', 'double', 0.58, 1.98, 33),
  ],
  fang: [
    move('Bond', 'punch', 0.32, 1.64, 13),
    move('Coup de griffe', 'back', 0.32, 1.72, 15),
    move('Croc en vrille', 'circle', 0.47, 1.91, 23, spin),
  ],
  fox: [
    move('Patte du renard', 'punch', 0.47, 3.22, 22),
    move('Morsure', 'back', 0.46, 3.3, 25),
    move('Fouet des neuf queues', 'circle', 0.61, 4.52, 34, spin),
  ],
}
const special = {
  sun: ['Aube céleste', 'Orbite solaire', 'Soleil plongeant', 'Percée solaire'],
  sword: ['Lame ascendante', 'Spirale du faucon', 'Coupe plongeante', 'Percée du faucon'],
  hook: ['Crochet aérien', 'Faux orbitale', 'Faucheuse plongeante', 'Fauchage en course'],
  heavy: ['Lame montante', 'Tourbillon de fer', 'Coupe sismique', 'Charge du fendoir'],
  twins: ['Lames en V', 'Pirouette des lames', 'Double piqué', 'Sabres croisés'],
  pole: ['Perche montante', 'Roue du bâton', 'Pilon céleste', 'Estoc en course'],
  wind: ['Courant ascendant', 'Ouragan', 'Rafale descendante', 'Bourrasque en course'],
  morph: ['Lame ailée', 'Danse des lames', 'Pointe météore', 'Lame projetée'],
  claws: ['Griffes du ciel', 'Vrille des serres', 'Coup de vautour', 'Bond des serres'],
  knife: ['Entaille en vol', 'Revers en vrille', 'Pointe plongeante', 'Percée furtive'],
  ink: ['Pinceau volant', 'Arabesque', 'Trace plongeante', 'Trait fulgurant'],
  sand: ['Dune céleste', 'Tempête en vol', 'Chute de sable', 'Pointe de sable'],
  puppet: ['Fils ascendants', 'Roue de bois', 'Chute articulée', 'Projection de bois'],
  kick: ['Coup de pied sauté', 'Vrille de Konoha', 'Talon plongeant', 'Genou en course'],
  palm: ['Paume montante', 'Rotation aérienne', 'Double paume plongeante', 'Paume en course'],
  smash: ['Poing du ciel', 'Vrille de fer', 'Poing météore', 'Poing en course'],
  fang: ['Crocs en vol', 'Griffes en vrille', 'Bond plongeant', 'Ruée'],
  fox: ['Griffes célestes', 'Spirale des queues', 'Choc de Kyûbi', 'Charge du renard'],
  fist: ['Coup de pied sauté', 'Talon en vrille', 'Marteau plongeant', 'Coup d’épaule'],
}
export function school(key, drawn) {
  return (drawn && weaponFor(key)?.kind) || handSchools[key] || 'fist'
}
// The original equipment shares a mesh and a timing table within each
// school. Give each wielder their own path through those contact windows.
// The turning finish stays on the long beat that can carry the rotation.
const sequence = (actions, labels) => ({ strokes: actions.split(' '), ground: labels.split('|') })
const blades = {
  anko: sequence('low jab rise circle', 'Fauchage|Pointe furtive|Crochet au corps|Revers en vrille'),
  iruka: sequence('rise cut jab heel', 'Riposte|Entaille|Pointe haute|Talon en vrille'),
  kakashi: sequence('cut low jab circle', 'Entaille|Balayage|Pointe furtive|Tornade de la Feuille'),
  shikamaru: sequence('jab low hook heel', 'Pointe du rempart|Fauchage|Crochet au corps|Coup de talon'),
  danzo: sequence('rise jab cut circle', 'Courant ascendant|Pointe haute|Contre-taille|Serres du vent'),
  haku: sequence('jab left cross circle', 'Pointe furtive|Lame gauche|Taille croisée|Averse de pointes'),
  minato: sequence('jab cut rise circle', 'Pointe haute|Coupe éclair|Lame montante|Vrille de Konoha'),
  sarada: sequence('cut jab rise heel', 'Entaille|Pointe furtive|Frappe ascendante|Talon en vrille'),
  orochimaru: sequence('jab hook rise circle', 'Pointe allongée|Crochet au corps|Lame montante|Danse des lames'),
  shisui: sequence('low cut jab circle', 'Balayage|Contre-taille|Pointe furtive|Revers en vrille'),
  tobirama: sequence('rise cut low circle', 'Taille montante|Coupe éclair|Fauchage|Tourbillon des lames'),
  boruto: sequence('cut jab rise circle', 'Entaille|Pointe haute|Coupe ascendante|Vrille de Konoha'),
  kamatari: sequence('low hook circle', 'Fauchage|Crochet sanglant|Revers en vrille'),
  sasori: sequence('jab rise split', 'Fils tendus|Fils ascendants|Piège articulé'),
  suigetsu: sequence('low cut split', 'Fauchage|Contre-taille|Coupe sismique'),
  obito: sequence('low rise circle', 'Balayage|Courant ascendant|Tornade'),
  madara: sequence('cut low circle', 'Vent de travers|Fauchage|Tornade'),
  hiruzen: sequence('rise low cut circle', 'Revers du bâton|Balayage|Coup de revers|Roue du bâton'),
  iwabee: sequence('cut rise low circle', 'Brise-garde|Revers du bâton|Fauchage|Vrille de fer'),
  jigen: sequence('jab cut jab circle', 'Pointe haute|Coup de revers|Pointe allongée|Roue du bâton'),
  inojin: sequence('low rise circle', 'Balayage du pinceau|Trait ascendant|Sceau circulaire'),
}
const paws = {
  kamatari: sequence('rise low circle', 'Griffe oblique|Balayage|Vrille des serres'),
  pakkun: sequence('low punch circle', 'Fauchage|Morsure|Griffes en vrille'),
  tonton: sequence('punch rise circle', 'Charge|Frappe ascendante|Tornade'),
}
function signature(key, armed) {
  return armed ? blades[key] : paws[key]
}
export function comboTips(key, drawn = true) {
  const own = ownMoves(key, drawn)
  if (own) return { ground: own.ground, air: own.air, run: own.run }
  const kind = school(key, drawn),
    labels = special[kind]
  const style = !(drawn && weaponFor(key)) && styleOf(key)
  if (style)
    return {
      ground: style.ground.map((m) => m.name),
      air: style.air.map((m) => m.name),
      run: style.run.name,
    }
  const solo = signature(key, drawn && weaponFor(key))
  return { ground: solo?.ground ?? styles[kind].map((m) => m.name), air: labels.slice(0, 3), run: labels[3] }
}
export function strikeFor(key, drawn, index, air, running) {
  const kind = school(key, drawn),
    set = styles[kind],
    labels = special[kind]
  const armed = drawn && !!weaponFor(key)
  const total = air ? 3 : set.length
  const i = index % total
  const last = i === total - 1,
    run = !!(running && !i && !air)
  let hit = set[i]
  if (air) {
    const action = armed ? ['rise', 'circle', 'split'] : ['kick', 'heel', 'double']
    const from = last ? set.at(-1) : set[i]
    hit = move(
      labels[i],
      action[i],
      from.duration * 0.87,
      from.range + 0.15,
      from.damage + 2,
      i === 1 ? spin : last ? drop : {},
    )
  } else if (run) {
    hit = move(
      labels[3],
      armed ? (kind === 'hook' ? 'hook' : 'jab') : kind === 'kick' ? 'knee' : 'punch',
      set[0].duration * 0.95,
      set[0].range + 0.23,
      set[0].damage + 4,
    )
  }
  // Select the authored gesture, then apply this fighter's rhythm to it.
  const style = !armed && styleOf(key)
  const own = ownMoves(key, armed) || (!run && !air && signature(key, armed))
  const stroke = own
    ? {
        name: run ? own.run : (air ? own.air : own.ground)[i],
        action: !run && !air && own.strokes ? own.strokes[i] : hit.action,
      }
    : style && (run ? style.run : (air ? style.air : style.ground)[i])
  const short = ['short', 'white'].includes(weaponFor(key)?.model)
  const action = stroke?.action ?? hit.action
  return phrase(key, {
    ...hit,
    ...stroke,
    kind,
    armed,
    run,
    air,
    step: i + 1,
    total,
    swing: last ? 2 : i % 2,
    height: air ? (hit.dive ? 2.45 : 1.75) : 1.08,
    arc: hit.arc ?? (action === 'jab' ? 0.72 : action === 'split' ? 0.75 : 0.43),
    range: hit.range - (short && armed ? 0.18 : 0),
    force: last ? 3.8 : i ? 1 : 0.75,
  })
}
