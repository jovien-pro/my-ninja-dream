import { copyProgress } from '../copyProgress.js'
import { check, apply } from '../state.js'
import { locate, gap } from '../places.js'
import { questLog } from '../quests.js'
import { conversation, greeting } from '../talk.js'
import { nameOf } from './names.js'
import { puzzles, outings, crafts } from '../rules.js'
import { claims, placed } from './presence.js'
import { stroll } from './stroll.js'

const secretXp = 20
const nearby = 2.7
const verbs = { fight: 'Affronter', trial: 'Commencer', chapter: 'Commencer', wait: 'Attendre' }
const moments = ['le jour', 'le soir', 'la nuit']

// « Parler à Kaede », « Parler au vendeur », « Parler aux frères ».
export function address(name) {
  const [, article, rest] = /^(Le|Les) (.+)$/.exec(name) || []
  return article ? { verb: article === 'Le' ? 'Parler au' : 'Parler aux', name: rest } : { verb: 'Parler à', name: name.replace(/^(La |L’)/, (a) => a.toLowerCase()) }
}

// Turns the hero's position into story. No 3D and no page here: the same code
// runs in the game and in the test that plays every quest from start to end.
//
//   ports.where(id)                      a companion's place, in world metres
//   ports.fight(foe, done)               done(won, d): d.left when the player left, d.refused
//                                        when there was no room. Nobody has lost then.
//   ports.trial(game, options, at, done) done({ done, medal })
//   ports.chapter(n, options, at, done)  done({ done, medal, value })
//   ports.hour(h)                        lets time pass until that hour
//   ports.keep()                         a trial under way notes where it has got to
//   ports.news(type, id)                 'start' | 'step' | 'done' | 'closed' | 'secret' | 'note'
export function director(save, book, ports) {
  let wanted = null, cast = null, seat = null, talk = null, busy = false, walk = null, caption = null, prompt = null
  const log = questLog(save, book, (type, id) => {
    wanted = null
    ports.news?.(type, id)
  })
  // Somebody called to several places stands at the one the hero comes to.
  function people(hero = seat) {
    if (wanted && (!hero || (seat && gap(hero, seat) < 3))) return cast
    if (hero) seat = { x: hero.x, z: hero.z }
    wanted ??= claims(save, book)
    return (cast = placed(wanted, seat, cast))
  }
  const hidden = Object.entries(book.secrets).map(([id, s]) => [id, s, locate(s.at)])
  const settle = () => {
    wanted = null
    log.open()
  }
  const where = (p, hero) => (p.mode === 'follow' ? ports.where?.(p.id) ?? hero : p)

  function converse(id, after, who = null) {
    busy = false
    ports.keep?.()
    // A game closed in the middle of a conversation opens again before its first word:
    // what was given in it is neither lost nor given twice.
    const before = copyProgress(save)
    if (!book.talks[id]) {
      console.warn('Dialogue absent : ' + id)
      after?.()
      return settle()
    }
    talk = { convo: conversation(save, book, log, id), after, who, before }
    if (talk.convo.over) close()
  }
  function recite(lines, after) {
    let i = 0
    const line = () => {
      const [who, text, extra = {}] = lines[i]
      return { who, name: who === 'hero' ? save.name : book.people[who]?.name || who, text: text.replaceAll('{nom}', save.name), mood: extra.mood || 'calme', shot: extra.shot, assis: extra.assis }
    }
    talk = {
      convo: {
        get over() { return i >= lines.length },
        get line() { return i < lines.length ? line() : null },
        voices: [...new Set(lines.map(([who]) => who))],
        choices: [],
        next: () => ++i < lines.length,
        pick: () => false,
      },
      after,
    }
  }
  function close() {
    const { after } = talk
    talk = null
    after?.()
    settle()
  }

  // A conversation inside a trial: the trial waits, then goes on.
  function aside(id, after) {
    const before = busy
    converse(id, () => {
      busy = before
      after?.()
    })
  }

  // A companion says at their side what belongs to the walk under way. What was
  // written for a place, or belongs to another quest, waits until they get there.
  const near = (p, hero) => (at, quest) => (at ||= p.quests.includes(quest) ? null : p.person.at, !at || gap(hero, locate(at)) < 14)
  const words = (p, id) => greeting(save, book, log, id, p?.mode === 'stand' ? p.quests : null, p?.mode === 'follow' && seat ? near(p, seat) : undefined)
  function speakTo(id) {
    const g = words(people().get(id), id)
    if (g) converse(g.talk, () => g.quest && log.event('talk', { who: id, talk: g.talk, quest: g.quest }), id)
  }
  function fight(quest, step) {
    const foe = book.foes[step.foe], s = save.quests[quest]
    const end = () => log.event('fight', { foe: step.foe, quest })
    // `ally`: who fights beside the hero. Of several, the first whose condition holds,
    // for somebody who may have forgotten them.
    const friend = [].concat(step.ally ?? []).find((a) => check(save, a.if))
    // Won already, and the game was closed before the last words: only these are left.
    if (s.won) {
      if (foe.win) return converse(foe.win, end)
      end()
      return settle()
    }
    const start = () => {
      busy = true
      // `with`: whoever comes with the first one. The words stay those of the first.
      ports.fight(step.with ? [foe, ...step.with.map((id) => book.foes[id])] : foe, (won, d) => {
        busy = false
        if (d?.left || d?.refused) return settle()
        if (won) s.won = true
        const words = won ? foe.win : foe.lose
        if (words) converse(words, won ? end : null)
        else {
          if (won) end()
          settle()
        }
      }, friend && { ally: friend })
    }
    foe.intro && !save.seen[foe.intro + '.' + first(foe.intro)] ? converse(foe.intro, start) : start()
  }
  const first = (id) => {
    const s = book.talks[id]?.start
    return typeof s === 'string' ? s : null
  }
  function finish(quest, result, type, data) {
    busy = false
    if (!result?.done) return settle()
    if (result.medal) save.flags['epreuve.' + quest] = Math.max(save.flags['epreuve.' + quest] || 0, result.medal)
    // What happened in there and what the story will remember: { 'chunin.tomoe': 'tenu' }.
    if (result.facts) Object.assign(save.flags, result.facts)
    if (type === 'chapter') {
      const values = [].concat(result.value ?? true)
      save.flags['chapitre.' + data.n] = values.length > 1 ? true : values[0]
      if (values.length > 1) for (const v of values) save.flags['chapitre.' + data.n + '.' + v] = true
    }
    log.event(type, { ...data, quest })
    settle()
  }

  // What the action key does here, best candidate first. `range` is how far
  // it stands: Infinity for what is offered everywhere, like a companion's words.
  function choose(hero) {
    const options = []
    const add = (distance, reach, rank, data) => distance <= reach && options.push({ score: distance / reach + rank, range: distance, ...data })
    for (const id of log.active()) {
      const step = log.current(id)
      if (step.kind === 'find') {
        step.spots.forEach((spot, i) => {
          if (save.quests[id].found.includes(i)) return
          add(gap(hero, locate(spot.at)), Math.min(3, spot.at.r ?? 2.2), 0, {
            verb: 'Examiner', name: spot.name, quest: id, run() {
              ports.news?.('note', { name: spot.name, text: spot.note, quest: id })
              log.event('find', { spot: i, quest: id })
              settle()
            },
          })
        })
        continue
      }
      if (!verbs[step.kind]) continue
      if (step.kind === 'wait' && save.hour === step.hour) continue
      const at = step.at && locate(step.at)
      const run = {
        fight: () => fight(id, step),
        wait: () => ports.hour(step.hour),
        trial() {
          busy = true
          ports.trial(step.game, step.with || {}, at, (r) => finish(id, r, 'trial', { game: step.game }), step)
        },
        chapter() {
          busy = true
          ports.chapter(step.n, step.with || {}, at, (r) => finish(id, r, 'chapter', { n: step.n }), step)
        },
      }[step.kind]
      // The goal is already written on the left: the button only names the thing.
      const name = step.kind === 'fight' ? book.foes[step.foe].name : step.kind === 'wait' ? moments[step.hour] : nameOf(step) ?? 'l’épreuve'
      const won = step.kind === 'fight' && save.quests[id].won
      add(at ? gap(hero, at) : 0, Math.max(3, at?.r ?? 3), 1, { verb: won ? 'Parler à' : verbs[step.kind], name, run, quest: id, fight: step.kind === 'fight' && !won, range: at ? gap(hero, at) : Infinity })
    }
    for (const p of people().values()) {
      const at = where(p, hero)
      if (gap(hero, at) > nearby) continue
      const g = words(p, p.id)
      if (!g || (p.mode === 'follow' && !g.quest && !g.offer)) continue
      // Nobody talks through a floor or from a roof.
      if (ports.level && !ports.level(p.id)) continue
      add(gap(hero, at), nearby, g.quest ? 0 : g.offer ? 1 : 2, { ...address(p.person.name), who: p.id, quest: g.quest || null, offer: !!g.offer, range: p.mode === 'follow' && !g.quest ? Infinity : gap(hero, at), run: () => speakTo(p.id) })
    }
    for (const [id, s, at] of hidden) {
      const range = gap(hero, at)
      if (range > 2.2 || save.secrets.includes(id) || !check(save, s.if)) continue
      add(range, 2.2, 2, {
        verb: 'Examiner', name: 'Quelque chose attire ton regard', run() {
          save.secrets.push(id)
          apply(save, { xp: secretXp })
          log.run(s.do)
          ports.news?.('secret', { name: s.name, text: s.text, id })
          settle()
        },
      })
    }
    return options.sort((a, b) => a.score - b.score)[0] ?? null
  }

  function strollWith(id, step, hero, dt) {
    const s = save.quests[id], to = locate(step.to), remaining = gap(hero, to)
    if (!s.joined) {
      const mate = people().get(step.who), at = step.at || book.people[step.who]?.at
      const from = mate?.mode === 'follow' ? where(mate, hero) : at && locate(at)
      if (from && gap(hero, from) > 5) return
      s.joined = true
      log.touch()
      wanted = null
    }
    if (walk?.quest !== id || walk.step !== s.step) walk = { quest: id, step: s.step, script: stroll(step.lines, Math.max(20, remaining)) }
    const line = walk.script.update(dt, remaining)
    if (line !== undefined) caption = line && { who: line[0], name: line[0] === 'hero' ? save.name : book.people[line[0]]?.name || line[0], text: line[1].replaceAll('{nom}', save.name), mood: line[2]?.mood || 'calme' }
    if (remaining > Math.max(3, to.r)) return
    const { rest } = walk.script
    const done = () => {
      delete s.joined
      log.touch()
      walk = null
      caption = null
      log.event('walk', { who: step.who, quest: id })
    }
    if (rest.length) recite(rest, done)
    else if (walk.script.over) {
      done()
      settle()
    }
  }

  return {
    log,
    people,
    settle,
    converse,
    aside,
    // What a save must hold now.
    get kept() { return talk?.before ?? save },
    get talk() { return talk?.convo ?? null },
    get partner() { return talk?.who ?? null },
    get busy() { return busy },
    get caption() { return caption },
    get prompt() { return prompt },
    // hero: { x, z } in world metres. Call once per frame, outside dialogues.
    update(dt, hero) {
      if (talk || busy) {
        prompt = null
        return
      }
      people(hero)
      for (const id of log.active()) {
        const step = log.current(id)
        if (!step) continue
        if (step.kind === 'walk') strollWith(id, step, hero, dt)
        else if (step.kind === 'go') {
          const at = locate(step.at)
          if (gap(hero, at) <= Math.max(2, at.r)) log.event('go', { quest: id })
        } else if (step.kind === 'wait' && save.hour === step.hour) {
          const at = step.at && locate(step.at)
          if (!at || gap(hero, at) <= Math.max(3, at.r)) log.event('wait', { hour: step.hour, quest: id })
        }
        if (talk) return
      }
      prompt = choose(hero)
    },
    // Offers of the world itself, such as the road, come after the story's.
    // Only a counter the hero is facing goes before a plain chat.
    offer(extra) {
      if (talk || busy || !extra) return
      if (!prompt || (extra.firm && prompt.who && !prompt.quest && !prompt.offer)) prompt = extra
    },
    act() {
      if (talk || busy || !prompt) return false
      const { run } = prompt
      prompt = null
      run()
      return true
    },
    say(choice) {
      if (!talk) return false
      const { convo } = talk
      if (choice !== undefined ? !convo.pick(choice) && !convo.over : !convo.next() && !convo.over) return false
      if (convo.over) close()
      return true
    },
    // The single place the compass points at.
    aim(hero) {
      const id = save.tracked && log.current(save.tracked) ? save.tracked : log.active()[0]
      if (!id) return null
      // Somebody who walks with the hero is beside them, not at home.
      const step = log.current(id), mate = (step.kind === 'walk' ? !save.quests[id].joined : step.kind === 'talk' && !step.at) && people().get(step.who)
      if (mate?.mode === 'follow') return { ...where(mate, hero), name: mate.person.name, text: step.goal, quest: id }
      const all = log.markers().filter((m) => m.quest === id && !m.offer)
      const best = all.sort((a, b) => gap(hero, a) - gap(hero, b))[0]
      return best ? { ...best, left: step.kind === 'find' ? all.length : 0 } : { name: book.quests[id].title, text: step.goal, quest: id }
    },
    // A conversation kept for the road, played once.
    roadTalk() {
      const id = Object.keys(book.talks).find((t) => book.talks[t].road && !save.told.includes(t) && check(save, book.talks[t].if))
      if (id) save.told.push(id)
      return id ?? null
    },
    trialName: nameOf,
    small: (game) => [...puzzles, ...outings, ...crafts].includes(game),
  }
}
