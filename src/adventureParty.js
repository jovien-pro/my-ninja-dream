import { t } from './i18n.js'
import { relics } from './journeys.js'
import { squad3D } from './adventureSquad.js'
import { grade } from './adventureStory.js'
import { members, levels, reunion, showcase } from './squadStory.js'

export function adventureParty(game, workshop) {
  const button = document.getElementById('supportCall')
  let actors,
    settings,
    cooldown = 0,
    boost = 0,
    fight = false,
    field = null
  const support = () => {
    if (!actors) return false
    if (button.hidden) return true
    if (cooldown > 0) return true
    const id = settings.leader,
      n = settings.levels[id],
      m = members[id]
    if (field && field.active) {
      if (id === 'takeru' && ['hunt', 'race'].includes(field.mode)) {
        field.assist('rino', n)
        game.notify('Takeru · Passe élargie')
      } else {
        field.assist(id, n)
        game.notify(m.name + ' · ' + m.field)
      }
    } else if (fight && game.duel.active) {
      const united = settings.gifts === 5
      if (united || id === 'rino') {
        game.duel.heal(10 + 8 * settings.levels.rino)
        game.refill(30)
      }
      if (united || id === 'takeru') game.duel.shield(2 + settings.levels.takeru, 0.8)
      if (united || id === 'kaede') boost = 7
      if (united) {
        for (const ally of Object.keys(members)) actors.signal(ally)
        game.music.string(392, 0.12)
        game.music.string(494, 0.19)
        game.music.string(587, 0.26)
      }
      game.notify(united ? 'Les cinq serments · Soin, garde et puissance' : m.name + ' · ' + m.effect(n))
    } else {
      game.refill(20 + n * 10)
      game.notify(m.name + ' · +' + (20 + n * 10) + ' chakra')
    }
    game.bell(660)
    actors.signal(id)
    cooldown = 19 - n * 2 - settings.gifts
    return true
  }
  button.onclick = support
  function equip(save) {
    const rank = grade(save.index)
    if (!rank) return
    actors ??= squad3D(game)
    const { leader, formation } = save.team
    settings = { grade: rank, leader, formation, levels: levels(save), gifts: relics(save).length }
    const m = members[leader]
    button.innerHTML = '<i class="face ' + leader + '"></i><span>' + m.name + '</span><b></b>'
    button.title = m.art + ' · ' + m.effect(settings.levels[leader])
  }
  function frame(dt, time, run) {
    if (!actors) return
    cooldown = Math.max(0, cooldown - dt)
    boost = Math.max(0, boost - dt)
    fight = game.duel.active
    field = run?.outing ?? null
    const hidden = run && ['stealth', 'targets', 'twins', 'siege'].includes(run.part.type)
    const mode = hidden || field?.race ? 'hidden' : fight ? 'watch' : 'follow'
    actors.update(dt, time, { ...settings, mode, arena: !!run?.arena, race: field?.race })
    button.hidden = !!hidden || (!fight && !game.canMeet())
    const label = cooldown
      ? Math.ceil(cooldown) + ' s'
      : document.body.matches('.usingPad')
        ? 'LB + L3'
        : document.body.matches('.touch')
          ? 'Appel'
          : 'N'
    if (button.lastChild.textContent !== t(label)) button.lastChild.textContent = label
    button.classList.toggle('rest', cooldown > 0)
  }
  return {
    equip,
    frame,
    support,
    boost: () => (boost ? 1.2 + settings.levels.kaede * 0.1 : 1),
    reset() {
      field = null
      cooldown = boost = 0
      button.hidden = true
    },
    hide() {
      actors?.update(0.01, 0, { mode: 'hidden' })
    },
    meeting(room,spots) {
      return actors?.meeting(room,settings,spots)
    },
    inspect(save, callback) {
      if (!actors) equip(save)
      workshop.dialogue(showcase(game, actors, settings), callback)
    },
    gather(save, rank, callback) {
      workshop.dialogue(reunion(game, save, actors, settings, rank), callback)
    },
    clear() {
      actors?.clear()
      actors = settings = field = null
      cooldown = boost = 0
      button.hidden = true
    },
  }
}
