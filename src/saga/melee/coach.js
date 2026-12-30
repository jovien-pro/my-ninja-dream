import { preference, remember } from '../../preferences.js'
import { t } from '../../i18n.js'
import { control, device } from './keys.js'
import { sign, answerSign } from './signs.js'
import { signatures } from './signatures.js'
import { threats } from './strikes.js'

// The first fights teach the rest. One thing at a time, at the moment it is
// useful, while the world holds its breath. A lesson leaves for good once it has
// been put into practice, and stops insisting when the player ignores it.
// `brief` is the line of a telephone, where the fighters need the room.
// A blow that a friend is about to stop is not a question put to the player.
const near = (duel, threat, time) => duel.fighters?.find((f) => f.standing && f.threat === threat && f.eta < time && !duel.allies?.some((a) => a.coming && a.foe === f))
const patience = 3 // times a lesson is shown before it gives up

// The eight schools: a word on the fighter until it is known, and the lesson once.
export const schools = {
  mur: { key: 'Y', word: 'Balaie', text: 'Il avance derrière ses bras et te rend tout ce que tu frappes de face. Une frappe, puis le balayage passe dessous.', brief: 'Une frappe, puis balaie.' },
  duelliste: { key: 'C', word: 'Ne frappe pas', text: 'Il t’appelle pour détourner ton coup. Attends sa fente, pare-la ou écarte-toi : il reste ouvert.', brief: 'Attends sa fente, puis pare.' },
  fauve: { key: 'X', word: 'Esquive le bond', text: 'Il court à quatre pattes, puis saute à la gorge. Écarte-toi quand il décolle : il laboure le sol.', brief: 'Écarte-toi quand il saute.' },
  vent: { key: 'U', word: 'Coupe sa course', text: 'Il tourne trop vite pour se protéger. N’importe quelle frappe l’arrête net.', brief: 'Frappe pendant qu’il court.' },
  brute: { key: 'Espace', word: 'Saute à l’impact', text: 'Quand ses poings tombent, tout le sol tremble. Saute à cet instant : ils y restent plantés.', brief: 'Saute quand ses poings tombent.' },
  tisseur: { key: 'X', word: 'Colle-le', text: 'Il écarte les mains pour lancer un éventail de lames. Esquive vers lui et frappe avant qu’elles partent.', brief: 'Esquive vers lui et frappe.' },
  ruse: { key: 'C', word: 'C’est une feinte', text: 'Il n’est pas blessé. Laisse-le attendre : il se relèvera sans défense. Une technique le surprend aussi.', brief: 'N’approche pas : il se relève sans défense.' },
  charge: { key: 'X', word: 'Écarte-toi', text: 'Il a jeté sa garde et fonce l’épaule en avant. Rien ne l’arrête : écarte-toi, il passe et te tourne le dos.', brief: 'Écarte-toi quand il fonce.' },
  trait: { key: 'X', word: 'Rejoins-le', text: 'Il s’éloigne pour traverser la place d’un seul trait. Rejoins-le et frappe avant qu’il parte, ou pare à l’éclat.', brief: 'Rejoins-le avant qu’il parte.' },
  guet: { key: 'U', word: 'Coupe-lui la route', text: 'Blessé, il tourne autour de toi et choisit son moment. Va au-devant de lui : une frappe le couche.', brief: 'Va vers lui et frappe.' },
  rafale: { key: 'C', word: 'Garde, puis réponds', text: 'Il ne recule plus : il va tout donner d’un coup. Tiens ta garde jusqu’au dernier pied, puis frappe.', brief: 'Tiens ta garde, puis frappe.' },
  etreinte: { key: 'Y', word: 'Frappe lourd', text: 'Il court les bras ouverts et tes petits coups ne l’arrêtent pas. Un coup lourd en pleine poitrine le couche. Sinon, écarte-toi.', brief: 'Un coup lourd l’arrête. Sinon, écarte-toi.' },
  sceau: { key: 'Espace', word: 'Saute au claquement', text: 'Il va plaquer ses deux mains au sol. Saute à cet instant : le sceau court sous tes pieds.', brief: 'Saute quand ses mains touchent le sol.' },
  dos: { key: 'X', word: 'Il passe derrière', text: 'Il va disparaître et frapper dans ton dos. Esquive dès que la fumée tombe, puis retourne-toi.', brief: 'Esquive dès qu’il disparaît.' },
  maitre: { key: 'Y', word: 'Finis autrement', text: 'Il te renvoie l’enchaînement que tu préfères. Termine le tien d’une autre façon et tu passes.', brief: 'Change la fin de ton enchaînement.' },
}
const gestures = Object.entries(schools).map(([id, { key, text, brief }]) => ({
  id: 'geste-' + id, key, answer: signatures[id].flaw, title: signatures[id].name, text, brief, slow: 0.3, least: 4.2, times: 2,
  when: (d) => d.target?.hint === id,
  done: ({ name, data }) => (name === 'flaw' || name === 'answered') && data.id === id,
}))
export const lessons = [
  {
    id: 'decisif', key: 'U', title: 'Coup décisif', text: 'Son équilibre est rompu. Approche et frappe tant qu’il est à genou.',
    brief: 'Il est à genou. Approche et frappe.', slow: 0.4,
    when: (d) => !!d.finishable, done: ({ name, data }) => name === 'hit' && data.kind === 'finish',
  },
  {
    id: 'briser', key: 'X', sign: 'breaker', title: 'Orange · esquive', text: 'Ce coup traverse toutes les gardes. Écarte-toi au dernier moment : le temps ralentit.',
    brief: 'Traverse la garde. Écarte-toi au dernier moment.', slow: 0.2,
    when: (d) => near(d, 'breaker', 0.42), done: ({ name, data, asked }) => asked && name === 'evade' && data.kind !== 'jump',
  },
  {
    id: 'balayer', key: 'Espace', sign: 'sweep', title: 'Bleu · saute', text: 'Le coup passe au ras du sol, sous ta garde.',
    brief: 'Le coup passe sous ta garde.', slow: 0.2,
    when: (d) => near(d, 'sweep', 0.42), done: ({ name, data }) => name === 'evade' && data.kind === 'jump',
  },
  {
    id: 'saisir', key: 'U', sign: 'grab', title: 'Violet · frappe', text: 'Une saisie ignore la garde. Touche ton adversaire avant qu’il t’attrape, ou esquive.',
    brief: 'Touche-le avant qu’il t’attrape, ou esquive.', slow: 0.2,
    when: (d) => near(d, 'grab', 0.6), done: ({ name, asked }) => asked && (name === 'hit' || name === 'evade'),
  },
  {
    id: 'parer', key: 'C', title: 'Pare au bon moment', text: 'Appuie quand l’éclat apparaît sur son bras. Maintenue, la garde encaisse mais se fatigue.',
    brief: 'Appuie quand son bras brille.', slow: 0.2, times: 2,
    when: (d) => near(d, 'blow', 0.26), done: ({ name }) => name === 'parry',
  },
  {
    id: 'riposter', key: 'U', title: 'Riposte', text: 'Il est ouvert juste après une parade ou une esquive.',
    brief: 'Il est ouvert : frappe.', slow: 0.5,
    when: (d) => d.riposte > 0.3, done: ({ name, data }) => name === 'hit' && data.strike?.counter,
  },
  ...gestures,
  {
    id: 'mefiance', key: 'C', mark: 'wary', title: 'Il se méfie de tes techniques', text: 'Elles le blessent, mais ne l’arrêtent plus. Pare, esquive ou mets-le à genou : la suivante le surprendra.',
    brief: 'Pare ou esquive : la suivante le surprendra.', least: 3.6,
    when: (d) => !!d.target?.wary, done: ({ name, data }) => name === 'unwary' && data.earned,
  },
  {
    id: 'suivre', key: 'Y', mark: 'air', title: 'Il t’attend en l’air', text: 'Il a compris ta poursuite. Projette-le sans le suivre, et frappe quand il retombe. À genou, il oublie une fois.',
    brief: 'Ne le suis plus : frappe quand il retombe.', least: 3.6,
    when: (d) => !!d.target?.airwise, done: ({ name }) => name === 'landed',
  },
  {
    id: 'permuter', key: 'C', title: 'Permutation', text: 'Pendant que tu encaisses, laisse une bûche à ta place et passe dans son dos. Tes bûches sont sous ta barre de vie, et chacune demande un peu de chakra.',
    brief: 'Laisse une bûche et passe dans son dos.', slow: 0.25,
    when: (d, now) => d.canSwap && now.chakra >= d.swapPrice && d.hp < 75, done: ({ name }) => name === 'permute',
  },
  {
    id: 'assaut', key: 'Y', title: 'Élan au maximum', text: 'Relâche la frappe puis déclenche ton ultime près de la cible.',
    brief: 'Lance l’assaut.', slow: 0.45,
    when: (d, now) => d.canSurge && !now.busy, done: ({ name }) => name === 'surge',
  },
  {
    id: 'charger', key: 'Y', title: 'Sa garde tient', text: 'Maintiens la touche jusqu’au signal : la frappe chargée la traverse.',
    brief: 'Maintiens jusqu’au signal.',
    when: (d, now) => now.blocked >= 3 && d.target?.guarding, done: ({ name, data }) => name === 'hit' && data.strike?.charge >= 1,
  },
  {
    id: 'foule', key: 'Y', title: 'Dégage le passage', text: 'Après trois frappes, lance le tourbillon pour repousser tout le groupe.',
    brief: 'Après trois frappes, lance le tourbillon.',
    when: (d) => d.foes.length > 1, done: ({ name, data }) => ['wave', 'armyHit'].includes(name) && data.hits > 1 && data.heavy !== false,
  },
  {
    id: 'cibler', key: 'R', title: 'Change d’adversaire', text: 'Vise celui qui prépare une attaque sur ton flanc.',
    brief: 'Surveille aussi les autres.',
    when: (d) => d.foes.length > 1, done: ({ name }) => name === 'target',
  },
  {
    id: 'relance', key: 'U', title: 'Relance', text: 'Frappe de nouveau après le choc pour rattraper ton adversaire.',
    brief: 'Frappe après le choc pour le rattraper.',
    when: (d) => d.relay, done: ({ name, data }) => name === 'hit' && data.strike?.relay,
  },
  {
    id: 'frapper', key: 'U', title: 'Enchaîne', text: 'Trois frappes de suite.', times: 3,
    when: () => true, done: ({ name, data }) => name === 'hit' && data.kind !== 'technique',
  },
  {
    id: 'varier', key: 'Y', title: 'Termine autrement', text: 'Après une frappe : balayage. Après deux : projection. Après trois : tourbillon.',
    brief: 'Après une, deux ou trois frappes.', times: 2,
    when: (d, now) => now.string > 0, done: ({ name, data }) => name === 'hit' && !!(data.strike?.branch || data.strike?.launcher),
  },
]

export function coach({ duel, feel, hands = () => null, charge = () => 100 }) {
  const known = new Set((preference('combat') || '').split(',').filter(Boolean))
  const seen = {}, count = {}
  let current = null, shown = 0, praise = 0, blocked = 0, rest = 0, el = null, drawn = '', off = false
  const save = () => remember('combat', [...known].join(','))
  function learn(lesson) {
    known.add(lesson.id)
    save()
  }
  const stop = duel.watch((name, data) => {
    if (off) return
    if (name === 'blocked') blocked++
    if (name === 'break' || name === 'start') blocked = 0
    if (name === 'clear') {
      current = null
      praise = rest = 0
    }
    // Something done without being asked is something known. A few gestures only count
    // as an answer: `asked` says that the lesson was on screen.
    for (const lesson of lessons) {
      if (known.has(lesson.id) || !lesson.done({ name, data, asked: current === lesson })) continue
      count[lesson.id] = (count[lesson.id] || 0) + 1
      if (count[lesson.id] < (lesson.times || 1)) continue
      learn(lesson)
      if (current === lesson) praise = 0.75
    }
  })
  function update(dt) {
    if (off || !duel.active || duel.paused || duel.result) {
      current = null
      return
    }
    rest = Math.max(0, rest - dt)
    if (praise > 0) {
      praise -= dt
      if (praise <= 0) {
        current = null
        rest = 0.6
      }
      return
    }
    const now = { chakra: charge(), blocked, string: hands()?.sign.length || 0, busy: !!hands()?.assaulting }
    if (current) {
      shown += dt
      const urgent = current.slow && !current.least && current !== lessons[0]
      if (shown > (urgent ? 1.6 : 6) || (!current.when(duel, now) && shown > (current.least ?? (urgent ? 0.9 : 1.8)))) {
        current = null
        rest = urgent ? 0.25 : 1.4
      }
    }
    // A danger comes before a piece of advice.
    for (const lesson of lessons) {
      if (current && lessons.indexOf(lesson) >= lessons.indexOf(current)) break
      if (known.has(lesson.id) || (seen[lesson.id] || 0) >= patience * (lesson.id === 'parer' ? 2 : 1)) continue
      if (rest && !lesson.slow) continue
      if (!lesson.when(duel, now)) continue
      current = lesson
      shown = 0
      seen[lesson.id] = (seen[lesson.id] || 0) + 1
      if (lesson.slow) feel.slow(lesson.slow, lesson.answer ? 1.1 : lesson.sign || lesson.id === 'parer' ? 0.8 : 0.45, 7)
      break
    }
  }
  function show(on) {
    const lesson = on ? current : null
    if (!lesson) {
      if (el && !el.hidden) el.hidden = true
      drawn = ''
      return
    }
    if (!el) {
      el = document.createElement('div')
      el.id = 'fightLesson'
      el.setAttribute('role', 'status')
      el.innerHTML = '<div></div><b></b><span></span>'
      document.getElementById('hud').append(el)
    }
    const said = lesson.id + control(lesson.key)
    if (drawn !== said) {
      drawn = said
      el.style.setProperty('--tint', lesson.sign ? threats[lesson.sign].colour : lesson.answer ? '#ffd76a' : lesson.mark === 'air' ? '#ffb3c7' : lesson.mark ? '#9fe3ea' : '#ffc34d')
      el.firstChild.innerHTML = lesson.answer ? answerSign(lesson.answer) + '<kbd></kbd>' : (lesson.sign || lesson.mark ? sign(lesson.sign || lesson.mark) : '') + '<kbd></kbd>'
      el.firstChild.lastChild.textContent = control(lesson.key)
      el.children[1].textContent = t(lesson.title)
      el.children[2].textContent = t((device() === 'touch' && lesson.brief) || lesson.text).replace(/ (?=[:;!?])/g, '\u00a0')
      el.hidden = true // starts its entrance again
      void el.offsetWidth
    }
    if (el.hidden) el.hidden = false
    el.classList.toggle('done', praise > 0)
  }
  return {
    update, show,
    get lesson() { return current?.id ?? '' },
    get known() { return known },
    // The saga may teach at its own pace.
    set off(on) { off = !!on },
    get off() { return off },
    forget() {
      known.clear()
      for (const k of Object.keys(seen)) delete seen[k]
      for (const k of Object.keys(count)) delete count[k]
      save()
    },
    dispose: stop,
  }
}
