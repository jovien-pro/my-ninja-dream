// Courtyard encounters in Konoha. The story still owns its objectives and
// dialogue. These short visits never advance or replace the tracked quest.
import { language } from '../../i18n.js'
import { apply } from '../state.js'

const tr = (fr, en) => language() === 'en' ? en : fr
const child = ['Akiho', 'Rinji']
const fourth = 'liberte.quatrieme'
const firstGame = 'liberte.balle'
const skewer = 'liberte.dango'
const colors = () => [tr('verte', 'green'), tr('blanche', 'white'), tr('rose', 'pink')]
const orders = [
  [2, 0, 1], [1, 2, 0], [0, 1, 2], [2, 1, 0], [1, 0, 2], [0, 2, 1],
]
const afterDisappearance = (save) => save.flags['feuille.matin'] || save.quests['feuille.matin']?.done

// Slot 0 and 1 belong to the children, 2 is the courier, 3 is an empty
// place. The player can leave at any time. Only a completed catch counts.
export function rally(sender, { save, subtitle, note, keep, game }) {
  const hasEcho = !!afterDisappearance(save)
  let count = 0, from = sender, to = 2, phase = 0, ending = false
  let finished = false, focus = sender
  const send = (dst) => {
    from = to
    to = dst
    phase = 0
    focus = from === 2 ? to : from
  }
  const say = (name, text) => subtitle({ name, text })
  say(child[sender], tr('Trois passes, sans la faire tomber !', 'Three passes. Keep it in the air!'))

  const finish = (secret) => {
    ending = true
    if (secret) {
      say('Rinji', tr('C’est bizarre… On jouait toujours à quatre, non ?', 'That’s odd… There used to be four of us, right?'))
      if (!save.flags[fourth]) {
        apply(save, [{ set: fourth }, { bond: ['nao', 1] }, { xp: 20 }])
        note('bond', tr('La quatrième passe', 'The fourth pass'), tr('Ta clochette a répondu. Lien avec Nao +1 · 20 XP', 'Your bell answered. Nao bond +1 · 20 XP'))
      }
    } else {
      say('Akiho', tr('Trois ! Cette fois, la balle n’a même pas touché le toit !', 'Three! It didn’t even hit the roof this time!'))
      if (!save.flags[firstGame]) {
        apply(save, [{ set: firstGame }, { xp: 10 }])
        note('done', tr('Une partie au relais', 'A relay game'), tr('Trois passes · 10 XP', 'Three passes · 10 XP'))
      }
    }
    keep()
  }

  return {
    get finished() { return finished },
    get holder() { return to },
    get prompt() {
      if (finished || ending || to !== 2 || phase < 1.7) return null
      const next = count === 3 ? 3 : 1 - from
      return {
        verb: tr('Lancer', 'Throw'),
        name: next === 3 ? tr('à la place vide', 'to the empty spot') :
          tr('à ' + child[next], 'to ' + child[next]) + ' · ' + (count + 1) + '/3',
        run() { if (to === 2 && phase >= 1.7 && !ending) send(next) },
      }
    },
    step(dt) {
      const was = phase
      phase += dt
      if (was < 1.49 && phase >= 1.49) {
        game.bell?.(to === 3 ? 988 : from === 3 ? 784 : to === 2 ? 440 : 523)
        if (to < 2 && from === 2) {
          if (ending) finished = true
          else if (++count === 3 && !hasEcho) finish(false)
        } else if (from === 3) finish(true)
        if (to === 2 && from !== 3 && count === 3) {
          focus = 3
          say('Akiho', tr('Attends… Il reste une place.', 'Wait… There’s one spot left.'))
        }
      }
      if (!finished && phase >= 1.8) {
        if (to < 2) {
          if (ending) finished = true
          else send(2)
        } else if (to === 3 && phase >= 2.15) send(2)
        else if (to === 2) {
          if (ending && phase >= 2.5) send(0)
          else if (!ending && count < 3) focus = 1 - from
        }
      }
      return { from, to, phase, focus, echo: to === 3 || from === 3 || focus === 3 }
    },
  }
}

function serve({ save, decide, note, keep, game, subtitle }, scene) {
  const number = save.flags[skewer] || 0
  const requested = orders[number % orders.length]
  const names = colors(), [bottom, , top] = requested.map((index) => names[index])
  const text = tr(
    'Ita a les mains prises. Pour Yuki, la boule ' + top + ' va en haut et la ' + bottom + ' en bas. J’enfile les trois de bas en haut.',
    'Ita’s hands are full. Yuki wants ' + top + ' on top and ' + bottom + ' at the bottom. I’ll thread all three from bottom to top.',
  )
  const options = names.map((color, value) => ({ text: tr('La ' + color, 'The ' + color + ' one'), value }))
  decide(text, options, 3, (picked) => {
    scene.order(picked)
    if (picked.some((color, i) => requested[i] !== color)) {
      subtitle({ name: 'Yuki', text: tr('À l’envers ? Attends, je vais me mettre sur les mains.', 'Upside down? Wait, I’ll do a handstand.') })
      note('side', tr('De bas en haut', 'Bottom to top'), requested.map((c) => names[c]).join(' · '))
      return
    }
    const paid = number < orders.length
    const reward = 8 + 2 * number
    apply(save, [{ set: [skewer, number + 1] }, { money: paid ? reward : 0 }])
    keep()
    game.bell?.(659)
    const head = tr('Les dangos d’Ita', 'Ita’s dango')
    const progress = (number + 1) + '/' + orders.length + ' · +' + reward + tr(' ryôs', ' ryō')
    note('done', head, paid ? progress : tr('Coup de main bénévole', 'A helping hand'))
    subtitle({ name: 'Ita', text: number === orders.length - 1
      ? tr('Voilà les six commandes ! Si tu reviens, ce sera pour le plaisir.', 'All six orders! Come back for fun any time.')
      : tr('Pile dans l’ordre ! Yuki, tu peux descendre de ton tabouret.', 'Perfect! Yuki, you can get down from your stool now.') })
  })
}

function gossip({ save, decide, subtitle, keep }) {
  const known = save.flags[fourth]
  const heard = save.flags['liberte.voisines']
  const question = known
    ? tr('Nanaé brode quatre silhouettes sur un mouchoir. Je lui demande…', 'Nanae is stitching four figures on a handkerchief. I ask…')
    : tr('Nanaé et Sakiho discutent devant le relais. Je leur demande…', 'Nanae and Sakiho are chatting by the relay. I ask…')
  const ask = [
    tr('Qui joue à la balle ?', 'Who plays ball?'),
    tr('Vous connaissez Ita ?', 'Do you know Ita?'),
    tr('Où est-ce que je peux m’entraîner ?', 'Where can I train?'),
  ]
  const ball = known
    ? tr('Je savais qu’il fallait quatre fils. Le dernier, tu sauras à qui le donner ?', 'I knew I needed four threads. Do you know who gets the last one?')
    : afterDisappearance(save)
      ? tr('Regarde les enfants après la troisième passe. Ils se tournent vers qui, à ton avis ?', 'Watch the children after the third pass. Who are they looking at?')
      : tr('Akiho et Rinji. Si tu veux jouer, va à gauche du relais avant la nuit.', 'Akiho and Rinji. Try the left of the relay before dark.')
  const replies = [
    ball,
    save.flags[skewer] >= orders.length
      ? tr('Ita te donnerait sa boutique. J’ai dit de commencer par te confier la caisse.', 'Ita would give you her shop. I suggested starting with the till.')
      : tr('Elle sert les dangos près du relais. Aide-la avec ses six commandes avant la nuit.', 'She sells dango by the relay. Help her with six orders before dark.'),
    tr('Passe derrière les enfants. Tôsei et Chisa s’entraînent là par beau temps.', 'Go past the kids. Tosei and Chisa train there on dry days.'),
  ]
  decide(question, ask.map((text, value) => ({ text, value })), 1, ([choice]) => {
    save.flags['liberte.voisines'] = (heard || 0) | (1 << choice)
    keep()
    subtitle({ name: choice === 1 ? 'Sakiho' : 'Nanaé', text: replies[choice] })
  })
}

// Called through director.offer. A mission, travel or a shop already using
// this spot keeps its priority. Approaching either half of a pair works.
export function courtyardPrompt(streets, ports) {
  const { game, save, train } = ports
  if (!game.env.leaf || game.env.deserted) return null
  const { p, grounded } = game.hero()
  if (!grounded) return null
  let nearest, range = 2.35
  for (const [site, scene] of streets) {
    if (!scene.root.visible || scene.act === 'home') continue
    for (const person of scene.players) {
      if (!person.body || Math.abs(person.p.y - p.y) > 0.72) continue
      const d = Math.hypot(person.p.x - p.x, person.p.z - p.z)
      if (scene.playing && d < 3.65) {
        const action = scene.action
        return action && { ...action, firm: true, range: 0 }
      }
      if (d >= range) continue
      nearest = { site, scene }
      range = d
    }
  }
  if (!nearest) return null
  const { site, scene } = nearest
  const subtitle = (line) => {
    const index = ['Rinji', 'Yuki', 'Sakiho'].includes(line.name) ? 1 : 0
    const mood = scene.act === 'abri' || line.name === 'Rinji' && save.flags['feuille.matin'] ? 'doute' : 'joie'
    scene.reply(index, line.text, mood)
    ports.subtitle(line)
  }
  const visit = { ...ports, subtitle }
  const offer = (verb, name, run) => ({ verb, name, range, firm: range <= 1.75, run })
  if (site.kind === 'balle' && scene.act === 'abri')
    return offer(tr('Parler à', 'Talk to'), 'Akiho', () => subtitle({ name: 'Akiho', text: tr('Dès que ça s’arrête, on joue. Une balle mouillée, ça fait des taches sur les dessins.', 'Once it stops, we play. A wet ball smudges the drawings.') }))
  if (site.kind === 'balle')
    return offer(tr('Jouer', 'Play'), tr('à la balle', 'ball'), () => scene.join((sender) => rally(sender, visit)))
  if (site.kind === 'dango')
    return offer(tr('Aider', 'Help'), 'Ita · ' + (save.flags[skewer] >= orders.length ? tr('bénévolat', 'volunteer') : 'dango'), () => serve(visit, scene))
  if (site.kind === 'pause') return offer(tr('Discuter', 'Chat'), tr('avec les voisines', 'with the neighbours'), () => gossip(visit))
  if (site.kind === 'kata') {
    const pair = site.pair[0].spec.id.endsWith('tosei') ? tr('Tôsei et Chisa', 'Tosei and Chisa') : tr('Dôshu et Maya', 'Doshu and Maya')
    if (scene.act === 'kata') return offer(tr('S’entraîner', 'Train'), pair, () => train())
    const rest = scene.act === 'veille'
      ? tr('On monte la garde cette nuit. Reviens de jour pour la leçon.', 'We’re on watch tonight. Come back by day for a lesson.')
      : tr('On attend que les pavés sèchent. La dernière fois, j’ai paré le sol avec mon nez.', 'Wait until the stones dry. Last time I parried the ground with my nose.')
    return offer(tr('Parler à', 'Talk to'), pair, () => subtitle({ name: pair, text: rest }))
  }
  return null
}
